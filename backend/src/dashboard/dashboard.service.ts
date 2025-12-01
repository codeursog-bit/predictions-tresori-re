import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSummary(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Company not found.');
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

    const totalOutflows = Math.abs(
      transactions
        .filter((t) => t.type === 'outflow')
        .reduce((sum, t) => sum + t.amount, 0),
    );

    const cashflowHistory = await this.generateCashflowHistory(
      companyId,
      thirtyDaysAgo,
    );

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

  private async generateCashflowHistory(companyId: string, startDate: Date) {
    const transactions = await this.prisma.transaction.findMany({
      where: { companyId, date: { gte: startDate } },
      orderBy: { date: 'asc' },
    });

    const dailyData = new Map<
      string,
      { inflow: number; outflow: number }
    >();

    transactions.forEach((t) => {
      const dateKey = t.date.toISOString().split('T')[0];
      const entry = dailyData.get(dateKey) || { inflow: 0, outflow: 0 };

      if (t.type === 'inflow') entry.inflow += t.amount;
      else entry.outflow += Math.abs(t.amount);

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

  private async generateRecommendations(companyId: string) {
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
}
