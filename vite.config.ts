import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    target: 'node18',
    outDir: 'dist',
    lib: {
      entry: path.resolve(__dirname, 'src/MigrationRunner.ts'),
      formats: ['cjs'],
      fileName: () => 'migrator.js',
    },
    rollupOptions: {
      external: ['fs', 'path', 'util'],
    },
  },
  test: {
    environment: 'node',
    watch: false,
    coverage: {
      thresholds: {
        lines: 90,
      },
    },
  },
});
