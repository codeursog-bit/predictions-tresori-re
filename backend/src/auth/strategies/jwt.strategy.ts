
// 3. JWT STRATEGY - src/auth/strategies/jwt.strategy.ts
// ============================================================================

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    console.log('🔐 JWT Payload:', payload); // Debug
    
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Utilisateur invalide ou inactif');
    }

    // ✅ CRITIQUE : Retourner companyId depuis le payload OU depuis user
    return { 
      userId: payload.sub, 
      email: payload.email, 
      role: user.role,
      companyId: payload.companyId || user.companyId // ✅ Priorité au payload
    };
  }
}
