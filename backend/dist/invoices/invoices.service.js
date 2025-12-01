"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InvoicesService = class InvoicesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(companyId, createInvoiceDto) {
        const { customerId, dueDate, description, items, status = 'DRAFT' } = createInvoiceDto;
        const customer = await this.prisma.customer.findUnique({
            where: { id: customerId, companyId },
        });
        if (!customer) {
            throw new common_1.NotFoundException(`Client ${customerId} non trouvé`);
        }
        let subtotalHT = 0;
        let totalTax = 0;
        let totalDiscount = 0;
        const itemsToCreate = [];
        const productsToUpdate = [];
        for (const itemDto of items) {
            if (itemDto.quantity <= 0) {
                throw new common_1.BadRequestException('Quantité invalide');
            }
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
                subtotalAfterDiscount: itemSubtotalAfterDiscount,
                taxRate: itemDto.taxRate || 0.20,
                taxAmount: itemTax,
                totalTTC: itemTotal,
                unit: itemDto.unit,
            });
            if (itemDto.productId && status !== 'DRAFT') {
                const product = await this.prisma.product.findUnique({
                    where: { id: itemDto.productId, companyId },
                });
                if (!product) {
                    throw new common_1.NotFoundException(`Produit ${itemDto.productId} non trouvé`);
                }
                if (product.stockQuantity < itemDto.quantity) {
                    throw new common_1.BadRequestException(`Stock insuffisant pour ${product.name}. Disponible: ${product.stockQuantity}, Requis: ${itemDto.quantity}`);
                }
                productsToUpdate.push({ id: product.id, quantity: itemDto.quantity });
            }
        }
        const totalTTC = subtotalHT - totalDiscount + totalTax;
        const invoiceNumber = await this.generateInvoiceNumber(companyId);
        return this.prisma.$transaction(async (prisma) => {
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
            if (status !== 'DRAFT') {
                for (const prod of productsToUpdate) {
                    await prisma.product.update({
                        where: { id: prod.id },
                        data: { stockQuantity: { decrement: prod.quantity } },
                    });
                }
            }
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
    async updateStatus(companyId, invoiceId, status) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: invoiceId, companyId },
        });
        if (!invoice) {
            throw new common_1.NotFoundException('Facture introuvable');
        }
        const updates = { status };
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
                const daysLate = Math.ceil((Date.now() - new Date(invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24));
                updates.daysOverdue = daysLate;
                break;
        }
        return this.prisma.invoice.update({
            where: { id: invoiceId },
            data: updates,
            include: { items: true, customer: true },
        });
    }
    async recordPayment(companyId, invoiceId, amount, method = 'BANK_TRANSFER', reference) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: invoiceId, companyId },
            include: { customer: true },
        });
        if (!invoice) {
            throw new common_1.NotFoundException('Facture introuvable');
        }
        if (invoice.isPaid) {
            throw new common_1.BadRequestException('Facture déjà payée');
        }
        if (amount > invoice.amountDue) {
            throw new common_1.BadRequestException('Montant supérieur au montant dû');
        }
        const paidDate = new Date();
        const newAmountPaid = invoice.amountPaid + amount;
        const newAmountDue = invoice.totalTTC - newAmountPaid;
        const isFullyPaid = newAmountDue === 0;
        const dueDate = new Date(invoice.dueDate);
        const delayMs = paidDate.getTime() - dueDate.getTime();
        const daysOverdue = Math.max(0, Math.ceil(delayMs / (1000 * 60 * 60 * 24)));
        return this.prisma.$transaction(async (prisma) => {
            await prisma.invoicePayment.create({
                data: {
                    invoiceId,
                    amount,
                    paymentDate: paidDate,
                    method,
                    reference,
                },
            });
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
            await prisma.company.update({
                where: { id: companyId },
                data: { currentBalance: { increment: amount } },
            });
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
    async findAll(companyId, filters) {
        const where = { companyId };
        if (filters?.status)
            where.status = filters.status;
        if (filters?.customerId)
            where.customerId = filters.customerId;
        if (filters?.isPaid !== undefined)
            where.isPaid = filters.isPaid;
        if (filters?.dateFrom || filters?.dateTo) {
            where.issueDate = {};
            if (filters.dateFrom)
                where.issueDate.gte = filters.dateFrom;
            if (filters.dateTo)
                where.issueDate.lte = filters.dateTo;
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
    async findOne(companyId, id) {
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
            throw new common_1.NotFoundException('Facture introuvable');
        }
        return invoice;
    }
    async markAsPaid(companyId, invoiceId) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: invoiceId, companyId },
            include: { customer: true },
        });
        if (!invoice) {
            throw new common_1.NotFoundException(`Facture ${invoiceId} non trouvée`);
        }
        if (invoice.isPaid) {
            throw new common_1.BadRequestException('Facture déjà payée');
        }
        return this.recordPayment(companyId, invoiceId, invoice.amountDue, 'BANK_TRANSFER');
    }
    async generateInvoiceNumber(companyId) {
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
    calculateRiskLevel(creditScore) {
        if (creditScore >= 0.8)
            return 'LOW';
        if (creditScore >= 0.6)
            return 'MEDIUM';
        if (creditScore >= 0.4)
            return 'HIGH';
        return 'CRITICAL';
    }
    recalculateReliabilityScore(daysOverdue) {
        if (daysOverdue === 0)
            return 0.95;
        if (daysOverdue <= 7)
            return 0.85;
        if (daysOverdue <= 15)
            return 0.7;
        if (daysOverdue <= 30)
            return 0.5;
        return 0.3;
    }
};
exports.InvoicesService = InvoicesService;
exports.InvoicesService = InvoicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InvoicesService);
//# sourceMappingURL=invoices.service.js.map