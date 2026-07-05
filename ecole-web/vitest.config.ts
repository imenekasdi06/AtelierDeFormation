import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/features/**', 'src/store/**', 'src/lib/**'],
      thresholds: { lines: 70 },
      reporter: ['text', 'html'],
    },
    exclude: ['**/node_modules/**', '**/e2e/**', '**/*.spec.ts'],
  },
});
