import { createParamDecorator, SetMetadata, type CustomDecorator } from '@nestjs/common';
import type { User } from '@skilltree/domain';
import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user: User;
}

export const IS_PUBLIC = 'isPublic';

/** Opens a route to everyone. All other routes need a session. */
export const Public = (): CustomDecorator => SetMetadata(IS_PUBLIC, true);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context): User => context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
