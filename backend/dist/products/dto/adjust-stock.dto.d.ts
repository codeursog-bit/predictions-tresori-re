type StockOperation = 'add' | 'subtract';
export declare class AdjustStockDto {
    quantity: number;
    operation: StockOperation;
}
export {};
