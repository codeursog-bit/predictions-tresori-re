// ============================================================================
// 6. SERVICE PDF - src/invoices/invoice-pdf.service.ts
// ============================================================================

import { Injectable } from '@nestjs/common';

@Injectable()
export class InvoicePdfService {
  async generate(invoice: any) {
    return {
      success: true,
      data: this.formatInvoiceForPdf(invoice),
      message: 'Données prêtes pour génération PDF côté frontend',
    };
  }

  private formatInvoiceForPdf(invoice: any) {
    return {
      header: {
        logo: invoice.company?.logo || null,
        companyName: invoice.company?.name || 'Votre Entreprise',
        companyAddress: invoice.company?.address || '',
        companyPhone: invoice.company?.phone || '',
        companyEmail: invoice.company?.email || '',
      },

      invoice: {
        number: invoice.invoiceNumber,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        status: invoice.status,
        paymentTerms: `Net ${invoice.paymentTerms} jours`,
      },

      customer: {
        name: invoice.customer?.name || '',
        email: invoice.customer?.email || '',
        phone: invoice.customer?.phone || '',
        address: invoice.customer?.address || '',
      },

      items: invoice.items?.map((item: any, index: number) => ({
        position: index + 1,
        description: item.description,
        quantity: item.quantity,
        unit: item.unit || 'pcs',
        unitPrice: item.unitPrice,
        discountRate: item.discountRate * 100,
        discountAmount: item.discountAmount,
        subtotalHT: item.subtotalHT,
        taxRate: item.taxRate * 100,
        taxAmount: item.taxAmount,
        totalTTC: item.totalTTC,
        product: item.product?.name || null,
      })) || [],

      totals: {
        subtotalHT: invoice.subtotalHT,
        discountTotal: invoice.discountAmount,
        taxTotal: invoice.totalTax,
        totalTTC: invoice.totalTTC,
        amountPaid: invoice.amountPaid,
        amountDue: invoice.amountDue,
      },

      payments: invoice.payments?.map((payment: any) => ({
        date: payment.paymentDate,
        amount: payment.amount,
        method: payment.method,
        reference: payment.reference,
      })) || [],

      footer: {
        description: invoice.description,
        notes: invoice.notes,
        terms: invoice.terms || 'Paiement à réception de facture',
      },

      metadata: {
        currency: invoice.currency,
        isPaid: invoice.isPaid,
        generatedAt: new Date().toISOString(),
      },
    };
  }
}
