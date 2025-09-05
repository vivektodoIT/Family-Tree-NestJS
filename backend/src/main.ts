import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // app.enableCors({ origin: (_origin, cb) => cb(null, true), }); 
  // allow your browser to call the API during dev

  app.enableCors({
    origin: true,                    // allow any origin for now (dev)
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Authorization',
    credentials: true,
  });

  //const port = process.env.PORT || 3000;
  await app.listen(process.env.PORT || 3000);
  // console.log(`API running on http://localhost:${port}`);
}
bootstrap();
