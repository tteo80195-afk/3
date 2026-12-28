import { describe, expect, it } from 'vitest';
import demo from '../data/demo.json';
import tikri from '../data/priemones.json';
import { nepatikrinta, tikrinkPriemones } from '../src/variklis/schema';
import { priemone, salyga } from './profiliai';

const kl = (p: unknown) => tikrinkPriemones([p]).klaidos.join(' | ');

describe('schema', () => {
  it('abu duomenų failai tvarkingi', () => {
    expect(tikrinkPriemones(tikri).klaidos).toEqual([]);
    expect(tikrinkPriemones(demo).klaidos).toEqual([]);
    expect(demo.length).toBeGreaterThanOrEqual(10);
    expect(demo.every((d) => d.demo && d.pavadinimas.startsWith('DEMO') && !d.saltiniai.length)).toBe(true);
  });
  it('priima ir objektą su lauku „priemones“', () => { expect(tikrinkPriemones({ versija: 1, priemones: [priemone()] }).klaidos).toEqual([]); });
  it('kiekvieno privalomo lauko trūkumas sustabdo ir nurodo id', () => {
    for (const l of Object.keys(priemone()).filter((x) => x !== 'id')) {
      const p = { ...priemone() } as Record<string, unknown>; delete p[l];
      expect(kl(p)).toContain(`bandomoji: trūksta lauko „${l}“`);
    }
  });
  it.each([
    [{ statusas: 'atvira' }, 'statusas'], [{ tipas: 'parama' }, 'tipas'], [{ suma: { min: 10, max: 5, tekstas: null } }, 'suma.min didesnė'],
    [{ suma: { min: null, max: '5000', tekstas: null } }, 'suma.max'], [{ intensyvumas: { max: 120, tekstas: null } }, 'intensyvumas.max'],
    [{ terminas: { nuo: null, iki: '2027-02-30', tekstas: null } }, 'tikra data'], [{ terminas: { nuo: '2027-03-01', iki: '2027-02-01', tekstas: null } }, 'prasideda vėliau'],
    [{ tikslai: ['irangai'] }, 'irangai'], [{ patikrinta: 'vakar' }, 'patikrinta'], [{ saltiniai: [{ pavadinimas: 'x', url: 'javascript:alert(1)', oficialus: true }] }, 'nėra nuoroda'],
    [{ salygos: [salyga('formos', 'bent_viena', ['zuvis'])] }, 'zuvis'], [{ salygos: [salyga('formos', 'ne_maziau', 3)] }, 'tik skaičiams'],
    [{ salygos: [salyga('skolos', 'lygu', 'ne')] }, 'netinka laukui'], [{ salygos: [{ ...salyga('skolos', 'lygu', false), laukas: 'skola' }] }, 'nežinomas laukas'],
    [{ salygos: [salyga('savivaldybe', 'yra', ['Marso r.'])] }, 'Marso r.'],
  ])('atmeta %j', (x, tekstas) => { expect(kl({ ...priemone(), ...x })).toContain(tekstas); });
  it('pakartotas id – klaida', () => { expect(tikrinkPriemones([priemone(), priemone()]).klaidos.join()).toContain('jau yra'); });
  it('be oficialaus šaltinio ar datos – nepatikrinta', () => {
    expect(nepatikrinta(priemone())).toBe(false);
    expect(nepatikrinta(priemone({ patikrinta: null }))).toBe(true);
    expect(nepatikrinta(priemone({ saltiniai: [{ pavadinimas: 'Naujienos', url: 'https://x.lt', oficialus: false }] }))).toBe(true);
  });
  it('DEMO negali turėti šaltinio', () => { expect(kl({ ...priemone(), demo: true, pavadinimas: 'DEMO: x' })).toContain('negali turėti šaltinių'); });
});
