import { Link, type LinkProps } from 'react-router';
import { buttonClasses, type ButtonVariant } from './button-classes';

export function ButtonLink({
  variant = 'primary',
  ...props
}: Omit<LinkProps, 'className'> & { variant?: ButtonVariant }) {
  return <Link {...props} className={buttonClasses(variant)} />;
}
