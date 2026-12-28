import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import pataisos from '../data/pataisos.json';
import tikri from '../data/priemones.json';
import { priemone } from './profiliai';
import { patvirtinta, senatis, type Patikra } from '../src/variklis/patikra';
import { pries, pritaikyk, type Pataisos } from '../src/variklis/pataisos';
import type { Priemone } from '../src/tipai';

const s = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 12);
describe('senatis', () => {
  const p = priemone({ id: 'a', patikrinta: '2026-12-28' }); const x = (b: Patikra['priemones'][string]['b'], kada: string): Patikra => ({ kada, priemones: { a: { b, kada } } }); const nieko: Patikra = { kada: '2026-12-28', priemones: {} };
  it('perspėja tik po 45 dienų', () => { expect(senatis(p, nieko, '2027-02-11')).toBeNull(); expect(senatis(p, nieko, '2027-02-12')).toBe('Tikrinta prieš 46 d. Pasitikrinkite šaltinyje.'); });
  it('savaitinė patikra atnaujina datą tik tada, kai citata sutapo', () => {
    expect(senatis(p, x('sutampa', '2027-02-10'), '2027-02-12')).toBeNull(); expect(patvirtinta(p, x('sutampa', '2027-02-10'))).toBe('2027-02-10');
    expect(senatis(p, x('atverta', '2027-02-10'), '2027-02-12')).toMatch(/46 d/); expect(senatis(p, x('neatverta', '2027-02-10'), '2027-02-12')).toMatch(/46 d/);
  });
  it('pasikeitęs šaltinis perspėja iškart, kol žmogus jo neperžiūrėjo', () => {
    expect(senatis(p, x('pasikeite', '2027-01-04'), '2027-01-05')).toMatch(/^Šaltinis pasikeitė/); expect(senatis({ ...p, patikrinta: '2027-01-05' }, x('pasikeite', '2027-01-04'), '2027-01-05')).toBeNull();
  });
  it('netikrintam įrašui datos neišgalvojame', () => { expect(senatis({ ...p, patikrinta: null }, nieko, '2027-12-01')).toBeNull(); });
});
describe('audito pataisos', () => {
  const p = priemone({ id: 'a', patikrinta: '2026-12-01', suma: { min: null, max: 100, tekstas: null } }); const x: Pataisos = { a: { verdiktas: 'KLAIDA', kada: '2026-12-28', laukai: { suma: { min: null, max: 50, tekstas: null } }, pries: s(pries(p, ['suma'])) } };
  it('taikoma tam pačiam įrašui, o vadovo vėlesnis pakeitimas laimi', () => {
    expect(pritaikyk([p], x, s).priemones[0]).toMatchObject({ suma: { max: 50 }, patikrinta: '2026-12-28' });
    const r = pritaikyk([{ ...p, suma: { min: null, max: 70, tekstas: null } }], x, s); expect(r.priemones[0]!.suma.max).toBe(70); expect(r.pasikeite).toEqual(['a']);
  });
  it('visos pataisos pritaikytos ir kiekviena turi pagrindą', () => {
    for (const [id, y] of Object.entries(pataisos as unknown as Pataisos)) {
      const q = (tikri as unknown as Priemone[]).find((z) => z.id === id); expect(q, id).toBeDefined(); if (!y.laukai) continue;
      expect((y.pagrindas ?? []).length + (y.irodymai ?? []).length + (y.rasta ?? []).length, id).toBeGreaterThan(0); for (const [k, v] of Object.entries(y.laukai)) expect((q as unknown as Record<string, unknown>)[k], `${id}.${k}`).toEqual(v);
    }
  });
});
