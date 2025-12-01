import { IsString, IsEmail, IsOptional, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCustomerDto {
  @IsString()
  name: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number) // Assure la transformation en Number
  creditLimit?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number) // Assure la transformation en Number
  paymentTerms?: number; // Nombre de jours (30, 60, 90...)
}