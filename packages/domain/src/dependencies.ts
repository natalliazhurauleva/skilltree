/** "`prerequisiteId` should be learned before `skillId`." */
export interface SkillDependency {
  prerequisiteId: string;
  skillId: string;
}

function groupByPrerequisite(dependencies: readonly SkillDependency[]): Map<string, string[]> {
  const nextSkills = new Map<string, string[]>();
  for (const { prerequisiteId, skillId } of dependencies) {
    const next = nextSkills.get(prerequisiteId);
    if (next) next.push(skillId);
    else nextSkills.set(prerequisiteId, [skillId]);
  }
  return nextSkills;
}

/** Shortest learning path between two skills, including both ends. */
function findPath(nextSkills: Map<string, string[]>, from: string, to: string): string[] | null {
  const cameFrom = new Map<string, string | null>([[from, null]]);
  const queue = [from];

  // The queue grows while it is being read, which makes this a breadth-first search.
  for (const current of queue) {
    if (current === to) {
      const path: string[] = [];
      for (let id: string | null = to; id !== null; id = cameFrom.get(id) ?? null) {
        path.unshift(id);
      }
      return path;
    }
    for (const next of nextSkills.get(current) ?? []) {
      if (!cameFrom.has(next)) {
        cameFrom.set(next, current);
        queue.push(next);
      }
    }
  }
  return null;
}

/**
 * Returns the cycle that adding `candidate` would close, or `null` if it is safe to add.
 * The path starts and ends with the same skill, so it can be shown to the user as is.
 */
export function findCycleCreatedBy(
  candidate: SkillDependency,
  dependencies: readonly SkillDependency[],
): string[] | null {
  const pathBack = findPath(
    groupByPrerequisite(dependencies),
    candidate.skillId,
    candidate.prerequisiteId,
  );
  return pathBack && [candidate.prerequisiteId, ...pathBack];
}

/** Returns any cycle in a whole graph, or `null` if every skill can be reached in order. */
export function findCycle(dependencies: readonly SkillDependency[]): string[] | null {
  const nextSkills = groupByPrerequisite(dependencies);
  const unmetCount = new Map<string, number>();
  for (const { prerequisiteId, skillId } of dependencies) {
    unmetCount.set(prerequisiteId, unmetCount.get(prerequisiteId) ?? 0);
    unmetCount.set(skillId, (unmetCount.get(skillId) ?? 0) + 1);
  }

  // Keep removing skills with nothing left to learn first. Only cycles, and what follows them, stay.
  const ready = [...unmetCount.keys()].filter((id) => unmetCount.get(id) === 0);
  for (const id of ready) {
    unmetCount.delete(id);
    for (const next of nextSkills.get(id) ?? []) {
      const left = (unmetCount.get(next) ?? 0) - 1;
      unmetCount.set(next, left);
      if (left === 0) ready.push(next);
    }
  }

  const remaining = dependencies.filter(({ prerequisiteId }) => unmetCount.has(prerequisiteId));
  for (const dependency of remaining) {
    const cycle = findCycleCreatedBy(dependency, remaining);
    if (cycle) return cycle;
  }
  return null;
}
