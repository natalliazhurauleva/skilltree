import { ApiError } from '../../shared/api/request';

/** What to tell the user when signing in or up did not work. */
export function authErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.status === null) return 'Could not reach SkillTree. Check your connection.';
    if (error.status === 401) return 'Wrong email or password.';
    if (error.status === 409) return 'An account with this email already exists.';
    if (error.status === 429) return 'Too many attempts. Wait a minute and try again.';
  }
  return 'Something went wrong on our side. Try again in a moment.';
}
