import { Link, Outlet } from 'react-router';
import { useSession, useSignOut } from '../features/auth/session';
import { Button } from '../shared/ui/button';
import { Logo } from '../shared/ui/logo';

export function AppLayout() {
  const { data: user } = useSession();
  const signOut = useSignOut();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-4 border-b border-line bg-surface px-4 py-2.5 sm:px-6">
        <Link to="/" className="mr-auto rounded-md">
          <Logo />
        </Link>
        <span className="hidden max-w-48 truncate text-sm text-muted sm:block">{user?.name}</span>
        <Button
          variant="secondary"
          isLoading={signOut.isPending}
          onClick={() => {
            signOut.mutate();
          }}
        >
          Sign out
        </Button>
      </header>
      {signOut.isError && (
        <p role="alert" className="bg-danger/10 px-4 py-2 text-center text-sm">
          You are still signed in. Check your connection and try again.
        </p>
      )}
      <main className="flex-1 px-4 py-10 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
