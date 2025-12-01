import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsUUID,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateInvoiceItemDto } from './create-invoice-item.dto'; // Importe le DTO de l'article

export class CreateInvoiceDto {
  /**
   * Identifiant du client qui reçoit la facture
   * @example "clx4b6j7q000008j755866b1a"
   */
  @IsUUID()
  @IsNotEmpty()
  customerId: string;

  /**
   * Date limite de paiement (format ISO 8601, e.g., "YYYY-MM-DD")
   * @example "2025-12-15"
   */
  @IsDateString()
  dueDate: string;

  /**
   * Taux de TVA appliqué (e.g., 0.2 pour 20%).
   * @example 0.2
   */
  @IsNumber()
  @Min(0)
  @Max(1)
  taxRate: number;

  /**
   * Description générale de la facture (optionnel)
   * @example "Vente de fin d'année pour le projet Alpha"
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * Liste des articles inclus dans la facture
   */
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto) // IMPORTANT: Permet à class-transformer de créer des instances de CreateInvoiceItemDto
  items: CreateInvoiceItemDto[];
}