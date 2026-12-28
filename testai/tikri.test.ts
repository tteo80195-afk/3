import { describe, expect, it } from 'vitest';
import tikri from '../data/priemones.json';
import surinkta from '../data/surinkta.json';
import vadovo from './vadovo-profiliai.json';
import { PAVYZDZIAI } from './profiliai-mano';
import { priemone } from './profiliai';
import { eilutes, svarbiausia } from '../src/duomenys';
import { TUSCIA } from '../src/saugykla';
import { ikelk, nepatikrinta, tikrinkPriemones } from '../src/variklis/schema';
import { suliek } from '../src/variklis/suliejimas';
import { menesiuSkirtumas, vertink } from '../src/variklis/vertink';
import type { Profilis } from '../src/tipai';

// Tikri duomenys ir rankiniai atsakymai galioja patikrinimo dienai.
const DIENA = '2026-12-28';
const P = ikelk(tikri);

describe('tikri duomenys', () => {
  it('bent 20 patikrintų priemonių, nė vieno DEMO', () => {
    expect(P.filter((p) => !nepatikrinta(p)).length).toBeGreaterThanOrEqual(20);
    expect(P.some((p) => p.demo || /demo/i.test(p.id + p.pavadinimas))).toBe(false);
  });
  it('kiekvienas mūsų surinktas įrašas remiasi citata iki 15 žodžių; neatvertas – be sumų ir termino', () => {
    expect(tikrinkPriemones(surinkta).klaidos).toEqual([]);
    for (const p of ikelk(surinkta)) {
      if (p.patikrinta) { expect(p.irodymai?.length, p.id).toBeGreaterThan(0); expect(p.saltiniai[0]!.oficialus).toBe(true); }
      else expect([p.suma.min, p.suma.max, p.suma.tekstas, p.terminas.nuo, p.terminas.iki, p.terminas.tekstas], p.id).toEqual(Array(6).fill(null));
    }
  });
  it('per ilga citata – klaida', () => {
    const x = { ...ikelk(surinkta)[0]!, irodymai: [{ laukas: 'suma', citata: 'žodis '.repeat(16) }] };
    expect(tikrinkPriemones([x]).klaidos.join()).toMatch(/ilgesnė nei 15/);
  });
});

describe('vadovo profiliai: rankinis atsakymas', () => {
  const idai = new Set(vadovo.profiliai.flatMap((x) => Object.values(x.laukiama).flat() as string[]));
  for (const x of vadovo.profiliai) it(x.aprasymas, () => {
    const g: Record<string, string[]> = { gali_dabar: [], ruoskis: [], patikslink: [], laukti: [] };
    for (const p of P) if (idai.has(p.id)) { const v = vertink(x.profilis as Profilis, p, DIENA).verdiktas; if (v !== 'netinka') g[v]!.push(p.id); }
    for (const k of Object.keys(g)) expect(g[k]!.sort(), k).toEqual([...(x.laukiama as Record<string, string[]>)[k]!].sort());
  });
});

describe('10 mūsų profilių per visą sąrašą', () => {
  for (const x of PAVYZDZIAI) it(x.kas, () => {
    const b = { ...TUSCIA, atsakymai: x.profilis };
    const eil = eilutes(b, DIENA, P);
    const g = (k: string) => eil.filter((e) => e.grupe === k).map((e) => e.p.id).sort();
    expect(g('gali_dabar')).toEqual([...x.dabar].sort());
    expect(g('ruoskis')).toEqual([...x.ruostis].sort());
    expect(svarbiausia(eil, b)?.p.id).toBe(x.svarbiausia);
  });
});

describe('veiklos trukmė būsimam priėmimui', () => {
  const p = priemone({ statusas: 'planuojamas', terminas: { nuo: '2027-09-01', iki: '2027-09-30', tekstas: null }, salygos: [{ laukas: 'veiklos_men', op: 'ne_maziau', reiksme: 12, jei_ne: 'netinka', tekstas: 'Bent 1 metai' }] });
  it('10 mėnesių šiandien – 18 rugsėjį, todėl tinka ir paaiškinama', () => {
    const v = vertink({ veiklos_men: 10 }, p, DIENA);
    expect(v.verdiktas).toBe('ruoskis'); expect(v.isvados[0]!.pastaba).toMatch(/dar 8 mėn/);
  });
  it('dar nepradėtai veiklai mėnesių neprideda', () => { expect(vertink({ veiklos_men: 0 }, p, DIENA).verdiktas).toBe('netinka'); });
  it('intervalas pasislenka visas', () => { expect(vertink({ veiklos_men: { nuo: 0, iki: 5 } }, p, DIENA).verdiktas).toBe('patikslink'); });
  it('mėnesiai skaičiuojami pilni', () => { expect([menesiuSkirtumas('2026-12-28', '2027-01-02'), menesiuSkirtumas('2026-12-28', '2027-01-28'), menesiuSkirtumas('2027-02-01', '2027-01-01')]).toEqual([0, 1, 0]); });
});

describe('suliejimas su vadovo failu', () => {
  const s = (u: string) => [{ pavadinimas: 'x', url: u, oficialus: true }];
  const m = priemone({ id: 'a', suma: { min: null, max: 100, tekstas: null }, saltiniai: s('https://x.lt/1'), patikrinta: DIENA, irodymai: [{ laukas: 'suma', citata: 'iki 100' }, { laukas: 'terminas', citata: 'iki kovo' }] });
  it('vadovo reikšmės nekeičiamos; prijungiama tik citata, kurios reikšmė sutampa', () => {
    const v = { ...m, irodymai: undefined, pavadinimas: 'Vadovo', terminas: { ...m.terminas, iki: '2029-01-01' }, saltiniai: s('https://y.lt/') }; delete v.irodymai;
    const r = suliek([v], [m]);
    expect(r.priemones).toHaveLength(1);
    expect(r.priemones[0]).toMatchObject({ pavadinimas: 'Vadovo', irodymai: [{ laukas: 'suma', citata: 'iki 100', url: 'https://x.lt/1' }] });
    expect(r.skiriasi.map((x) => x.laukas)).toEqual(['terminas']);
  });
  it('ta pati nuoroda su kitu id – lieka vadovo įrašas', () => { expect(suliek([{ ...m, id: 'b', saltiniai: s('https://www.x.lt/1/') }], [m]).priemones.map((p) => p.id)).toEqual(['b']); });
  it('keli įrašai iš vieno puslapio netrinami, tik pranešama', () => {
    const r = suliek([{ ...m, id: 'b' }], [m, { ...m, id: 'c' }]);
    expect(r.priemones.map((p) => p.id)).toEqual(['b', 'a', 'c']); expect(r.panasus).toHaveLength(2);
  });
  it('vardinis paštas pašalinamas, bendras lieka', () => {
    const k = (t: string) => suliek([{ ...m, kontaktai: t }], []).priemones[0]!.kontaktai;
    expect(k('vardas.pavarde@x.lt, +370 5 000')).toBe('+370 5 000'); expect(k('info@x.lt')).toBe('info@x.lt');
  });
});
