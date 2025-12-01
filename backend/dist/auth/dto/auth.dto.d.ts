export declare class RegisterDto {
    email: string;
    password: string;
    name: string;
    phone?: string;
    companyName: string;
    companyEmail?: string;
    country?: string;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
