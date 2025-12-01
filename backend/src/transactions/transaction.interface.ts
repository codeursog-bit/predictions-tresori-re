// ============================================================================
// backend/src/transactions/transaction.interface.ts
// ============================================================================

export interface Transaction {
  id: number;
  date: Date;
  description: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
}