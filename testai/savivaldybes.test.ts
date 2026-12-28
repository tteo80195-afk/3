import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SAVIVALDYBES } from '../src/variklis/savivaldybes';
import { laiskasSavivaldybei, type SavZinia } from '../src/variklis/savivaldybe';
import type { Priemone } from '../src/tipai';

const Z = JSON.parse(readFileSync('data/savivaldybes.json', 'utf8')) as SavZinia[];
const P = JSON.parse(readFileSync('data/priemones.json', 'utf8')) as Priemone[];
const savos = (p: Priemone) => p.salygos.filter((s) => s.laukas === 'savivaldybe').flatMap((s) => [s.reiksme].flat() as string[]);
/** Turi savo verslo paramą tarp priemonių (Užimtumo tarnybos ir vietos veiklos grupių neskaičiuojame). */
const turi = (sav: string) => P.some((p) => /^(svv|siauliu-m)-/.test(p.id) && savos(p).includes(sav));

it('kiekviena savivaldybė arba turi priemonę, arba žinią – ir ne abi', () => {
  for (const s of SAVIVALDYBES) expect(turi(s) !== Z.some((z) => z.savivaldybe === s), s).toBe(true);
  expect(new Set(Z.map((z) => z.savivaldybe)).size).toBe(Z.length);
});
it('perskaityta žinia turi šaltinį ir ištrauką iki 15 žodžių', () => {
  for (const z of Z) {
    expect(z.puslapis).toMatch(/^https:\/\//); expect(!!z.kas).toBe(z.lygis === 'skaityta');
    if (z.lygis === 'skaityta') { expect(z.saltinis!.url).toMatch(/^https:/); expect(z.citata!.split(' ').length, z.savivaldybe).toBeLessThanOrEqual(15); } else expect(z.saltinis).toBeUndefined();
  }
});
it('laiškas – iš atsakymų, be „undefined“', () => {
  const t = laiskasSavivaldybei('Utenos r.', { formos: ['individuali_veikla'], tikslai: ['iranga'] }, 5000);
  expect(t).toContain('Utenos r. savivaldybė. Planuoju pirkti įrangą ar įrankius, tai kainuotų apie 5\u00a0000\u00a0€.'); expect(t).toContain('individual');
  const n = laiskasSavivaldybei('Utenos r.', { formos: ['gyventojas'], tikslai: [] }, null); expect(n).toContain('Planuojamos veiklos vieta'); expect(n).not.toMatch(/undefined|null|dirbu/);
});
