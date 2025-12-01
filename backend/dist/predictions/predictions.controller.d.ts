import { PredictionsService } from './predictions.service';
import { PredictionRequestDto } from './dto/prediction-request.dto';
import { PredictionResponseDto, PredictionErrorDto } from './dto/prediction-response.dto';
import { CompaniesService } from '../companies/companies.service';
export declare class PredictionsController {
    private readonly predictionsService;
    private readonly companiesService;
    private readonly logger;
    constructor(predictionsService: PredictionsService, companiesService: CompaniesService);
    triggerPredictionForCompany(companyId: string, days: number, req: any): Promise<PredictionResponseDto | PredictionErrorDto>;
    getLatestPrediction(companyId: string, req: any): Promise<PredictionResponseDto>;
    generatePrediction(data: PredictionRequestDto): Promise<PredictionResponseDto | PredictionErrorDto>;
    healthCheck(): Promise<unknown>;
    testPrediction(): Promise<PredictionResponseDto | PredictionErrorDto>;
    private verifyOwnership;
    private checkPredictionLimit;
}
