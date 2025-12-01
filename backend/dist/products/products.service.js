"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ProductsService = class ProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(companyId, createProductDto) {
        if (createProductDto.sku) {
            const existing = await this.prisma.product.findFirst({
                where: {
                    companyId,
                    sku: createProductDto.sku,
                },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Un produit avec le SKU ${createProductDto.sku} existe déjà`);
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
    async findAll(companyId, paginationQuery) {
        const { limit, offset, search } = paginationQuery;
        const whereClause = {
            companyId,
            isActive: true,
        };
        if (search) {
            whereClause.OR = [
                { name: { contains: search } },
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
    async findOne(companyId, id) {
        const product = await this.prisma.product.findFirst({
            where: {
                id,
                companyId,
                isActive: true,
            },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Produit introuvable.`);
        }
        return product;
    }
    async update(companyId, id, updateProductDto) {
        await this.findOne(companyId, id);
        if (updateProductDto.sku) {
            const existing = await this.prisma.product.findFirst({
                where: {
                    companyId,
                    sku: updateProductDto.sku,
                    id: { not: id },
                },
            });
            if (existing) {
                throw new common_1.BadRequestException(`Un autre produit avec ce SKU existe déjà.`);
            }
        }
        return this.prisma.product.update({
            where: { id },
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
    async remove(companyId, id) {
        await this.findOne(companyId, id);
        try {
            return await this.prisma.product.delete({
                where: { id },
            });
        }
        catch (e) {
            throw new common_1.BadRequestException(`Impossible de supprimer le produit (ID: ${id}). Il est peut-être lié à des factures existantes. Erreur: ${e.message}`);
        }
    }
    async updateStock(companyId, id, quantityChange) {
        await this.findOne(companyId, id);
        return this.prisma.product.update({
            where: { id },
            data: {
                stockQuantity: { increment: quantityChange },
            },
        });
    }
    async search(companyId, query) {
        return this.findAll(companyId, { search: query, limit: 20, offset: 0 });
    }
    async findLowStock(companyId) {
        return this.prisma.product.findMany({
            where: {
                companyId,
                isActive: true,
                stockQuantity: { lte: 10 }
            }
        });
    }
    async adjustStock(companyId, id, quantity, operation) {
        const change = operation === 'add' ? quantity : -quantity;
        return this.updateStock(companyId, id, change);
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map