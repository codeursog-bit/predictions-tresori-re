"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcryptjs"));
let AuthService = class AuthService {
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(dto) {
        const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (existingUser) {
            throw new common_1.ConflictException('Cet email est déjà utilisé');
        }
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const result = await this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email: dto.email,
                    password: hashedPassword,
                    name: dto.name,
                    phone: dto.phone,
                },
            });
            const company = await tx.company.create({
                data: {
                    name: dto.companyName,
                    email: dto.companyEmail || dto.email,
                    ownerId: user.id,
                    country: dto.country || 'CI',
                    currency: 'FCFA',
                    plan: 'FREE',
                    maxPredictions: 5,
                    maxUsers: 1,
                },
            });
            const updatedUser = await tx.user.update({
                where: { id: user.id },
                data: { companyId: company.id },
            });
            return { user: updatedUser, company };
        });
        const tokens = await this.generateTokens(result.user.id, result.user.email, result.company.id);
        return {
            user: {
                id: result.user.id,
                email: result.user.email,
                name: result.user.name,
                role: result.user.role,
                companyId: result.company.id,
            },
            company: {
                id: result.company.id,
                name: result.company.name,
                email: result.company.email,
            },
            ...tokens,
        };
    }
    async login(dto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            include: {
                ownedCompanies: {
                    where: { isActive: true },
                    select: { id: true, name: true, plan: true, currency: true, currentBalance: true },
                },
            },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Email ou mot de passe incorrect');
        }
        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Email ou mot de passe incorrect');
        }
        if (!user.isActive) {
            throw new common_1.UnauthorizedException('Votre compte a été désactivé');
        }
        const tokens = await this.generateTokens(user.id, user.email, user.companyId);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken },
        });
        const { password, refreshToken: storedRefreshToken, ...userWithoutSecrets } = user;
        return {
            user: userWithoutSecrets,
            companies: user.ownedCompanies,
            ...tokens,
        };
    }
    async getProfileDetails(userId) {
        const userWithCompanies = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                ownedCompanies: {
                    where: { isActive: true },
                    select: {
                        id: true,
                        name: true,
                        currency: true,
                        currentBalance: true,
                        plan: true,
                    },
                },
            },
        });
        if (!userWithCompanies || !userWithCompanies.isActive) {
            throw new common_1.NotFoundException('Utilisateur non trouvé ou inactif');
        }
        let currentCompany = null;
        if (userWithCompanies.companyId) {
            currentCompany = await this.prisma.company.findUnique({
                where: { id: userWithCompanies.companyId },
                select: {
                    id: true,
                    name: true,
                    currency: true,
                    currentBalance: true,
                    plan: true,
                },
            });
        }
        const { password, refreshToken, resetToken, resetTokenExpiry, ...profile } = userWithCompanies;
        return {
            ...profile,
            currentCompany,
        };
    }
    async generateTokens(userId, email, companyId) {
        const payload = {
            sub: userId,
            email,
            companyId: companyId || null,
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: process.env.JWT_SECRET,
                expiresIn: '15m'
            }),
            this.jwtService.signAsync(payload, {
                secret: process.env.JWT_REFRESH_SECRET,
                expiresIn: '7d'
            }),
        ]);
        return { accessToken, refreshToken };
    }
    async refreshTokens(userId, refreshToken) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user || !user.refreshToken || user.refreshToken !== refreshToken) {
            throw new common_1.UnauthorizedException('Accès refusé: Refresh token invalide');
        }
        const tokens = await this.generateTokens(user.id, user.email, user.companyId);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken }
        });
        return tokens;
    }
    async logout(userId) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: null }
        });
        return { message: 'Déconnexion réussie' };
    }
    async validateUser(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                isActive: true,
                companyId: true,
            },
        });
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('Utilisateur invalide');
        }
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map