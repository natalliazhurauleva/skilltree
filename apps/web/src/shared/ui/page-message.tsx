import type { ReactNode } from 'react';

interface PageMessageProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

/** A message that takes the place of a whole page. */
export function PageMessage({ title, children, action }: PageMessageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
      <p className="mt-2 max-w-sm text-muted">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </main>
  );
}
