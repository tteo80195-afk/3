/**
 * Parsiunčia DUOMENYS/priemones.json iš šakos `uzduotys`, patikrina pagal schemą ir įrašo į data/priemones.json.
 *   npm run duomenys                 – parsisiųsti ir patikrinti
 *   npm run duomenys -- kelias.json  – tik patikrinti nurodytą failą
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { nepatikrinta, sarasas, tikrinkPriemones } from '../src/variklis/schema';
import { laikoVerdiktas } from '../src/variklis/vertink';
import { vilniausData } from '../src/variklis/datos';
import type { Priemone } from '../src/tipai';

const VIETA = 'data/priemones.json';
const failas = process.argv[2];
const stabdyk = (t: string): never => { console.error(t); process.exit(1); };
const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64e6 });

let turinys = '';
if (failas) turinys = readFileSync(failas, 'utf8');
else {
  try { git('fetch', '--quiet', 'origin', 'uzduotys'); } catch { stabdyk('Nepavyko pasiekti šakos „uzduotys“ (git fetch).'); }
  if (!git('ls-tree', '--name-only', 'FETCH_HEAD', 'DUOMENYS/priemones.json').trim()) {
    console.log('Šakoje „uzduotys“ dar nėra DUOMENYS/priemones.json. Tikrinu dabartinį failą.');
    turinys = readFileSync(VIETA, 'utf8');
  } else turinys = git('show', 'FETCH_HEAD:DUOMENYS/priemones.json');
}

let duomenys: unknown;
try { duomenys = JSON.parse(turinys); } catch (e) { stabdyk(`Failas nėra tvarkingas JSON: ${(e as Error).message}`); }
const { klaidos, perspejimai } = tikrinkPriemones(duomenys);
for (const p of perspejimai) console.log(`! ${p}`);
if (klaidos.length) stabdyk(`${klaidos.map((k) => `✗ ${k}`).join('\n')}\nKlaidų: ${klaidos.length}. Failas neįrašytas.`);

const s = sarasas(duomenys) as Priemone[];
const siandien = vilniausData(new Date());
for (const p of s) console.log(`✓ ${p.id.padEnd(36)} ${p.statusas.padEnd(12)} → ${nepatikrinta(p) ? 'nepatikrinta' : laikoVerdiktas(p, siandien).verdiktas}`);
if (!failas) writeFileSync(VIETA, `${JSON.stringify(s, null, 2)}\n`);
console.log(s.length ? `Įrašų: ${s.length}.` : 'Tikrų įrašų dar nėra – programa rodys bandomuosius (DEMO).');
