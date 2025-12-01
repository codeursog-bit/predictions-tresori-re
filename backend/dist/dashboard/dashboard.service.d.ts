import { PrismaService } from '../prisma/prisma.service';
export declare class DashboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getSummary(companyId: string): Promise<{
        companyName: string;
        currentBalance: number;
        kpis: {
            currentBalance: number;
            totalInflows: number;
            totalOutflows: number;
            balanceChange: number;
            inflowChange: number;
            outflowChange: number;
            predictedEndMonth: number;
            predictionConfidence: number;
        };
        transactions: {
            id: string;
            date: Date;
            amount: number;
            type: string;
            description: string;
            client: string;
        }[];
        cashflowHistory: {
            date: string;
            balance: number;
            inflow: number;
            outflow: number;
        }[];
        recommendations: {
            id: string;
            type: string;
            title: string;
            description: string;
            amount: number;
            action: string;
        }[];
    }>;
    private generateCashflowHistory;
    private generateRecommendations;
}
