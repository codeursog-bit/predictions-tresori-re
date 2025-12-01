export declare class CreateProductDto {
    sku?: string;
    name: string;
    description?: string;
    category?: string;
    purchasePrice?: number;
    sellingPrice: number;
    stockQuantity?: number;
    minStockLevel?: number;
    isActive?: boolean;
}
