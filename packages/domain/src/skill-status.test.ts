import { describe, expect, it } from 'vitest';
import type { SkillDependency } from './dependencies.js';
import { getSkillStatuses, type SkillProgress } from './skill-status.js';

const dependencies: SkillDependency[] = [
  { prerequisiteId: 'html', skillId: 'react' },
  { prerequisiteId: 'js', skillId: 'react' },
  { prerequisiteId: 'react', skillId: 'testing' },
];

function statuses(progress: Partial<Record<'html' | 'js' | 'react' | 'testing', SkillProgress>>) {
  const skills = (['html', 'js', 'react', 'testing'] as const).map((id) => ({
    id,
    progress: progress[id] ?? 'NOT_STARTED',
  }));
  return Object.fromEntries(getSkillStatuses(skills, dependencies));
}

describe('getSkillStatuses', () => {
  it('opens only the skills without prerequisites at the start', () => {
    expect(statuses({})).toEqual({
      html: 'AVAILABLE',
      js: 'AVAILABLE',
      react: 'LOCKED',
      testing: 'LOCKED',
    });
  });

  it('keeps a skill locked until every prerequisite is completed', () => {
    expect(statuses({ html: 'COMPLETED' }).react).toBe('LOCKED');
    expect(statuses({ html: 'COMPLETED', js: 'IN_PROGRESS' }).react).toBe('LOCKED');
    expect(statuses({ html: 'COMPLETED', js: 'COMPLETED' }).react).toBe('AVAILABLE');
  });

  it('unlocks only the next skills, not the ones after them', () => {
    expect(statuses({ html: 'COMPLETED', js: 'COMPLETED' }).testing).toBe('LOCKED');
  });

  it('shows progress on a skill that was started before its prerequisites', () => {
    expect(statuses({ react: 'IN_PROGRESS' }).react).toBe('IN_PROGRESS');
  });

  it('keeps later skills completed when a prerequisite is reopened', () => {
    const result = statuses({ html: 'IN_PROGRESS', js: 'COMPLETED', react: 'COMPLETED' });

    expect(result.react).toBe('COMPLETED');
    expect(result.testing).toBe('AVAILABLE');
  });

  it('fails on a dependency that points to an unknown skill', () => {
    expect(() =>
      getSkillStatuses(
        [{ id: 'html', progress: 'COMPLETED' }],
        [{ prerequisiteId: 'gone', skillId: 'html' }],
      ),
    ).toThrow('unknown skill');
  });
});
