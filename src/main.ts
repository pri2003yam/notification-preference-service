import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

/**
 * Application Bootstrap
 * 
 * Entry point for the NestJS application.
 * Configures global validation pipe for DTO validation.
 */
async function bootstrap() {
  // Create NestJS application instance
  const app = await NestFactory.create(AppModule);
  
  // Enable global validation pipe
  // - transform: true = auto-transform payloads to DTO class instances
  // - Validates all incoming requests against DTO decorators
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  
  await app.listen(3000);
  console.log('\n✅ Application is running on: http://localhost:3000\n');
}

bootstrap();




