import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
  js.configs.recommended,
  ...nextVitals,
  { rules: { 'no-unused-vars': ['error', { caughtErrors: 'none', args: 'none' }] } },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'docs/walljudge-handoff/**', 'test-results/**', 'playwright-report/**']),
]);
