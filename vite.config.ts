import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `VIENAS=1` surenka vieną .html failą, kurį galima atidaryti be serverio.
export default defineConfig({
  base: './',
  plugins: [preact(), ...(process.env.VIENAS ? [viteSingleFile()] : [])],
  build: { outDir: process.env.VIENAS ? 'dist-vienas' : 'dist', chunkSizeWarningLimit: 3000 },
});
