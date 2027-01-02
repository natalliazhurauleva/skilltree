import { Module } from '@nestjs/common';
import { RoadmapsController } from './roadmaps.controller.js';
import { RoadmapsService } from './roadmaps.service.js';
import { TemplatesController } from './templates.controller.js';
import { TemplatesService } from './templates.service.js';

@Module({
  controllers: [RoadmapsController, TemplatesController],
  providers: [RoadmapsService, TemplatesService],
})
export class RoadmapsModule {}
