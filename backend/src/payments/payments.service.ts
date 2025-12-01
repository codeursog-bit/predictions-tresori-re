import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(companyId: string) {
    return this.prisma.payment.findMany({
      where: { companyId },
      orderBy: { dueDate: 'asc' },
    });
  }
}