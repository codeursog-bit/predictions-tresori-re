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
exports.PredictionErrorDto = exports.PredictionResponseDto = exports.MetaDto = exports.ModelInfoDto = exports.PaymentPatternsDto = exports.TrendDto = exports.RecommendationDto = exports.AlertDto = exports.PredictionDayDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class PredictionDayDto {
}
exports.PredictionDayDto = PredictionDayDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-11-21' }),
    __metadata("design:type", String)
], PredictionDayDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 180000, description: 'Flux prédit pour ce jour' }),
    __metadata("design:type", Number)
], PredictionDayDto.prototype, "predicted_flow", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2680000, description: 'Solde cumulé prévu' }),
    __metadata("design:type", Number)
], PredictionDayDto.prototype, "cumulative_balance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2680000, description: 'Solde moyen prédit' }),
    __metadata("design:type", Number)
], PredictionDayDto.prototype, "balance_mean", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2500000, description: 'Borne inférieure (pessimiste)' }),
    __metadata("design:type", Number)
], PredictionDayDto.prototype, "balance_lower", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2850000, description: 'Borne supérieure (optimiste)' }),
    __metadata("design:type", Number)
], PredictionDayDto.prototype, "balance_upper", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1, description: 'Nombre de jours à partir de maintenant' }),
    __metadata("design:type", Number)
], PredictionDayDto.prototype, "days_from_now", void 0);
class AlertDto {
}
exports.AlertDto = AlertDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'critical', enum: ['critical', 'warning', 'info'] }),
    __metadata("design:type", String)
], AlertDto.prototype, "severity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '🔴' }),
    __metadata("design:type", String)
], AlertDto.prototype, "icon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1 }),
    __metadata("design:type", Number)
], AlertDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-11-25' }),
    __metadata("design:type", String)
], AlertDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 4 }),
    __metadata("design:type", Number)
], AlertDto.prototype, "days_until", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: -350000 }),
    __metadata("design:type", Number)
], AlertDto.prototype, "balance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'DÉFICIT de 350,000 GNF prévu le 25/11/2024' }),
    __metadata("design:type", String)
], AlertDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], AlertDto.prototype, "action_required", void 0);
class RecommendationDto {
}
exports.RecommendationDto = RecommendationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1 }),
    __metadata("design:type", Number)
], RecommendationDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'collection', enum: ['collection', 'negotiation', 'financing', 'positive'] }),
    __metadata("design:type", String)
], RecommendationDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '📞' }),
    __metadata("design:type", String)
], RecommendationDto.prototype, "icon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'URGENT : Relancer vos clients' }),
    __metadata("design:type", String)
], RecommendationDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Contactez IMMÉDIATEMENT vos 3 plus gros clients...' }),
    __metadata("design:type", String)
], RecommendationDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Permet d'éviter le déficit de 350,000 GNF" }),
    __metadata("design:type", String)
], RecommendationDto.prototype, "impact", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: ['Appeler Client A - 800,000 GNF', 'Appeler Client B - 1,200,000 GNF'],
        type: [String]
    }),
    __metadata("design:type", Array)
], RecommendationDto.prototype, "actions", void 0);
class TrendDto {
}
exports.TrendDto = TrendDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'negative', enum: ['positive', 'negative', 'neutral'] }),
    __metadata("design:type", String)
], TrendDto.prototype, "trend", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '📉' }),
    __metadata("design:type", String)
], TrendDto.prototype, "icon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Tendance négative : vigilance requise' }),
    __metadata("design:type", String)
], TrendDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: -50000, description: 'Variation quotidienne moyenne' }),
    __metadata("design:type", Number)
], TrendDto.prototype, "daily_change", void 0);
class PaymentPatternsDto {
}
exports.PaymentPatternsDto = PaymentPatternsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 7, description: 'Retard moyen en jours' }),
    __metadata("design:type", Number)
], PaymentPatternsDto.prototype, "average_delay", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 75, description: 'Taux de paiement à temps (%)' }),
    __metadata("design:type", Number)
], PaymentPatternsDto.prototype, "on_time_rate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 15, description: 'Nombre total de paiements entrants' }),
    __metadata("design:type", Number)
], PaymentPatternsDto.prototype, "total_inflows", void 0);
class ModelInfoDto {
}
exports.ModelInfoDto = ModelInfoDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 30 }),
    __metadata("design:type", Number)
], ModelInfoDto.prototype, "training_days", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 15 }),
    __metadata("design:type", Number)
], ModelInfoDto.prototype, "prediction_days", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 80, description: 'Niveau de confiance (%)' }),
    __metadata("design:type", Number)
], ModelInfoDto.prototype, "confidence_level", void 0);
class MetaDto {
}
exports.MetaDto = MetaDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 45, description: 'Nombre d\'événements utilisés' }),
    __metadata("design:type", Number)
], MetaDto.prototype, "events_used", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2.0', description: 'Version du modèle' }),
    __metadata("design:type", String)
], MetaDto.prototype, "model_version", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'prophet', description: 'Algorithme utilisé' }),
    __metadata("design:type", String)
], MetaDto.prototype, "algorithm", void 0);
class PredictionResponseDto {
}
exports.PredictionResponseDto = PredictionResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], PredictionResponseDto.prototype, "success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-11-20T23:48:32.617235' }),
    __metadata("design:type", String)
], PredictionResponseDto.prototype, "timestamp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2500000 }),
    __metadata("design:type", Number)
], PredictionResponseDto.prototype, "current_balance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [PredictionDayDto] }),
    __metadata("design:type", Array)
], PredictionResponseDto.prototype, "predictions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [AlertDto] }),
    __metadata("design:type", Array)
], PredictionResponseDto.prototype, "alerts", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [RecommendationDto] }),
    __metadata("design:type", Array)
], PredictionResponseDto.prototype, "recommendations", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: TrendDto }),
    __metadata("design:type", TrendDto)
], PredictionResponseDto.prototype, "trend", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: PaymentPatternsDto }),
    __metadata("design:type", PaymentPatternsDto)
], PredictionResponseDto.prototype, "payment_patterns", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: ModelInfoDto }),
    __metadata("design:type", ModelInfoDto)
], PredictionResponseDto.prototype, "model_info", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: MetaDto }),
    __metadata("design:type", MetaDto)
], PredictionResponseDto.prototype, "meta", void 0);
class PredictionErrorDto {
}
exports.PredictionErrorDto = PredictionErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: false }),
    __metadata("design:type", Boolean)
], PredictionErrorDto.prototype, "success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Minimum 14 jours requis' }),
    __metadata("design:type", String)
], PredictionErrorDto.prototype, "error", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ValueError' }),
    __metadata("design:type", String)
], PredictionErrorDto.prototype, "error_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-11-20T23:48:32.617235' }),
    __metadata("design:type", String)
], PredictionErrorDto.prototype, "timestamp", void 0);
//# sourceMappingURL=prediction-response.dto.js.map