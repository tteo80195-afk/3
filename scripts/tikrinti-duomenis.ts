import { readFileSync } from 'node:fs';
import { patikrintiPriemones } from '../src/variklis/schema';
import { dabartineBusena } from '../src/variklis/busena';
import type { Priemone } from '../src/tipai';

const kelias = process.argv[2] ?? 'data/priemones.json';
const duomenys = JSON.parse(readFileSync(kelias, 'utf8'));
const { klaidos, perspejimai } = patikrintiPriemones(duomenys);
for (const p of perspejimai) console.log(`! ${p}`);
if (klaidos.length) {
  for (const k of klaidos) console.error(`✗ ${k}`);
  console.error(`\n${kelias}: klaidų – ${klaidos.length}`);
  process.exit(1);
}
const dabar = new Date();
for (const p of duomenys as Priemone[]) {
  const b = dabartineBusena(p, dabar);
  console.log(`✓ ${p.id.padEnd(40)} ${p.demo ? 'DEMO ' : ''}${b.busena}${b.pastaba ? ` – ${b.pastaba}` : ''}`);
}
