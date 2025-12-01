"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
    }));
    app.enableCors({
        origin: ['http://localhost:3001', 'http://localhost:4000'],
        credentials: true,
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    });
    const config = new swagger_1.DocumentBuilder()
        .setTitle('AfriBiz CFO Suite API')
        .setDescription('API de prédiction de trésorerie')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api', app, document);
    await app.listen(3000);
    console.log('🚀 Backend NestJS démarré sur http://localhost:3000/api');
    console.log('📚 Swagger UI : http://localhost:3000/api');
}
bootstrap();
//# sourceMappingURL=main.js.map