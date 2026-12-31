import { randomUUID } from 'node:crypto';
import type { Prisma, PrismaClient } from '../generated/prisma/client.js';
import type { RoadmapTemplate } from './templates/template.js';

/**
 * Creates the templates or brings existing ones up to date. Safe to run many times.
 *
 * The roadmap row is kept, so personal roadmaps still point to their template. Its skills are
 * replaced: personal roadmaps hold their own copies and are not affected.
 */
export async function seedTemplates(
  prisma: PrismaClient,
  templates: readonly RoadmapTemplate[],
): Promise<void> {
  for (const template of templates) {
    await prisma.$transaction((tx) => seedTemplate(tx, template));
  }
}

async function seedTemplate(
  tx: Prisma.TransactionClient,
  { key, title, description, skills }: RoadmapTemplate,
): Promise<void> {
  const { id: roadmapId } = await tx.roadmap.upsert({
    where: { templateKey: key },
    create: { kind: 'TEMPLATE', templateKey: key, title, description },
    update: { title, description },
  });
  await tx.skill.deleteMany({ where: { roadmapId } });

  const idByKey = new Map(skills.map((skill) => [skill.key, randomUUID()]));
  const skillId = (skillKey: string): string => {
    const id = idByKey.get(skillKey);
    if (!id) throw new Error(`Template "${key}" requires an unknown skill "${skillKey}"`);
    return id;
  };

  await tx.skill.createMany({
    data: skills.map((skill) => ({
      id: skillId(skill.key),
      roadmapId,
      title: skill.title,
      description: skill.description,
      estimatedHours: skill.estimatedHours,
    })),
  });
  await tx.skillDependency.createMany({
    data: skills.flatMap((skill) =>
      skill.requires.map((required) => ({
        roadmapId,
        prerequisiteId: skillId(required),
        skillId: skillId(skill.key),
      })),
    ),
  });
  await tx.resource.createMany({
    data: skills.flatMap((skill) =>
      skill.resources.map((resource, order) => ({
        ...resource,
        order,
        skillId: skillId(skill.key),
      })),
    ),
  });
  await tx.exercise.createMany({
    data: skills.flatMap((skill) =>
      skill.exercises.map((exercise, order) => ({
        title: exercise,
        order,
        skillId: skillId(skill.key),
      })),
    ),
  });
}
