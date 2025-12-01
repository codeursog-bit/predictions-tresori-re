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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = class DashboardService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSummary(companyId) {
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        if (!company) {
            throw new common_1.NotFoundException('Company not found.');
        }
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const transactions = await this.prisma.transaction.findMany({
            where: { companyId, date: { gte: thirtyDaysAgo } },
            orderBy: { date: 'desc' },
            take: 20,
        });
        const totalInflows = transactions
            .filter((t) => t.type === 'inflow')
            .reduce((sum, t) => sum + t.amount, 0);
        const totalOutflows = Math.abs(transactions
            .filter((t) => t.type === 'outflow')
            .reduce((sum, t) => sum + t.amount, 0));
        const cashflowHistory = await this.generateCashflowHistory(companyId, thirtyDaysAgo);
        const recommendations = await this.generateRecommendations(companyId);
        return {
            companyName: company.name,
            currentBalance: company.currentBalance,
            kpis: {
                currentBalance: company.currentBalance,
                totalInflows,
                totalOutflows,
                balanceChange: 5.2,
                inflowChange: 12.3,
                outflowChange: -8.1,
                predictedEndMonth: company.currentBalance * 1.15,
                predictionConfidence: 85,
            },
            transactions: transactions.map((t) => ({
                id: t.id,
                date: t.date,
                amount: t.amount,
                type: t.type,
                description: t.description,
                client: t.clientName,
            })),
            cashflowHistory,
            recommendations,
        };
    }
    async generateCashflowHistory(companyId, startDate) {
        const transactions = await this.prisma.transaction.findMany({
            where: { companyId, date: { gte: startDate } },
            orderBy: { date: 'asc' },
        });
        const dailyData = new Map();
        transactions.forEach((t) => {
            const dateKey = t.date.toISOString().split('T')[0];
            const entry = dailyData.get(dateKey) || { inflow: 0, outflow: 0 };
            if (t.type === 'inflow')
                entry.inflow += t.amount;
            else
                entry.outflow += Math.abs(t.amount);
            dailyData.set(dateKey, entry);
        });
        const company = await this.prisma.company.findUnique({
            where: { id: companyId },
        });
        let balance = company.currentBalance;
        const history = Array.from(dailyData.entries())
            .map(([date, data]) => {
            balance = balance - data.outflow + data.inflow;
            return {
                date,
                balance,
                inflow: data.inflow,
                outflow: data.outflow,
            };
        })
            .reverse();
        return history;
    }
    async generateRecommendations(companyId) {
        const overdueInvoices = await this.prisma.invoice.findMany({
            where: {
                companyId,
                isPaid: false,
                dueDate: { lt: new Date() },
            },
            include: { customer: true },
            orderBy: { dueDate: 'asc' },
            take: 3,
        });
        return overdueInvoices.map((inv) => ({
            id: inv.id,
            type: 'urgent',
            title: `Relancer ${inv.customer.name}`,
            description: `Facture ${inv.invoiceNumber} en retard`,
            amount: inv.amountDue,
            action: 'Relancer',
        }));
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map