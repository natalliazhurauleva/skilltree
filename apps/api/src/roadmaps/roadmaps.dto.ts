import {
  createFromTemplateSchema,
  createRoadmapSchema,
  roadmapSchema,
  roadmapTemplateSchema,
  updateRoadmapSchema,
} from '@skilltree/domain';
import { createZodDto } from 'nestjs-zod';

export class CreateRoadmapDto extends createZodDto(createRoadmapSchema) {}
export class CreateFromTemplateDto extends createZodDto(createFromTemplateSchema) {}
export class UpdateRoadmapDto extends createZodDto(updateRoadmapSchema) {}
export class RoadmapDto extends createZodDto(roadmapSchema) {}
export class RoadmapTemplateDto extends createZodDto(roadmapTemplateSchema) {}
