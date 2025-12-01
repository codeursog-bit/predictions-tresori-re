export declare class CreateInvoiceItemDto {
    productId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    discountRate?: number;
    taxRate?: number;
    unit?: string;
}
export declare class CreateInvoiceDto {
    customerId: string;
    dueDate: string;
    description?: string;
    status?: string;
    items: CreateInvoiceItemDto[];
}
