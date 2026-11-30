import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
    }),
  );

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle("Threadly API")
    .setDescription("The Threadly API description")
    .setVersion("1.0")
    .addBearerAuth({
      type: "http",
      scheme: "bearer",
      bearerFormat: "Firebase ID token",
    })
    .addTag("Threadly")
    .addSecurityRequirements("bearer")
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api", app, documentFactory);

  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 4000, "0.0.0.0");
}
bootstrap();
