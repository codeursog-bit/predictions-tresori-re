import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getDashboard(user: any): Promise<{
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
}
