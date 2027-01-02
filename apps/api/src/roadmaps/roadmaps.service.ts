import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateRoadmapInput, Roadmap, UpdateRoadmapInput } from '@skilltree/domain';
import { PrismaService } from '../database/prisma.service.js';
import { roadmapSelect, toRoadmap } from './roadmap-summary.js';

/**
 * Personal roadmaps. Every query includes the owner, so a roadmap of someone else looks exactly
 * like one that does not exist. Templates have no owner and cannot be reached from here.
 */
@Injectable()
export class RoadmapsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(ownerId: string): Promise<Roadmap[]> {
    const roadmaps = await this.prisma.roadmap.findMany({
      where: { ownerId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: roadmapSelect,
    });
    return roadmaps.map(toRoadmap);
  }

  async get(ownerId: string, id: string): Promise<Roadmap> {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id, ownerId },
      select: roadmapSelect,
    });
    if (!roadmap) throw roadmapNotFound();
    return toRoadmap(roadmap);
  }

  async create(ownerId: string, { title, description }: CreateRoadmapInput): Promise<Roadmap> {
    const roadmap = await this.prisma.roadmap.create({
      data: { kind: 'PERSONAL', ownerId, title, description },
      select: roadmapSelect,
    });
    return toRoadmap(roadmap);
  }

  async update(
    ownerId: string,
    id: string,
    { title, description }: UpdateRoadmapInput,
  ): Promise<Roadmap> {
    const { count } = await this.prisma.roadmap.updateMany({
      where: { id, ownerId },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
      },
    });
    if (count === 0) throw roadmapNotFound();
    return this.get(ownerId, id);
  }

  async delete(ownerId: string, id: string): Promise<void> {
    const { count } = await this.prisma.roadmap.deleteMany({ where: { id, ownerId } });
    if (count === 0) throw roadmapNotFound();
  }
}

function roadmapNotFound(): NotFoundException {
  return new NotFoundException('This roadmap does not exist');
}
