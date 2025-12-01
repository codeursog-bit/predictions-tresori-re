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
exports.CompaniesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CompaniesService = class CompaniesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findByUserId(userId) {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException(`Entreprise ${id} introuvable`);
        }
        return company;
    }
    async create(userId, dto) {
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
    async getCurrentBalance(id) {
        const company = await this.findOne(id);
        return {
            balance: company.currentBalance,
            currency: company.currency,
        };
    }
    async updateBalance(id, newBalance) {
        return this.prisma.company.update({
            where: { id },
            data: { currentBalance: newBalance },
        });
    }
};
exports.CompaniesService = CompaniesService;
exports.CompaniesService = CompaniesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CompaniesService);
//# sourceMappingURL=companies.service.js.map