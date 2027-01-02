import { z } from 'zod';

export const createRoadmapSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(100, 'Use 100 characters or fewer'),
  /** May be empty. */
  description: z.string().trim().max(500, 'Use 500 characters or fewer'),
});

export const updateRoadmapSchema = createRoadmapSchema.partial();

/** A roadmap as the library shows it, without the skills themselves. */
export const roadmapSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  skillCount: z.int().nonnegative(),
  completedSkillCount: z.int().nonnegative(),
  estimatedHours: z.int().nonnegative(),
});

/** A ready-made roadmap that users can copy. */
export const roadmapTemplateSchema = z.object({
  key: z.string(),
  title: z.string(),
  description: z.string(),
  skillCount: z.int().nonnegative(),
  estimatedHours: z.int().nonnegative(),
});

export const createFromTemplateSchema = z.object({ templateKey: z.string().min(1).max(100) });

export type CreateRoadmapInput = z.infer<typeof createRoadmapSchema>;
export type UpdateRoadmapInput = z.infer<typeof updateRoadmapSchema>;
export type Roadmap = z.infer<typeof roadmapSchema>;
export type RoadmapTemplate = z.infer<typeof roadmapTemplateSchema>;
