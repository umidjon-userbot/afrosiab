import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` → normal multi-file build in dist/
// `npm run build:single` → one self-contained index.html (used for the hosted preview)
export default defineConfig(({ mode }) => ({
  // relative asset paths so the build works under any sub-path (e.g. GitHub Pages: user.github.io/repo/)
  base: './',
  plugins: [react(), tailwindcss(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 2000 },
}))
