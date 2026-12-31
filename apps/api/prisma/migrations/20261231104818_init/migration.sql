-- CreateEnum
CREATE TYPE "RoadmapKind" AS ENUM ('TEMPLATE', 'PERSONAL');

-- CreateEnum
CREATE TYPE "SkillProgress" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ResourceType" AS ENUM ('ARTICLE', 'COURSE', 'DOCS', 'VIDEO');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Roadmap" (
    "id" UUID NOT NULL,
    "kind" "RoadmapKind" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "templateKey" TEXT,
    "ownerId" UUID,
    "sourceTemplateId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Roadmap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" UUID NOT NULL,
    "roadmapId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "estimatedHours" INTEGER NOT NULL,
    "positionX" DOUBLE PRECISION,
    "positionY" DOUBLE PRECISION,
    "progress" "SkillProgress" NOT NULL DEFAULT 'NOT_STARTED',
    "completedAt" TIMESTAMPTZ(3),
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillDependency" (
    "prerequisiteId" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "roadmapId" UUID NOT NULL,

    CONSTRAINT "SkillDependency_pkey" PRIMARY KEY ("prerequisiteId","skillId")
);

-- CreateTable
CREATE TABLE "Resource" (
    "id" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "type" "ResourceType" NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Exercise" (
    "id" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "completedAt" TIMESTAMPTZ(3),

    CONSTRAINT "Exercise_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Roadmap_templateKey_key" ON "Roadmap"("templateKey");

-- CreateIndex
CREATE INDEX "Roadmap_ownerId_idx" ON "Roadmap"("ownerId");

-- CreateIndex
CREATE INDEX "Roadmap_sourceTemplateId_idx" ON "Roadmap"("sourceTemplateId");

-- CreateIndex
CREATE INDEX "Skill_roadmapId_idx" ON "Skill"("roadmapId");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_id_roadmapId_key" ON "Skill"("id", "roadmapId");

-- CreateIndex
CREATE INDEX "SkillDependency_skillId_idx" ON "SkillDependency"("skillId");

-- CreateIndex
CREATE INDEX "SkillDependency_roadmapId_idx" ON "SkillDependency"("roadmapId");

-- CreateIndex
CREATE INDEX "Resource_skillId_idx" ON "Resource"("skillId");

-- CreateIndex
CREATE INDEX "Exercise_skillId_idx" ON "Exercise"("skillId");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Roadmap" ADD CONSTRAINT "Roadmap_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Roadmap" ADD CONSTRAINT "Roadmap_sourceTemplateId_fkey" FOREIGN KEY ("sourceTemplateId") REFERENCES "Roadmap"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillDependency" ADD CONSTRAINT "SkillDependency_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillDependency" ADD CONSTRAINT "SkillDependency_prerequisiteId_roadmapId_fkey" FOREIGN KEY ("prerequisiteId", "roadmapId") REFERENCES "Skill"("id", "roadmapId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillDependency" ADD CONSTRAINT "SkillDependency_skillId_roadmapId_fkey" FOREIGN KEY ("skillId", "roadmapId") REFERENCES "Skill"("id", "roadmapId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Rules that the Prisma schema cannot express

-- Templates have a key and no owner. Personal roadmaps have an owner and no key.
ALTER TABLE "Roadmap" ADD CONSTRAINT "Roadmap_kind_check" CHECK (
  ("kind" = 'TEMPLATE' AND "templateKey" IS NOT NULL AND "ownerId" IS NULL)
  OR ("kind" = 'PERSONAL' AND "templateKey" IS NULL AND "ownerId" IS NOT NULL)
);

ALTER TABLE "Skill" ADD CONSTRAINT "Skill_estimatedHours_check" CHECK ("estimatedHours" > 0);

ALTER TABLE "Skill" ADD CONSTRAINT "Skill_position_check" CHECK (
  ("positionX" IS NULL) = ("positionY" IS NULL)
);

ALTER TABLE "Skill" ADD CONSTRAINT "Skill_completedAt_check" CHECK (
  ("progress" = 'COMPLETED') = ("completedAt" IS NOT NULL)
);

-- Longer cycles are checked in the API. A skill that depends on itself is ruled out here.
ALTER TABLE "SkillDependency" ADD CONSTRAINT "SkillDependency_not_self_check" CHECK (
  "prerequisiteId" <> "skillId"
);
