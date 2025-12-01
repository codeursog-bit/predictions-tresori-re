// ============================================================================
// 1. DTOs COMPLETS - src/invoices/dto/create-invoice.dto.ts
// ============================================================================

import { IsString, IsNumber, IsDateString, IsOptional, IsArray, ValidateNested, IsBoolean, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceItemDto {
  @IsString()
  @IsOptional()
  productId?: string;

  @IsString()
  description: string;

  @IsNumber()
  @Min(0.01)
  quantity: number;

  @IsNumber()
  @Min(0)
  unitPrice: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  discountRate?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  taxRate?: number;

  @IsString()
  @IsOptional()
  unit?: string;
}

export class CreateInvoiceDto {
  @IsString()
  customerId: string;

  @IsDateString()
  dueDate: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];
}
