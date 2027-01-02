import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import type { Roadmap } from '@skilltree/domain';
import request from 'supertest';
import { PrismaService } from '../database/prisma.service.js';
import { seedTemplates } from '../database/seed-templates.js';
import type { RoadmapTemplate } from '../database/templates/template.js';
import { createSignedInUser } from '../testing/create-signed-in-user.js';
import { createTestApp } from '../testing/create-test-app.js';

const baking: RoadmapTemplate = {
  key: 'baking',
  title: 'Baking',
  description: 'From flour to bread',
  skills: [
    {
      key: 'dough',
      title: 'Dough',
      description: 'Mix and knead',
      estimatedHours: 3,
      requires: [],
      resources: [{ title: 'Kneading', url: 'https://example.com/kneading', type: 'VIDEO' }],
      exercises: ['Knead by hand', 'Let it rise'],
    },
    {
      key: 'bread',
      title: 'Bread',
      description: 'Shape and bake',
      estimatedHours: 5,
      requires: ['dough'],
      resources: [],
      exercises: [],
    },
  ],
};

/** Everything a copy should share with its template, without ids. */
async function readContent(prisma: PrismaService, where: { id: string } | { templateKey: string }) {
  return prisma.roadmap.findUniqueOrThrow({
    where,
    select: {
      title: true,
      description: true,
      skills: {
        orderBy: { title: 'asc' },
        select: {
          title: true,
          description: true,
          estimatedHours: true,
          prerequisites: { select: { prerequisite: { select: { title: true } } } },
          resources: { select: { title: true, url: true, type: true, order: true } },
          exercises: { orderBy: { order: 'asc' }, select: { title: true, order: true } },
        },
      },
    },
  });
}

describe('templates', () => {
  let app: INestApplication<Server>;
  let prisma: PrismaService;
  let ada: { id: string; cookie: string };

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
    await prisma.roadmap.deleteMany();
    await seedTemplates(prisma, [baking]);
    ada = await createSignedInUser(app, 'Ada');
  });

  afterAll(async () => {
    await app.close();
  });

  const copy = (templateKey: string, cookie = ada.cookie) =>
    request(app.getHttpServer())
      .post('/api/roadmaps/from-template')
      .set('Cookie', cookie)
      .send({ templateKey });

  it('lists templates but not personal roadmaps', async () => {
    await copy('baking');

    const response = await request(app.getHttpServer())
      .get('/api/templates')
      .set('Cookie', ada.cookie);

    expect(response.body).toEqual([
      {
        key: 'baking',
        title: 'Baking',
        description: 'From flour to bread',
        skillCount: 2,
        estimatedHours: 8,
      },
    ]);
  });

  it('copies skills, dependencies, resources and exercises', async () => {
    const response = await copy('baking');
    const { id } = response.body as Roadmap;

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      title: 'Baking',
      skillCount: 2,
      completedSkillCount: 0,
      estimatedHours: 8,
    });
    const content = await readContent(prisma, { id });
    expect(content).toEqual(await readContent(prisma, { templateKey: 'baking' }));
    expect(content.skills[0]?.prerequisites).toEqual([{ prerequisite: { title: 'Dough' } }]);
  });

  it('keeps copies separate from the template and from each other', async () => {
    const { id: firstId } = (await copy('baking')).body as Roadmap;
    const { id: secondId } = (await copy('baking')).body as Roadmap;
    const before = await readContent(prisma, { id: secondId });

    await prisma.skill.deleteMany({ where: { roadmapId: firstId } });
    await seedTemplates(prisma, [{ ...baking, title: 'Pastry', skills: [] }]);

    expect(await readContent(prisma, { id: secondId })).toEqual(before);
  });

  it('leaves nothing behind for an unknown template', async () => {
    expect((await copy('unknown')).status).toBe(404);
    expect(await prisma.roadmap.count({ where: { ownerId: ada.id } })).toBe(0);
  });

  it('needs a session', async () => {
    expect((await copy('baking', '')).status).toBe(401);
    expect((await request(app.getHttpServer()).get('/api/templates')).status).toBe(401);
  });
});
