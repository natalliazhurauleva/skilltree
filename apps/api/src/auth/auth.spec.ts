import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../database/prisma.service.js';
import { createTestApp } from '../testing/create-test-app.js';

const ada = { name: 'Ada', email: 'ada@example.com', password: 'correct horse' };
const credentials = { email: ada.email, password: ada.password };

describe('authentication', () => {
  let app: INestApplication<Server>;
  let prisma: PrismaService;

  // A new app for each test, so the request limit starts from zero.
  beforeEach(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    await prisma.user.deleteMany();
  });

  afterEach(async () => {
    await app.close();
  });

  const post = (path: string, body: object) =>
    request(app.getHttpServer()).post(`/api/auth/${path}`).send(body);

  /** Signs Ada up and returns her session cookie. */
  async function signUp(): Promise<string> {
    const response = await post('sign-up', ada);
    expect(response.status).toBe(201);
    return response.get('Set-Cookie')?.[0] ?? '';
  }

  const me = (cookie: string) =>
    request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookie);

  describe('sign-up', () => {
    it('creates an account and signs the user in', async () => {
      const response = await post('sign-up', { ...ada, email: ' Ada@Example.com ' });
      const cookie = response.get('Set-Cookie')?.[0] ?? '';

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: expect.any(String) as string,
        name: 'Ada',
        email: 'ada@example.com',
      });
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('SameSite=Lax');
      expect((await me(cookie)).body).toEqual(response.body);
    });

    it('stores neither the password nor the session token', async () => {
      const cookie = await signUp();
      const token = /skilltree_session=([^;]+)/.exec(cookie)?.[1] ?? 'missing';

      const stored = JSON.stringify(
        await prisma.user.findUniqueOrThrow({
          where: { email: ada.email },
          include: { sessions: true },
        }),
      );

      expect(stored).not.toContain(ada.password);
      expect(stored).not.toContain(token);
    });

    it('rejects an email that is already in use, in any letter case', async () => {
      await signUp();

      const response = await post('sign-up', { ...ada, email: 'ADA@example.com' });

      expect(response.status).toBe(409);
      expect(response.get('Set-Cookie')).toBeUndefined();
    });

    it('creates one account when the form is sent twice at once', async () => {
      const responses = await Promise.all([post('sign-up', ada), post('sign-up', ada)]);

      expect(responses.map(({ status }) => status).sort()).toEqual([201, 409]);
      expect(await prisma.user.count()).toBe(1);
    });

    it('rejects invalid data and names the field', async () => {
      const response = await post('sign-up', { ...ada, password: 'short' });

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ errors: [{ path: ['password'] }] });
    });
  });

  describe('sign-in', () => {
    it('starts a session with the right password', async () => {
      await signUp();

      const response = await post('sign-in', credentials);

      expect(response.status).toBe(200);
      expect((await me(response.get('Set-Cookie')?.[0] ?? '')).status).toBe(200);
    });

    it('answers the same for a wrong password and an unknown email', async () => {
      await signUp();

      const wrongPassword = await post('sign-in', { ...credentials, password: 'wrong' });
      const unknownEmail = await post('sign-in', { ...credentials, email: 'eve@example.com' });

      expect(wrongPassword.status).toBe(401);
      expect(unknownEmail.status).toBe(401);
      expect(unknownEmail.body).toEqual(wrongPassword.body);
    });

    it('blocks an address after ten attempts in a minute', async () => {
      const statuses: number[] = [];
      for (let attempt = 0; attempt < 11; attempt++) {
        statuses.push((await post('sign-in', { email: 'not an email' })).status);
      }

      expect(statuses.slice(0, 10)).toEqual(Array<number>(10).fill(400));
      expect(statuses[10]).toBe(429);
    });
  });

  describe('session', () => {
    it.each(['', 'skilltree_session=made-up'])('rejects the cookie "%s"', async (cookie) => {
      expect((await me(cookie)).status).toBe(401);
    });

    it('stops working when it expires', async () => {
      const cookie = await signUp();
      await prisma.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });

      expect((await me(cookie)).status).toBe(401);
    });

    it('cannot be used again after signing out', async () => {
      const cookie = await signUp();

      const signOut = await request(app.getHttpServer())
        .post('/api/auth/sign-out')
        .set('Cookie', cookie);

      expect(signOut.status).toBe(204);
      expect(signOut.get('Set-Cookie')?.[0]).toContain('skilltree_session=;');
      expect((await me(cookie)).status).toBe(401);
    });
  });
});
