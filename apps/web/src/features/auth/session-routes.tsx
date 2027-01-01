import { Navigate, Outlet, useLocation } from 'react-router';
import { z } from 'zod';
import { Button } from '../../shared/ui/button';
import { PageMessage } from '../../shared/ui/page-message';
import { useSession } from './session';

const locationStateSchema = z.object({ from: z.string().startsWith('/') });

/** Pages for signed-in users. Visitors go to sign-in and come back afterwards. */
export function SignedInOnly() {
  const session = useSession();
  const { pathname, search } = useLocation();

  if (session.isPending) return <SessionLoading />;
  if (session.isError) return <SessionError onRetry={() => void session.refetch()} />;
  if (!session.data) return <Navigate to="/sign-in" replace state={{ from: pathname + search }} />;
  return <Outlet />;
}

/** Sign-in and sign-up. Once there is a session, they lead to the page the user wanted. */
export function VisitorsOnly() {
  const session = useSession();
  const state = locationStateSchema.safeParse(useLocation().state);

  if (session.isPending) return <SessionLoading />;
  if (session.isError) return <SessionError onRetry={() => void session.refetch()} />;
  if (session.data) return <Navigate to={state.data?.from ?? '/'} replace />;
  return <Outlet />;
}

function SessionLoading() {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center">
      <span className="sr-only">Loading</span>
      <span className="size-3 animate-pulse rounded-full bg-accent" />
    </div>
  );
}

function SessionError({ onRetry }: { onRetry: () => void }) {
  return (
    <PageMessage
      title="SkillTree is not responding"
      action={<Button onClick={onRetry}>Try again</Button>}
    >
      We could not load your account. Check your connection and try again.
    </PageMessage>
  );
}
