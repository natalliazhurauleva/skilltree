import { zodResolver } from '@hookform/resolvers/zod';
import { signInSchema, type SignInInput } from '@skilltree/domain';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { Alert } from '../../shared/ui/alert';
import { Button } from '../../shared/ui/button';
import { PasswordField } from '../../shared/ui/password-field';
import { TextField } from '../../shared/ui/text-field';
import { authErrorMessage } from './auth-error-message';
import { useSignIn } from './session';

export function SignInPage() {
  const signIn = useSignIn();
  const location = useLocation();
  const { register, handleSubmit, formState } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <>
      <title>Sign in · SkillTree</title>
      <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-1.5 text-muted">Sign in to continue learning.</p>

      <form
        noValidate
        onSubmit={(event) =>
          void handleSubmit((values) => {
            signIn.mutate(values);
          })(event)
        }
        className="mt-8 space-y-5"
      >
        {signIn.isError && <Alert>{authErrorMessage(signIn.error)}</Alert>}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" isLoading={signIn.isPending} className="w-full">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        New to SkillTree?{' '}
        <Link
          to="/sign-up"
          state={location.state as unknown}
          className="font-medium text-accent hover:underline"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
