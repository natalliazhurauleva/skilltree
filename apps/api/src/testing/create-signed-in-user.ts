import type { INestApplication } from '@nestjs/common';
import { SESSION_COOKIE } from '../auth/session-cookie.js';
import { SessionService } from '../auth/session.service.js';
import { PrismaService } from '../database/prisma.service.js';

/** Adds a user with a session directly, without hashing a password or using up the sign-up limit. */
export async function createSignedInUser(
  app: INestApplication,
  name: string,
): Promise<{ id: string; cookie: string }> {
  const { id } = await app.get(PrismaService).user.create({
    data: { name, email: `${name.toLowerCase()}@example.com`, passwordHash: 'unused' },
  });
  const { token } = await app.get(SessionService).create(id);
  return { id, cookie: `${SESSION_COOKIE}=${token}` };
}
