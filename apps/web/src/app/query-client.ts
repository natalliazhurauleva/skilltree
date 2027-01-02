import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { sessionQuery } from '../features/auth/session';
import { ApiError } from '../shared/api/request';

export function createQueryClient(): QueryClient {
  // A session can end while the app is open. The user then goes to sign-in and back.
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) {
      queryClient.setQueryData(sessionQuery.queryKey, null);
    }
  };
  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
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
  return queryClient;
}
