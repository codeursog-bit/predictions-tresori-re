import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { User, Company } from '@prisma/client';
type UserProfile = Omit<User, 'password' | 'refreshToken' | 'resetToken' | 'resetTokenExpiry'> & {
    ownedCompanies?: Array<Pick<Company, 'id' | 'name' | 'currency' | 'currentBalance' | 'plan'>>;
    currentCompany?: Pick<Company, 'id' | 'name' | 'currency' | 'currentBalance' | 'plan'> | null;
};
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
            companyId: string;
        };
        company: {
            id: string;
            name: string;
            email: string;
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            ownedCompanies: {
                name: string;
                id: string;
                currentBalance: number;
                currency: string;
                plan: string;
            }[];
            email: string;
            name: string;
            phone: string | null;
            id: string;
            role: string;
            isActive: boolean;
            isVerified: boolean;
            companyId: string | null;
            resetToken: string | null;
            resetTokenExpiry: Date | null;
            createdAt: Date;
            updatedAt: Date;
        };
        companies: {
            name: string;
            id: string;
            currentBalance: number;
            currency: string;
            plan: string;
        }[];
    }>;
    getProfileDetails(userId: string): Promise<UserProfile>;
    private generateTokens;
    refreshTokens(userId: string, refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(userId: string): Promise<{
        message: string;
    }>;
    validateUser(userId: string): Promise<{
        email: string;
        name: string;
        id: string;
        role: string;
        isActive: boolean;
        companyId: string;
    }>;
}
export {};
