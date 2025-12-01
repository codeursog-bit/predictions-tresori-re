import { IsString, IsNumber, IsOptional, Min, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @IsOptional()
  sku?: string; // Code produit (optionnel)

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  purchasePrice?: number; // Prix d'achat

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  sellingPrice: number; // Prix de vente

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  stockQuantity?: number; // Quantité en stock

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  minStockLevel?: number; // Seuil minimum d'alerte

  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isActive?: boolean; // Produit actif ou non
}