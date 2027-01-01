import type { Server } from 'node:http';
import { jest } from '@jest/globals';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from './database/prisma.service.js';
import { createTestApp } from './testing/create-test-app.js';

describe('API', () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports that it is healthy', async () => {
    const response = await request(app.getHttpServer()).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('reports that the database is not available', async () => {
    jest.spyOn(app.get(PrismaService), '$queryRaw').mockRejectedValueOnce(new Error('down'));

    const response = await request(app.getHttpServer()).get('/api/health');

    expect(response.status).toBe(503);
  });

  it('serves routes only under the /api prefix', async () => {
    const response = await request(app.getHttpServer()).get('/health');

    expect(response.status).toBe(404);
  });

  it('publishes OpenAPI documentation with the validation rules', async () => {
    const response = await request(app.getHttpServer()).get('/api/docs-json');

    expect(response.body).toMatchObject({
      paths: { '/api/auth/sign-up': { post: {} } },
      components: {
        schemas: { SignUpDto: { properties: { password: { minLength: 8, maxLength: 128 } } } },
      },
    });
  });
});
