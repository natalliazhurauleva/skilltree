import type { Roadmap } from '@skilltree/domain';
import type { Prisma } from '../generated/prisma/client.js';

/** The columns that `toRoadmap` needs. */
export const roadmapSelect = {
  id: true,
  title: true,
  description: true,
  skills: { select: { progress: true, estimatedHours: true } },
} satisfies Prisma.RoadmapSelect;

type RoadmapRow = Prisma.RoadmapGetPayload<{ select: typeof roadmapSelect }>;

export function toRoadmap({ id, title, description, skills }: RoadmapRow): Roadmap {
  return {
    id,
    title,
    description,
    skillCount: skills.length,
    completedSkillCount: skills.filter(({ progress }) => progress === 'COMPLETED').length,
    estimatedHours: skills.reduce((total, skill) => total + skill.estimatedHours, 0),
  };
}
