import { defineConfig } from 'vitest/config';

/** Unit tests for the order worker (pure functions; no Workers runtime needed). */
export default defineConfig({
  test: { include: ['worker/**/*.spec.ts'], environment: 'node' },
});
