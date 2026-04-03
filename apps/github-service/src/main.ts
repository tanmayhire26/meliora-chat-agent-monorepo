import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'http://localhost:3000',
      'http://localhost:8000',
    ],
  });
  const port = process.env['PORT'] || 3001;
  await app.listen(port);
  Logger.log(
    `🚀 GitHub Service running on: http://localhost:${port}/${globalPrefix}`
  );
}

bootstrap();
