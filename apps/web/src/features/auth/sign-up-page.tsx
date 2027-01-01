import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema, type SignUpInput } from '@skilltree/domain';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { ApiError } from '../../shared/api/request';
import { Alert } from '../../shared/ui/alert';
import { Button } from '../../shared/ui/button';
import { PasswordField } from '../../shared/ui/password-field';
import { TextField } from '../../shared/ui/text-field';
import { authErrorMessage } from './auth-error-message';
import { useSignUp } from './session';

export function SignUpPage() {
  const signUp = useSignUp();
  const location = useLocation();
  const { register, handleSubmit, setError, formState } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const submit = handleSubmit((values) => {
    signUp.mutate(values, {
      onError: (error) => {
        if (isEmailTaken(error)) {
          setError('email', { message: authErrorMessage(error) }, { shouldFocus: true });
        }
      },
    });
  });

  return (
    <>
      <title>Create an account · SkillTree</title>
      <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-1.5 text-muted">Turn what you want to learn into a path you can follow.</p>

      <form noValidate onSubmit={(event) => void submit(event)} className="mt-8 space-y-5">
        {signUp.isError && !isEmailTaken(signUp.error) && (
          <Alert>{authErrorMessage(signUp.error)}</Alert>
        )}
        <TextField
          label="Name"
          autoComplete="name"
          error={formState.errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" isLoading={signUp.isPending} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link
          to="/sign-in"
          state={location.state as unknown}
          className="font-medium text-accent hover:underline"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}

function isEmailTaken(error: Error): boolean {
  return error instanceof ApiError && error.status === 409;
}
