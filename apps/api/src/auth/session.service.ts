import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { User } from '@skilltree/domain';
import { PrismaService } from '../database/prisma.service.js';

const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

export interface NewSession {
  token: string;
  expiresAt: Date;
}

/** The token is random and long, so a fast hash is enough to protect it. */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string): Promise<NewSession> {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
    await this.prisma.$transaction([
      this.prisma.session.deleteMany({ where: { userId, expiresAt: { lte: new Date() } } }),
      this.prisma.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt } }),
    ]);
    return { token, expiresAt };
  }

  async findUser(token: string): Promise<User | null> {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
      select: { user: { select: { id: true, name: true, email: true } } },
    });
    return session?.user ?? null;
  }

  async revoke(token: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
}
