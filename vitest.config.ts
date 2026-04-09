import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

process.env.DATABASE_URL ??=
  'postgresql://interview_eval:interview_eval_dev@localhost:5432/interview_eval?schema=public';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'src'),
    },
  },
  test: {
    environment: 'node',
    globals: false,
    include: ['src/tests/**/*.test.ts'],
    fileParallelism: false,
    maxConcurrency: 1,
  },
});
