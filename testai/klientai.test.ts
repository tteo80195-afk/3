import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import tikri from '../data/priemones.json';
import { ikelk } from '../src/variklis/schema';
import { SAVIVALDYBES } from '../src/variklis/savivaldybes';
import { arSenasXls, arXlsx, skaitykXlsx } from '../src/variklis/excel';
import { csv, importuok, importuokEilutes, isBaitu, langelis, rastiSavivaldybe, skaidyk } from '../src/variklis/klientai';
import { klientuIvykiai, kadaTekstas, laiskasKlientui, visiKlientai } from '../src/variklis/pasiulymai';

const D = '2026-12-28'; const P = ikelk(tikri); const PVZ = readFileSync('data/klientai-pavyzdys.csv', 'utf8');
const vienas = (h: string, e: string) => importuok(`Klientas;Forma;Savivaldybė;${h}\nA;MB;Utenos r.;${e}`, D);

describe('CSV skaitymas', () => {
  it('pavyzdys: 30 klientų, be klaidų', () => {
    const r = importuok(PVZ, D); expect(r.klaida).toBeNull(); expect(r.klientai.length).toBe(30); expect(r.bedos).toEqual([]); expect(r.nepanaudoti).toEqual([]);
    expect(r.klientai[0]).toMatchObject({ vardas: 'Pvz. 01 elektrikas', projektoSuma: 5000, atsakymai: { formos: ['individuali_veikla'], savivaldybe: 'Šiaulių r.', veiklos_men: 18, apyvarta: 22000, skolos: false, tikslai: ['iranga'] } });
    expect(r.klientai[7]!.atsakymai.apyvarta).toBe(1_900_000); expect(r.klientai[27]!.atsakymai.sektorius).toBe('transportas'); expect(r.klientai[28]!.atsakymai.savivaldybe).toBe('Vilniaus m.');
  });
  it('tas pats failas senąja „Windows“ koduote, su kableliais, tabuliacija ir kabutėmis', () => {
    const w = [...'Klientas;Forma;Savivaldybė\r\nŽalias;MB;Šiaulių r.\r\n'].map((c) => ({ ė: 0xeb, Ž: 0xde, Š: 0xd0, ų: 0xf8 })[c] ?? c.charCodeAt(0));
    const r = importuok(isBaitu(new Uint8Array(w)), D); expect(r.klientai[0]).toMatchObject({ vardas: 'Žalias', atsakymai: { savivaldybe: 'Šiaulių r.' } });
    expect(importuok('klientas,forma,savivaldybe\n"UAB ""Du, trys""",uab,Trakų r.', D).klientai[0]!.vardas).toBe('UAB "Du, trys"');
    expect(importuok('Klientas\tForma\tSavivaldybė\nA\tMB\tTrakų r.', D).klientai.length).toBe(1);
    expect(skaidyk('a;"b\nc";d\r\n\r\n;;\n', ';')).toEqual([['a', 'b\nc', 'd']]);
  });
  it('nesuprastos reikšmės nespėjamos: laukas lieka tuščias, eilutė ir stulpelis įvardijami', () => {
    const r = importuok('Klientas;Forma;Savivaldybė;Skolos;Savininko amžius;Tel.\nX;kažkas;Vilniaus;gal;350;+370\nY;UAB;Trakų r.;ne;40;', D);
    expect(r.bedos.length).toBe(1); expect(r.bedos[0]).toMatchObject({ eilute: 2, vardas: 'X' });
    for (const t of ['„Forma“', 'Vilniaus m. ar Vilniaus r.', '„Skolos“', '„Savininko amžius“']) expect(r.bedos[0]!.tekstas).toContain(t);
    expect(r.klientai[0]!.atsakymai).toEqual({}); expect(r.nepanaudoti).toEqual(['Tel.']); expect(JSON.stringify(r.klientai)).not.toContain('370');
  });
  it('formą pasako pavadinimas, dvigubi vardai sunumeruojami, tuščias laukas ir „?“ – ne klaida', () => {
    const r = importuok('Klientas;Forma;Savivaldybė;Skolos\nUAB Pavyzdys;;Trakų r.;?\nUAB Pavyzdys;;Trakų r.;', D);
    expect(r.klientai.map((k) => k.atsakymai.formos)).toEqual([['uab'], ['uab']]); expect(r.klientai.map((k) => k.id)).toEqual(['uab-pavyzdys', 'uab-pavyzdys-2']); expect(r.bedos.length).toBe(1);
  });
  it('datos ir sumos', () => {
    for (const [t, m] of [['2025-12-28', 12], ['2025.06', 18], ['28.12.2024', 24], ['2027-05-01', 0]] as const) expect(vienas('Veikia nuo', t).klientai[0]!.atsakymai.veiklos_men, t).toBe(m);
    for (const [t, n] of [['25 tūkst.', 25000], ['1,2 mln. €', 1200000], ['12.500', 12500], ['3000 EUR', 3000]] as const) expect(vienas('Metų pajamos', t).klientai[0]!.atsakymai.apyvarta, t).toBe(n);
  });
  it('visos 60 savivaldybių atpažįstamos įvairiai parašytos', () => {
    for (const s of SAVIVALDYBES) for (const t of [s, `${s} sav.`, s.replace(' r.', ' raj.'), s.replace(' r.', ' rajono savivaldybė').replace(' m.', ' miesto savivaldybė'), s.toUpperCase()]) expect(rastiSavivaldybe(t).sav, t).toBe(s);
    for (const [t, s] of [['Vilnius', 'Vilniaus m.'], ['Kaunas', 'Kauno m.'], ['Šiauliai', 'Šiaulių m.'], ['Panevėžys', 'Panevėžio m.'], ['Alytus', 'Alytaus m.'], ['Klaipėda', 'Klaipėdos m.'], ['Utena', 'Utenos r.'], ['Jonava', 'Jonavos r.'], ['Biržai', 'Biržų r.'], ['Kelmė', 'Kelmės r.'], ['Trakai', 'Trakų r.'], ['Visaginas', 'Visagino'], ['Kazlų Rūda', 'Kazlų Rūdos'], ['Neringa', 'Neringos'], ['Zarasai', 'Zarasų r.'], ['Rokiškis', 'Rokiškio r.']]) expect(rastiSavivaldybe(t!).sav, t).toBe(s);
    for (const [t, s] of [['Kauno r. sav., Garliava, Vytauto g. 1', 'Kauno r.'], ['Vilniaus g. 5, Utena', 'Utenos r.'], ['Gedimino pr. 1, LT-01103, Vilnius', 'Vilniaus m.'], ['Kėdainiai, Kėdainių r.', 'Kėdainių r.']]) expect(rastiSavivaldybe(t!).sav, t).toBe(s);
    expect(rastiSavivaldybe('Kauno').galimos).toEqual(['Kauno m.', 'Kauno r.']); expect(rastiSavivaldybe('Ryga')).toEqual({ sav: null, galimos: [] });
  });
  it('netinkami failai – aiškus sakinys', () => {
    for (const t of ['', 'a;b\n1;2', 'Forma;Savivaldybė']) { const r = importuok(t, D); expect(r.klaida, t).toBeTruthy(); expect(r.klientai).toEqual([]); }
  });
});

describe('ką kam siūlyti', () => {
  const s = visiKlientai(importuok(PVZ, D).klientai, D, P); const r = (n: string) => s.find((x) => x.k.vardas.includes(n))!;
  it('šio mėnesio sąrašas: kas kam, nieko netinkamo ir jokių paskolų', () => {
    expect(r('elektrikas').siulyti[0]!.e.p.id).toBe('svv-siauliu-r'); expect(kadaTekstas(r('elektrikas').siulyti[0]!)).toBe('Prasideda vasario 1\u00a0d');
    expect(r('keramikė').siulyti[0]!.e.p.id).toBe('vvg-varenos-pradzia'); expect(r('kirpėja').siulyti[0]!.e.p.id).toBe('svv-radviliskio-r');
    for (const x of s) for (const p of x.siulyti) { expect(p.e.v.netinkaDel).toEqual([]); expect(['dotacija', 'subsidija', 'ismoka']).toContain(p.e.p.tipas); expect(p.e.v.tikslasSutampa).not.toBe(false); }
    expect(s.filter((x) => x.siulyti.length).length).toBeGreaterThan(15);
  });
  it('skubiausi viršuje, be pasiūlymų – apačioje', () => {
    const yra = s.map((x) => !!x.siulyti.length); expect(yra.lastIndexOf(true)).toBeLessThan(yra.indexOf(false) < 0 ? 99 : yra.indexOf(false));
  });
  it('laiškas klientui: suma, data, pirmas žingsnis, jokio pažado', () => {
    const t = laiskasKlientui(r('elektrikas')); expect(t).toMatch(/3\s000\s€/); expect(t).toContain('Prasideda vasario'); expect(t).toContain('pažadėti negaliu'); expect(t).not.toMatch(/undefined|null|NaN/);
    for (const x of s) expect(laiskasKlientui(x)).not.toMatch(/undefined|null|NaN/);
  });
  it('kalendorius: viena data – vienas įvykis su klientų sąrašu', () => {
    const iv = klientuIvykiai(s, D); expect(new Set(iv.map((i) => i.uid)).size).toBe(iv.length); expect(iv.every((i) => i.data >= D)).toBe(true); expect(iv.find((i) => i.uid === 'klientai-svv-siauliu-r-nuo')).toMatchObject({ data: '2027-02-01', aprasymas: expect.stringContaining('Klientai (1): Pvz. 01 elektrikas') });
  });
  it('200 klientų – greičiau nei per 5 s', () => {
    const k = importuok(PVZ, D).klientai; const daug = Array.from({ length: 200 }, (_, i) => ({ ...k[i % 30]!, id: `k${i}` })); const t = performance.now(); visiKlientai(daug, D, P); expect(performance.now() - t).toBeLessThan(5000);
  });
});
it('CSV išvestis saugi „Excel“ programai', () => {
  expect(langelis('=1+1')).toBe("'=1+1"); expect(langelis('a;"b"')).toBe('"a;""b"""'); expect(csv([['a', 1.5]])).toBe('\ufeffa;1,5\r\n');
});
describe('„Excel“ failas', () => {
  const b = new Uint8Array(readFileSync('testai/klientai.xlsx'));
  it('tas pats sąrašas iš .xlsx duoda tuos pačius klientus: datos, sumos, taip/ne, paslėptas lapas, antraštė trečioje eilutėje, tuščia eilutė viduryje', async () => {
    const r = importuokEilutes(await skaitykXlsx(b), D); expect(r.klaida).toBeNull(); expect(r.bedos).toEqual([]); expect(r.klientai).toEqual(importuok(PVZ, D).klientai);
  });
  it('klaidos eilutė sutampa su „Excel“ eilute', async () => { const e = await skaitykXlsx(b); e[15]![1] = 'kažkas'; expect(importuokEilutes(e, D).bedos.map((x) => x.eilute)).toEqual([16]); });
  it('sugadintas ar ne tas failas – klaida, o ne pakibimas', async () => { await expect(skaitykXlsx(b.slice(0, 2000))).rejects.toThrow(); expect(arXlsx(new TextEncoder().encode('Forma;'))).toBe(false); expect(arSenasXls(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]))).toBe(true); });
});
it('kai žinoma tik forma ir savivaldybė – pirma klausiame, o ne siūlome', () => {
  const s = visiKlientai(importuok('Klientas;Forma;Savivaldybė\nA;MB;Marijampolės\nB;UAB;Trakų r.', D).klientai, D, P);
  for (const x of s) for (const p of x.siulyti) expect(p.truksta).toContain('tikslai'); expect(laiskasKlientui(s[0]!)).toContain('Kam reikia pinigų');
});
