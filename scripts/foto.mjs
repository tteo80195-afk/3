// Nufotografuoja ekranus telefone ir kompiuteryje. Naudojimas: node scripts/foto.mjs [aplankas] [tik,šie,vardai]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { preview } from 'vite';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(`${execSync('npm root -g').toString().trim()}/playwright`); }

const [aplankas = 'nuotraukos', tik] = process.argv.slice(2);
if (!existsSync('dist/index.html')) { console.error('Pirma paleiskite: npm run build'); process.exit(1); }
mkdirSync(aplankas, { recursive: true });
const { EKRANAI, TIKRI, BUSENA } = await import('./foto-ekranai.mjs');
const s = await preview({ preview: { port: 4199, strictPort: true }, logLevel: 'error' });
const n = await pw.chromium.launch();
let bloga = 0;
const darbai = [[390, 844], [1440, 900]].flatMap(([w, h]) => [...EKRANAI.filter((e) => !e.kelias.startsWith('priemone/')), ...TIKRI].filter((e) => !tik || tik.split(',').includes(e.vardas)).map((e) => [w, h, e]));
async function viena([w, h, e]) {
  const c = await n.newContext({ viewport: { width: w, height: h }, locale: 'lt-LT', timezoneId: 'Europe/Vilnius', reducedMotion: 'reduce' });
  c.setDefaultTimeout(8000);
  const blogai = (t) => { bloga++; console.error(`${e.vardas} ${w}: ${t}`); };
  try {
    await c.addInitScript((b) => localStorage.setItem('paramu-radaras', JSON.stringify(b)), e.busena ?? BUSENA);
    const p = await c.newPage();
    p.on('pageerror', (x) => blogai(x.message));
    p.on('console', (m) => { if (m.type() === 'error') blogai(m.text()); });
    await p.goto(`http://localhost:4199/#/${e.kelias}`);
    await p.waitForSelector('main h1');
    await p.evaluate(() => document.fonts.ready);
    if (e.veiksmas) await e.veiksmas(p);
    const plotis = await p.evaluate(() => document.documentElement.scrollWidth);
    if (plotis > w) blogai(`turinys platesnis už ekraną (${plotis})`);
    await p.screenshot({ path: `${aplankas}/${e.vardas}-${w}.png`, fullPage: true });
  } catch (x) { blogai(x.message.split('\n')[0]); }
  await c.close();
}
// Po keturis ekranus vienu metu.
await Promise.all([0, 1, 2, 3].map(async () => { while (darbai.length) await viena(darbai.shift()); }));
await n.close(); await s.close();
console.log(bloga ? `Klaidų: ${bloga}` : 'Nuotraukos padarytos, klaidų nėra.');
process.exit(bloga ? 1 : 0);
