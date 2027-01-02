import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Roadmap, User } from '@skilltree/domain';
import { CurrentUser } from '../auth/auth.decorators.js';
import {
  CreateFromTemplateDto,
  CreateRoadmapDto,
  RoadmapDto,
  UpdateRoadmapDto,
} from './roadmaps.dto.js';
import { RoadmapsService } from './roadmaps.service.js';
import { TemplatesService } from './templates.service.js';

@ApiTags('Roadmaps')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No valid session' })
@Controller('roadmaps')
export class RoadmapsController {
  constructor(
    private readonly roadmaps: RoadmapsService,
    private readonly templates: TemplatesService,
  ) {}

  @Get()
  @ApiOkResponse({ type: [RoadmapDto], description: 'Your roadmaps, newest first' })
  list(@CurrentUser() user: User): Promise<Roadmap[]> {
    return this.roadmaps.list(user.id);
  }

  @Post()
  @ApiCreatedResponse({ type: RoadmapDto })
  create(@CurrentUser() user: User, @Body() body: CreateRoadmapDto): Promise<Roadmap> {
    return this.roadmaps.create(user.id, body);
  }

  @Post('from-template')
  @ApiCreatedResponse({ type: RoadmapDto, description: 'Your own copy, with no progress yet' })
  @ApiNotFoundResponse({ description: 'No such template' })
  createFromTemplate(
    @CurrentUser() user: User,
    @Body() body: CreateFromTemplateDto,
  ): Promise<Roadmap> {
    return this.templates.copy(user.id, body.templateKey);
  }

  @Get(':id')
  @ApiOkResponse({ type: RoadmapDto })
  @ApiNotFoundResponse({ description: 'No such roadmap, or it belongs to someone else' })
  get(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string): Promise<Roadmap> {
    return this.roadmaps.get(user.id, id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: RoadmapDto })
  @ApiNotFoundResponse({ description: 'No such roadmap, or it belongs to someone else' })
  update(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateRoadmapDto,
  ): Promise<Roadmap> {
    return this.roadmaps.update(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'No such roadmap, or it belongs to someone else' })
  delete(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.roadmaps.delete(user.id, id);
  }
}
