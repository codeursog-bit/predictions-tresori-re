// ============================================================================
// backend/src/companies/dto/create-company.dto.ts - DTO (NOUVEAU)
// ============================================================================

import { IsString, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCompanyDto {
  @ApiProperty({ example: 'AfriBiz Distribution SARL' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'contact@afribiz.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'CI', description: 'Code pays' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: 'FCFA', description: 'Devise' })
  @IsOptional()
  @IsString()
  currency?: string;
}