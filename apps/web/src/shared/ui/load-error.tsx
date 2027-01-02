import { Button } from './button';

interface LoadErrorProps {
  title: string;
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}

/** Takes the place of content that could not be loaded. */
export function LoadError({ title, message, isRetrying, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="rounded-2xl border border-line bg-surface px-6 py-12 text-center">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1.5 mb-5 text-sm text-muted">{message}</p>
      <Button variant="secondary" isLoading={isRetrying} onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
