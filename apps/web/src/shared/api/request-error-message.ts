import { ApiError } from './request';

/** What to tell the user when a request failed and there is nothing more specific to say. */
export function requestErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.status === null) return 'Could not reach SkillTree. Check your connection.';
    if (error.status === 404) return 'It no longer exists. Reload the page to see what changed.';
  }
  return 'Something went wrong on our side. Try again in a moment.';
}
