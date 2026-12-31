import { describe, expect, it } from 'vitest';
import { findCycle, findCycleCreatedBy, type SkillDependency } from './dependencies.js';

/** Builds dependencies from arrows: `graph('html>css', 'css>react')`. */
function graph(...arrows: string[]): SkillDependency[] {
  return arrows.map((arrow) => {
    const [prerequisiteId = '', skillId = ''] = arrow.split('>');
    return { prerequisiteId, skillId };
  });
}

describe('findCycleCreatedBy', () => {
  const chain = graph('html>css', 'css>react', 'react>testing');

  it('allows a dependency that follows the learning order', () => {
    expect(findCycleCreatedBy({ prerequisiteId: 'html', skillId: 'react' }, chain)).toBeNull();
  });

  it('allows a dependency between unconnected skills', () => {
    expect(findCycleCreatedBy({ prerequisiteId: 'git', skillId: 'html' }, chain)).toBeNull();
  });

  it('rejects a skill that depends on itself', () => {
    expect(findCycleCreatedBy({ prerequisiteId: 'css', skillId: 'css' }, chain)).toEqual([
      'css',
      'css',
    ]);
  });

  it('returns the full path of an indirect cycle', () => {
    expect(findCycleCreatedBy({ prerequisiteId: 'testing', skillId: 'html' }, chain)).toEqual([
      'testing',
      'html',
      'css',
      'react',
      'testing',
    ]);
  });

  it('reports the shortest cycle when there are several', () => {
    const withShortcut = [...chain, ...graph('html>testing')];

    expect(
      findCycleCreatedBy({ prerequisiteId: 'testing', skillId: 'html' }, withShortcut),
    ).toEqual(['testing', 'html', 'testing']);
  });
});

describe('findCycle', () => {
  it('accepts an empty graph', () => {
    expect(findCycle([])).toBeNull();
  });

  it('accepts branches that join again', () => {
    expect(findCycle(graph('js>react', 'js>node', 'react>app', 'node>app'))).toBeNull();
  });

  it('finds a cycle and leaves out the skills before and after it', () => {
    const cycle = findCycle(graph('start>a', 'a>b', 'b>c', 'c>a', 'c>end'));

    expect(cycle).toEqual(['a', 'b', 'c', 'a']);
  });

  it('finds a cycle in a separate part of the graph', () => {
    expect(findCycle(graph('html>css', 'x>y', 'y>x'))).toEqual(['x', 'y', 'x']);
  });

  it('handles long chains', () => {
    const chain = Array.from({ length: 5000 }, (_, i) => ({
      prerequisiteId: String(i),
      skillId: String(i + 1),
    }));

    expect(findCycle(chain)).toBeNull();
  });
});
