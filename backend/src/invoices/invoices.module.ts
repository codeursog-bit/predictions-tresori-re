// ============================================================================
// 7. MODULE - src/invoices/invoices.module.ts
// ============================================================================

import { Module } from '@nestjs/common';
import { InvoicesController } from './invoices.controller';
import { InvoicesService } from './invoices.service';
import { InvoiceImportService } from './invoice-import.service';
import { InvoicePdfService } from './invoice-pdf.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InvoicesController],
  providers: [InvoicesService, InvoiceImportService, InvoicePdfService],
  exports: [InvoicesService],
})
export class InvoicesModule {}