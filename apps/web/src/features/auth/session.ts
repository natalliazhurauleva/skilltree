import {
  signInSchema,
  signUpSchema,
  userSchema,
  type SignInInput,
  type SignUpInput,
  type User,
} from '@skilltree/domain';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { ApiError, request } from '../../shared/api/request';

/** The signed-in user, or `null` for a visitor. */
export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: async (): Promise<User | null> => {
    try {
      return await request('/auth/me', { schema: userSchema });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  staleTime: 5 * 60 * 1000,
});

export function useSession() {
  return useQuery(sessionQuery);
}

/** Starts from an empty cache, so nothing from a previous user is ever shown. */
function useStartSession() {
  const queryClient = useQueryClient();
  return (user: User | null) => {
    queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== 'session' });
    queryClient.setQueryData(sessionQuery.queryKey, user);
  };
}

export function useSignUp() {
  return useMutation({
    mutationFn: (input: SignUpInput) =>
      request('/auth/sign-up', {
        method: 'POST',
        body: signUpSchema.parse(input),
        schema: userSchema,
      }),
    onSuccess: useStartSession(),
  });
}

export function useSignIn() {
  return useMutation({
    mutationFn: (input: SignInInput) =>
      request('/auth/sign-in', {
        method: 'POST',
        body: signInSchema.parse(input),
        schema: userSchema,
      }),
    onSuccess: useStartSession(),
  });
}

export function useSignOut() {
  const startSession = useStartSession();
  return useMutation({
    mutationFn: () => request('/auth/sign-out', { method: 'POST', schema: z.undefined() }),
    onSuccess: () => {
      startSession(null);
    },
  });
}
