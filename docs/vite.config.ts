// Builds the symbol reference (GitHub Pages) from `docs/src/` into `docs/`:
//
//   npm run docs
//
// The page is built from stareSDK components on Navy colour tokens, and draws every symbol with
// this checkout's own `src/`, so the reference always shows what the library ships.
//
// `docs/index.html` and `docs/assets/` are generated: edit `docs/src/` and rebuild.
import { readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))

/** `docs/` also holds the sources, so only the previous build's output is cleared. */
function cleanOutput(): Plugin {
  return {
    name: 'ntds-symbol-clean-docs-output',
    buildStart() {
      rmSync(join(here, 'assets'), { recursive: true, force: true })
      for (const f of readdirSync(here)) if (f === 'index.html') rmSync(join(here, f))
    },
  }
}

export default defineConfig({
  root: join(here, 'src'),
  base: './',
  publicDir: false,
  plugins: [cleanOutput()],
  build: {
    outDir: here,
    emptyOutDir: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      // framer-motion's "use client" directives mean nothing outside a server-components build.
      onwarn(warning, warn) {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
      },
    },
  },
})
