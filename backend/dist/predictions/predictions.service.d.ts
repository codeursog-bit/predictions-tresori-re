import { PrismaService } from '../prisma/prisma.service';
import { PredictionRequestDto } from './dto/prediction-request.dto';
import { PredictionResponseDto, PredictionErrorDto } from './dto/prediction-response.dto';
type PredictionResult = PredictionResponseDto | PredictionErrorDto;
export declare class PredictionsService {
    private readonly prisma;
    private readonly logger;
    private readonly pythonScriptPath;
    private readonly pythonExecutable;
    constructor(prisma: PrismaService);
    generatePrediction(data: PredictionRequestDto): Promise<PredictionResult>;
    private executePythonScript;
    private parsePythonOutput;
    getHistoricalData(companyId: string, days?: number): Promise<{
        date: string;
        amount: number;
        type: string;
        description: string;
    }[]>;
    getCurrentBalance(companyId: string): Promise<number>;
    getUnpaidInvoices(companyId: string): Promise<{
        id: string;
        clientId: string;
        client_name: string;
        amount: number;
        due_date: string;
        probability: number;
        description: string;
    }[]>;
    getUpcomingPayments(companyId: string): Promise<{
        id: string;
        supplier_name: string;
        amount: number;
        date: string;
        category: string;
        is_flexible: boolean;
        description: string;
    }[]>;
    getClientStats(companyId: string): Promise<Record<string, any>>;
    generatePredictionForCompany(companyId: string, predictionDays?: number): Promise<PredictionResult>;
    private savePrediction;
    healthCheck(): Promise<unknown>;
    getLatestPrediction(companyId: string): Promise<PredictionResponseDto | null>;
    countThisMonth(companyId: string, startDate: Date): Promise<number>;
}
export {};
