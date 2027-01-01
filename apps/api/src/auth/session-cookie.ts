import type { CookieOptions, Request } from 'express';

export const SESSION_COOKIE = 'skilltree_session';

/** Lax cookies are not sent with cross-site POST requests, which protects against CSRF. */
export function sessionCookieOptions(secure: boolean): CookieOptions {
  return { httpOnly: true, sameSite: 'lax', secure, path: '/' };
}

export function readSessionToken(request: Request): string | null {
  const cookies = request.cookies as Record<string, unknown>;
  const token = cookies[SESSION_COOKIE];
  return typeof token === 'string' && token !== '' ? token : null;
}
