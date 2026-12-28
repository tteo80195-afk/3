import { describe, expect, it } from 'vitest';
import tikri from '../data/priemones.json';
import zinios from '../data/deriniai.json';
import { ikelk } from '../src/variklis/schema';
import { arDeMinimis, arGauta, atsilaisvina, derinys, kadaTelpa, paskolosEkvivalentas, poros, skaitiklis, TAISYKLES } from '../src/variklis/deriniai';
import { juosta, planas, teikimoMenuo, tiltoKaina } from '../src/variklis/grynieji';
import { piniguSrautas } from '../src/variklis/pinigai';
import { suderink, TUSCIA } from '../src/saugykla';

const P = ikelk(tikri); const p = (id: string) => P.find((x) => x.id === id)!; const g = (data: string, suma: number, ukiui = false) => ({ id: data, data, suma, kas: '', ...(ukiui ? { ukiui } : {}) });

describe('deriniai', () => {
  it('taisyklės mini tik esamas priemones ir turi šaltinį', () => {
    for (const t of TAISYKLES) { for (const id of [...t.a, ...t.b]) if (!id.startsWith('@')) expect(p(id), id).toBeTruthy(); expect(t.url).toMatch(/^https:/); expect(t.saltinis).toBeTruthy(); }
    expect(zinios.patikrinta).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it('žinomos poros, tvarka nesvarbi', () => {
    const l: [string, string, string][] = [['jaunuju-ukininku-dotacija', 'jaunuju-ukininku-paskola', 'galima'], ['ilte-garantijos-ukiui', 'jaunuju-ukininku-paskola', 'negalima'], ['ilte-tvarus-ukininkavimas', 'ilte-palukanu-kompensavimas-ukiui', 'negalima'], ['esfa-darbo-uzmokestis', 'ilte-verslumas3', 'eile'],
      ['uzt-subsidija', 'esfa-darbo-uzmokestis', 'skirtingoms'], ['svv-kazlu-rudos', 'sme-fund-2027', 'skirtingoms'], ['svv-moletu-r', 'vvg-moletu-turizmas', 'galima'], ['siauliu-m-iranga', 'siauliu-m-reklama', 'skirtingoms'], ['svv-siauliu-r', 'ilte-verslumas3', 'klauskite'], ['iniciatyvos-kaunui', 'nvo-kauno-m-kultura', 'klauskite']];
    for (const [a, b, i] of l) { expect(derinys(p(a), p(b)).isvada, `${a} + ${b}`).toBe(i); expect(derinys(p(b), p(a))).toBe(derinys(p(a), p(b))); }
  });
  it('visos poros turi atsakymą, draudimai rodomi pirmi', () => {
    for (const x of P) for (const y of P) if (x !== y) expect(derinys(x, y).tekstas.length).toBeGreaterThan(10);
    expect(poros([p('svv-siauliu-r'), p('jaunuju-ukininku-paskola'), p('ilte-garantijos-ukiui')])[0]!.t.isvada).toBe('negalima');
  });
});
describe('de minimis skaitiklis', () => {
  it('slenka: suma nebeskaičiuojama dieną po trejų metų', () => {
    const x = [g('2024-01-15', 200000), g('2025-06-01', 60000), g('2023-01-01', 50000)]; const s = skaitiklis(x, '2026-12-28');
    expect(s).toMatchObject({ viso: 260000, liko: 40000 }); expect(s.pasibaige.length).toBe(1);
    expect(s.laisveja).toEqual([{ data: '2027-01-16', suma: 200000, liks: 240000 }, { data: '2028-06-02', suma: 60000, liks: 300000 }]);
    expect(skaitiklis(x, '2027-01-15').viso).toBe(260000); expect(skaitiklis(x, '2027-01-16').viso).toBe(60000); expect(atsilaisvina(g('2024-02-29', 1))).toBe('2027-03-01');
  });
  it('kada pakaks vietos', () => {
    const x = [g('2024-01-15', 200000), g('2025-06-01', 60000)];
    expect(kadaTelpa(x, 40000, '2026-12-28')).toBe('2026-12-28'); expect(kadaTelpa(x, 40001, '2026-12-28')).toBe('2027-01-16'); expect(kadaTelpa(x, 300000, '2026-12-28')).toBe('2028-06-02'); expect(kadaTelpa(x, 300001, '2026-12-28')).toBeNull();
  });
  it('žemės ūkio riba atskira, bet telpa į bendrą', () => {
    expect(skaitiklis([g('2026-01-01', 30000, true)], '2026-12-28')).toMatchObject({ likoUkiui: 20000, liko: 270000 }); expect(skaitiklis([g('2026-01-01', 290000)], '2026-12-28').likoUkiui).toBe(10000);
  });
  it('paskolos nauda pagal reglamentą', () => {
    expect(paskolosEkvivalentas(1_500_000, 5)).toBe(300000); expect(paskolosEkvivalentas(750_000, 10)).toBe(300000); expect(paskolosEkvivalentas(25_000, 5)).toBe(5000); expect(paskolosEkvivalentas(800_000, 10)).toBeNull(); expect(paskolosEkvivalentas(1000, 11)).toBeNull();
  });
  it('kurios priemonės pačios sako „de minimis“; sugadinti įrašai atmetami', () => {
    expect(P.filter(arDeMinimis).map((x) => x.id)).toEqual(expect.arrayContaining(['uzt-subsidija', 'esfa-darbo-uzmokestis'])); expect(arDeMinimis(p('svv-siauliu-r'))).toBe(false);
    expect(arGauta({ id: 'a', data: '2026-02-30', suma: 5, kas: '' })).toBe(false); expect(suderink({ ...TUSCIA, gauta: [{ suma: 'x' }] }).gauta).toEqual([]); expect(suderink({ ...TUSCIA, gauta: [g('2026-01-01', 5)] }).gauta.length).toBe(1);
  });
});
describe('laiko juosta', () => {
  const S = { projektas: 5000, parama: 3000, savi: 1000, avansas: 0, sprendimasMen: 1, darbaiMen: 2, ismokaMen: 2 };
  it('viena priemonė: tikri mėnesiai, trūksta tiek pat kaip skaičiuoklėje', () => {
    const s = piniguSrautas(S); const j = juosta([{ pav: 'A', pradzia: '2026-11', s }], 1000)!;
    expect(j).toMatchObject({ pirmas: '2026-11', truksta: s.truksta, kada: 3, nuo: 2, tiltasMen: 4, sumokesite: 5000, gausite: 3000, pabaigoje: -1000 }); expect(j.truksta).toBe(4000);
  });
  it('dvi priemonės: savi pinigai skaičiuojami vieną kartą, sumos sudedamos tą patį mėnesį', () => {
    const s = piniguSrautas(S); const j = juosta([{ pav: 'A', pradzia: '2027-01', s }, { pav: 'B', pradzia: '2027-01', s }], 1000)!; expect(j.truksta).toBe(9000); expect(j.menesiai[0]!.ivykiai).toEqual(['A: pateikiate paraišką', 'B: pateikiate paraišką']);
    const v = juosta([{ pav: 'A', pradzia: '2027-01', s }, { pav: 'B', pradzia: '2027-07', s }], 1000)!; expect(v.truksta).toBe(6000); expect(v.menesiai.at(-1)!.men).toBe(12); expect(v.pabaigoje).toBe(-3000);
  });
  it('kai pinigų užtenka, trūkumo nėra', () => { const j = juosta([{ pav: 'A', pradzia: '2027-01', s: piniguSrautas({ ...S, savi: 6000 }) }], 6000)!; expect(j).toMatchObject({ truksta: 0, kada: null, nuo: null, pabaigoje: 4000 }); expect(juosta([], 5)).toBeNull(); });
  it('kai pirma perkama: prašymas – pasirinktą ar pirmą galimą mėnesį, tušti mėnesiai nerodomi', () => {
    const T = { nuo: '2027-01-02', iki: '2027-03-31' };
    expect(planas(T, true, 1, '2026-12-28')).toEqual({ menuo: '2027-01', srautoPradzia: '2026-12', teikimas: '2027-01', pavelavo: false });
    expect(planas({ nuo: '2027-06-01', iki: null }, true, 3, '2026-12-28')).toMatchObject({ menuo: '2027-04', teikimas: '2027-06' });
    expect(planas(T, true, 2, '2026-12-28', '2027-03')).toMatchObject({ teikimas: '2027-04', pavelavo: true }); expect(planas(T, false, 3, '2026-12-28', '2027-03')).toMatchObject({ srautoPradzia: '2027-03', pavelavo: false });
    const j = juosta([{ pav: 'A', pradzia: '2026-12', s: piniguSrautas({ ...S, darbaiMen: 1, pirmaPirk: true }) }], 1000)!; expect(j.pirmas).toBe('2027-01'); expect(j.menesiai[0]).toMatchObject({ men: 0, islaidos: 5000 }); expect(j.menesiai[0]!.ivykiai.join()).toContain('Teikiate prašymą');
  });
  it('teikimo mėnuo ir palūkanos', () => { expect(teikimoMenuo('2027-02-01', '2026-12-28')).toBe('2027-02'); expect(teikimoMenuo('2026-02-01', '2026-12-28')).toBe('2026-12'); expect(teikimoMenuo(null, '2026-12-28')).toBe('2026-12'); expect(tiltoKaina(4000, 9, 4)).toBe(120); });
});
