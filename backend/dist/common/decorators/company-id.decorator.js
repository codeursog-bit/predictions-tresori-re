"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompanyId = void 0;
const common_1 = require("@nestjs/common");
exports.CompanyId = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    console.log('🔍 Request user:', request.user);
    if (request.user?.companyId) {
        console.log('✅ CompanyId trouvé:', request.user.companyId);
        return request.user.companyId;
    }
    const headerCompanyId = request.headers['x-company-id'];
    if (headerCompanyId) {
        console.log('✅ CompanyId depuis header:', headerCompanyId);
        return headerCompanyId;
    }
    console.error('❌ CompanyId introuvable dans request.user:', request.user);
    throw new common_1.UnauthorizedException('CompanyId manquant. Veuillez vous reconnecter pour obtenir un nouveau token.');
});
//# sourceMappingURL=company-id.decorator.js.map