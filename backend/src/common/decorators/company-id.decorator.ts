
// ============================================================================
// 4. COMPANY ID DECORATOR - src/common/decorators/company-id.decorator.ts
// ============================================================================

import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

export const CompanyId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    
    console.log('🔍 Request user:', request.user); // ✅ Debug
    
    // Option 1: Depuis JWT (user.companyId)
    if (request.user?.companyId) {
      console.log('✅ CompanyId trouvé:', request.user.companyId);
      return request.user.companyId;
    }
    
    // Option 2: Depuis header personnalisé (dev uniquement)
    const headerCompanyId = request.headers['x-company-id'];
    if (headerCompanyId) {
      console.log('✅ CompanyId depuis header:', headerCompanyId);
      return headerCompanyId;
    }
    
    console.error('❌ CompanyId introuvable dans request.user:', request.user);
    throw new UnauthorizedException(
      'CompanyId manquant. Veuillez vous reconnecter pour obtenir un nouveau token.'
    );
  },
);

