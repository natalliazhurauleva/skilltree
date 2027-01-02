import { createRoadmapSchema, roadmapSchema, updateRoadmapSchema } from '@skilltree/domain';
import { createZodDto } from 'nestjs-zod';

export class CreateRoadmapDto extends createZodDto(createRoadmapSchema) {}
export class UpdateRoadmapDto extends createZodDto(updateRoadmapSchema) {}
export class RoadmapDto extends createZodDto(roadmapSchema) {}
