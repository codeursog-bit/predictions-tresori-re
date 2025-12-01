import { IsString, IsNumber, IsNotEmpty, IsUUID, IsOptional, Min } from 'class-validator';

export class CreateInvoiceItemDto {
  /**
   * Identifiant du produit (optionnel si c'est un service ou un item non-stocké)
   * @example "clx4b6j7q000008j755866b1a"
   */
  @IsOptional()
  @IsUUID()
  productId?: string;

  /**
   * Description de l'article (e.g., "Service de conseil - 4 heures")
   * @example "Produit A - Vente en gros"
   */
  @IsString()
  @IsNotEmpty()
  description: string;

  /**
   * Quantité vendue. Doit être au moins 1.
   * @example 10
   */
  @IsNumber()
  @Min(1)
  quantity: number;

  /**
   * Prix unitaire HT.
   * @example 50.00
   */
  @IsNumber()
  @Min(0)
  unitPrice: number;
}