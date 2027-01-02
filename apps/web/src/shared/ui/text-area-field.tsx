import type { ComponentProps } from 'react';
import { controlClasses, Field, type FieldProps } from './field';

type TextAreaFieldProps = Omit<ComponentProps<'textarea'>, 'id'> & FieldProps;

export function TextAreaField({ label, hint, error, ...props }: TextAreaFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <textarea {...props} {...control} className={`block py-2.5 ${controlClasses}`} />
      )}
    </Field>
  );
}
