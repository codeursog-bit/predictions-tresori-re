// ============================================================================
// backend/src/companies/companies.service.ts - MODIFIÉ
// ============================================================================

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  // Trouver toutes les entreprises d'un user
  async findByUserId(userId: string) {
    return this.prisma.company.findMany({
      where: { 
        ownerId: userId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        currentBalance: true,
        currency: true,
        country: true,
        plan: true,
        planExpiry: true,
        maxPredictions: true,
        maxUsers: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Trouver une entreprise par ID
  async findOne(id: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: {
        owner: {
          select: { 
            id: true, 
            name: true, 
            email: true,
            role: true,
          },
        },
      },
    });

    if (!company) {
      throw new NotFoundException(`Entreprise ${id} introuvable`);
    }

    return company;
  }

  // Créer une nouvelle entreprise
  async create(userId: string, dto: CreateCompanyDto) {
    return this.prisma.company.create({
      data: {
        name: dto.name,
        email: dto.email || `contact@${dto.name.toLowerCase().replace(/\s+/g, '-')}.com`,
        ownerId: userId,
        country: dto.country || 'CI',
        currency: dto.currency || 'FCFA',
        plan: 'FREE',
        maxPredictions: 5,
        maxUsers: 1,
      },
    });
  }

  // Solde actuel
  async getCurrentBalance(id: string) {
    const company = await this.findOne(id);

    return {
      balance: company.currentBalance,
      currency: company.currency,
    };
  }

  // Mettre à jour le solde
  async updateBalance(id: string, newBalance: number) {
    return this.prisma.company.update({
      where: { id },
      data: { currentBalance: newBalance },
    });
  }
}
