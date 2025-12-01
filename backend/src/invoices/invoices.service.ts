import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { Invoice, InvoiceItem, Product } from '@prisma/client';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  // ============================================================================
  // CRÉATION DE FACTURE (Avec calculs automatiques)
  // ============================================================================

  async create(companyId: string, createInvoiceDto: CreateInvoiceDto) {
    const { customerId, dueDate, description, items, status = 'DRAFT' } = createInvoiceDto;

    // Vérifier le client
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId, companyId },
    });
    if (!customer) {
      throw new NotFoundException(`Client ${customerId} non trouvé`);
    }

    // Calculs globaux
    let subtotalHT = 0;
    let totalTax = 0;
    let totalDiscount = 0;

    const itemsToCreate = [];
    const productsToUpdate = [];

    for (const itemDto of items) {
      if (itemDto.quantity <= 0) {
        throw new BadRequestException('Quantité invalide');
      }

      // Calcul par ligne
      const itemSubtotalHT = itemDto.quantity * itemDto.unitPrice;
      const itemDiscount = itemDto.discountRate ? itemSubtotalHT * itemDto.discountRate : 0;
      const itemSubtotalAfterDiscount = itemSubtotalHT - itemDiscount;
      const itemTax = itemSubtotalAfterDiscount * (itemDto.taxRate || 0.20);
      const itemTotal = itemSubtotalAfterDiscount + itemTax;

      subtotalHT += itemSubtotalHT;
      totalDiscount += itemDiscount;
      totalTax += itemTax;

      itemsToCreate.push({
        productId: itemDto.productId,
        description: itemDto.description,
        quantity: itemDto.quantity,
        unitPrice: itemDto.unitPrice,
        discountRate: itemDto.discountRate || 0,
        discountAmount: itemDiscount,
        subtotalHT: itemSubtotalHT,
        subtotalAfterDiscount: itemSubtotalAfterDiscount, // ✅ CORRECTION ICI
        taxRate: itemDto.taxRate || 0.20,
        taxAmount: itemTax,
        totalTTC: itemTotal,
        unit: itemDto.unit,
      });

      // Vérifier le stock si produit physique
      if (itemDto.productId && status !== 'DRAFT') {
        const product = await this.prisma.product.findUnique({
          where: { id: itemDto.productId, companyId },
        });

        if (!product) {
          throw new NotFoundException(`Produit ${itemDto.productId} non trouvé`);
        }

        if (product.stockQuantity < itemDto.quantity) {
          throw new BadRequestException(
            `Stock insuffisant pour ${product.name}. Disponible: ${product.stockQuantity}, Requis: ${itemDto.quantity}`
          );
        }

        productsToUpdate.push({ id: product.id, quantity: itemDto.quantity });
      }
    }

    const totalTTC = subtotalHT - totalDiscount + totalTax;

    // Générer numéro de facture
    const invoiceNumber = await this.generateInvoiceNumber(companyId);

    // Transaction atomique
    return this.prisma.$transaction(async (prisma) => {
      // Créer la facture
      const invoice = await prisma.invoice.create({
        data: {
          companyId,
          invoiceNumber,
          customerId,
          issueDate: new Date(),
          dueDate: new Date(dueDate),
          subtotalHT,
          discountAmount: totalDiscount,
          totalTax,
          totalTTC,
          amount: totalTTC,
          amountDue: totalTTC,
          currency: 'FCFA',
          status,
          paymentStatus: 'PENDING',
          paymentTerms: customer.paymentTerms || 30,
          probability: customer.creditScore || 0.8,
          riskLevel: this.calculateRiskLevel(customer.creditScore || 0.8),
          description,
          items: {
            create: itemsToCreate,
          },
        },
        include: { items: true, customer: true },
      });

      // Décrémenter le stock (si pas en brouillon)
      if (status !== 'DRAFT') {
        for (const prod of productsToUpdate) {
          await prisma.product.update({
            where: { id: prod.id },
            data: { stockQuantity: { decrement: prod.quantity } },
          });
        }
      }

      // Mettre à jour stats client
      await prisma.clientStats.upsert({
        where: { companyId_clientId: { companyId, clientId: customerId } },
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

      return invoice;
    });
  }

  // ============================================================================
  // MISE À JOUR DE STATUT
  // ============================================================================

  async updateStatus(companyId: string, invoiceId: string, status: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId, companyId },
    });

    if (!invoice) {
      throw new NotFoundException('Facture introuvable');
    }

    const updates: any = { status };

    // Logique selon le statut
    switch (status) {
      case 'SENT':
        updates.reminderSent = true;
        updates.reminderDate = new Date();
        updates.sentDate = new Date();
        break;
      case 'VIEWED':
        updates.viewedAt = new Date();
        updates.viewCount = { increment: 1 };
        break;
      case 'OVERDUE':
        const daysLate = Math.ceil(
          (Date.now() - new Date(invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        updates.daysOverdue = daysLate;
        break;
    }

    return this.prisma.invoice.update({
      where: { id: invoiceId },
      data: updates,
      include: { items: true, customer: true },
    });
  }

  // ============================================================================
  // PAIEMENT (Complet ou Partiel)
  // ============================================================================

  async recordPayment(
    companyId: string,
    invoiceId: string,
    amount: number,
    method: string = 'BANK_TRANSFER',
    reference?: string
  ) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId, companyId },
      include: { customer: true },
    });

    if (!invoice) {
      throw new NotFoundException('Facture introuvable');
    }

    if (invoice.isPaid) {
      throw new BadRequestException('Facture déjà payée');
    }

    if (amount > invoice.amountDue) {
      throw new BadRequestException('Montant supérieur au montant dû');
    }

    const paidDate = new Date();
    const newAmountPaid = invoice.amountPaid + amount;
    const newAmountDue = invoice.totalTTC - newAmountPaid;
    const isFullyPaid = newAmountDue === 0;

    // Calculer retard
    const dueDate = new Date(invoice.dueDate);
    const delayMs = paidDate.getTime() - dueDate.getTime();
    const daysOverdue = Math.max(0, Math.ceil(delayMs / (1000 * 60 * 60 * 24)));

    return this.prisma.$transaction(async (prisma) => {
      // Enregistrer le paiement
      await prisma.invoicePayment.create({
        data: {
          invoiceId,
          amount,
          paymentDate: paidDate,
          method,
          reference,
        },
      });

      // Mettre à jour la facture
      const updatedInvoice = await prisma.invoice.update({
        where: { id: invoiceId },
        data: {
          amountPaid: newAmountPaid,
          amountDue: newAmountDue,
          isPaid: isFullyPaid,
          paidDate: isFullyPaid ? paidDate : undefined,
          status: isFullyPaid ? 'PAID' : 'PARTIAL',
          paymentStatus: isFullyPaid ? 'PAID' : 'PARTIAL',
          daysOverdue: isFullyPaid ? daysOverdue : invoice.daysOverdue,
          paymentMethod: method,
        },
        include: { items: true, customer: true, payments: true },
      });

      // Créer transaction (flux de trésorerie)
      await prisma.transaction.create({
        data: {
          companyId,
          date: paidDate,
          amount,
          type: 'inflow',
          category: 'sale',
          clientId: invoice.customerId,
          clientName: invoice.customer.name,
          description: `Paiement facture ${invoice.invoiceNumber}${isFullyPaid ? ' (Total)' : ' (Partiel)'}`,
          reference: reference || `PAY-${invoice.invoiceNumber}`,
        },
      });

      // Mettre à jour solde entreprise
      await prisma.company.update({
        where: { id: companyId },
        data: { currentBalance: { increment: amount } },
      });

      // Mettre à jour stats client
      await prisma.clientStats.update({
        where: { companyId_clientId: { companyId, clientId: invoice.customerId } },
        data: {
          paidOnTime: daysOverdue === 0 ? { increment: 1 } : undefined,
          averageDelayDays: { increment: daysOverdue },
          lastPaymentDate: paidDate,
          reliabilityScore: this.recalculateReliabilityScore(daysOverdue),
        },
      });

      return updatedInvoice;
    });
  }

  // ============================================================================
  // LISTE DES FACTURES (avec filtres)
  // ============================================================================

  async findAll(
    companyId: string,
    filters?: {
      status?: string;
      customerId?: string;
      isPaid?: boolean;
      dateFrom?: Date;
      dateTo?: Date;
    }
  ) {
    const where: any = { companyId };

    if (filters?.status) where.status = filters.status;
    if (filters?.customerId) where.customerId = filters.customerId;
    if (filters?.isPaid !== undefined) where.isPaid = filters.isPaid;
    if (filters?.dateFrom || filters?.dateTo) {
      where.issueDate = {};
      if (filters.dateFrom) where.issueDate.gte = filters.dateFrom;
      if (filters.dateTo) where.issueDate.lte = filters.dateTo;
    }

    return this.prisma.invoice.findMany({
      where,
      include: {
        customer: true,
        items: { include: { product: true } },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ============================================================================
  // DÉTAIL D'UNE FACTURE
  // ============================================================================

  async findOne(companyId: string, id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id, companyId },
      include: {
        customer: true,
        items: { include: { product: true } },
        payments: { orderBy: { paymentDate: 'desc' } },
        company: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException('Facture introuvable');
    }

    return invoice;
  }

  // ============================================================================
  // MARQUER COMME PAYÉE (Ancien - conservé pour compatibilité)
  // ============================================================================

  async markAsPaid(companyId: string, invoiceId: string): Promise<Invoice> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId, companyId },
      include: { customer: true },
    });

    if (!invoice) {
      throw new NotFoundException(`Facture ${invoiceId} non trouvée`);
    }

    if (invoice.isPaid) {
      throw new BadRequestException('Facture déjà payée');
    }

    // Utiliser la nouvelle méthode recordPayment
    return this.recordPayment(
      companyId,
      invoiceId,
      invoice.amountDue,
      'BANK_TRANSFER'
    );
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private async generateInvoiceNumber(companyId: string): Promise<string> {
    const lastInvoice = await this.prisma.invoice.findFirst({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
    });

    const year = new Date().getFullYear().toString().substring(2);
    const lastNum = lastInvoice
      ? parseInt(lastInvoice.invoiceNumber.split('-')[2], 10)
      : 0;
    const newNum = (lastNum + 1).toString().padStart(4, '0');

    return `INV-${year}-${newNum}`;
  }

  private calculateRiskLevel(creditScore: number): string {
    if (creditScore >= 0.8) return 'LOW';
    if (creditScore >= 0.6) return 'MEDIUM';
    if (creditScore >= 0.4) return 'HIGH';
    return 'CRITICAL';
  }

  private recalculateReliabilityScore(daysOverdue: number): number {
    if (daysOverdue === 0) return 0.95;
    if (daysOverdue <= 7) return 0.85;
    if (daysOverdue <= 15) return 0.7;
    if (daysOverdue <= 30) return 0.5;
    return 0.3;
  }
}