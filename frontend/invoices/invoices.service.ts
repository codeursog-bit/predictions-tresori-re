import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service'; // Assurez-vous que ce chemin est correct
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { Invoice, InvoiceItem, Product } from '@prisma/client';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Crée une nouvelle facture (vente à crédit).
   * Gère la transaction atomique (création facture, items, décrémentation stock, update client stats).
   */
  async create(companyId: string, createInvoiceDto: CreateInvoiceDto): Promise<Invoice & { items: InvoiceItem[] }> {
    const { customerId, dueDate, description, items, taxRate } = createInvoiceDto;

    // --- ÉTAPE 1: Vérification et Calculs Préliminaires ---
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId, companyId },
    });
    if (!customer) {
      throw new NotFoundException(`Client avec ID ${customerId} non trouvé dans cette entreprise.`);
    }

    let totalHT = 0;
    const itemsToProcess: {
      data: any; // Utilisation de 'any' pour simplifier la réutilisation du DTO
      product?: Product;
    }[] = [];
    
    for (const itemDto of items) {
      if (itemDto.quantity <= 0) {
        throw new BadRequestException("La quantité de tous les items doit être supérieure à zéro.");
      }
      
      const itemTotalPrice = itemDto.quantity * itemDto.unitPrice;
      totalHT += itemTotalPrice;

      let product: Product | undefined;

      if (itemDto.productId) {
        product = await this.prisma.product.findUnique({
          where: { id: itemDto.productId, companyId },
        });

        if (!product) {
          throw new NotFoundException(`Produit avec ID ${itemDto.productId} non trouvé.`);
        }
        
        if (product.stockQuantity < itemDto.quantity) {
          throw new BadRequestException(
            `Stock insuffisant pour le produit ${product.name}. Disponible: ${product.stockQuantity}, Requis: ${itemDto.quantity}`,
          );
        }
      }
      
      itemsToProcess.push({ data: itemDto, product });
    }

    const totalTVA = totalHT * taxRate;
    const totalTTC = totalHT + totalTVA;

    // Générer le numéro de facture (simulé)
    const lastInvoice = await this.prisma.invoice.findFirst({
        where: { companyId },
        orderBy: { createdAt: 'desc' },
    });
    const currentYear = new Date().getFullYear().toString().substring(2);
    let nextInvoiceNum = `INV-${currentYear}-0001`;

    if (lastInvoice) {
        const lastNum = parseInt(lastInvoice.invoiceNumber.split('-')[2], 10);
        const newNum = (lastNum + 1).toString().padStart(4, '0');
        nextInvoiceNum = `INV-${currentYear}-${newNum}`;
    }


    // --- ÉTAPE 2: Transaction Atomique (Création) ---
    try {
      const result = await this.prisma.$transaction(async (prisma) => {
        
        // 2.a. Création de la Facture principale
        const invoice = await prisma.invoice.create({
          data: {
            companyId,
            invoiceNumber: nextInvoiceNum,
            customerId,
            amount: totalTTC,
            dueDate: new Date(dueDate),
            description,
            isPaid: false,
            daysOverdue: 0, 
            probability: customer.creditScore || 0.8, 
          },
        });

        // 2.b. Création des Lignes de Facture et Mise à Jour du Stock
        const createdItems: InvoiceItem[] = [];
        
        for (const item of itemsToProcess) {
          const itemTotal = item.data.quantity * item.data.unitPrice;

          const createdItem = await prisma.invoiceItem.create({
            data: {
              invoiceId: invoice.id,
              productId: item.data.productId,
              description: item.data.description,
              quantity: item.data.quantity,
              unitPrice: item.data.unitPrice,
              totalPrice: itemTotal,
            },
          });
          createdItems.push(createdItem);

          if (item.product) {
            await prisma.product.update({
              where: { id: item.product.id },
              data: {
                stockQuantity: {
                  decrement: item.data.quantity,
                },
              },
            });
          }
        }

        // 2.c. Mettre à jour les stats du client
        await prisma.clientStats.upsert({
            where: {
                companyId_clientId: { companyId, clientId: customerId },
            },
            update: {
                totalInvoices: { increment: 1 },
                lastInvoiceDate: new Date(),
            },
            create: {
                companyId,
                clientId: customerId,
                clientName: customer.name,
                totalInvoices: 1,
                lastInvoiceDate: new Date(),
            },
        });
        
        return { ...invoice, items: createdItems };
      });
      
      return result;

    } catch (error) {
      console.error("Erreur lors de la création de la facture et de la mise à jour du stock:", error);
      throw new BadRequestException("Une erreur est survenue lors de la création de la facture. Vérifiez les données ou le stock.");
    }
  }

  // =========================================================================
  // ⭐ NOUVEAU: MARQUER COMME PAYÉ (Le cash flow arrive !)
  // =========================================================================

  /**
   * Enregistre le paiement d'une facture.
   * - Met à jour l'état de la facture.
   * - Crée une nouvelle Transaction (inflow).
   * - Met à jour le solde de l'entreprise.
   */
  async markAsPaid(companyId: string, invoiceId: string): Promise<Invoice> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId, companyId },
      include: { customer: true },
    });

    if (!invoice) {
      throw new NotFoundException(`Facture avec ID ${invoiceId} non trouvée.`);
    }

    if (invoice.isPaid) {
      throw new BadRequestException('Cette facture est déjà marquée comme payée.');
    }

    // Calculer le délai de paiement
    const paidDate = new Date();
    const dueDate = new Date(invoice.dueDate);
    const delayMs = paidDate.getTime() - dueDate.getTime();
    const daysOverdue = Math.ceil(delayMs / (1000 * 60 * 60 * 24)); // Arrondi au jour supérieur

    // Déterminer la date de paiement (si le paiement est en avance, le délai est de 0)
    const finalDaysOverdue = daysOverdue > 0 ? daysOverdue : 0;
    
    // --- Transaction Atomique pour le Paiement ---
    try {
        const result = await this.prisma.$transaction(async (prisma) => {

            // 1. Mettre à jour la Facture
            const updatedInvoice = await prisma.invoice.update({
                where: { id: invoiceId },
                data: {
                    isPaid: true,
                    paidDate: paidDate,
                    daysOverdue: finalDaysOverdue,
                },
            });

            // 2. Créer la Transaction (l'afflux d'argent)
            await prisma.transaction.create({
                data: {
                    companyId: companyId,
                    date: paidDate,
                    amount: updatedInvoice.amount,
                    type: 'inflow',
                    category: 'sale',
                    clientId: updatedInvoice.customerId,
                    clientName: invoice.customer.name,
                    description: `Paiement de la facture n°${updatedInvoice.invoiceNumber}`,
                    reference: `PAY-${updatedInvoice.invoiceNumber}`,
                },
            });

            // 3. Mettre à jour le solde de l'Entreprise
            await prisma.company.update({
                where: { id: companyId },
                data: {
                    currentBalance: {
                        increment: updatedInvoice.amount,
                    },
                },
            });

            // 4. Mettre à jour les stats du client (pour le calcul du score de fiabilité)
            // C'est TRÈS important pour ton "GPS de l'Argent"
            await prisma.clientStats.update({
                where: {
                    companyId_clientId: { companyId, clientId: updatedInvoice.customerId },
                },
                data: {
                    // Si le paiement est en retard (délai > 0), on n'incrémente pas paidOnTime
                    paidOnTime: finalDaysOverdue === 0 ? { increment: 1 } : undefined,
                    averageDelayDays: { increment: finalDaysOverdue }, // Le calcul plus précis se fera via un CRON
                    lastPaymentDate: paidDate,
                },
            });

            return updatedInvoice;
        });

        return result;
        
    } catch (error) {
        console.error("Erreur lors de l'enregistrement du paiement:", error);
        throw new BadRequestException("Impossible d'enregistrer le paiement de la facture. Réessayez.");
    }
  }

  // --- Fonctions de base (Stubs à implémenter) ---
  findAll(companyId: string) {
    return this.prisma.invoice.findMany({ where: { companyId } });
  }

  findOne(companyId: string, id: string) {
    return this.prisma.invoice.findUnique({ where: { id, companyId } });
  }
}