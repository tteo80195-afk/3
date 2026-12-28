import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Programos duomenys: tikri įrašai iš data/priemones.json.
 * Bandomieji (testai/demo.json) patenka tik paleidus su DEMO=1 – juos naudoja e2e testai, į surinktą programą jų nededame niekada.
 */
const skaityti = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as unknown[];
const duomenys = () => {
  const tikri = skaityti(process.env.DEMO ? './testai/demo.json' : './data/priemones.json');
  return { name: 'priemones', resolveId: (id: string) => (id === 'virtual:priemones' ? '\0priemones' : null),
    load: (id: string) => (id === '\0priemones' ? `export default ${JSON.stringify(tikri)}` : null) };
};

// `VIENAS=1` surenka vieną .html failą, kurį galima atidaryti be serverio.
export default defineConfig({
  base: './',
  // Savivaldybių formos įdedamos į programą kaip duomenys (`?inline`).
  assetsInclude: ['**/*.docx'],
  // Bandomųjų įrašų kodas ir užrašai į surinktą programą nepatenka.
  define: { __BANDOMIEJI__: JSON.stringify(!!process.env.DEMO || !!process.env.VITEST) },
  plugins: [duomenys(), ...(process.env.VIENAS ? [viteSingleFile()] : [])],
  build: { outDir: process.env.ISVESTIS ?? (process.env.VIENAS ? 'dist-vienas' : 'dist'), chunkSizeWarningLimit: 3000 },
  test: { include: ['testai/**/*.test.ts'] },
});
