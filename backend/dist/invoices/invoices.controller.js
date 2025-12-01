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
exports.InvoicesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const invoices_service_1 = require("./invoices.service");
const invoice_import_service_1 = require("./invoice-import.service");
const invoice_pdf_service_1 = require("./invoice-pdf.service");
const create_invoice_dto_1 = require("./dto/create-invoice.dto");
const record_payment_dto_1 = require("./dto/record-payment.dto");
const company_id_decorator_1 = require("../common/decorators/company-id.decorator");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let InvoicesController = class InvoicesController {
    constructor(invoicesService, importService, pdfService) {
        this.invoicesService = invoicesService;
        this.importService = importService;
        this.pdfService = pdfService;
    }
    async create(companyId, createInvoiceDto) {
        return this.invoicesService.create(companyId, createInvoiceDto);
    }
    async findAll(companyId, status, customerId, isPaid) {
        return this.invoicesService.findAll(companyId, {
            status,
            customerId,
            isPaid: isPaid === 'true' ? true : isPaid === 'false' ? false : undefined,
        });
    }
    async findOne(companyId, id) {
        return this.invoicesService.findOne(companyId, id);
    }
    async updateStatus(companyId, id, status) {
        return this.invoicesService.updateStatus(companyId, id, status);
    }
    async recordPayment(companyId, id, dto) {
        return this.invoicesService.recordPayment(companyId, id, dto.amount, dto.method, dto.reference);
    }
    async generatePdf(companyId, id) {
        const invoice = await this.invoicesService.findOne(companyId, id);
        return this.pdfService.generate(invoice);
    }
    async importCsv(companyId, file) {
        if (!file) {
            throw new common_1.BadRequestException('Fichier manquant');
        }
        return this.importService.importFromCsv(companyId, file.buffer);
    }
    async importPdf(companyId, file) {
        if (!file) {
            throw new common_1.BadRequestException('Fichier manquant');
        }
        return this.importService.importFromPdf(companyId, file.buffer);
    }
    async importExcel(companyId, file) {
        if (!file) {
            throw new common_1.BadRequestException('Fichier manquant');
        }
        return this.importService.importFromExcel(companyId, file.buffer);
    }
};
exports.InvoicesController = InvoicesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_invoice_dto_1.CreateInvoiceDto]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('customerId')),
    __param(3, (0, common_1.Query)('isPaid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)(':id/payments'),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, record_payment_dto_1.RecordPaymentDto]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "recordPayment", null);
__decorate([
    (0, common_1.Get)(':id/pdf'),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "generatePdf", null);
__decorate([
    (0, common_1.Post)('import/csv'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "importCsv", null);
__decorate([
    (0, common_1.Post)('import/pdf'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "importPdf", null);
__decorate([
    (0, common_1.Post)('import/excel'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, company_id_decorator_1.CompanyId)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "importExcel", null);
exports.InvoicesController = InvoicesController = __decorate([
    (0, common_1.Controller)('invoices'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [invoices_service_1.InvoicesService,
        invoice_import_service_1.InvoiceImportService,
        invoice_pdf_service_1.InvoicePdfService])
], InvoicesController);
//# sourceMappingURL=invoices.controller.js.map