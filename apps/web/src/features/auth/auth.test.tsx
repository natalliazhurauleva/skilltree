import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render-app';
import { server } from '../../test/server';

const ada = {
  id: '5f0c5f0e-8d0c-4f43-9a51-0d6a3a0f7c11',
  name: 'Ada',
  email: 'ada@example.com',
};

const refuse = (status: number) => HttpResponse.json({ message: 'Refused' }, { status });

const visitor = http.get('/api/auth/me', () => refuse(401));
const signedIn = http.get('/api/auth/me', () => HttpResponse.json(ada));

beforeEach(() => {
  server.use(http.get('/api/roadmaps', () => HttpResponse.json([])));
});

async function fillIn(fields: Record<string, string>) {
  const user = userEvent.setup();
  for (const [label, value] of Object.entries(fields)) {
    await user.type(await screen.findByLabelText(label), value);
  }
  return user;
}

describe('signing in', () => {
  const credentials = { Email: 'ada@example.com', Password: 'correct horse' };

  it('takes a visitor to sign-in and then back to the page they opened', async () => {
    server.use(
      visitor,
      http.post('/api/auth/sign-in', () => HttpResponse.json(ada)),
    );
    const router = renderApp('/?view=all');

    const user = await fillIn(credentials);
    expect(router.state.location.pathname).toBe('/sign-in');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Your roadmaps' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?view=all');
  });

  it.each([
    [401, 'Wrong email or password.'],
    [429, 'Too many attempts. Wait a minute and try again.'],
    [500, 'Something went wrong on our side. Try again in a moment.'],
  ])('explains a %i response and keeps what was typed', async (status, message) => {
    server.use(
      visitor,
      http.post('/api/auth/sign-in', () => refuse(status)),
    );
    renderApp('/sign-in');

    const user = await fillIn(credentials);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByLabelText('Email')).toHaveValue(credentials.Email);
  });

  it('can show the password', async () => {
    server.use(visitor);
    renderApp('/sign-in');

    const user = await fillIn({ Password: 'secret' });
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
  });
});

describe('signing up', () => {
  const details = { Name: 'Ada', Email: ' Ada@Example.com', Password: 'correct horse' };

  it('creates an account with a cleaned-up email', async () => {
    let sent: unknown;
    server.use(
      visitor,
      http.post('/api/auth/sign-up', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(ada, { status: 201 });
      }),
    );
    renderApp('/sign-up');

    const user = await fillIn(details);
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('heading', { name: 'Your roadmaps' })).toBeInTheDocument();
    expect(sent).toEqual({ name: 'Ada', email: 'ada@example.com', password: 'correct horse' });
  });

  it('checks the form before sending it and moves to the first mistake', async () => {
    server.use(visitor);
    renderApp('/sign-up');

    const user = await fillIn({ Name: 'Ada', Email: 'ada@', Password: 'short' });
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Use at least 8 characters')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('shows a taken email next to the email field', async () => {
    server.use(
      visitor,
      http.post('/api/auth/sign-up', () => refuse(409)),
    );
    renderApp('/sign-up');

    const user = await fillIn(details);
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
        'An account with this email already exists.',
      );
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('session', () => {
  it('sends a signed-in user from sign-in to the app', async () => {
    server.use(signedIn);
    const router = renderApp('/sign-in');

    expect(await screen.findByRole('heading', { name: 'Your roadmaps' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('returns to sign-in after signing out', async () => {
    server.use(
      signedIn,
      http.post('/api/auth/sign-out', () => new HttpResponse(null, { status: 204 })),
    );
    renderApp('/');

    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('says so when signing out did not work', async () => {
    server.use(
      signedIn,
      http.post('/api/auth/sign-out', () => HttpResponse.error()),
    );
    renderApp('/');

    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('You are still signed in');
  });

  it('offers to try again when the server does not respond', async () => {
    server.use(
      http.get('/api/auth/me', () => HttpResponse.error(), { once: true }),
      signedIn,
    );
    renderApp('/');

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Your roadmaps' })).toBeInTheDocument();
  });
});
