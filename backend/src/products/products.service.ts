import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: string, createProductDto: CreateProductDto) {
    if (createProductDto.sku) {
      const existing = await this.prisma.product.findFirst({
        where: {
          companyId,
          sku: createProductDto.sku,
        },
      });

      if (existing) {
        throw new BadRequestException(`Un produit avec le SKU ${createProductDto.sku} existe déjà`);
      }
    }

    return this.prisma.product.create({
      data: {
        companyId,
        sku: createProductDto.sku,
        name: createProductDto.name,
        description: createProductDto.description,
        category: createProductDto.category,
        purchasePrice: Number(createProductDto.purchasePrice),
        sellingPrice: Number(createProductDto.sellingPrice),
        stockQuantity: createProductDto.stockQuantity,
        minStockLevel: createProductDto.minStockLevel,
        isActive: createProductDto.isActive,
      },
    });
  }

  async findAll(companyId: string, paginationQuery: PaginationQueryDto) {
    const { limit, offset, search } = paginationQuery;

    const whereClause: any = {
      companyId,
      isActive: true,
    };

    if (search) {
      whereClause.OR = [
        { name: { contains: search } }, // Retrait de mode: insensitive pour compatibilité SQLite
        { sku: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const products = await this.prisma.product.findMany({
      where: whereClause,
      take: limit,
      skip: offset,
      orderBy: { name: 'asc' },
    });

    const total = await this.prisma.product.count({ where: whereClause });

    return { products, total };
  }

  // CORRECTION 2: Ajout du filtre isActive: true pour s'assurer que l'on trouve que les produits actifs.
  async findOne(companyId: string, id: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        id,
        companyId,
        isActive: true, // <-- Ajout du filtre
      },
    });

    if (!product) {
      throw new NotFoundException(`Produit introuvable.`);
    }

    return product;
  }

  async update(companyId: string, id: string, updateProductDto: UpdateProductDto) {
    // 1. Vérification de sécurité (le produit appartient-il à l'entreprise ?)
    // findOne vérifie maintenant si le produit est actif
    await this.findOne(companyId, id); 

    // 2. Vérification unicité SKU si modifié
    if (updateProductDto.sku) {
      const existing = await this.prisma.product.findFirst({
        where: {
          companyId,
          sku: updateProductDto.sku,
          id: { not: id },
        },
      });

      if (existing) {
        throw new BadRequestException(`Un autre produit avec ce SKU existe déjà.`);
      }
    }

    // 3. Mise à jour via ID unique
    return this.prisma.product.update({
      where: { id }, // On utilise juste l'ID car on a vérifié l'appartenance juste avant
      data: {
        name: updateProductDto.name,
        sku: updateProductDto.sku,
        description: updateProductDto.description,
        category: updateProductDto.category,
        purchasePrice: updateProductDto.purchasePrice ? Number(updateProductDto.purchasePrice) : undefined,
        sellingPrice: updateProductDto.sellingPrice ? Number(updateProductDto.sellingPrice) : undefined,
        stockQuantity: updateProductDto.stockQuantity,
        minStockLevel: updateProductDto.minStockLevel,
        isActive: updateProductDto.isActive,
      },
    });
  }

  // CORRECTION 1: Changement de 'update' (soft delete) à 'delete' (hard delete)
  async remove(companyId: string, id: string) {
    await this.findOne(companyId, id); // Vérif sécurité

    try {
        return await this.prisma.product.delete({
            where: { id },
        });
    } catch (e) {
        // En cas de contrainte de clé étrangère (si le produit est facturé)
        throw new BadRequestException(`Impossible de supprimer le produit (ID: ${id}). Il est peut-être lié à des factures existantes. Erreur: ${e.message}`);
    }
  }

  async updateStock(companyId: string, id: string, quantityChange: number) {
    await this.findOne(companyId, id); // Vérif sécurité

    return this.prisma.product.update({
      where: { id },
      data: {
        stockQuantity: { increment: quantityChange },
      },
    });
  }
  
  // Méthode manquante demandée par le controller
  async search(companyId: string, query: string) {
      return this.findAll(companyId, { search: query, limit: 20, offset: 0 });
  }
  
  // Méthode manquante demandée par le controller
  async findLowStock(companyId: string) {
      // Logique simple : quantité <= niveau min (ou 10 par défaut)
      return this.prisma.product.findMany({
          where: {
              companyId,
              isActive: true,
              stockQuantity: { lte: 10 } // Simplifié pour SQLite/Prisma limitation
          }
      });
  }
  
  // Méthode manquante pour le patch stock
  async adjustStock(companyId: string, id: string, quantity: number, operation: 'add' | 'subtract') {
      const change = operation === 'add' ? quantity : -quantity;
      return this.updateStock(companyId, id, change);
  }
}