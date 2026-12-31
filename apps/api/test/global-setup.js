import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

/** Points the tests to their own database and applies the migrations to it. */
export default function globalSetup() {
  const envFile = new URL('../../../.env', import.meta.url);
  if (existsSync(envFile)) process.loadEnvFile(envFile);

  const url = process.env.TEST_DATABASE_URL;
  if (!url || !new URL(url).pathname.endsWith('_test')) {
    throw new Error('Set TEST_DATABASE_URL to a database whose name ends in _test');
  }

  process.env.DATABASE_URL = url;
  execFileSync('prisma', ['migrate', 'deploy'], { stdio: 'pipe' });
}
