import type { INestApplication } from '@nestjs/common';

/** Settings shared by the running server and the HTTP tests. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
}
