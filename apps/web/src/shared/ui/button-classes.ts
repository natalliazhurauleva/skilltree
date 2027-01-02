const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  secondary: 'border border-line bg-surface hover:border-control',
  danger: 'bg-danger text-on-accent hover:opacity-90',
};

export type ButtonVariant = keyof typeof variants;

/** Shared by buttons and by links that look like buttons. */
export function buttonClasses(variant: ButtonVariant): string {
  return `inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors ${variants[variant]}`;
}
