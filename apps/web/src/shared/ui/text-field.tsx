import type { ComponentProps, ReactNode } from 'react';
import { controlClasses, Field, type FieldProps } from './field';

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'id'>, FieldProps {
  /** A control shown inside the field, on the right. */
  action?: ReactNode;
}

export function TextField({ label, hint, error, action, ...props }: TextFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <div className="relative">
          <input
            {...props}
            {...control}
            className={`h-11 ${controlClasses} ${action ? 'pr-11' : ''}`}
          />
          {action && <div className="absolute inset-y-0 right-0 flex items-center">{action}</div>}
        </div>
      )}
    </Field>
  );
}
