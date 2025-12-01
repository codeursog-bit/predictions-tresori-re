import { PrismaService } from '../prisma/prisma.service';
interface Transaction {
    id: number;
    date: Date;
    description: string;
    amount: number;
    type: 'INCOME' | 'EXPENSE';
}
export declare class TransactionsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(companyId: number): Promise<Transaction[]>;
}
export {};
