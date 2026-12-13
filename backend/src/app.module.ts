import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validate } from './config/env.validation.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: [
        `../.env.${process.env.NODE_ENV ?? 'development'}`,
        '../.env',
      ],
      validate,
    }),
    PrismaModule,
  ],
})
export class AppModule {}
