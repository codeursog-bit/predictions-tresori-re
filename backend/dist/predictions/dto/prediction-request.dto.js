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
exports.PredictionRequestDto = exports.ClientStatsDto = exports.UpcomingPaymentDto = exports.UnpaidInvoiceDto = exports.HistoricalDataDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
class HistoricalDataDto {
}
exports.HistoricalDataDto = HistoricalDataDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-11-15', description: 'Date au format YYYY-MM-DD' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HistoricalDataDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 500000, description: 'Montant du flux (positif = entrée, négatif = sortie)' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], HistoricalDataDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'sale', description: 'Type de transaction' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HistoricalDataDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Vente boutique', description: 'Description' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HistoricalDataDto.prototype, "description", void 0);
class UnpaidInvoiceDto {
}
exports.UnpaidInvoiceDto = UnpaidInvoiceDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'INV-001' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UnpaidInvoiceDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'client-123' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UnpaidInvoiceDto.prototype, "clientId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Restaurant Le Baobab' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UnpaidInvoiceDto.prototype, "client_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 800000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UnpaidInvoiceDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-11-25' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UnpaidInvoiceDto.prototype, "due_date", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UnpaidInvoiceDto.prototype, "days_overdue", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 0.85, description: 'Probabilité de paiement (0-1)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(1),
    __metadata("design:type", Number)
], UnpaidInvoiceDto.prototype, "probability", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UnpaidInvoiceDto.prototype, "description", void 0);
class UpcomingPaymentDto {
}
exports.UpcomingPaymentDto = UpcomingPaymentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'PAY-001' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpcomingPaymentDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Fournisseur Général SARL' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpcomingPaymentDto.prototype, "supplier_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 950000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpcomingPaymentDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-11-27' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpcomingPaymentDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'inventory' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpcomingPaymentDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpcomingPaymentDto.prototype, "is_flexible", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpcomingPaymentDto.prototype, "description", void 0);
class ClientStatsDto {
}
exports.ClientStatsDto = ClientStatsDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 7 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ClientStatsDto.prototype, "averageDelayDays", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 0.85 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ClientStatsDto.prototype, "reliabilityScore", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 15 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ClientStatsDto.prototype, "totalInvoices", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 12 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ClientStatsDto.prototype, "paidOnTime", void 0);
class PredictionRequestDto {
}
exports.PredictionRequestDto = PredictionRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [HistoricalDataDto],
        description: 'Historique des flux de trésorerie (min 14 jours)'
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => HistoricalDataDto),
    __metadata("design:type", Array)
], PredictionRequestDto.prototype, "historical_data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 2500000,
        description: 'Solde bancaire actuel en GNF'
    }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PredictionRequestDto.prototype, "current_balance", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 30,
        description: 'Nombre de jours à prédire (défaut: 30)'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(7),
    (0, class_validator_1.Max)(90),
    __metadata("design:type", Number)
], PredictionRequestDto.prototype, "prediction_days", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'CI',
        description: 'Code pays (CI, GN, etc.)'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PredictionRequestDto.prototype, "country", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [UnpaidInvoiceDto],
        description: 'Factures impayées'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => UnpaidInvoiceDto),
    __metadata("design:type", Array)
], PredictionRequestDto.prototype, "unpaid_invoices", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [UpcomingPaymentDto],
        description: 'Paiements à venir'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => UpcomingPaymentDto),
    __metadata("design:type", Array)
], PredictionRequestDto.prototype, "upcoming_payments", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Statistiques clients (map clientId -> stats)',
        example: {
            'client-123': {
                averageDelayDays: 7,
                reliabilityScore: 0.85,
                totalInvoices: 15,
                paidOnTime: 12
            }
        }
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], PredictionRequestDto.prototype, "customer_stats", void 0);
//# sourceMappingURL=prediction-request.dto.js.map