import { IsString, IsNumber, IsNotEmpty, IsUUID, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceItemDto {
  @IsUUID()
  @IsOptional()
  productId?: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @Min(1)
  @Type(() => Number)
  quantity: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  unitPrice: number;
  
  @IsNumber()
  @Min(0)
  @Max(1)
  @Type(() => Number)
  taxRate: number;
}