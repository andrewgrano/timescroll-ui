import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: {
    // Ship readable CSS, with light-dark() left as written.
    target: 'esnext',
    cssMinify: false,
    cssCodeSplit: true,
    minify: false,
    lib: {
      // The CSS is its own entry, so the types don't refer to a file that isn't shipped.
      entry: { index: 'src/index.ts', styles: 'src/styles/index.css' },
      formats: ['es'],
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      // Keeps the files separate, so 'use client' in Timeline doesn't apply to everything else.
      output: { preserveModules: true, preserveModulesRoot: 'src' },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: 'tests/setup.ts',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.ts'],
  },
});
