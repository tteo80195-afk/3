import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Programos duomenys: tikri įrašai iš data/priemones.json. Kol jų nėra – bandomieji iš data/demo.json.
 * Atsiradus bent vienam tikram, DEMO į surinktą programą nebepatenka.
 */
const skaityti = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as unknown[];
const duomenys = () => {
  const tikri = skaityti('./data/priemones.json');
  return { name: 'priemones', resolveId: (id: string) => (id === 'virtual:priemones' ? '\0priemones' : null),
    load: (id: string) => (id === '\0priemones' ? `export default ${JSON.stringify(process.env.DEMO || !tikri.length ? skaityti('./data/demo.json') : tikri)}` : null) };
};

// `VIENAS=1` surenka vieną .html failą, kurį galima atidaryti be serverio.
export default defineConfig({
  base: './',
  plugins: [preact(), duomenys(), ...(process.env.VIENAS ? [viteSingleFile()] : [])],
  build: { outDir: process.env.ISVESTIS ?? (process.env.VIENAS ? 'dist-vienas' : 'dist'), chunkSizeWarningLimit: 3000 },
  test: { include: ['testai/**/*.test.ts'] },
});
