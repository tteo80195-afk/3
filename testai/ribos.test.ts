import { expect, it } from 'vitest';
import vadovo from './vadovo-profiliai.json';
import { eilutes, PRIEMONES } from '../src/duomenys';
import { skaiciuokPriemone } from '../src/variklis/pinigai';
import { TUSCIA } from '../src/saugykla';
import type { Profilis } from '../src/tipai';

const S = '2026-12-28'; const KAINOS = [1, 333.33, 999.99, 1500, 2999, 3000, 3001, 5000, 12_345.67, 50_000, 200_000, 3_000_000, 90_000_000];
/** Kiekviena priemonė, kiekvienas vadovo profilis, 13 kainų: matematika negali prieštarauti skelbimo ribai. */
it('parama niekada neviršija ribos, dalies ir kainos, o su sava dalimi sudaro visą kainą', () => {
  const blogai: string[] = []; let n = 0;
  for (const x of vadovo.profiliai) {
    const pries = new Map<string, number>();
    for (const kaina of KAINOS) for (const e of eilutes({ ...TUSCIA, atsakymai: x.profilis as never as Profilis, projektoSuma: kaina }, S)) {
      const k = `${x.id} ${e.p.id} ${kaina}`; const { parama: r, p, gali } = e; const max = p.suma.max ?? Infinity; const c = 0.011;
      if (gali && (gali.suma > max + c || gali.suma > kaina + c)) blogai.push(`${k}: gali būti ${gali.suma}, riba ${max}`);
      if (!r) continue; n++;
      if (!Number.isFinite(r.parama) || r.parama < 0 || r.savi < -c) blogai.push(`${k}: neigiama ar ne skaičius ${JSON.stringify(r)}`);
      if (r.parama > max + c) blogai.push(`${k}: ${r.parama} > riba ${max}`);
      if (r.parama > kaina + c) blogai.push(`${k}: ${r.parama} > kaina`);
      if (e.dalis.riba !== null && r.parama > e.dalis.riba + c) blogai.push(`${k}: ${r.parama} > tikslo riba ${e.dalis.riba}`);
      const proc = Math.max(p.intensyvumas.max ?? 0, ...(p.pakopos ?? []).map((y) => y.procentai ?? 0)); if (!p.fiksuota && proc && r.parama > kaina * proc / 100 + c) blogai.push(`${k}: ${r.parama} > ${p.intensyvumas.max} %`);
      if (Math.abs(r.parama + r.savi - kaina) > c) blogai.push(`${k}: ${r.parama} + ${r.savi} ≠ ${kaina}`);
      if (gali && gali.suma < r.parama - c) blogai.push(`${k}: „gali būti“ ${gali.suma} mažiau už ${r.parama}`);
      if ((pries.get(p.id) ?? 0) > r.parama + c) blogai.push(`${k}: brangesniam projektui mažiau (${pries.get(p.id)} → ${r.parama})`); pries.set(p.id, r.parama);
    }
  }
  expect(n).toBeGreaterThan(5000); expect(blogai.slice(0, 20).join("\n")).toBe("");
});

it('du tikslai neduoda daugiau nei dosnesnis iš jų: 100 % iki 150 € ir 80 % iki 3 000 € nėra 100 % iki 3 000 €', () => {
  const blogai: string[] = []; let n = 0; const prof = [{}, { formos: ['individuali_veikla'], veiklos_men: 6, amzius: 25 }, { formos: ['uab'], veiklos_men: 60, amzius: 45 }] as Profilis[];
  for (const p of PRIEMONES) if (p.dalys || p.pakopos) for (const a of p.tikslai) for (const b of p.tikslai) if (a < b) for (const pr of prof) for (const kaina of KAINOS) {
    const x = (t: string[]) => skaiciuokPriemone(p, kaina, undefined, {}, t, pr); const [va, vb, vab] = [x([a]), x([b]), x([a, b])]; const d = Math.max(va.parama?.parama ?? 0, vb.parama?.parama ?? 0); n++;
    if ((vab.parama?.parama ?? 0) > d + 0.011) blogai.push(`${p.id} ${a}+${b} ${kaina}: ${vab.parama!.parama} > ${d}`);
    if (vab.maziausiai && vab.maziausiai.parama > vab.parama!.parama) blogai.push(`${p.id} ${a}+${b} ${kaina}: mažiausiai > daugiausia`);
  }
  expect(n).toBeGreaterThan(500); expect(blogai.slice(0, 20).join('\n')).toBe('');
  const s = PRIEMONES.find((p) => p.id === 'svv-siauliu-r')!; const v = (t: string[], kaina: number) => skaiciuokPriemone(s, kaina, undefined, {}, t, { formos: ['individuali_veikla'], veiklos_men: 6, amzius: 25 }).parama!.parama;
  expect(v(['steigimas', 'iranga'], 3000)).toBe(2400); expect(v(['steigimas'], 3000)).toBe(150);
});
