import { PrismaService } from '../prisma/prisma.service';
export declare class PaymentsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: string): Promise<{
        id: string;
        companyId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        amount: number;
        category: string | null;
        dueDate: Date;
        paidDate: Date | null;
        isPaid: boolean;
        paymentNumber: string;
        supplierName: string;
        isFlexible: boolean;
    }[]>;
}
