
// 2. INVOICES CONTROLLER - src/invoices/invoices.controller.ts
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseInterceptors,
  UseGuards,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InvoicesService } from './invoices.service';
import { InvoiceImportService } from './invoice-import.service';
import { InvoicePdfService } from './invoice-pdf.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { CompanyId } from '../common/decorators/company-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('invoices')
@UseGuards(JwtAuthGuard) // ✅ Protection JWT
export class InvoicesController {
  constructor(
    private readonly invoicesService: InvoicesService,
    private readonly importService: InvoiceImportService,
    private readonly pdfService: InvoicePdfService,
  ) {}

  @Post()
  async create(
    @CompanyId() companyId: string, // ✅ Extraction automatique
    @Body() createInvoiceDto: CreateInvoiceDto,
  ) {
    return this.invoicesService.create(companyId, createInvoiceDto);
  }

  @Get()
  async findAll(
    @CompanyId() companyId: string,
    @Query('status') status?: string,
    @Query('customerId') customerId?: string,
    @Query('isPaid') isPaid?: string,
  ) {
    return this.invoicesService.findAll(companyId, {
      status,
      customerId,
      isPaid: isPaid === 'true' ? true : isPaid === 'false' ? false : undefined,
    });
  }

  @Get(':id')
  async findOne(
    @CompanyId() companyId: string,
    @Param('id') id: string,
  ) {
    return this.invoicesService.findOne(companyId, id);
  }

  @Patch(':id/status')
  async updateStatus(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.invoicesService.updateStatus(companyId, id, status);
  }

  @Post(':id/payments')
  async recordPayment(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: RecordPaymentDto,
  ) {
    return this.invoicesService.recordPayment(
      companyId,
      id,
      dto.amount,
      dto.method,
      dto.reference,
    );
  }

  @Get(':id/pdf')
  async generatePdf(
    @CompanyId() companyId: string,
    @Param('id') id: string,
  ) {
    const invoice = await this.invoicesService.findOne(companyId, id);
    return this.pdfService.generate(invoice);
  }

  @Post('import/csv')
  @UseInterceptors(FileInterceptor('file'))
  async importCsv(
    @CompanyId() companyId: string,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('Fichier manquant');
    }
    return this.importService.importFromCsv(companyId, file.buffer);
  }

  @Post('import/pdf')
  @UseInterceptors(FileInterceptor('file'))
  async importPdf(
    @CompanyId() companyId: string,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('Fichier manquant');
    }
    return this.importService.importFromPdf(companyId, file.buffer);
  }

  @Post('import/excel')
  @UseInterceptors(FileInterceptor('file'))
  async importExcel(
    @CompanyId() companyId: string,
    @UploadedFile() file: any,
  ) {
    if (!file) {
      throw new BadRequestException('Fichier manquant');
    }
    return this.importService.importFromExcel(companyId, file.buffer);
  }
}