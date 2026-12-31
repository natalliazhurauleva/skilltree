import type { ResourceType } from '../../generated/prisma/client.js';

export interface TemplateSkill {
  /** Unique within the template. Used only to connect skills. */
  key: string;
  title: string;
  description: string;
  estimatedHours: number;
  /** Keys of the skills to learn first. */
  requires: string[];
  resources: { title: string; url: string; type: ResourceType }[];
  exercises: string[];
}

export interface RoadmapTemplate {
  key: string;
  title: string;
  description: string;
  skills: TemplateSkill[];
}
