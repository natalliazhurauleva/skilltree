import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import type { SignInInput, SignUpInput, User } from '@skilltree/domain';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { hashPassword, verifyPassword } from './password.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async signUp({ name, email, password }: SignUpInput): Promise<User> {
    const passwordHash = await hashPassword(password);
    try {
      return await this.prisma.user.create({
        data: { name, email, passwordHash },
        select: { id: true, name: true, email: true },
      });
    } catch (error) {
      // The unique index decides, so two sign-ups at the same moment cannot both succeed.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  async signIn({ email, password }: SignInInput): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Spend the same time as for a real account, so timing does not reveal who has one.
      await hashPassword(password);
      throw new UnauthorizedException('Wrong email or password');
    }
    if (!(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return { id: user.id, name: user.name, email: user.email };
  }
}
