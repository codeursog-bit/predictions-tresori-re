"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceImportService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const Papa = __importStar(require("papaparse"));
const XLSX = __importStar(require("xlsx"));
let InvoiceImportService = class InvoiceImportService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async importFromCsv(companyId, fileBuffer) {
        const csvData = fileBuffer.toString('utf-8');
        return new Promise((resolve, reject) => {
            Papa.parse(csvData, {
                header: true,
                skipEmptyLines: true,
                complete: async (results) => {
                    try {
                        const invoices = await this.processCsvData(companyId, results.data);
                        resolve({ success: true, imported: invoices.length, invoices });
                    }
                    catch (error) {
                        reject(new common_1.BadRequestException(`Erreur CSV: ${error.message}`));
                    }
                },
                error: (error) => reject(new common_1.BadRequestException(`Parse CSV: ${error.message}`)),
            });
        });
    }
    async processCsvData(companyId, rows) {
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
    async importFromExcel(companyId, fileBuffer) {
        try {
            const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(worksheet);
            const invoices = await this.processCsvData(companyId, data);
            return { success: true, imported: invoices.length, invoices };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Erreur Excel: ${error.message}`);
        }
    }
    async importFromPdf(companyId, fileBuffer) {
        try {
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
        }
        catch (error) {
            throw new common_1.BadRequestException(`Erreur PDF: ${error.message}`);
        }
    }
    extractInvoiceDataFromText(text) {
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
    parseDate(dateStr) {
        if (!dateStr)
            return new Date();
        const parts = dateStr.split(/[/-]/);
        if (parts.length === 3) {
            if (parts[0].length === 4) {
                return new Date(`${parts[0]}-${parts[1]}-${parts[2]}`);
            }
            else {
                return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
            }
        }
        return new Date(dateStr);
    }
    mapStatus(status) {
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
    generateTempNumber() {
        return `IMPORT-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    }
};
exports.InvoiceImportService = InvoiceImportService;
exports.InvoiceImportService = InvoiceImportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InvoiceImportService);
//# sourceMappingURL=invoice-import.service.js.map