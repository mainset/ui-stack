import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'packages/*/src/**/*.test.{mts,tsx}',
      'scripts/__tests__/*.test.mts',
    ],
    // NOTE: stylesheets imported by element modules are irrelevant to class-name logic
    css: false,
    coverage: {
      // NOTE: with {include}, a file no test loads is in the report too, at 0%
      include: ['packages/*/src/**/*.{mts,tsx}'],
      exclude: ['**/__tests__/**'],
    },
  },
});
