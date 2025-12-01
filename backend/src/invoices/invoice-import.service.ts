// ============================================================================
// 5. SERVICE IMPORT CORRIGÉ - src/invoices/invoice-import.service.ts
// ============================================================================

import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as Papa from 'papaparse';
import * as XLSX from 'xlsx';

@Injectable()
export class InvoiceImportService {
  constructor(private prisma: PrismaService) {}

  // ============================================================================
  // IMPORT CSV
  // ============================================================================

  async importFromCsv(companyId: string, fileBuffer: Buffer) {
    const csvData = fileBuffer.toString('utf-8');

    return new Promise((resolve, reject) => {
      Papa.parse(csvData, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          try {
            const invoices = await this.processCsvData(companyId, results.data);
            resolve({ success: true, imported: invoices.length, invoices });
          } catch (error) {
            reject(new BadRequestException(`Erreur CSV: ${error.message}`));
          }
        },
        error: (error) => reject(new BadRequestException(`Parse CSV: ${error.message}`)),
      });
    });
  }

  private async processCsvData(companyId: string, rows: any[]) {
    const invoices = [];

    for (const row of rows) {
      const invoiceData = {
        invoiceNumber: row['Invoice Number'] || row['Numéro'] || this.generateTempNumber(),
        customerName: row['Customer'] || row['Client'],
        amount: parseFloat(row['Amount'] || row['Montant'] || '0'),
        dueDate: this.parseDate(row['Due Date'] || row['Échéance']),
        description: row['Description'] || '',
        status: this.mapStatus(row['Status'] || row['Statut'] || 'draft'),
      };

      let customer = await this.prisma.customer.findFirst({
        where: { companyId, name: invoiceData.customerName },
      });

      if (!customer) {
        customer = await this.prisma.customer.create({
          data: {
            companyId,
            name: invoiceData.customerName,
            email: row['Email'] || null,
            phone: row['Phone'] || row['Téléphone'] || null,
          },
        });
      }

      const invoice = await this.prisma.invoice.create({
        data: {
          companyId,
          invoiceNumber: invoiceData.invoiceNumber,
          customerId: customer.id,
          totalTTC: invoiceData.amount,
          amount: invoiceData.amount,
          amountDue: invoiceData.amount,
          dueDate: invoiceData.dueDate,
          description: invoiceData.description,
          status: invoiceData.status,
          paymentStatus: 'PENDING',
          subtotalHT: invoiceData.amount / 1.2,
          totalTax: invoiceData.amount - invoiceData.amount / 1.2,
        },
      });

      invoices.push(invoice);
    }

    return invoices;
  }

  // ============================================================================
  // IMPORT EXCEL
  // ============================================================================

  async importFromExcel(companyId: string, fileBuffer: Buffer) {
    try {
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      const invoices = await this.processCsvData(companyId, data);
      return { success: true, imported: invoices.length, invoices };
    } catch (error) {
      throw new BadRequestException(`Erreur Excel: ${error.message}`);
    }
  }

  // ============================================================================
  // IMPORT PDF - ✅ CORRECTION : Import correct de pdf-parse
  // ============================================================================

  async importFromPdf(companyId: string, fileBuffer: Buffer) {
    try {
      // ✅ Import dynamique pour éviter les erreurs de type
      const pdfParse = require('pdf-parse');
      const data = await pdfParse(fileBuffer);
      const text = data.text;

      const invoiceData = this.extractInvoiceDataFromText(text);

      let customer = await this.prisma.customer.findFirst({
        where: { companyId, name: invoiceData.customerName },
      });

      if (!customer) {
        customer = await this.prisma.customer.create({
          data: {
            companyId,
            name: invoiceData.customerName,
          },
        });
      }

      const invoice = await this.prisma.invoice.create({
        data: {
          companyId,
          invoiceNumber: invoiceData.invoiceNumber || this.generateTempNumber(),
          customerId: customer.id,
          totalTTC: invoiceData.amount,
          amount: invoiceData.amount,
          amountDue: invoiceData.amount,
          dueDate: invoiceData.dueDate || new Date(),
          description: 'Importé depuis PDF',
          status: 'DRAFT',
          paymentStatus: 'PENDING',
          subtotalHT: invoiceData.amount / 1.2,
          totalTax: invoiceData.amount - invoiceData.amount / 1.2,
        },
      });

      return { success: true, invoice };
    } catch (error) {
      throw new BadRequestException(`Erreur PDF: ${error.message}`);
    }
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private extractInvoiceDataFromText(text: string) {
    const invoiceNumberMatch = text.match(/(?:Invoice|Facture)\s*[#:\s]*([A-Z0-9-]+)/i);
    const amountMatch = text.match(/(?:Total|Montant)[:\s]*([\d\s,.]+)/i);
    const customerMatch = text.match(/(?:Client|Customer)[:\s]*([^\n]+)/i);
    const dateMatch = text.match(/(?:Date|Échéance)[:\s]*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/i);

    return {
      invoiceNumber: invoiceNumberMatch ? invoiceNumberMatch[1].trim() : null,
      amount: amountMatch ? parseFloat(amountMatch[1].replace(/\s/g, '').replace(',', '.')) : 0,
      customerName: customerMatch ? customerMatch[1].trim() : 'Client Inconnu',
      dueDate: dateMatch ? this.parseDate(dateMatch[1]) : new Date(),
    };
  }

  private parseDate(dateStr: string): Date {
    if (!dateStr) return new Date();

    const parts = dateStr.split(/[/-]/);
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        return new Date(`${parts[0]}-${parts[1]}-${parts[2]}`);
      } else {
        return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      }
    }

    return new Date(dateStr);
  }

  private mapStatus(status: string): string {
    const statusMap = {
      draft: 'DRAFT',
      brouillon: 'DRAFT',
      sent: 'SENT',
      envoyé: 'SENT',
      envoyee: 'SENT',
      paid: 'PAID',
      payé: 'PAID',
      payee: 'PAID',
      unpaid: 'SENT',
      impayé: 'SENT',
      impayee: 'SENT',
      overdue: 'OVERDUE',
      retard: 'OVERDUE',
    };

    return statusMap[status.toLowerCase()] || 'DRAFT';
  }

  private generateTempNumber(): string {
    return `IMPORT-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
  }
}
