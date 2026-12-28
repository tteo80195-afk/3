import { createHash } from 'node:crypto';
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

/** Aptarnavimo scenarijus (sw.js): visi surinktos programos failai, kad ji atsidarytų ir be interneto. Versija – failų sąrašo ir turinio santrauka. */
const beInterneto = () => ({
  name: 'be-interneto', enforce: 'post' as const,
  generateBundle(this: { emitFile(f: { type: 'asset'; fileName: string; source: string }): string }, _: unknown, b: Record<string, { type: string; code?: string; source?: string | Uint8Array }>) {
    const failai = Object.keys(b).filter((f) => !/\.(map|woff|ttf)$/.test(f)).sort(); const h = createHash('sha256');
    for (const f of failai) h.update(f).update(b[f]!.code ?? b[f]!.source ?? '');
    const sw = readFileSync(new URL('./src/sw/sw.js', import.meta.url), 'utf8').replace('__VERSIJA__', h.digest('hex').slice(0, 12)).replace('__FAILAI__', JSON.stringify([...new Set(['index.html', ...failai])].map((f) => `./${f}`)));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
  },
});
/** Kada duomenys paskutinį kartą tikrinti: rodome, kai nėra interneto arba kai seniai neatnaujinta. */
const DUOMENU_DIENA = [(JSON.parse(readFileSync(new URL('./data/patikra.json', import.meta.url), 'utf8')) as { kada: string }).kada, ...(skaityti('./data/priemones.json') as { patikrinta: string | null }[]).map((p) => p.patikrinta ?? '')].sort().at(-1)!;

// `VIENAS=1` surenka vieną .html failą, kurį galima atidaryti be serverio.
export default defineConfig({
  base: './',
  // Savivaldybių formos įdedamos į programą kaip duomenys (`?inline`).
  assetsInclude: ['**/*.docx'],
  // Bandomųjų įrašų kodas ir užrašai į surinktą programą nepatenka.
  define: { __DUOMENU_DIENA__: JSON.stringify(DUOMENU_DIENA), __SW__: JSON.stringify(!process.env.VIENAS), __BANDOMIEJI__: JSON.stringify(!!process.env.DEMO || !!process.env.VITEST) },
  plugins: [duomenys(), ...(process.env.VIENAS ? [viteSingleFile()] : [beInterneto()])],
  build: { outDir: process.env.ISVESTIS ?? (process.env.VIENAS ? 'dist-vienas' : 'dist'), chunkSizeWarningLimit: 3000 },
  test: { include: ['testai/**/*.test.ts'] },
});
