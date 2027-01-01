import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../shared/api/request';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Repeating a request the server has refused would only delay the message.
        retry: (failureCount, error) => {
          const isRefused =
            error instanceof ApiError && error.status !== null && error.status < 500;
          return !isRefused && failureCount < 2;
        },
      },
    },
  });
}
