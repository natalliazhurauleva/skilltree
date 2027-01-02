import type { ReactNode } from 'react';

const gridClasses = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

export function CardGrid({ children }: { children: ReactNode }) {
  return <ul className={gridClasses}>{children}</ul>;
}

export function CardGridLoading() {
  return (
    <div role="status" className={gridClasses}>
      <span className="sr-only">Loading</span>
      {[1, 2, 3].map((card) => (
        <div key={card} className="h-48 animate-pulse rounded-2xl border border-line bg-surface" />
      ))}
    </div>
  );
}
