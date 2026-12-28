/**
 * Sudeda data/priemones.json iš dviejų šaltinių ir patikrina pagal schemą:
 *   1) DUOMENYS/priemones.json šakoje `uzduotys` – projekto vadovo patikrinti įrašai, jie visada laimi;
 *   2) data/surinkta.json – šioje šakoje surinkti įrašai, papildo tai, ko vadovo faile nėra.
 *   3) data/pataisos.json – mūsų faktų audito pataisos: taikomos paskutinės, bet tik kol vadovo įrašas nepasikeitė.
 *   4) data/savininko-pataisos.csv – ką savininkas pamatė per savaitinę patikrą (ATNAUJINIMAS.md).
 *   npm run duomenys                 – parsisiųsti, sulieti, patikrinti ir įrašyti
 *   npm run duomenys -- kelias.json  – tik patikrinti nurodytą failą
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { nepatikrinta, sarasas, tikrinkPriemones } from '../src/variklis/schema';
import { createHash } from 'node:crypto';
import { pritaikyk, type Pataisos } from '../src/variklis/pataisos';
import { suderinkStatusa, suliek } from '../src/variklis/suliejimas';
import { laikoVerdiktas } from '../src/variklis/vertink';
import { vilniausData } from '../src/variklis/datos';
import type { Priemone } from '../src/tipai';
import { pritaikykSavininko, skaitykCsv, skaitykSavininko } from '../src/variklis/savininkas';
import { suliekSavivaldybes, type VadovoSavivaldybes, type SavivaldybesZinia } from '../src/variklis/savivaldybe';

const VIETA = 'data/priemones.json';
const SURINKTA = 'data/surinkta.json';
const SAVININKO = 'data/savininko-pataisos.csv';
const failas = process.argv[2];
const stabdyk = (t: string): never => { console.error(t); process.exit(1); };
const git = (...a: string[]) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64e6 });

function skaityk(turinys: string, kas: string): Priemone[] {
  let d: unknown;
  try { d = JSON.parse(turinys); } catch (e) { stabdyk(`${kas}: ne tvarkingas JSON – ${(e as Error).message}`); }
  if (Array.isArray(d)) d = d.map((p) => suderinkStatusa(p as Priemone));
  const { klaidos, perspejimai } = tikrinkPriemones(d);
  for (const p of perspejimai) console.log(`! ${p}`);
  if (klaidos.length) stabdyk(`${klaidos.map((k) => `✗ ${k}`).join('\n')}\n${kas}: klaidų ${klaidos.length}. Niekas neįrašyta.`);
  return sarasas(d) as Priemone[];
}

let s: Priemone[];
if (failas) s = skaityk(readFileSync(failas, 'utf8'), failas);
else {
  let vadovo: Priemone[] = [];
  try { git('fetch', '--quiet', 'origin', 'uzduotys'); } catch { stabdyk('Nepavyko pasiekti šakos „uzduotys“ (git fetch).'); }
  if (git('ls-tree', '--name-only', 'FETCH_HEAD', 'DUOMENYS/priemones.json').trim()) vadovo = skaityk(git('show', 'FETCH_HEAD:DUOMENYS/priemones.json'), 'Vadovo failas');
  else console.log('Šakoje „uzduotys“ dar nėra DUOMENYS/priemones.json – naudoju tik surinktus įrašus.');
  const r = suliek(vadovo, skaityk(readFileSync(SURINKTA, 'utf8'), SURINKTA));
  for (const p of r.pakeisti) console.log(`= ${p.mano} pakeistas vadovo įrašu „${p.vadovo}“ (${p.del})`);
  for (const p of r.skiriasi) console.log(`! ${p.id}: ${p.laukas} skiriasi – vadovo ${p.vadovo}, surinkta ${p.surinkta}. Palieku vadovo.`);
  for (const p of r.panasus) console.log(`? ${p.mano} ir vadovo „${p.vadovo}“ remiasi tuo pačiu puslapiu – patikrinkite, ar tai ne tas pats`);
  // Mūsų laukai (`tik_jei`, `saskaita`, `dalys`, `fiksuota`): tų pačių šaltinio sąlygų santrauka, kurios vadovo schemoje nėra. `tvarka` – tik kur jos nenurodė vadovas.
  const papildymai = JSON.parse(readFileSync('data/papildymai.json', 'utf8')) as Record<string, Partial<Priemone>>;
  for (const id of Object.keys(papildymai)) if (!r.priemones.some((p) => p.id === id)) console.log(`? data/papildymai.json: priemonės „${id}“ nebėra`);
  const pataisos = JSON.parse(readFileSync('data/pataisos.json', 'utf8')) as Pataisos;
  const t = pritaikyk(r.priemones.map((p) => ({ ...papildymai[p.id], ...p })), pataisos, (x) => createHash('sha256').update(x).digest('hex').slice(0, 12));
  for (const x of t.pritaikyta) console.log(`~ ${x.id}: pataisyta pagal ${x.kada} auditą (${x.laukai.join(', ')})`);
  for (const x of t.pasikeite) console.log(`! ${x}: vadovas įrašą pakeitė po audito, todėl mūsų pataisos netaikau. Peržiūrėkite ir ištrinkite ją iš data/pataisos.json`);
  for (const x of t.nera) console.log(`? data/pataisos.json: priemonės „${x}“ nebėra`);
  // Savininko savaitinės patikros pataisos (`npm run savaite`) – naujausios, todėl paskutinės.
  let galutiniai = t.priemones;
  if (existsSync(SAVININKO)) {
    const x = skaitykSavininko(skaitykCsv(readFileSync(SAVININKO, 'utf8')), process.env.DIENA ?? vilniausData(new Date())); const y = pritaikykSavininko(galutiniai, x.eilutes); const kl = [...x.klaidos, ...y.klaidos];
    if (kl.length) stabdyk(`${SAVININKO}:\n${kl.map((k) => `✗ ${k}`).join('\n')}\nNiekas neįrašyta.`);
    for (const z of y.pritaikyta) console.log(`~ savininko patikra: ${z}`); galutiniai = y.priemones;
  }
  s = skaityk(JSON.stringify(galutiniai), 'Sulietas sąrašas');
  writeFileSync(VIETA, `${JSON.stringify(s, null, 2)}\n`);
}
// Vadovo profiliai su rankiniu atsakymu – testams (testai/tikri.test.ts).
if (!failas && git('ls-tree', '--name-only', 'FETCH_HEAD', 'DUOMENYS/profiliai.json').trim()) writeFileSync('testai/vadovo-profiliai.json', git('show', 'FETCH_HEAD:DUOMENYS/profiliai.json'));
// Kas žinoma apie kiekvieną savivaldybę: vadovo sąrašas laimi, mūsų – tik papildo šaltiniu.
if (!failas && git('ls-tree', '--name-only', 'FETCH_HEAD', 'DUOMENYS/savivaldybes.json').trim()) {
  const v = JSON.parse(git('show', 'FETCH_HEAD:DUOMENYS/savivaldybes.json')) as VadovoSavivaldybes;
  writeFileSync('data/savivaldybes.json', `${JSON.stringify(suliekSavivaldybes(v, JSON.parse(readFileSync('data/savivaldybiu-zinios.json', 'utf8')) as SavivaldybesZinia[]), null, 1)}\n`);
}
const siandien = vilniausData(new Date());
for (const p of s) console.log(`✓ ${p.id.padEnd(36)} ${p.statusas.padEnd(12)} → ${nepatikrinta(p) ? 'nepatikrinta' : laikoVerdiktas(p, siandien).verdiktas}`);
console.log(`Įrašų: ${s.length}, iš jų patikrintų: ${s.filter((p) => !nepatikrinta(p)).length}.`);
