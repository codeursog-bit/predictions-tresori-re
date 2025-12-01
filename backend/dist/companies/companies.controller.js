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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompaniesController = void 0;
const common_1 = require("@nestjs/common");
const companies_service_1 = require("./companies.service");
const create_company_dto_1 = require("./dto/create-company.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const swagger_1 = require("@nestjs/swagger");
let CompaniesController = class CompaniesController {
    constructor(companiesService) {
        this.companiesService = companiesService;
    }
    async getCurrentCompany(req) {
        const userId = req.user.userId;
        const companies = await this.companiesService.findByUserId(userId);
        if (!companies || companies.length === 0) {
            throw new common_1.NotFoundException('Aucune entreprise trouvée pour cet utilisateur');
        }
        return companies[0];
    }
    async getMyCompanies(req) {
        const userId = req.user.userId;
        return this.companiesService.findByUserId(userId);
    }
    async getCompanyById(id, req) {
        const company = await this.companiesService.findOne(id);
        if (company.ownerId !== req.user.userId && req.user.role !== 'SUPERADMIN') {
            throw new common_1.ForbiddenException('Accès non autorisé');
        }
        return company;
    }
    async createCompany(dto, req) {
        const userId = req.user.userId;
        const userCompanies = await this.companiesService.findByUserId(userId);
        const currentPlan = userCompanies[0]?.plan || 'FREE';
        const limits = {
            FREE: 1,
            STARTER: 3,
            PRO: 10,
            ENTERPRISE: 999,
        };
        if (userCompanies.length >= limits[currentPlan]) {
            throw new common_1.ForbiddenException(`Limite atteinte : ${limits[currentPlan]} entreprise(s) pour le plan ${currentPlan}`);
        }
        return this.companiesService.create(userId, dto);
    }
    async getBalance(id, req) {
        await this.verifyOwnership(id, req.user.userId, req.user.role);
        return this.companiesService.getCurrentBalance(id);
    }
    async verifyOwnership(companyId, userId, role) {
        const company = await this.companiesService.findOne(companyId);
        if (company.ownerId !== userId && role !== 'SUPERADMIN') {
            throw new common_1.ForbiddenException('Accès non autorisé');
        }
        return company;
    }
};
exports.CompaniesController = CompaniesController;
__decorate([
    (0, common_1.Get)('current'),
    (0, swagger_1.ApiOperation)({ summary: "Obtenir l'entreprise courante de l'utilisateur" }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "getCurrentCompany", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir mes entreprises' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "getMyCompanies", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Détail d\'une entreprise' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "getCompanyById", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Créer une entreprise' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_company_dto_1.CreateCompanyDto, Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "createCompany", null);
__decorate([
    (0, common_1.Get)(':id/balance'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir le solde' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CompaniesController.prototype, "getBalance", null);
exports.CompaniesController = CompaniesController = __decorate([
    (0, swagger_1.ApiTags)('Companies'),
    (0, common_1.Controller)('companies'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [companies_service_1.CompaniesService])
], CompaniesController);
//# sourceMappingURL=companies.controller.js.map