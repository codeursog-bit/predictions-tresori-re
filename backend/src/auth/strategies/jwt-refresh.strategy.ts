// ============================================================================
// FICHIER 3 : backend/src/auth/strategies/jwt-refresh.strategy.ts (NOUVEAU)
// ============================================================================

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      secretOrKey: process.env.JWT_REFRESH_SECRET,
      passReqToCallback: true,
    });
  }

  async validate(req: any, payload: any) {
    const refreshToken = req.body.refreshToken;
    
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Utilisateur invalide ou inactif');
    }

    if (!user.refreshToken || user.refreshToken !== refreshToken) {
      throw new UnauthorizedException('Refresh token invalide');
    }

    return { 
      userId: payload.sub, 
      email: payload.email,
      refreshToken: refreshToken 
    };
  }
}