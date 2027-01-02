import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { Roadmap, RoadmapTemplate } from '@skilltree/domain';
import { PrismaService } from '../database/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { roadmapSelect, toRoadmap } from './roadmap-summary.js';

@Injectable()
export class TemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<RoadmapTemplate[]> {
    const templates = await this.prisma.roadmap.findMany({
      where: { kind: 'TEMPLATE' },
      orderBy: { title: 'asc' },
      select: { ...roadmapSelect, templateKey: true },
    });
    return templates.map(({ templateKey, ...template }) => {
      if (templateKey === null) throw new Error(`Template ${template.id} has no key`);
      const { title, description, skillCount, estimatedHours } = toRoadmap(template);
      return { key: templateKey, title, description, skillCount, estimatedHours };
    });
  }

  /** Gives the user their own copy. Later changes to the template do not affect it. */
  copy(ownerId: string, templateKey: string): Promise<Roadmap> {
    return this.prisma.$transaction((tx) => copyTemplate(tx, ownerId, templateKey), {
      // Reads the whole template as it was at one moment, even if it is being seeded again.
      isolationLevel: 'RepeatableRead',
    });
  }
}

async function copyTemplate(
  tx: Prisma.TransactionClient,
  ownerId: string,
  templateKey: string,
): Promise<Roadmap> {
  const template = await tx.roadmap.findUnique({
    where: { templateKey },
    include: {
      skills: { include: { resources: true, exercises: true } },
      dependencies: true,
    },
  });
  if (!template) throw new NotFoundException('This template does not exist');

  const { id: roadmapId } = await tx.roadmap.create({
    data: {
      kind: 'PERSONAL',
      ownerId,
      sourceTemplateId: template.id,
      title: template.title,
      description: template.description,
    },
  });

  const copies = template.skills.map((skill) => ({ skill, copyId: randomUUID() }));
  const copyIds = new Map(copies.map(({ skill, copyId }) => [skill.id, copyId]));
  const copyIdOf = (skillId: string): string => {
    const copyId = copyIds.get(skillId);
    if (!copyId) throw new Error(`Skill ${skillId} is not part of template "${templateKey}"`);
    return copyId;
  };

  await tx.skill.createMany({
    data: copies.map(({ skill, copyId }) => ({
      id: copyId,
      roadmapId,
      title: skill.title,
      description: skill.description,
      estimatedHours: skill.estimatedHours,
      positionX: skill.positionX,
      positionY: skill.positionY,
    })),
  });
  await tx.skillDependency.createMany({
    data: template.dependencies.map(({ prerequisiteId, skillId }) => ({
      roadmapId,
      prerequisiteId: copyIdOf(prerequisiteId),
      skillId: copyIdOf(skillId),
    })),
  });
  await tx.resource.createMany({
    data: copies.flatMap(({ skill, copyId }) =>
      skill.resources.map(({ title, url, type, order }) => ({
        skillId: copyId,
        title,
        url,
        type,
        order,
      })),
    ),
  });
  await tx.exercise.createMany({
    data: copies.flatMap(({ skill, copyId }) =>
      skill.exercises.map(({ title, order }) => ({ skillId: copyId, title, order })),
    ),
  });

  return toRoadmap(
    await tx.roadmap.findUniqueOrThrow({ where: { id: roadmapId }, select: roadmapSelect }),
  );
}
