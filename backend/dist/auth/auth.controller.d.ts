import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto } from './dto/auth.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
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
    refresh(body: RefreshTokenDto, req: any): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(req: any): Promise<{
        message: string;
    }>;
    getProfile(req: any): Promise<Omit<{
        email: string;
        password: string;
        name: string;
        phone: string | null;
        refreshToken: string | null;
        id: string;
        role: string;
        isActive: boolean;
        isVerified: boolean;
        companyId: string | null;
        resetToken: string | null;
        resetTokenExpiry: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }, "password" | "refreshToken" | "resetToken" | "resetTokenExpiry"> & {
        ownedCompanies?: Array<Pick<import(".prisma/client").Company, "id" | "name" | "currency" | "currentBalance" | "plan">>;
        currentCompany?: Pick<import(".prisma/client").Company, "id" | "name" | "currency" | "currentBalance" | "plan"> | null;
    }>;
}
