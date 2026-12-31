import { backendTemplate } from './backend.js';
import { devopsTemplate } from './devops.js';
import { frontendTemplate } from './frontend.js';
import type { RoadmapTemplate } from './template.js';

export const roadmapTemplates: readonly RoadmapTemplate[] = [
  frontendTemplate,
  backendTemplate,
  devopsTemplate,
];
