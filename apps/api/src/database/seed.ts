import { validateEnv } from '../config/env.js';
import { createPrismaClient } from './create-prisma-client.js';
import { seedTemplates } from './seed-templates.js';
import { roadmapTemplates } from './templates/index.js';

const prisma = createPrismaClient(validateEnv(process.env).DATABASE_URL);

try {
  await seedTemplates(prisma, roadmapTemplates);
  console.log(`Seeded ${String(roadmapTemplates.length)} roadmap templates`);
} finally {
  await prisma.$disconnect();
}
