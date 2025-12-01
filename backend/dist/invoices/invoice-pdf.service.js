"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicePdfService = void 0;
const common_1 = require("@nestjs/common");
let InvoicePdfService = class InvoicePdfService {
    async generate(invoice) {
        return {
            success: true,
            data: this.formatInvoiceForPdf(invoice),
            message: 'Données prêtes pour génération PDF côté frontend',
        };
    }
    formatInvoiceForPdf(invoice) {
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
            items: invoice.items?.map((item, index) => ({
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
            payments: invoice.payments?.map((payment) => ({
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
};
exports.InvoicePdfService = InvoicePdfService;
exports.InvoicePdfService = InvoicePdfService = __decorate([
    (0, common_1.Injectable)()
], InvoicePdfService);
//# sourceMappingURL=invoice-pdf.service.js.map