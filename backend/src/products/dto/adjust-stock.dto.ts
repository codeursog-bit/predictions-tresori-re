import { IsNumber, IsIn, IsPositive, IsNotEmpty } from 'class-validator';

// Définition de l'opération de stock (ajout ou soustraction)
type StockOperation = 'add' | 'subtract';

export class AdjustStockDto {
  // La quantité doit être un nombre positif
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  quantity: number;

  // L'opération doit OBLIGATOIREMENT être 'add' ou 'subtract'
  @IsNotEmpty()
  @IsIn(['add', 'subtract'])
  operation: StockOperation;
}