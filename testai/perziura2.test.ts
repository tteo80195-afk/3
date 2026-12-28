import { describe, expect, it } from 'vitest';
import { eilute, PRIEMONES } from '../src/duomenys';
import { TUSCIA, type Bukle } from '../src/saugykla';
import { kiekDuotu, klientoSarasas, laiskasKlientui } from '../src/variklis/pasiulymai';
import { duodaPinigu } from '../src/variklis/pinigai';
import { naujasJuodrastis } from '../src/variklis/juodrastis';
import { kitaBusena } from '../src/variklis/patikra';

const S = '2026-12-28'; const pr = (id: string) => PRIEMONES.find((p) => p.id === id)!;
const b = (atsakymai: object, x: Partial<Bukle> = {}): Bukle => ({ ...TUSCIA, atsakymai: atsakymai as never, ...x });

describe('sumos žmogaus tikslui, o ne visos programos', () => {
  it('klientui rodoma jo tikslo riba', () => {
    const e = eilute(pr('svv-pasvalio-r'), b({ formos: ['uab'], savivaldybe: 'Pasvalio r.', tikslai: ['patalpos'] }, { projektoSuma: 2000 }), S); expect(kiekDuotu(e).replace(/\u00a0/g, ' ')).toBe('iki 500 €');
  });
  it('jokiai priemonei ir tikslui nerodome daugiau, nei leidžia to tikslo riba', () => {
    for (const p of PRIEMONES.filter(duodaPinigu)) for (const t of p.tikslai) { const e = eilute(p, b({ tikslai: [t] }), S); if (e.dalis.riba !== null) expect(Number(kiekDuotu(e).replace(/\D/g, '')), `${p.id} ${t}`).toBeLessThanOrEqual(e.dalis.riba); }
  });
  it('juodraštis pradeda nuo tos pačios dalies kaip priemonės puslapis', () => {
    const e = eilute(pr('svv-siauliu-r'), b({ formos: ['iv'], savivaldybe: 'Šiaulių r.', tikslai: ['iranga'], veiklos_men: 14 }, { projektoSuma: 2600 }), S); const j = naujasJuodrastis('j', e.p, '', e.dalis);
    expect(j.procentai).toBe(50); expect(e.parama!.parama).toBe(1300); expect(j.riba).toBe(1500);
  });
  it('veiklos trukmė pakopai skaičiuojama priėmimo pradžiai', () => {
    const kiek = (veiklos_men: number) => eilute(pr('svv-siauliu-r'), b({ formos: ['iv'], savivaldybe: 'Šiaulių r.', tikslai: ['iranga'], veiklos_men }, { projektoSuma: 4000, skaiciuokles: { 'svv-siauliu-r': { daiktas_3000: 1 } } }), S).parama!.parama;
    expect(kiek(20)).toBe(3000); expect(kiek(24)).toBe(1500);
  });
});
describe('savaitinė patikra', () => {
  it('„pasikeitė“ nedingsta, kai puslapis laikinai neatsiveria', () => {
    const sena = { b: 'pasikeite', kada: '2027-01-05' } as const; expect(kitaBusena(sena, 'neatverta', '2027-01-12', S)).toBe(sena); expect(kitaBusena(sena, 'atverta', '2027-01-12', S)).toBe(sena);
    expect(kitaBusena(sena, 'sutampa', '2027-01-12', S).b).toBe('sutampa'); expect(kitaBusena(sena, 'neatverta', '2027-01-12', '2027-01-08').b).toBe('neatverta');
  });
});
describe('klientui', () => {
  it('laiške pasakoma, kada suma būtų didesnė', () => {
    const s = klientoSarasas({ id: 'a', vardas: 'A', projektoSuma: 5000, atsakymai: { formos: ['individuali_veikla'], savivaldybe: 'Šiaulių r.', tikslai: ['iranga'], veiklos_men: 14, skolos: false, sektorius: 'statyba' } } as never, '2027-01-04');
    const t = laiskasKlientui(s).replace(/\u00a0/g, ' '); expect(t).toContain('Iki 1 500 €. Gali būti iki 3 000 €, jei: vienas daiktas kainuoja bent 3 000 € be PVM'); expect(t).not.toContain('..');
  });
});
