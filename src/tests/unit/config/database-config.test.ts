import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('database configuration', () => {
  it('uses PostgreSQL for Prisma and local environment examples', () => {
    const schema = readFileSync('prisma/schema.prisma', 'utf8');
    const envExample = readFileSync('.env.example', 'utf8');
    const migrationLock = readFileSync('prisma/migrations/migration_lock.toml', 'utf8');
    const vitestConfig = readFileSync('vitest.config.ts', 'utf8');

    expect(schema).toContain('provider = "postgresql"');
    expect(envExample).toContain('DATABASE_URL="postgresql://');
    expect(envExample).toContain('DIRECT_URL="postgresql://');
    expect(envExample).toContain('ADMIN_EMAIL=');
    expect(envExample).toContain('SESSION_SECRET=');
    expect(envExample).toContain('ASSESSMENT_TOKEN_TTL_DAYS=');
    expect(migrationLock).toContain('provider = "postgresql"');
    expect(vitestConfig).toContain('postgresql://');
  });
});
