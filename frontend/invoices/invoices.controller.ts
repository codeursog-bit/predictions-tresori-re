import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { Invoice } from '@prisma/client';

// NOTE: Simulation d'un décorateur pour obtenir l'ID de la compagnie après authentification.
// Dans ton application réelle, tu utiliserais un JwtAuthGuard et un décorateur @User() ou @CompanyId().
const CompanyId = () => (target: any, key: string | symbol, index: number) => {
  // Ceci est un placeholder. En prod, le token est décodé ici.
  return; 
};

// Simulation d'un RequestGuard
const AuthGuard = (guardType: string) => (target: any, key: string | symbol, descriptor: PropertyDescriptor) => {
    // Dans un vrai projet NestJS, ceci validerait le token JWT
    return descriptor;
};


@UseGuards(AuthGuard('jwt')) // Assurez-vous d'utiliser un vrai Guard ici
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  // Constante de placeholder pour les tests locaux (À SUPPRIMER en production)
  private readonly PLACEHOLDER_COMPANY_ID = 'clx4b6j7q000008j755866b1a';

  /**
   * ROUTE 1: POST /invoices
   * Crée une nouvelle facture (vente à crédit) et met à jour le stock.
   * C'est le point d'entrée pour le carburant du "GPS de l'Argent".
   */
  @Post()
  async create(
    @CompanyId() companyId: string, // ID de la compagnie extrait du token JWT
    @Body() createInvoiceDto: CreateInvoiceDto,
  ) {
    const tempCompanyId = companyId || this.PLACEHOLDER_COMPANY_ID;
    return this.invoicesService.create(tempCompanyId, createInvoiceDto);
  }

  /**
   * ROUTE 2: GET /invoices
   * Récupère toutes les factures (pour l'affichage des "À Recevoir")
   */
  @Get()
  async findAll(@CompanyId() companyId: string) {
    const tempCompanyId = companyId || this.PLACEHOLDER_COMPANY_ID;
    return this.invoicesService.findAll(tempCompanyId);
  }

  /**
   * ROUTE 3: GET /invoices/:id
   * Récupère une facture spécifique.
   */
  @Get(':id')
  async findOne(@CompanyId() companyId: string, @Param('id') id: string) {
    const tempCompanyId = companyId || this.PLACEHOLDER_COMPANY_ID;
    return this.invoicesService.findOne(tempCompanyId, id);
  }
  
  /**
   * ROUTE 4: PATCH /invoices/:id/pay
   * ⭐ ESSENTIEL: Marque une facture comme payée.
   * Ceci déclenche la création d'une Transaction (inflow) et met à jour le solde de trésorerie.
   */
  @Patch(':id/pay') 
  async markAsPaid(
    @CompanyId() companyId: string, 
    @Param('id') id: string
  ): Promise<Invoice> {
    const tempCompanyId = companyId || this.PLACEHOLDER_COMPANY_ID;
    return this.invoicesService.markAsPaid(tempCompanyId, id);
  }

  // NOTE: Les autres routes (mise à jour, suppression) peuvent être ajoutées au besoin.
}