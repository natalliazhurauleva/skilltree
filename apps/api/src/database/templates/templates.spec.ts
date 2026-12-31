import { findCycle } from '@skilltree/domain';
import { roadmapTemplates } from './index.js';

describe('roadmap templates', () => {
  it('have unique keys', () => {
    const keys = roadmapTemplates.map((template) => template.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  describe.each(roadmapTemplates.map((template) => [template.title, template] as const))(
    '%s',
    (_title, { skills }) => {
      const keys = skills.map((skill) => skill.key);

      it('has unique skills', () => {
        expect(new Set(keys).size).toBe(keys.length);
      });

      it('only requires skills that exist', () => {
        expect(
          skills.flatMap((skill) => skill.requires).filter((key) => !keys.includes(key)),
        ).toEqual([]);
      });

      it('can be learned in order', () => {
        const dependencies = skills.flatMap(({ key, requires }) =>
          requires.map((prerequisiteId) => ({ prerequisiteId, skillId: key })),
        );

        expect(findCycle(dependencies)).toBeNull();
      });

      it('gives every skill resources over HTTPS and exercises', () => {
        const incomplete = skills.filter(
          ({ resources, exercises }) =>
            resources.length === 0 ||
            exercises.length === 0 ||
            resources.some(({ url }) => !url.startsWith('https://')),
        );

        expect(incomplete).toEqual([]);
      });
    },
  );
});
