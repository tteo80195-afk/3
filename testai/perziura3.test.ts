import { describe, expect, it } from 'vitest';
import { eilutes, kliudo, nebespesTekstas, svarbiausia } from '../src/duomenys';
import { TUSCIA, type Bukle } from '../src/saugykla';
import { kodelRealiausia } from '../src/ekranai/Rezultatai';
import { klientoSarasas, nebespeja } from '../src/variklis/pasiulymai';
import { kodelNieko } from '../src/variklis/kodel';
import type { Klientas } from '../src/variklis/klientai';
import type { Profilis } from '../src/tipai';

/** Bandymo su 24 išgalvotais žmonėmis radiniai (LEADER kvietimai). */
const S = '2026-12-28';
const bendra: Profilis = { darbuotojai: 0, kaimo_vietove: true, uzt_registruotas: false, skolos: false, de_minimis_3m: 0, apyvarta: 30000, amzius: 40, nuosavos_lesos: 20000 };
const visos = (a: Profilis, x: Partial<Bukle> = {}) => eilutes({ ...TUSCIA, atsakymai: a as never, ...x }, S);
const grupe = (a: Profilis, id: string) => visos(a).find((e) => e.p.id === id)!.grupe;
const klientas = (atsakymai: Profilis, projektoSuma: number | null): Klientas => ({ id: 'k', vardas: 'K', atsakymai, projektoSuma }) as unknown as Klientas;

describe('kam kvietimas neskirtas, tam jo nesiūlome', () => {
  it('statybininkui – kvietimai, kurie statybos neremia', () => {
    const a = (savivaldybe: string): Profilis => ({ ...bendra, formos: ['individuali_veikla'], savivaldybe, sektorius: 'statyba', veiklos_men: 24, tikslai: ['iranga', 'idarbinimas'] });
    expect(grupe(a('Šalčininkų r.'), 'vvg-salcininku-verslas')).toBe('netinka'); expect(grupe(a('Kazlų Rūdos'), 'vvg-suduvos-verslas-2027')).toBe('netinka');
  });
  it('ūkininkui – ne žemės ūkio verslo kvietimai', () => {
    for (const [s, id] of [['Varėnos r.', 'vvg-varenos-pradzia'], ['Ukmergės r.', 'vvg-ukmerges-verslas-14'], ['Pakruojo r.', 'vvg-pakruojo-verslo-pradzia-26']] as const)
      expect(grupe({ ...bendra, formos: ['ukininkas'], savivaldybe: s, sektorius: 'zemes_ukis', veiklos_men: 24, tikslai: ['iranga'] }, id), id).toBe('netinka');
  });
});
describe('neatitinkanti sąlyga pasakoma, o ne nutylima', () => {
  it('60 darbuotojų įmonei nesakome „atitinkate visas sąlygas“ ir „skirta būtent tokiems“', () => {
    const e = visos({ ...bendra, formos: ['uab'], savivaldybe: 'Panevėžio r.', sektorius: 'gamyba', darbuotojai: 60, apyvarta: 3_000_000, veiklos_men: 120, tikslai: ['iranga', 'patalpos'] }, { projektoSuma: 200_000 }); const x = e.find((y) => y.p.id === 'vvg-panevezio-verslas-10')!;
    expect(kliudo(x)).toMatch(/mažos ir mažos/); expect(kodelRealiausia(x).join(' ')).toMatch(/Neatitinkate: „/); expect(kodelRealiausia(x).join(' ')).not.toMatch(/Visas sąlygas|būtent tokiems/); expect(svarbiausia(e, S)!.p.id).not.toBe('vvg-panevezio-verslas-10');
  });
});
describe('kvietimas, kurio nebespės, neužslepiamas', () => {
  const alytus: Profilis = { ...bendra, formos: ['bendruomene'], savivaldybe: 'Alytaus r.', apyvarta: 3000, sektorius: 'kita', veiklos_men: 60, tikslai: ['patalpos'] };
  it('bendruomenei mažos pajamos kvietimo nepadaro „per dideliu“', () => {
    const e = visos(alytus, { projektoSuma: 90_000 }).find((x) => x.p.id === 'vvg-alytaus-paslaugos-21')!; expect(e.perDidele).toBe(false); expect(nebespesTekstas(e)).toMatch(/^Liko 1 diena, greičiausiai nebespėsite/);
  });
  it('buhalterei: baigiasi, o ne „negrąžinamų pinigų nėra“', () => {
    const s = klientoSarasas(klientas(alytus, 90_000), S); expect(nebespeja(s).map((e) => e.p.id)).toContain('vvg-alytaus-paslaugos-21');
    const k = kodelNieko(s, S); if (k) { expect(k.rusis).toBe('nebespes'); expect(k.kodel).toMatch(/baigiasi .*29/); }
  });
});
it('klientui nerodoma didesnė suma, nei kainuoja jo projektas, kai procento nežinome', () => {
  const s = klientoSarasas(klientas({ ...bendra, formos: ['individuali_veikla'], savivaldybe: 'Kazlų Rūdos', sektorius: 'paslaugos', veiklos_men: 24, tikslai: ['steigimas', 'idarbinimas'] }, 30_000), S);
  const p = s.siulyti.find((x) => x.e.p.id === 'vvg-suduvos-verslas-2027')!; expect(p.suma).toBeLessThanOrEqual(30_000);
});
