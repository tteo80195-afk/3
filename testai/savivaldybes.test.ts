import { expect, it } from 'vitest';
import ribos from '../data/zemelapis.json';
import { vietines } from '../src/ekranai/Zemelapis';
import { ikelk } from '../src/variklis/schema';
import zinios from '../data/savivaldybiu-zinios.json';
import suma from '../data/savivaldybes.json';
import P from '../data/priemones.json';
import { SAVIVALDYBES } from '../src/variklis/savivaldybes';
import { laiskasSavivaldybei, suliekSavivaldybes, type Savivaldybe, type SavivaldybesZinia } from '../src/variklis/savivaldybe';
import { savSakinys, savZinia } from '../src/ekranai/Savivaldybe';

const S = suma as Savivaldybe[]; const Z = zinios as SavivaldybesZinia[];

it('visos 60 savivaldybių; „yra“ reiškia tikrą priemonę sąraše', () => {
  expect(S.map((x) => x.savivaldybe).sort()).toEqual([...SAVIVALDYBES].sort());
  const id = new Set(P.map((p) => p.id));
  for (const s of S) { if (s.verslo_programa === 'yra') expect(s.priemones.length, s.savivaldybe).toBeGreaterThan(0); for (const p of s.priemones) expect(id.has(p), `${s.savivaldybe}: ${p}`).toBe(true); }
});
it('perskaityta žinia turi šaltinį ir ištrauką iki 15 žodžių', () => {
  for (const z of Z) {
    expect(z.puslapis).toMatch(/^https:\/\//); expect(!!z.kas).toBe(z.lygis === 'skaityta');
    if (z.lygis === 'skaityta') { expect(z.saltinis!.url).toMatch(/^https:/); expect(z.citata!.split(' ').length, z.savivaldybe).toBeLessThanOrEqual(15); } else expect(z.saltinis).toBeUndefined();
  }
});
it('mūsų patikrintas įrašas savivaldybę paverčia „yra“; Rietavas ir Elektrėnai – be sąlygų', () => {
  const b = (s: string) => S.find((x) => x.savivaldybe === s)!;
  for (const s of ['Prienų r.', 'Šakių r.', 'Visagino', 'Kupiškio r.']) { expect(b(s).verslo_programa, s).toBe('yra'); expect(b(s).priemones.some((p) => p.startsWith('svv-')), s).toBe(true); expect(savZinia(s, ['mb'])).toBeUndefined(); }
  for (const s of ['Rietavo', 'Elektrėnų']) { expect(b(s).verslo_programa, s).toBe('yra_be_salygu'); expect(b(s).zinia!.puslapis).toMatch(/rietavas|elektrenai/); }
  expect(b('Visagino').priemones).toContain('uzt-vui');
});
it('Kaunas, Utena ir Širvintos – trys skirtingi sakiniai, Šiaulių rajonui – nieko', () => {
  const t = ['Kauno m.', 'Utenos r.', 'Širvintų r.'].map((s) => savSakinys(savZinia(s, ['mb'])!));
  expect(new Set(t).size).toBe(3); expect(t[0]).toContain('neradome'); expect(t[1]).toContain('turi programą'); expect(t[2]).toContain('dar nepatikrinome');
  expect(savZinia('Šiaulių r.', ['mb'])).toBeUndefined(); expect(savZinia('Kauno m.', ['bendruomene'])).toBeUndefined();
});
it('suliejant vadovas laimi, nebent netikrino, o mes perskaitėme', () => {
  const m = (savivaldybe: string): SavivaldybesZinia => ({ savivaldybe, lygis: 'skaityta', puslapis: 'https://x.lt', kas: 'K', saltinis: { pavadinimas: 'S', url: 'https://y.lt', oficialus: false }, citata: 'c', patikrinta: '2026-12-28' });
  const r = suliekSavivaldybes({ patikrinta: '2026-12-28', savivaldybes: { A: { verslo_programa: 'nerasta', priemones: [], pastaba: 'V' }, B: { verslo_programa: 'netikrinta', priemones: [], pastaba: 'V' }, C: { verslo_programa: 'yra', priemones: ['x'] } } }, [m('A'), m('B'), m('C')]);
  expect(r.map((x) => [x.verslo_programa, x.pastaba, !!x.zinia])).toEqual([['nerasta', 'V', true], ['yra_be_salygu', undefined, true], ['yra', undefined, false]]);
});
it('laiškas – iš atsakymų, be „undefined“', () => {
  const t = laiskasSavivaldybei('Utenos r.', { formos: ['individuali_veikla'], tikslai: ['iranga'] }, 5000);
  expect(t).toContain('Utenos r. savivaldybė. Planuoju pirkti įrangą ar įrankius, tai kainuotų apie 5\u00a0000\u00a0€.'); expect(t).toContain('individual');
  const n = laiskasSavivaldybei('Utenos r.', { formos: ['gyventojas'], tikslai: [] }, null); expect(n).toContain('Planuojamos veiklos vieta'); expect(n).not.toMatch(/undefined|null|dirbu/);
});
it('žemėlapyje visos 60, ribos – paprasti keliai, vietinės priemonės randamos', () => {
  expect(ribos.map((r) => r.savivaldybe).sort()).toEqual([...SAVIVALDYBES].sort());
  for (const r of ribos) { expect(r.d).toMatch(/^M[-\d. LMZ]+Z$/); expect(r.x).toBeGreaterThan(0); }
  expect(vietines('Šiaulių m.', ikelk(P)).length).toBeGreaterThanOrEqual(6);
  for (const s of S) for (const id of s.priemones) if (/^(svv|siauliu)-/.test(id)) expect(vietines(s.savivaldybe, ikelk(P)).map((p) => p.id), s.savivaldybe).toContain(id);
});
