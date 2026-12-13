import { defineConfig } from 'tsup'

export default defineConfig([
  { entry: { index: 'src/index.ts' }, format: ['esm', 'cjs'], dts: true, clean: true, sourcemap: true, target: 'es2020' },
  { entry: { 'ntds-symbol': 'src/index.ts' }, format: ['iife'], globalName: 'ntds', minify: true, target: 'es2020' },
])
