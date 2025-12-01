// // backend/src/main.ts
// import { NestFactory } from '@nestjs/core';
// import { ValidationPipe } from '@nestjs/common';
// import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
// import { AppModule } from './app.module';

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule);

//   // Validation globale
//   app.useGlobalPipes(new ValidationPipe({
//     whitelist: true,
//     transform: true,
//   }));

//   // CORS (pour Next.js)
//   app.enableCors({
//     origin: 'http://localhost:3001', // Port Next.js
//     credentials: true,
//   });

//   // Swagger
//   const config = new DocumentBuilder()
//     .setTitle('AfriBiz CFO Suite API')
//     .setDescription('API de prédiction de trésorerie')
//     .setVersion('1.0')
//     .build();
//   const document = SwaggerModule.createDocument(app, config);
//   SwaggerModule.setup('api', app, document);

//   await app.listen(3000);
//   console.log('🚀 Backend NestJS démarré sur http://localhost:3000');
//   console.log('📚 Swagger UI : http://localhost:3000/api');
// }
// bootstrap();






// import { NestFactory } from '@nestjs/core';
// import { AppModule } from './app.module';
// import { ValidationPipe } from '@nestjs/common';
// import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule);

//   // 🚀 1. ACTIVATION DU PRÉFIXE GLOBAL /api
//   // Cela transforme toutes les routes (ex: /auth/login devient /api/auth/login)
//   app.setGlobalPrefix('api');

//   // 2. Activation de la Validation (pour les DTOs)
//   app.useGlobalPipes(new ValidationPipe({
//     whitelist: true, // Retire les champs non déclarés dans le DTO
//     forbidNonWhitelisted: true, // Rejette les requêtes avec des champs inconnus
//     transform: true,
//   }));

//   // 3. Configuration CORS (Pour que le Frontend 3001 puisse parler au Backend 3000)
//   app.enableCors({
//     origin: 'http://localhost:3001', // Ou '*' pour tout autoriser en dev
//     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
//     credentials: true,
//   });

//   // 4. Configuration Swagger (Documentation)
//   const config = new DocumentBuilder()
//     .setTitle('AfriBiz CFO API')
//     .setDescription("Documentation de l'API pour la gestion de trésorerie")
//     .setVersion('1.0')
//     .addBearerAuth() // Ajoute le bouton "Authorize" pour le token JWT
//     .build();
  
//   const document = SwaggerModule.createDocument(app, config);
//   // Swagger sera accessible sur /api (ce qui est cohérent avec le préfixe)
//   SwaggerModule.setup('api', app, document);

//   await app.listen(3000);
//   console.log(`🚀 Backend NestJS démarré sur http://localhost:3000/api`);
// }
// bootstrap();










import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🚀 1. ACTIVATION DU PRÉFIXE GLOBAL /api (C'est la ligne qui manquait !)
  // Maintenant, toutes tes routes commenceront par /api (ex: /api/auth/login)
  app.setGlobalPrefix('api');

  // Validation globale des DTOs
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Retire les champs qui ne sont pas dans le DTO
    transform: true, // Transforme les types automatiquement
  }));

  // Configuration CORS (Pour autoriser ton Frontend)
  app.enableCors({
    origin: ['http://localhost:3001', 'http://localhost:4000'], // J'ai ajouté 4000 au cas où tu changes de port
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  });

  // Configuration Swagger (Documentation)
  const config = new DocumentBuilder()
    .setTitle('AfriBiz CFO Suite API')
    .setDescription('API de prédiction de trésorerie')
    .setVersion('1.0')
    .addBearerAuth() // 🔑 Ajoute le bouton "Authorize" pour tester tes tokens JWT
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Swagger sera accessible sur /api

  await app.listen(3000);
  console.log('🚀 Backend NestJS démarré sur http://localhost:3000/api');
  console.log('📚 Swagger UI : http://localhost:3000/api');
}
bootstrap();