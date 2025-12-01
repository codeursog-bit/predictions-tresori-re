// import { 
//   Injectable, 
//   UnauthorizedException, 
//   ConflictException, 
//   NotFoundException 
// } from '@nestjs/common';
// import { JwtService } from '@nestjs/jwt';
// import { PrismaService } from '../prisma/prisma.service';
// import * as bcrypt from 'bcryptjs';
// import { RegisterDto, LoginDto } from './dto/auth.dto';
// import { User, Company } from '@prisma/client';

// // Type de retour du profil utilisateur (pour éviter d'exposer les secrets)
// type UserProfile = Omit<User, 'password' | 'refreshToken' | 'resetToken' | 'resetTokenExpiry'> & {
//   companies: Array<Pick<Company, 'id' | 'name' | 'currency' | 'currentBalance' | 'plan'>>;
// };

// @Injectable()
// export class AuthService {
//   constructor(
//     private prisma: PrismaService,
//     private jwtService: JwtService,
//   ) {}

//   // ========================================================================
//   // INSCRIPTION
//   // ========================================================================

//   async register(dto: RegisterDto) {
//     const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
//     if (existingUser) {
//       throw new ConflictException('Cet email est déjà utilisé');
//     }

//     const hashedPassword = await bcrypt.hash(dto.password, 10);

//     const result = await this.prisma.$transaction(async (tx) => {
//       // 1. Création de l'utilisateur
//       const user = await tx.user.create({
//         data: {
//           email: dto.email,
//           password: hashedPassword,
//           name: dto.name,
//           phone: dto.phone,
//         },
//       });

//       // 2. Création de l'entreprise initiale
//       const company = await tx.company.create({
//         data: {
//           name: dto.companyName,
//           email: dto.email, 
//           ownerId: user.id,
//           country: dto.country || 'CI',
//           currency: 'FCFA',
//           plan: 'FREE',
//           maxPredictions: 5,
//           maxUsers: 1,
//         },
//       });

//       return { user, company };
//     });

//     const tokens = await this.generateTokens(result.user.id, result.user.email);

//     return {
//       user: {
//         id: result.user.id,
//         email: result.user.email,
//         name: result.user.name,
//         role: result.user.role,
//       },
//       company: {
//         id: result.company.id,
//         name: result.company.name,
//       },
//       ...tokens,
//     };
//   }

//   // ========================================================================
//   // CONNEXION
//   // ========================================================================

//   async login(dto: LoginDto) {
//     const user = await this.prisma.user.findUnique({
//       where: { email: dto.email },
//       // Inclut les entreprises actives pour le dashboard
//       include: {
//         companies: {
//           where: { isActive: true },
//           select: { id: true, name: true, plan: true, currency: true, currentBalance: true },
//         },
//       },
//     });

//     if (!user) {
//       throw new UnauthorizedException('Email ou mot de passe incorrect');
//     }
//     const isPasswordValid = await bcrypt.compare(dto.password, user.password);

//     if (!isPasswordValid) {
//       throw new UnauthorizedException('Email ou mot de passe incorrect');
//     }
//     if (!user.isActive) {
//       throw new UnauthorizedException('Votre compte a été désactivé');
//     }

//     const tokens = await this.generateTokens(user.id, user.email);

//     // Stocke le refresh token dans la BDD pour la validité
//     await this.prisma.user.update({
//       where: { id: user.id },
//       data: { refreshToken: tokens.refreshToken },
//     });
    
//     // Déstructure pour retirer les secrets
//     const { password, refreshToken: storedRefreshToken, ...userWithoutSecrets } = user;

//     return {
//       user: userWithoutSecrets,
//       companies: user.companies,
//       ...tokens,
//     };
//   }

//   // ========================================================================
//   // OBTENIR PROFIL COMPLET (Le correctif pour le contrôleur)
//   // ========================================================================

//   async getProfileDetails(userId: string): Promise<UserProfile> {
//     // Récupère l'utilisateur et ses entreprises actives
//     const userWithCompanies = await this.prisma.user.findUnique({
//       where: { id: userId },
//       include: {
//         companies: {
//           where: { isActive: true }, 
//           select: {
//             id: true,
//             name: true,
//             currency: true,
//             currentBalance: true,
//             plan: true,
//           },
//         },
//       },
//     });

//     if (!userWithCompanies || !userWithCompanies.isActive) {
//       throw new NotFoundException('Utilisateur non trouvé ou inactif');
//     }

//     // Retirer les champs sensibles avant de renvoyer le profil
//     const { password, refreshToken, resetToken, resetTokenExpiry, ...profile } = userWithCompanies;

//     return profile as UserProfile;
//   }
  
//   // ========================================================================
//   // GESTION DES TOKENS JWT
//   // ========================================================================

//   /**
//    * Génère l'accessToken et le refreshToken pour un utilisateur.
//    */
//   private async generateTokens(userId: string, email: string) {
//     const payload = { sub: userId, email };
//     const [accessToken, refreshToken] = await Promise.all([
//       // Access Token (court)
//       this.jwtService.signAsync(payload, { secret: process.env.JWT_SECRET, expiresIn: '15m' }),
//       // Refresh Token (long)
//       this.jwtService.signAsync(payload, { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' }),
//     ]);

//     return { accessToken, refreshToken };
//   }

//   /**
//    * Renouvelle les tokens à l'aide du refreshToken.
//    */
//   async refreshTokens(userId: string, refreshToken: string) {
//     const user = await this.prisma.user.findUnique({ where: { id: userId } });
    
//     // Vérifie l'existence de l'utilisateur et la concordance du token
//     if (!user || !user.refreshToken || user.refreshToken !== refreshToken) {
//       throw new UnauthorizedException('Accès refusé: Refresh token invalide');
//     }

//     const tokens = await this.generateTokens(user.id, user.email);
    
//     // Met à jour le nouveau refreshToken dans la BDD
//     await this.prisma.user.update({ where: { id: user.id }, data: { refreshToken: tokens.refreshToken } });
    
//     return tokens;
//   }

//   /**
//    * Invalide le refreshToken lors de la déconnexion.
//    */
//   async logout(userId: string) {
//     await this.prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
//     return { message: 'Déconnexion réussie' };
//   }

//   /**
//    * Vérifie la validité de l'utilisateur pour le Guard JWT.
//    */
//   async validateUser(userId: string) {
//     const user = await this.prisma.user.findUnique({
//       where: { id: userId },
//       select: { id: true, email: true, name: true, role: true, isActive: true },
//     });
//     // Vérifie que l'utilisateur existe et qu'il est actif
//     if (!user || !user.isActive) {
//       throw new UnauthorizedException('Utilisateur invalide');
//     }
//     return user;
//   }
// }

import { 
  Injectable, 
  UnauthorizedException, 
  ConflictException, 
  NotFoundException 
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { User, Company } from '@prisma/client';

// ✅ Type de retour du profil utilisateur (corrigé)
type UserProfile = Omit<User, 'password' | 'refreshToken' | 'resetToken' | 'resetTokenExpiry'> & {
  ownedCompanies?: Array<Pick<Company, 'id' | 'name' | 'currency' | 'currentBalance' | 'plan'>>;
  currentCompany?: Pick<Company, 'id' | 'name' | 'currency' | 'currentBalance' | 'plan'> | null;
};

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // ========================================================================
  // INSCRIPTION
  // ========================================================================

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Création de l'utilisateur
      const user = await tx.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          name: dto.name,
          phone: dto.phone,
        },
      });

      // 2. Création de l'entreprise initiale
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

      // 3. ✅ Mettre à jour l'utilisateur avec le companyId
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { companyId: company.id },
      });

      return { user: updatedUser, company };
    });

    // ✅ Générer tokens avec companyId
    const tokens = await this.generateTokens(
      result.user.id, 
      result.user.email, 
      result.company.id
    );

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        companyId: result.company.id, // ✅ Ajouter companyId
      },
      company: {
        id: result.company.id,
        name: result.company.name,
        email: result.company.email,
      },
      ...tokens,
    };
  }

  // ========================================================================
  // CONNEXION
  // ========================================================================

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      // ✅ CORRECTION : Inclure les entreprises possédées
      include: {
        ownedCompanies: {
          where: { isActive: true },
          select: { id: true, name: true, plan: true, currency: true, currentBalance: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    
    if (!user.isActive) {
      throw new UnauthorizedException('Votre compte a été désactivé');
    }

    // ✅ Générer tokens avec companyId
    const tokens = await this.generateTokens(user.id, user.email, user.companyId);

    // Stocke le refresh token dans la BDD
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });
    
    // Déstructure pour retirer les secrets
    const { password, refreshToken: storedRefreshToken, ...userWithoutSecrets } = user;

    return {
      user: userWithoutSecrets,
      companies: user.ownedCompanies, // ✅ Utiliser ownedCompanies
      ...tokens,
    };
  }

  // ========================================================================
  // OBTENIR PROFIL COMPLET
  // ========================================================================

  async getProfileDetails(userId: string): Promise<UserProfile> {
    const userWithCompanies = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        // ✅ CORRECTION : Utiliser ownedCompanies au lieu de companies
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
      throw new NotFoundException('Utilisateur non trouvé ou inactif');
    }

    // ✅ Récupérer l'entreprise actuelle (celle liée par companyId)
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

    // Retirer les champs sensibles
    const { password, refreshToken, resetToken, resetTokenExpiry, ...profile } = userWithCompanies;

    return {
      ...profile,
      currentCompany, // ✅ Entreprise actuelle de l'utilisateur
    } as UserProfile;
  }
  
  // ========================================================================
  // GESTION DES TOKENS JWT
  // ========================================================================

  /**
   * ✅ Génère l'accessToken et le refreshToken avec companyId
   */
  private async generateTokens(userId: string, email: string, companyId?: string | null) {
    const payload = { 
      sub: userId, 
      email,
      companyId: companyId || null, // ✅ Ajouter companyId au payload
    };
    
    const [accessToken, refreshToken] = await Promise.all([
      // Access Token (court)
      this.jwtService.signAsync(payload, { 
        secret: process.env.JWT_SECRET, 
        expiresIn: '15m' 
      }),
      // Refresh Token (long)
      this.jwtService.signAsync(payload, { 
        secret: process.env.JWT_REFRESH_SECRET, 
        expiresIn: '7d' 
      }),
    ]);

    return { accessToken, refreshToken };
  }

  /**
   * Renouvelle les tokens à l'aide du refreshToken.
   */
  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    
    if (!user || !user.refreshToken || user.refreshToken !== refreshToken) {
      throw new UnauthorizedException('Accès refusé: Refresh token invalide');
    }

    // ✅ Inclure companyId lors du renouvellement
    const tokens = await this.generateTokens(user.id, user.email, user.companyId);
    
    await this.prisma.user.update({ 
      where: { id: user.id }, 
      data: { refreshToken: tokens.refreshToken } 
    });
    
    return tokens;
  }

  /**
   * Invalide le refreshToken lors de la déconnexion.
   */
  async logout(userId: string) {
    await this.prisma.user.update({ 
      where: { id: userId }, 
      data: { refreshToken: null } 
    });
    return { message: 'Déconnexion réussie' };
  }

  /**
=
   */
  async validateUser(userId: string) {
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
      throw new UnauthorizedException('Utilisateur invalide');
    }
    
    return user;
  }
}