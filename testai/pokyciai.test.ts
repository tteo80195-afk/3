import { expect, it } from 'vitest';
import tikri from '../data/priemones.json';
import { priemone } from './profiliai';
import { ikelk } from '../src/variklis/schema';
import { arMatyta, pokyciai, uzfiksuok } from '../src/variklis/pokyciai';
import { suderink, TUSCIA } from '../src/saugykla';
import type { Priemone } from '../src/tipai';

const p = (id: string, nuo: string | null, iki: string | null, x: Partial<Priemone> = {}) => priemone({ id, pavadinimas: id, terminas: { nuo, iki, tekstas: null }, ...x });
const BUVO = '2026-12-28'; const DABAR = '2027-01-28';
const eik = (seni: Priemone[], nauji: Priemone[], planas: string[] = [], tinka = (_: Priemone) => true) => pokyciai(uzfiksuok(seni, BUVO), nauji, tinka, planas, DABAR);
const r = (x: ReturnType<typeof eik>) => Object.fromEntries(x.sarasas.map((y) => [y.p.id, y.rusis]));

it('po mėnesio – tik tai, kas pasikeitė', () => {
  const ta = [p('tolima', null, '2027-12-01'), p('arteja', null, '2027-02-10'), p('jau-matyta', null, '2027-01-20'), p('prasidejo', '2027-01-15', '2027-06-01', { statusas: 'patvirtintas' }), p('greit', '2027-02-20', null, { statusas: 'patvirtintas' }), p('nuolat', null, null, { statusas: 'nuolatinis' }), p('turejo', '2027-01-20', '2027-06-01', { statusas: 'planuojamas' })];
  expect(r(eik(ta, [...ta, p('nauja', null, '2027-05-01')]))).toEqual({ 'jau-matyta': 'baigesi', arteja: 'arteja_pabaiga', prasidejo: 'prasidejo', greit: 'arteja_pradzia', nauja: 'nauja', turejo: 'prasidejo' });
});
it('jau rodyta artima data antrą kartą nerodoma', () => {
  const a = [p('a', null, '2027-01-20')];
  expect(pokyciai(uzfiksuok(a, '2027-01-02'), a, () => true, [], '2027-01-12').sarasas).toEqual([]);
});
it('pasikeitusi data ir suma', () => {
  const x = eik([p('a', null, '2027-06-01')], [p('a', null, '2027-08-01', { suma: { min: null, max: 9000, tekstas: null } })]);
  expect(x.sarasas[0]).toMatchObject({ rusis: 'pasikeite', buvo: { iki: '2027-06-01', max: 5000 } });
});
it('netinkamų ir seniai pasibaigusių nerodome; dingusią iš plano – taip', () => {
  const sena = p('sena', null, '2026-01-01');
  const x = eik([sena, p('dingo', null, '2027-03-01'), p('ne', null, '2027-01-02')], [sena, p('ne', null, '2027-01-02'), p('sena-nauja', null, '2026-02-01')], ['dingo'], (y) => y.id !== 'ne');
  expect(x.sarasas).toEqual([]); expect(x.dingo).toEqual([{ id: 'dingo', pav: 'dingo' }]);
});
it('sako, kad sąrašas nebuvo atnaujintas', () => {
  expect(eik([p('a', null, null)], [p('a', null, null)]).atnaujinta).toBe(false);
  expect(eik([], [p('a', null, null, { patikrinta: '2027-01-10' })]).atnaujinta).toBe(true);
});
it('su tikrais duomenimis: būklė telpa ir išlieka, sugadinta – atmetama', () => {
  const m = uzfiksuok(ikelk(tikri), BUVO);
  expect(JSON.stringify(m).length).toBeLessThan(25_000); expect(arMatyta(JSON.parse(JSON.stringify(m)))).toBe(true);
  expect(suderink({ ...TUSCIA, matyta: m }).matyta).toEqual(m);
  for (const bloga of [{}, { data: 'vakar', p: {} }, { data: BUVO, p: { a: 1 } }, { data: BUVO, p: { a: { ...m.p['svv-siauliu-r'], nuo: 'x' } } }]) expect(suderink({ ...TUSCIA, matyta: bloga }).matyta).toBeNull();
});
