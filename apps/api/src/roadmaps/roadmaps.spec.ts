import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import type { Roadmap } from '@skilltree/domain';
import request from 'supertest';
import { PrismaService } from '../database/prisma.service.js';
import { createSignedInUser } from '../testing/create-signed-in-user.js';
import { createTestApp } from '../testing/create-test-app.js';

const details = { title: 'Rust', description: 'Evenings only' };

describe('roadmaps', () => {
  let app: INestApplication<Server>;
  let prisma: PrismaService;
  let ada: { id: string; cookie: string };
  let eve: { id: string; cookie: string };

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
    await prisma.roadmap.deleteMany();
    ada = await createSignedInUser(app, 'Ada');
    eve = await createSignedInUser(app, 'Eve');
  });

  afterAll(async () => {
    await app.close();
  });

  const send = (
    method: 'get' | 'post' | 'patch' | 'delete',
    path: string,
    { cookie }: { cookie: string },
    body?: object,
  ) =>
    request(app.getHttpServer())[method](`/api/roadmaps${path}`).set('Cookie', cookie).send(body);

  async function create(owner: { cookie: string }, body = details): Promise<Roadmap> {
    const response = await send('post', '', owner, body);
    expect(response.status).toBe(201);
    return response.body as Roadmap;
  }

  it('creates an empty roadmap', async () => {
    const roadmap = await create(ada, { title: '  Rust ', description: '' });

    expect(roadmap).toEqual({
      id: expect.any(String) as string,
      title: 'Rust',
      description: '',
      skillCount: 0,
      completedSkillCount: 0,
      estimatedHours: 0,
    });
    expect((await send('get', `/${roadmap.id}`, ada)).body).toEqual(roadmap);
  });

  it('lists only the roadmaps of the user, newest first', async () => {
    const first = await create(ada);
    const second = await create(ada, { ...details, title: 'Go' });
    await create(eve);
    await prisma.roadmap.create({
      data: { kind: 'TEMPLATE', templateKey: 'template', title: 'Template' },
    });

    expect((await send('get', '', ada)).body).toEqual([second, first]);
  });

  it('sums up the skills', async () => {
    const { id } = await create(ada);
    await prisma.skill.createMany({
      data: [
        {
          roadmapId: id,
          title: 'Ownership',
          estimatedHours: 5,
          progress: 'COMPLETED',
          completedAt: new Date(),
        },
        { roadmapId: id, title: 'Traits', estimatedHours: 8, progress: 'IN_PROGRESS' },
      ],
    });

    expect((await send('get', `/${id}`, ada)).body).toMatchObject({
      skillCount: 2,
      completedSkillCount: 1,
      estimatedHours: 13,
    });
  });

  it('changes only the fields that were sent', async () => {
    const roadmap = await create(ada);

    const response = await send('patch', `/${roadmap.id}`, ada, { title: 'Rust in depth' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ...roadmap, title: 'Rust in depth' });
  });

  it('deletes a roadmap', async () => {
    const { id } = await create(ada);

    expect((await send('delete', `/${id}`, ada)).status).toBe(204);
    expect((await send('get', `/${id}`, ada)).status).toBe(404);
  });

  it('ignores an owner sent by the client', async () => {
    await send('post', '', ada, { ...details, ownerId: eve.id });

    expect((await send('get', '', eve)).body).toEqual([]);
  });

  it.each([
    [{ title: '   ' }, 'title'],
    [{ title: 'a'.repeat(101) }, 'title'],
    [{ description: 'a'.repeat(501) }, 'description'],
  ])('rejects invalid data %#', async (change, field) => {
    const { id } = await create(ada);

    const responses = [
      await send('post', '', ada, { ...details, ...change }),
      await send('patch', `/${id}`, ada, change),
    ];

    for (const response of responses) {
      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ errors: [{ path: [field] }] });
    }
  });

  describe('access', () => {
    const requests = [
      ['get', undefined],
      ['patch', { title: 'Mine now' }],
      ['delete', undefined],
    ] as const;

    it.each(requests)('hides a roadmap of someone else from %s', async (method, body) => {
      const roadmap = await create(ada);
      const unknownId = '00000000-0000-4000-8000-000000000000';

      const foreign = await send(method, `/${roadmap.id}`, eve, body);
      const unknown = await send(method, `/${unknownId}`, eve, body);

      expect(foreign.status).toBe(404);
      expect(foreign.body).toEqual(unknown.body);
      expect((await send('get', `/${roadmap.id}`, ada)).body).toEqual(roadmap);
    });

    it.each(requests)('does not reach a template with %s', async (method, body) => {
      const { id } = await prisma.roadmap.create({
        data: { kind: 'TEMPLATE', templateKey: 'template', title: 'Template' },
      });

      expect((await send(method, `/${id}`, ada, body)).status).toBe(404);
      expect(await prisma.roadmap.count({ where: { id, title: 'Template' } })).toBe(1);
    });

    it('needs a session', async () => {
      expect((await send('get', '', { cookie: '' })).status).toBe(401);
      expect((await send('post', '', { cookie: '' }, details)).status).toBe(401);
    });
  });
});
