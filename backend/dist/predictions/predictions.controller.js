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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PredictionsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PredictionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const predictions_service_1 = require("./predictions.service");
const prediction_request_dto_1 = require("./dto/prediction-request.dto");
const prediction_response_dto_1 = require("./dto/prediction-response.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const companies_service_1 = require("../companies/companies.service");
let PredictionsController = PredictionsController_1 = class PredictionsController {
    constructor(predictionsService, companiesService) {
        this.predictionsService = predictionsService;
        this.companiesService = companiesService;
        this.logger = new common_1.Logger(PredictionsController_1.name);
    }
    async triggerPredictionForCompany(companyId, days = 30, req) {
        await this.verifyOwnership(companyId, req.user.userId, req.user.role);
        await this.checkPredictionLimit(companyId);
        const result = await this.predictionsService.generatePredictionForCompany(companyId, days);
        if (result.success) {
            this.logger.log(`Prédiction sauvegardée pour ${companyId}`);
        }
        return result;
    }
    async getLatestPrediction(companyId, req) {
        await this.verifyOwnership(companyId, req.user.userId, req.user.role);
        const latest = await this.predictionsService.getLatestPrediction(companyId);
        if (!latest) {
            throw new common_1.NotFoundException('Aucune prédiction trouvée pour cette entreprise');
        }
        return latest;
    }
    async generatePrediction(data) {
        return this.predictionsService.generatePrediction(data);
    }
    async healthCheck() {
        return this.predictionsService.healthCheck();
    }
    async testPrediction() {
        const testData = {
            historical_data: [
                { date: '2024-11-01', amount: 520000 },
                { date: '2024-11-02', amount: -180000 },
                { date: '2024-11-03', amount: 480000 },
                { date: '2024-11-04', amount: -150000 },
                { date: '2024-11-05', amount: 510000 },
                { date: '2024-11-06', amount: -200000 },
                { date: '2024-11-07', amount: 490000 },
                { date: '2024-11-08', amount: -120000 },
                { date: '2024-11-09', amount: 530000 },
                { date: '2024-11-10', amount: -190000 },
                { date: '2024-11-11', amount: 470000 },
                { date: '2024-11-12', amount: -160000 },
                { date: '2024-11-13', amount: 540000 },
                { date: '2024-11-14', amount: -210000 },
                { date: '2024-11-15', amount: 500000 },
            ],
            current_balance: 2500000,
            prediction_days: 15,
            country: 'CI',
        };
        return this.predictionsService.generatePrediction(testData);
    }
    async verifyOwnership(companyId, userId, role) {
        const company = await this.companiesService.findOne(companyId);
        if (company.ownerId !== userId && role !== 'SUPERADMIN') {
            throw new common_1.ForbiddenException('Accès non autorisé à cette entreprise');
        }
    }
    async checkPredictionLimit(companyId) {
        const company = await this.companiesService.findOne(companyId);
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const count = await this.predictionsService.countThisMonth(companyId, startOfMonth);
        if (count >= company.maxPredictions) {
            throw new common_1.ForbiddenException(`Limite atteinte : ${company.maxPredictions} prédictions/mois (Plan ${company.plan})`);
        }
    }
};
exports.PredictionsController = PredictionsController;
__decorate([
    (0, common_1.Post)('company/:companyId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Déclencher/Générer la prédiction pour une entreprise',
        description: 'Génère une prédiction en récupérant les données de l\'entreprise'
    }),
    (0, swagger_1.ApiQuery)({
        name: 'days',
        required: false,
        type: Number,
        description: 'Nombre de jours (7-90)',
        example: 30
    }),
    (0, swagger_1.ApiResponse)({ status: 201, type: prediction_response_dto_1.PredictionResponseDto }),
    __param(0, (0, common_1.Param)('companyId')),
    __param(1, (0, common_1.Query)('days')),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Object]),
    __metadata("design:returntype", Promise)
], PredictionsController.prototype, "triggerPredictionForCompany", null);
__decorate([
    (0, common_1.Get)('company/:companyId/latest'),
    (0, swagger_1.ApiOperation)({
        summary: 'Récupérer la dernière prédiction d\'une entreprise',
        description: 'Retourne la prédiction la plus récente avec tous les détails'
    }),
    (0, swagger_1.ApiResponse)({ status: 200, type: prediction_response_dto_1.PredictionResponseDto }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucune prédiction trouvée' }),
    __param(0, (0, common_1.Param)('companyId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PredictionsController.prototype, "getLatestPrediction", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({
        summary: 'Générer prédiction avec données custom',
        description: 'Utile pour tests sans entreprise'
    }),
    (0, swagger_1.ApiResponse)({ status: 200, type: prediction_response_dto_1.PredictionResponseDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [prediction_request_dto_1.PredictionRequestDto]),
    __metadata("design:returntype", Promise)
], PredictionsController.prototype, "generatePrediction", null);
__decorate([
    (0, common_1.Get)('health'),
    (0, swagger_1.ApiOperation)({ summary: 'Vérifier le service Python' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PredictionsController.prototype, "healthCheck", null);
__decorate([
    (0, common_1.Get)('test'),
    (0, swagger_1.ApiOperation)({ summary: 'Test avec données mockées' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PredictionsController.prototype, "testPrediction", null);
exports.PredictionsController = PredictionsController = PredictionsController_1 = __decorate([
    (0, swagger_1.ApiTags)('Prédictions de Trésorerie'),
    (0, common_1.Controller)('predictions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [predictions_service_1.PredictionsService,
        companies_service_1.CompaniesService])
], PredictionsController);
//# sourceMappingURL=predictions.controller.js.map