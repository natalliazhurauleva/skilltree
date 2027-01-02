import { Link, NavLink, Outlet } from 'react-router';
import { useSession, useSignOut } from '../features/auth/session';
import { Button } from '../shared/ui/button';
import { Logo } from '../shared/ui/logo';

export function AppLayout() {
  const { data: user } = useSession();
  const signOut = useSignOut();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line bg-surface px-4 py-2.5 sm:px-6">
        <Link to="/" className="mr-auto rounded-md sm:mr-4">
          <Logo />
        </Link>
        {/* On a phone the links take a row of their own, below the logo. */}
        <nav
          aria-label="Main"
          className="order-last -mx-2 flex w-full sm:order-none sm:mr-auto sm:w-auto"
        >
          <HeaderLink to="/">Roadmaps</HeaderLink>
          <HeaderLink to="/templates">Templates</HeaderLink>
        </nav>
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

function HeaderLink({ to, children }: { to: string; children: string }) {
  return (
    <NavLink
      to={to}
      end
      className="flex h-10 items-center rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:text-ink aria-[current=page]:text-ink"
    >
      {children}
    </NavLink>
  );
}
