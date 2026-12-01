import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { environment: 'node', include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'], coverage: {
    provider: 'v8', reporter: ['text', 'html', 'json-summary'], include: ['src/server/**/*.ts'],
    reportsDirectory: '../04_Testes/evidencias/coverage', exclude: ['src/server/index.ts'], thresholds: { lines: 80, functions: 80, branches: 75, statements: 80 },
  } },
});
