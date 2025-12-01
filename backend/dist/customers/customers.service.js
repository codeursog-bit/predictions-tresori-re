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
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CustomersService = class CustomersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(companyId, createCustomerDto) {
        return this.prisma.customer.create({
            data: {
                companyId,
                name: createCustomerDto.name,
                email: createCustomerDto.email,
                phone: createCustomerDto.phone,
                address: createCustomerDto.address,
                creditLimit: createCustomerDto.creditLimit ? Number(createCustomerDto.creditLimit) : 0,
                paymentTerms: createCustomerDto.paymentTerms,
            },
        });
    }
    async findAll(companyId, paginationQuery) {
        const { limit, offset, search } = paginationQuery;
        const whereClause = { companyId };
        if (search) {
            whereClause.OR = [
                { name: { contains: search } },
                { email: { contains: search } },
                { phone: { contains: search } },
            ];
        }
        const customers = await this.prisma.customer.findMany({
            where: whereClause,
            take: limit,
            skip: offset,
            orderBy: { name: 'asc' },
        });
        const total = await this.prisma.customer.count({ where: whereClause });
        return { customers, total };
    }
    async findOne(companyId, id) {
        const customer = await this.prisma.customer.findFirst({
            where: {
                id,
                companyId,
            },
        });
        if (!customer) {
            throw new common_1.NotFoundException(`Client introuvable.`);
        }
        return customer;
    }
    async update(companyId, id, updateCustomerDto) {
        await this.findOne(companyId, id);
        return this.prisma.customer.update({
            where: { id },
            data: {
                name: updateCustomerDto.name,
                email: updateCustomerDto.email,
                phone: updateCustomerDto.phone,
                address: updateCustomerDto.address,
                creditLimit: updateCustomerDto.creditLimit ? Number(updateCustomerDto.creditLimit) : 0,
                paymentTerms: updateCustomerDto.paymentTerms,
            },
        });
    }
    async remove(companyId, id) {
        await this.findOne(companyId, id);
        return this.prisma.customer.delete({
            where: { id },
        });
    }
    async calculateStats(companyId, customerId) {
        const invoices = await this.prisma.invoice.findMany({
            where: {
                companyId,
                customerId,
            },
            select: {
                id: true,
                amount: true,
                dueDate: true,
                isPaid: true,
                paidDate: true,
            },
        });
        if (invoices.length === 0) {
            return {
                totalInvoices: 0,
                totalAmountBilled: 0,
                totalAmountPaid: 0,
                paidOnTime: 0,
                averageDelayDays: 0,
                reliabilityScore: 0.5,
            };
        }
        const totalAmountBilled = invoices.reduce((sum, inv) => sum + Number(inv.amount), 0);
        const totalAmountPaid = invoices
            .filter((inv) => inv.isPaid === true)
            .reduce((sum, inv) => sum + Number(inv.amount), 0);
        let totalDelayDays = 0;
        let paidOnTime = 0;
        const paidInvoices = invoices.filter((inv) => inv.paidDate);
        paidInvoices.forEach((inv) => {
            if (inv.paidDate) {
                const paidDate = new Date(inv.paidDate);
                const dueDate = new Date(inv.dueDate);
                const delay = (paidDate.getTime() - dueDate.getTime()) / (1000 * 3600 * 24);
                totalDelayDays += Math.max(0, delay);
                if (delay <= 0)
                    paidOnTime += 1;
            }
        });
        const averageDelayDays = paidInvoices.length > 0 ? totalDelayDays / paidInvoices.length : 0;
        const paymentRatio = invoices.length > 0 ? paidInvoices.length / invoices.length : 0;
        const reliabilityScore = Math.max(0.1, Math.min(0.9, paymentRatio * 0.7 + (1 - averageDelayDays / 30) * 0.3));
        return {
            totalInvoices: invoices.length,
            totalAmountBilled,
            totalAmountPaid,
            paidOnTime,
            averageDelayDays,
            reliabilityScore,
        };
    }
    async updateStats(companyId, customerId) {
        const stats = await this.calculateStats(companyId, customerId);
        return this.prisma.clientStats.upsert({
            where: {
                companyId_clientId: {
                    companyId,
                    clientId: customerId,
                },
            },
            update: {
                totalInvoices: stats.totalInvoices,
                paidOnTime: stats.paidOnTime,
                averageDelayDays: stats.averageDelayDays,
                reliabilityScore: stats.reliabilityScore,
            },
            create: {
                companyId,
                clientId: customerId,
                clientName: (await this.findOne(companyId, customerId)).name,
                totalInvoices: stats.totalInvoices,
                paidOnTime: stats.paidOnTime,
                averageDelayDays: stats.averageDelayDays,
                reliabilityScore: stats.reliabilityScore,
            },
        });
    }
    async search(companyId, query) {
        return this.findAll(companyId, { search: query, limit: 20, offset: 0 });
    }
    async updateCustomerStats(customerId) {
        const client = await this.prisma.customer.findUnique({ where: { id: customerId } });
        if (client) {
            return this.updateStats(client.companyId, customerId);
        }
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CustomersService);
//# sourceMappingURL=customers.service.js.map