// ============================================================================
// FICHIER 5 : backend/src/auth/guards/jwt-refresh-auth.guard.ts (NOUVEAU)
// ============================================================================

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtRefreshAuthGuard extends AuthGuard('jwt-refresh') {}