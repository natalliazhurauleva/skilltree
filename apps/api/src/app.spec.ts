import type { Server } from 'node:http';
import { jest } from '@jest/globals';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { PrismaService } from './database/prisma.service.js';

describe('API', () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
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
});
