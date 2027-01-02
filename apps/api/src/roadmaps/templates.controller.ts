import { Controller, Get } from '@nestjs/common';
import { ApiCookieAuth, ApiOkResponse, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { RoadmapTemplate } from '@skilltree/domain';
import { RoadmapTemplateDto } from './roadmaps.dto.js';
import { TemplatesService } from './templates.service.js';

@ApiTags('Templates')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No valid session' })
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templates: TemplatesService) {}

  @Get()
  @ApiOkResponse({ type: [RoadmapTemplateDto] })
  list(): Promise<RoadmapTemplate[]> {
    return this.templates.list();
  }
}
