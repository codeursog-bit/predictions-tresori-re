import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { calculateDaysOverdue } from '../utils/date.utils';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: string, createCustomerDto: CreateCustomerDto) {
    return this.prisma.customer.create({
      data: {
        companyId,
        name: createCustomerDto.name,
        email: createCustomerDto.email,
        phone: createCustomerDto.phone,
        address: createCustomerDto.address,
        creditLimit: createCustomerDto.creditLimit ? Number(createCustomerDto.creditLimit) : 0,
        paymentTerms: createCustomerDto.paymentTerms,
      },
    });
  }

  async findAll(companyId: string, paginationQuery: PaginationQueryDto) {
    const { limit, offset, search } = paginationQuery;
    const whereClause: any = { companyId };

    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const customers = await this.prisma.customer.findMany({
      where: whereClause,
      take: limit,
      skip: offset,
      orderBy: { name: 'asc' },
    });

    const total = await this.prisma.customer.count({ where: whereClause });
    return { customers, total };
  }

  // ⭐ CORRECTION: Utilisation de findFirst
  async findOne(companyId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id,
        companyId,
      },
    });

    if (!customer) {
      throw new NotFoundException(`Client introuvable.`);
    }
    return customer;
  }

  async update(companyId: string, id: string, updateCustomerDto: UpdateCustomerDto) {
    await this.findOne(companyId, id); // Vérification appartenance

    return this.prisma.customer.update({
      where: { id }, // Utilisation de l'ID unique
      data: {
        name: updateCustomerDto.name,
        email: updateCustomerDto.email,
        phone: updateCustomerDto.phone,
        address: updateCustomerDto.address,
        creditLimit: updateCustomerDto.creditLimit ? Number(updateCustomerDto.creditLimit) : 0,
        paymentTerms: updateCustomerDto.paymentTerms,
      },
    });
  }

  async remove(companyId: string, id: string) {
    await this.findOne(companyId, id); // Vérification appartenance

    return this.prisma.customer.delete({
      where: { id },
    });
  }

  async calculateStats(companyId: string, customerId: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: {
        companyId,
        customerId,
      },
      select: {
        id: true,
        amount: true,
        dueDate: true,
        isPaid: true,
        paidDate: true,
      },
    });

    if (invoices.length === 0) {
      return {
        totalInvoices: 0,
        totalAmountBilled: 0,
        totalAmountPaid: 0,
        paidOnTime: 0,
        averageDelayDays: 0,
        reliabilityScore: 0.5,
      };
    }

    const totalAmountBilled = invoices.reduce((sum, inv) => sum + Number(inv.amount), 0);
    
    const totalAmountPaid = invoices
      .filter((inv) => inv.isPaid === true)
      .reduce((sum, inv) => sum + Number(inv.amount), 0);

    let totalDelayDays = 0;
    let paidOnTime = 0;
    
    const paidInvoices = invoices.filter((inv) => inv.paidDate); 

    paidInvoices.forEach((inv) => {
      if (inv.paidDate) { 
        const paidDate = new Date(inv.paidDate);
        const dueDate = new Date(inv.dueDate);
        // Note: calculateDaysOverdue doit être importé ou défini
        const delay = (paidDate.getTime() - dueDate.getTime()) / (1000 * 3600 * 24);

        totalDelayDays += Math.max(0, delay);
        if (delay <= 0) paidOnTime += 1;
      }
    });

    const averageDelayDays = paidInvoices.length > 0 ? totalDelayDays / paidInvoices.length : 0;
    const paymentRatio = invoices.length > 0 ? paidInvoices.length / invoices.length : 0;
    const reliabilityScore = Math.max(0.1, Math.min(0.9, paymentRatio * 0.7 + (1 - averageDelayDays / 30) * 0.3));

    return {
      totalInvoices: invoices.length,
      totalAmountBilled,
      totalAmountPaid,
      paidOnTime,
      averageDelayDays,
      reliabilityScore,
    };
  }

  async updateStats(companyId: string, customerId: string) {
    const stats = await this.calculateStats(companyId, customerId);
    
    // Pour upsert sur ClientStats, l'index composé companyId_clientId est correct
    return this.prisma.clientStats.upsert({
      where: {
        companyId_clientId: {
          companyId,
          clientId: customerId,
        },
      },
      update: {
        totalInvoices: stats.totalInvoices,
        paidOnTime: stats.paidOnTime,
        averageDelayDays: stats.averageDelayDays,
        reliabilityScore: stats.reliabilityScore,
      },
      create: {
        companyId,
        clientId: customerId,
        clientName: (await this.findOne(companyId, customerId)).name,
        totalInvoices: stats.totalInvoices,
        paidOnTime: stats.paidOnTime,
        averageDelayDays: stats.averageDelayDays,
        reliabilityScore: stats.reliabilityScore,
      },
    });
  }
  
  // Méthode manquante pour le controller search
  async search(companyId: string, query: string) {
      return this.findAll(companyId, { search: query, limit: 20, offset: 0 });
  }
  
  // Méthode manquante pour le controller updateCustomerStats (alias)
  async updateCustomerStats(customerId: string) {
      // Note: Cette méthode nécessite l'ID de la compagnie, qui n'est pas passé dans l'appel du contrôleur original.
      // Il faudrait ajuster le contrôleur ou récupérer le client d'abord.
      // Pour éviter l'erreur de compilation, on suppose que l'appelant gère ça ou on récupère le client ici.
      const client = await this.prisma.customer.findUnique({ where: { id: customerId }});
      if(client) {
          return this.updateStats(client.companyId, customerId);
      }
  }
}