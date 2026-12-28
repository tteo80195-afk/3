import { describe, expect, it } from 'vitest';
import { PRIEMONES } from '../src/duomenys';
import { csv } from '../src/variklis/klientai';
import { pritaikykSavininko, savaitesEile, skaitykCsv, skaitykSavininko, STULPELIAI } from '../src/variklis/savininkas';
import { tikrinkPriemones } from '../src/variklis/schema';

const D = '2027-01-11'; const T = (t: string) => t.replace(/\u00a0/g, ' ');
const sk = (...e: string[][]) => skaitykSavininko(skaitykCsv(csv([[...STULPELIAI], ...e])), D);
describe('savininko savaitė', () => {
  it('naujas terminas ir suma pakeičia įrašą, o schema lieka tvarkinga', () => {
    const x = sk(['vvg-zarasu-verslas-11', 'iki', '2027-02-15', 'Paraiškos priimamos iki 2027-02-15; "pratęsta"', '', D], ['vvg-zarasu-verslas-11', 'suma', '80 000 €', 'iki 80 000 Eur', '', D]); expect(x.klaidos).toEqual([]);
    const r = pritaikykSavininko(PRIEMONES, x.eilutes); const p = r.priemones.find((q) => q.id === 'vvg-zarasu-verslas-11')!; expect(r.klaidos).toEqual([]);
    expect([p.terminas.iki, p.statusas, p.suma.max, T(p.suma.tekstas ?? ''), p.patikrinta]).toEqual(['2027-02-15', 'atviras', 80000, 'iki 80 000 €', D]); expect(p.irodymai!.find((i) => i.laukas === 'terminas')!.citata).toContain('"pratęsta"');
    expect(tikrinkPriemones(r.priemones).klaidos).toEqual([]);
  });
  it('uždaryta, galioja ir atidėta pradžia', () => {
    const r = pritaikykSavininko(PRIEMONES, sk(['vvg-varenos-pradzia', 'uzdaryta', '', '', '', D], ['svv-siauliu-r', 'galioja', '', '', '', D], ['vvg-lazdiju-aktyvumas-24', 'nuo', '2027-03-01', 'nuo 2027-03-01', '', D]).eilutes); const g = (id: string) => r.priemones.find((q) => q.id === id)!;
    expect(g('vvg-varenos-pradzia').statusas).toBe('uzdarytas'); expect(g('svv-siauliu-r').patikrinta).toBe(D); expect(g('vvg-lazdiju-aktyvumas-24').statusas).toBe('patvirtintas'); expect(tikrinkPriemones(r.priemones).klaidos).toEqual([]);
  });
  it('klaidos – žodžiais, su eilute ir pavyzdžiu', () => {
    expect(sk(['a', 'iki', 'kovo 3', '', '', D], ['b', 'atidaryta', '', '', '', D], ['c', 'suma', 'daug', 'x', '', '2030-01-01']).klaidos).toEqual([expect.stringMatching(/^2 eilutė \(a\): data „kovo 3“ netinka/), expect.stringMatching(/^2 eilutė \(a\): trūksta sakinio/), expect.stringMatching(/^3 eilutė \(b\): „atidaryta“ nesuprantu/), expect.stringMatching(/^4 eilutė \(c\): patikros data/), expect.stringMatching(/^4 eilutė \(c\): suma „daug“/)]);
    expect(pritaikykSavininko(PRIEMONES, sk(['nera-tokios', 'galioja', '', '', '', D]).eilutes).klaidos[0]).toMatch(/sąraše nėra/);
    const dal = PRIEMONES.find((p) => p.dalys || p.pakopos)!; expect(pritaikykSavininko(PRIEMONES, sk([dal.id, 'suma', '5', 'x', '', D]).eilutes).klaidos[0]).toMatch(/Perduokite programuotojui/);
  });
  it('vėliau iš naujo patikrintas įrašas senos pataisos nebepriima; „Excel“ perrašytas failas skaitomas', () => {
    const p = { ...PRIEMONES[0]!, patikrinta: '2027-01-12' }; expect(pritaikykSavininko([p], sk([p.id, 'uzdaryta', '', '', '', D]).eilutes).priemones[0]).toBe(p);
    expect(skaitykSavininko(skaitykCsv('\ufeffid;kas;reiksme;sakinys;nuoroda;data\r\nx;iki;2027.03.31;abc;;2027.01.11\r\n'), D).eilutes[0]).toMatchObject({ reiksme: '2027-03-31', data: D });
  });
  it('savaitės eilė: pirmiausia pasikeitę, ne daugiau 12, be pasibaigusių', () => {
    const e = savaitesEile(PRIEMONES, (id) => (id === 'svv-siauliu-r' ? 'pasikeite' : id.startsWith('vvg') ? 'sutampa' : 'neatverta'), D); expect(e[0]!.p.id).toBe('svv-siauliu-r'); expect(e).toHaveLength(12); expect(e.every((x) => !x.p.terminas.iki || x.p.terminas.iki >= D)).toBe(true);
  });
});
