import type { SkillDependency } from './dependencies.js';

/** What the user did. This is the only part that is stored. */
export type SkillProgress = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

/** What the user sees. "Locked" and "available" follow from the prerequisites. */
export type SkillStatus = 'LOCKED' | 'AVAILABLE' | 'IN_PROGRESS' | 'COMPLETED';

export interface SkillNode {
  id: string;
  progress: SkillProgress;
}

/**
 * Works out the status of every skill in a roadmap.
 *
 * Progress always wins over prerequisites: users may start a locked skill they already know, and
 * reopening a prerequisite does not take away what they completed after it.
 */
export function getSkillStatuses(
  skills: readonly SkillNode[],
  dependencies: readonly SkillDependency[],
): Map<string, SkillStatus> {
  const progressById = new Map(skills.map((skill) => [skill.id, skill.progress]));

  const locked = new Set<string>();
  for (const { prerequisiteId, skillId } of dependencies) {
    if (!progressById.has(prerequisiteId) || !progressById.has(skillId)) {
      throw new Error(`Dependency ${prerequisiteId} -> ${skillId} refers to an unknown skill`);
    }
    if (progressById.get(prerequisiteId) !== 'COMPLETED') locked.add(skillId);
  }

  return new Map(
    skills.map(({ id, progress }): [string, SkillStatus] => {
      if (progress !== 'NOT_STARTED') return [id, progress];
      return [id, locked.has(id) ? 'LOCKED' : 'AVAILABLE'];
    }),
  );
}
