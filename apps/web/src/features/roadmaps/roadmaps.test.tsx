import type { Roadmap, RoadmapTemplate } from '@skilltree/domain';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../../test/render-app';
import { server } from '../../test/server';

const rust: Roadmap = {
  id: '0b0f6f0e-32f6-4f0e-8d57-4f2f7a5f4d01',
  title: 'Rust',
  description: 'Evenings only',
  skillCount: 4,
  completedSkillCount: 1,
  estimatedHours: 30,
};

const frontend: RoadmapTemplate = {
  key: 'frontend',
  title: 'Frontend Developer',
  description: 'From HTML to React',
  skillCount: 17,
  estimatedHours: 240,
};

/** What the server holds. The handlers below read and change it. */
let roadmaps: Roadmap[];

const refuse = (status: number) => HttpResponse.json({ message: 'Refused' }, { status });

beforeEach(() => {
  roadmaps = [rust];
  server.use(
    http.get('/api/auth/me', () =>
      HttpResponse.json({
        id: '5f0c5f0e-8d0c-4f43-9a51-0d6a3a0f7c11',
        name: 'Ada',
        email: 'ada@example.com',
      }),
    ),
    http.get('/api/templates', () => HttpResponse.json([frontend])),
    http.get('/api/roadmaps', () => HttpResponse.json(roadmaps)),
    http.post<never, { title: string; description: string }>(
      '/api/roadmaps',
      async ({ request }) => {
        const created: Roadmap = {
          ...(await request.json()),
          id: '0b0f6f0e-32f6-4f0e-8d57-4f2f7a5f4d02',
          skillCount: 0,
          completedSkillCount: 0,
          estimatedHours: 0,
        };
        roadmaps = [created, ...roadmaps];
        return HttpResponse.json(created, { status: 201 });
      },
    ),
    http.post<never, { templateKey: string }>(
      '/api/roadmaps/from-template',
      async ({ request }) => {
        if ((await request.json()).templateKey !== frontend.key) return refuse(404);
        const { title, description, skillCount, estimatedHours } = frontend;
        const created: Roadmap = {
          id: '0b0f6f0e-32f6-4f0e-8d57-4f2f7a5f4d03',
          title,
          description,
          skillCount,
          completedSkillCount: 0,
          estimatedHours,
        };
        roadmaps = [created, ...roadmaps];
        return HttpResponse.json(created, { status: 201 });
      },
    ),
    http.patch<{ id: string }, { title: string; description: string }>(
      '/api/roadmaps/:id',
      async ({ request }) => {
        const updated = { ...rust, ...(await request.json()) };
        roadmaps = [updated];
        return HttpResponse.json(updated);
      },
    ),
    http.delete('/api/roadmaps/:id', ({ params }) => {
      roadmaps = roadmaps.filter(({ id }) => id !== params.id);
      return new HttpResponse(null, { status: 204 });
    }),
  );
});

const findButton = (name: string) => screen.findByRole('button', { name });

describe('library', () => {
  it('shows each roadmap with its progress', async () => {
    renderApp('/');

    const card = (await screen.findByRole('heading', { name: 'Rust' })).closest('li');

    expect(card).toHaveTextContent('Evenings only');
    expect(card).toHaveTextContent('1 of 4 completed');
    expect(card).toHaveTextContent('4 skills · 30 hours');
  });

  it('leads a new user to the templates', async () => {
    roadmaps = [];
    const router = renderApp('/');

    await userEvent.click(await screen.findByRole('link', { name: 'Browse templates' }));

    expect(await screen.findByRole('heading', { name: 'Frontend Developer' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/templates');
  });

  it('creates an empty roadmap after the title is filled in', async () => {
    renderApp('/');

    await userEvent.click(await findButton('New roadmap'));
    await userEvent.click(await findButton('Create roadmap'));
    expect(await screen.findByText('Enter a title')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Title'), ' Go ');
    await userEvent.click(await findButton('Create roadmap'));

    expect(await screen.findByRole('heading', { name: 'Go' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('edits a roadmap', async () => {
    renderApp('/');

    await userEvent.click(await findButton('Edit Rust'));
    const title = screen.getByLabelText('Title');
    expect(title).toHaveValue('Rust');
    await userEvent.clear(title);
    await userEvent.type(title, 'Rust in depth');
    await userEvent.click(await findButton('Save changes'));

    expect(await screen.findByRole('heading', { name: 'Rust in depth' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Rust' })).not.toBeInTheDocument();
  });

  it('deletes a roadmap only after a confirmation', async () => {
    renderApp('/');

    await userEvent.click(await findButton('Delete Rust'));
    await userEvent.click(await findButton('Cancel'));
    expect(roadmaps).toHaveLength(1);

    await userEvent.click(await findButton('Delete Rust'));
    await userEvent.click(await findButton('Delete roadmap'));

    expect(await screen.findByText('What do you want to learn?')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Your roadmaps' })).toHaveFocus();
    });
  });

  it('keeps the dialog open when saving did not work', async () => {
    server.use(http.patch('/api/roadmaps/:id', () => refuse(500)));
    renderApp('/');

    await userEvent.click(await findButton('Edit Rust'));
    await userEvent.type(screen.getByLabelText('Title'), '!');
    await userEvent.click(await findButton('Save changes'));

    const dialog = screen.getByRole('dialog', { name: 'Edit roadmap' });
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByLabelText('Title')).toHaveValue('Rust!');
  });

  it('offers to load the roadmaps again after an error', async () => {
    server.use(http.get('/api/roadmaps', () => refuse(500), { once: true }));
    renderApp('/');

    await userEvent.click(await findButton('Try again'));

    expect(await screen.findByRole('heading', { name: 'Rust' })).toBeInTheDocument();
  });

  it('asks to sign in when the session has ended', async () => {
    server.use(http.get('/api/roadmaps', () => refuse(401)));
    const router = renderApp('/');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/sign-in');
  });
});

describe('templates', () => {
  it('copies a template into the library', async () => {
    const router = renderApp('/templates');

    expect(await screen.findByText('17 skills · 240 hours')).toBeInTheDocument();
    await userEvent.click(await findButton('Use template: Frontend Developer'));

    expect(await screen.findByText('0 of 17 completed')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Rust' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('stays on the page when copying did not work', async () => {
    server.use(http.post('/api/roadmaps/from-template', () => HttpResponse.error()));
    renderApp('/templates');

    await userEvent.click(await findButton('Use template: Frontend Developer'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach SkillTree');
  });
});
