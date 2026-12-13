import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Security headers
  app.use(helmet());

  // All routes start with /api
  app.setGlobalPrefix('api');

  // Only the origins listed in CORS_ORIGIN (comma-separated) can call the API
  app.enableCors({
    origin: config.getOrThrow<string>('CORS_ORIGIN').split(','),
  });

  // Validates every request body against its DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strips properties not declared in the DTO
      forbidNonWhitelisted: true, // ...and rejects the request with a 400 if there are any
      transform: true, // turns the body into an instance of the DTO
    }),
  );

  // Closes the database connection cleanly when the app stops
  app.enableShutdownHooks();

  await app.listen(config.getOrThrow<number>('PORT'));
}
await bootstrap();
