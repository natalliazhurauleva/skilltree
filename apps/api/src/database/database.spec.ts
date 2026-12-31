import { randomUUID } from 'node:crypto';
import { validateEnv } from '../config/env.js';
import type { PrismaClient } from '../generated/prisma/client.js';
import { createPrismaClient } from './create-prisma-client.js';
import { seedTemplates } from './seed-templates.js';
import type { RoadmapTemplate, TemplateSkill } from './templates/template.js';

function skill(key: string, requires: string[] = []): TemplateSkill {
  return {
    key,
    title: key.toUpperCase(),
    description: '',
    estimatedHours: 1,
    requires,
    resources: [{ title: 'Guide', url: 'https://example.com', type: 'DOCS' }],
    exercises: ['First', 'Second'],
  };
}

const template: RoadmapTemplate = {
  key: 'test',
  title: 'Test',
  description: '',
  skills: [skill('html'), skill('css', ['html'])],
};

describe('database', () => {
  let prisma: PrismaClient;

  beforeAll(() => {
    prisma = createPrismaClient(validateEnv(process.env).DATABASE_URL);
  });

  beforeEach(async () => {
    await prisma.roadmap.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function createRoadmap() {
    return prisma.roadmap.create({
      data: {
        kind: 'PERSONAL',
        title: 'My roadmap',
        owner: {
          create: { email: `${randomUUID()}@example.com`, name: 'Test', passwordHash: 'hash' },
        },
        skills: {
          create: [
            { title: 'A', estimatedHours: 1 },
            { title: 'B', estimatedHours: 1 },
          ],
        },
      },
      include: { skills: { orderBy: { title: 'asc' } } },
    });
  }

  describe('seedTemplates', () => {
    it('stores skills with their dependencies, resources and exercises', async () => {
      await seedTemplates(prisma, [template]);

      const css = await prisma.skill.findFirstOrThrow({
        where: { title: 'CSS' },
        include: {
          prerequisites: { include: { prerequisite: true } },
          resources: true,
          exercises: { orderBy: { order: 'asc' } },
        },
      });
      expect(css.prerequisites.map(({ prerequisite }) => prerequisite.title)).toEqual(['HTML']);
      expect(css.resources).toHaveLength(1);
      expect(css.exercises.map(({ title }) => title)).toEqual(['First', 'Second']);
    });

    it('updates a template without duplicates and keeps its id', async () => {
      await seedTemplates(prisma, [template]);
      const before = await prisma.roadmap.findUniqueOrThrow({ where: { templateKey: 'test' } });

      await seedTemplates(prisma, [{ ...template, title: 'Renamed', skills: [skill('html')] }]);

      const after = await prisma.roadmap.findMany({ include: { skills: true } });
      expect(after).toHaveLength(1);
      expect(after[0]).toMatchObject({ id: before.id, title: 'Renamed' });
      expect(after[0]?.skills.map(({ title }) => title)).toEqual(['HTML']);
    });

    it('leaves the old version in place when the new one is broken', async () => {
      await seedTemplates(prisma, [template]);

      await expect(
        seedTemplates(prisma, [{ ...template, skills: [skill('css', ['missing'])] }]),
      ).rejects.toThrow('unknown skill "missing"');

      expect(await prisma.skill.count()).toBe(2);
    });
  });

  describe('constraints', () => {
    it('rejects a skill that depends on itself', async () => {
      const { id: roadmapId, skills } = await createRoadmap();
      const skillId = skills[0]?.id ?? '';

      await expect(
        prisma.skillDependency.create({ data: { roadmapId, skillId, prerequisiteId: skillId } }),
      ).rejects.toThrow('SkillDependency_not_self_check');
    });

    it('rejects a dependency between two roadmaps', async () => {
      const first = await createRoadmap();
      const second = await createRoadmap();

      await expect(
        prisma.skillDependency.create({
          data: {
            roadmapId: first.id,
            prerequisiteId: first.skills[0]?.id ?? '',
            skillId: second.skills[0]?.id ?? '',
          },
        }),
      ).rejects.toMatchObject({ code: 'P2003' });
    });

    it('rejects a personal roadmap without an owner', async () => {
      await expect(
        prisma.roadmap.create({ data: { kind: 'PERSONAL', title: 'Nobody' } }),
      ).rejects.toThrow('Roadmap_kind_check');
    });

    it('rejects a completed skill without a completion date', async () => {
      const { skills } = await createRoadmap();

      await expect(
        prisma.skill.update({
          where: { id: skills[0]?.id ?? '' },
          data: { progress: 'COMPLETED' },
        }),
      ).rejects.toThrow('Skill_completedAt_check');
    });

    it('deletes everything that belongs to a deleted user', async () => {
      const { ownerId } = await createRoadmap();

      await prisma.user.delete({ where: { id: ownerId ?? '' } });

      expect(await prisma.roadmap.count()).toBe(0);
      expect(await prisma.skill.count()).toBe(0);
    });
  });
});
