import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    target: 'node18',
    outDir: 'dist',
    lib: {
      entry: {
        index: path.resolve(__dirname, 'src/index.ts'),
      },
      formats: ['cjs'],
      fileName: () => '[name].js',
    },
    rollupOptions: {
      external: ['fs', 'path', 'util'],
    },
  },
  test: {
    environment: 'node',
    watch: false,
    coverage: {
      include: ['src/**/*.ts'],
      thresholds: {
        lines: 90,
      },
    },
  },
});
