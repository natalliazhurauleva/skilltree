import { z } from 'zod';

export class ApiError extends Error {
  override readonly name = 'ApiError';

  constructor(
    /** HTTP status, or `null` if the server could not be reached. */
    readonly status: number | null,
    message: string,
  ) {
    super(message);
  }
}

const errorBodySchema = z.object({ message: z.string() });

interface RequestOptions<T> {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Checks the response, so that a changed API fails here and not deep inside a component. */
  schema: z.ZodType<T>;
}

export async function request<T>(
  path: string,
  { method = 'GET', body, schema }: RequestOptions<T>,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      ...(body !== undefined && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new ApiError(null, 'The server could not be reached');
  }

  const text = await response.text();
  if (!response.ok) throw new ApiError(response.status, readErrorMessage(text));
  return schema.parse(text === '' ? undefined : JSON.parse(text));
}

function readErrorMessage(text: string): string {
  try {
    return errorBodySchema.parse(JSON.parse(text)).message;
  } catch {
    return 'The server returned an unexpected error';
  }
}
