import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import tikri from '../data/priemones.json';
import type { Priemone } from '../src/tipai';
import { eilute } from '../src/duomenys';
import { TUSCIA } from '../src/saugykla';
import { sumosTekstas } from '../src/ui/bendri';
import { eurai } from '../src/variklis/formatai';
import { importuok } from '../src/variklis/klientai';
import { klientuLentele } from '../src/variklis/klientuLentele';
import { isViso, isVisoTekstas, kodelNieko, neitraukta } from '../src/variklis/kodel';
import { galSvetima, kiekDuotu, klientuIvykiai, laiskasKlientui, pasitikslinti, pirmasZingsnis, skolosPastaba, visiKlientai, type KlientoSarasas } from '../src/variklis/pasiulymai';
import { nuoAtlyginimo, skaiciuokPriemone } from '../src/variklis/pinigai';
import { ikelk, tikrinkPriemones } from '../src/variklis/schema';
import { pradinesReiksmes, PASVALIO_R, VILNIAUS_R } from '../src/variklis/formos';

const D = '2026-12-28'; const ATLYGINIMO = ['uzt-subsidija', 'uzt-pameistryste'];
/** Lauką `pagrindas` duomenyse įrašo projekto vadovas; čia – kad testas nuo to nepriklausytų. */
const P = ikelk((tikri as unknown as Priemone[]).map((p) => (ATLYGINIMO.includes(p.id) ? { ...p, pagrindas: 'atlyginimas' } : p)));
const H = 'Klientas;Forma;Savivaldybė;Sritis;Veikia mėn.;Darbuotojai;Metų pajamos;Savininko amžius;Ko reikia;Projekto suma;Skolos';
const sar = (...e: string[]) => visiKlientai(importuok([H, ...e].join('\n'), D).klientai, D, P);
const PVZ = visiKlientai(importuok(readFileSync('data/klientai-pavyzdys.csv', 'utf8'), D).klientai, D, P);
const eurais = (t: string) => { const m = /^iki ([\d\s\u00a0]+)€(?: per mėnesį)?$/.exec(t); return m ? Number(m[1]!.replace(/\D/g, '')) : null; };

describe('parama nuo atlyginimo', () => {
  const stogai = sar('UAB Stogas;UAB;Pasvalio r.;Statyba;60;8;300000;41;įdarbinti;40000;ne');
  it('laukas priimamas, kita reikšmė – klaida', () => {
    const p = P.find((x) => x.id === 'uzt-subsidija')!; expect(tikrinkPriemones([p]).klaidos).toEqual([]); expect(tikrinkPriemones([{ ...p, pagrindas: 'projektas' }]).klaidos.join()).toContain('pagrindas');
  });
  it('iš projekto kainos nieko neskaičiuojama – visoms tokioms priemonėms', () => {
    const jos = P.filter(nuoAtlyginimo); expect(jos.length).toBeGreaterThan(1);
    for (const p of jos) {
      const e = eilute(p, { ...TUSCIA, atsakymai: { formos: ['uab'], tikslai: [...p.tikslai] }, projektoSuma: 40000 }, D); expect(e.parama, p.id).toBeNull(); expect(e.srautas).toBeNull(); expect(e.dalis).toEqual({ nuo: null, iki: null, riba: null });
      expect(kiekDuotu(e).toLowerCase()).toBe(p.suma.tekstas!.toLowerCase()); expect(sumosTekstas(p, e.dalis.riba).toLowerCase()).toBe(p.suma.tekstas!.toLowerCase());
      expect(skaiciuokPriemone(p, 40000, 0, { procentai: 75 }, p.tikslai).parama, p.id).toBeNull(); // net jei seniau įrašytas procentas
    }
  });
  it('laiške ir CSV – suma.tekstas, ne procentas nuo 40 000 €; bendroje sumoje jos nėra ir tai pasakyta', () => {
    const s = stogai[0]!; expect(s.siulyti.some((p) => p.e.p.id === 'uzt-subsidija')).toBe(true); const eil = klientuLentele(stogai, D, {}).filter((e) => e[3] === 'Įdarbinimas subsidijuojant'); expect(eil).toHaveLength(1); expect(eil[0]![7]).toContain('atlyginimo');
    expect(`${laiskasKlientui(s)}${JSON.stringify(klientuLentele(stogai, D, {}))}`.replace(/\s|\u00a0/g, '')).not.toMatch(/30000€|28000€/); expect(laiskasKlientui(s)).toContain('darbuotojo atlyginimo');
    const tik = sar('UAB Stogas;UAB;Utenos r.;Statyba;60;8;300000;41;įdarbinti;40000;ne').map((x) => ({ ...x, siulyti: x.siulyti.filter((p) => p.e.p.id === 'uzt-subsidija') })); const v = isViso(tik); expect(v).toEqual({ suma: 0, klientu: 0, beSumos: 1, atlyginimo: 1 }); expect(neitraukta(v)).toContain('atlyginimo dalis');
  });
});

describe('bendra suma', () => {
  const lygu = (s: KlientoSarasas[], kas: string) => {
    const matomos = s.flatMap((x) => (x.siulyti[0] && !pasitikslinti(x.siulyti[0]) ? [eurais(kiekDuotu(x.siulyti[0].e))] : [])); const v = isViso(s); const viso = matomos.reduce<number>((n, x) => n + (x ?? 0), 0);
    expect(v.suma, kas).toBe(viso); expect(v.beSumos, kas).toBe(matomos.filter((x) => x === null).length); expect(v.klientu + v.beSumos, kas).toBe(matomos.length);
    const l = klientuLentele(s, D, {}); if (viso) { const g = l.at(-1)!; expect(g[0]).toBe('Iš viso'); expect(g[7], kas).toBe(`iki ${eurai(viso)}`); expect(isVisoTekstas(v)).toContain(g[7]!); const pirmos = new Map<string, string>(); for (const e of l.slice(1, -1)) if (e[2] === 'Siūlyti' && !pirmos.has(e[0]!)) pirmos.set(e[0]!, e[7]!); expect([...pirmos.values()].reduce((n, x) => n + (eurais(x) ?? 0), 0), kas).toBe(viso); }
  };
  it('lygi matomų eilučių sumai: 30 pavyzdinių klientų', () => { lygu(PVZ, 'pavyzdys'); expect(PVZ.filter((x) => x.siulyti[0] && !pasitikslinti(x.siulyti[0])).length).toBeGreaterThanOrEqual(12); });
  it('ir atsitiktiniams klientams', () => {
    let r = 7; const n = (k: number) => { r = (r * 1103515245 + 12345) % 2147483648; return Math.floor(r / 65536) % k; }; const is = (x: string[]) => x[n(x.length)]!;
    for (let i = 0; i < 12; i++) lygu(sar(...Array.from({ length: 25 }, (_, j) => [`K-${i}-${j}`, is(['MB', 'UAB', 'IV', 'Ūkininkas', 'VšĮ', '']), is(['Pasvalio r.', 'Vilniaus r.', 'Šiaulių m.', 'Šiaulių r.', 'Varėnos r.', 'Kauno r.', 'Trakų r.', '']), is(['Statyba', 'Gamyba', 'IT', 'Maistas', '']), String(n(120)), String(n(30)), String(n(400000)), String(18 + n(50)), is(['įranga', 'įdarbinti', 'reklama', 'mokymai', 'svetainė, įranga', 'patalpos', '']), is(['', String(500 + n(90000)), '1234,56']), is(['ne', 'taip', ''])].join(';'))), `rinkinys ${i}`);
  });
});

describe('savivaldybės nežinome', () => {
  const s = sar('UAB Migla;UAB;Kaimelių r.;Gamyba;60;8;300000;41;įranga;9000;ne'); const vietines = s[0]!.siulyti.filter(galSvetima);
  it('svetimų rajonų programų nėra nei laiške, nei kalendoriuje, nei CSV; klausiama, kur veikia', () => {
    expect(vietines.length).toBeGreaterThan(0); const l = laiskasKlientui(s[0]!); const k = JSON.stringify(klientuIvykiai(s, D)); const c = JSON.stringify(klientuLentele(s, D, {}));
    for (const p of vietines) for (const t of [l, k, c]) expect(t).not.toContain(p.e.p.skelbia); expect(l).toContain('Kur veikiate?'); expect(c).toContain('UAB Migla');
    const y = kodelNieko(s[0]!, D)!; expect(y.kodel).toContain('Nesupratome „Kaimelių r.“'); expect(y.atsirastu && vietines.some((p) => p.e === y.atsirastu)).toBeFalsy();
  });
});

describe('nesuprastas tekstas', () => {
  it('sakome, ko nesupratome, ir kliento neklausiame to, ką buhalterė jau parašė', () => {
    const [x] = sar('MB Rasa;MB;Šiaulių r.;;18;0;20000;1979;stebuklinga lazdelė;5000;ne'); const y = kodelNieko(x!, D)!; expect(y.rusis).toBe('truksta'); expect(y.kodel).toContain('Nesupratome „stebuklinga lazdelė“ (kam reikia pinigų)'); expect(y.kodel).not.toContain('Lentelėje nėra');
    const l = laiskasKlientui(x!, y.klientui); expect(l).toContain('kad jums reikia: stebuklinga lazdelė?'); expect(l).not.toContain('Kam reikia pinigų?'); expect(l).not.toContain('Kiek jums metų?');
  });
});

it('kalendorius ir CSV atskiria „Siūlyti“ nuo „Pasitikslinti“, priežastis – visiems, kurie ją turi', () => {
  const iv = klientuIvykiai(PVZ, D); expect(iv.some((i) => i.aprasymas!.includes('Pasitikslinti ('))).toBe(true);
  for (const x of PVZ) for (const p of x.siulyti) for (const i of iv.filter((i) => i.uid === `klientai-${p.e.p.id}-iki`)) { const eil = i.aprasymas!.split('\n').find((e) => e.includes(x.k.vardas)); if (!galSvetima(p)) expect(eil, x.k.vardas).toMatch(pasitikslinti(p) ? /^Pasitikslinti/ : /^Siūlyti/); if (p.e.p.tik_jei) expect(i.aprasymas).toContain('Tinka tik jei'); }
  const l = klientuLentele(PVZ, D, {}); for (const e of l) expect(e).toHaveLength(l[0]!.length);
  for (const x of PVZ) { const e = l.filter((y) => y[0] === x.k.vardas); expect(e.length, x.k.vardas).toBeGreaterThan(0); expect(e.every((y) => !!y[12] === !!kodelNieko(x, D)), x.k.vardas).toBe(true); expect(e.some((y) => y[2] === 'Siūlyti')).toBe(!!x.siulyti[0] && !pasitikslinti(x.siulyti[0])); }
});

it('turinčiam skolų įspėjame laiške ir CSV, kitiems – ne', () => {
  const [a, b] = ['taip', 'ne'].map((x) => sar(`UAB Lapė;UAB;Pasvalio r.;Statyba;60;8;300000;41;įdarbinti;25000;${x}`)); expect(a![0]!.siulyti.length).toBeGreaterThan(0);
  expect(skolosPastaba(a![0]!.k)).toBeTruthy(); expect(laiskasKlientui(a![0]!)).toContain('skol'); expect(klientuLentele(a!, D, {})[1]!.at(-1)).toContain('skolų'); expect(skolosPastaba(b![0]!.k)).toBeNull(); expect(laiskasKlientui(b![0]!)).not.toContain('skol');
});

describe('laiškas', () => {
  const tuscias = { ...PVZ[0]!, siulyti: [] };
  it('kai siūlyti nėra ko, dokumentų nežada ir į nesantį klausimą neapeliuoja', () => {
    const t = laiskasKlientui(tuscias); expect(t).toContain('neradau.'); expect(t).toContain('nieko daryti nereikia'); expect(t).not.toMatch(/dokumentų sąrašą|atsakymai? gali|parašykite:/);
    const u = laiskasKlientui(tuscias, 'Ar planuojate reklamą?'); expect(u).toContain('ar planuojate reklamą?'); expect(u).not.toContain('dokumentų sąrašą');
  });
  it('klausimas „ar gali palaukti“ įvardija programą', () => {
    const v = PVZ.concat(sar('UAB Stalas;UAB;Biržų r.;Restoranas;121;9;205000;42;virtuvės įranga;32000;ne')).map((x) => kodelNieko(x, D)).filter((y) => y?.rusis === 'veliau' && y.klientui); expect(v.length).toBeGreaterThan(0); for (const y of v) expect(y!.klientui).toContain(y!.atsirastu!.p.pavadinimas);
  });
  it('pirmas žingsnis – tikras veiksmas, tinkantis ir po savaitės', () => {
    const z = (id: string) => pirmasZingsnis(P.find((p) => p.id === id)!); expect(z('svv-pasvalio-r')).not.toContain('kita proga'); expect(z('vvg-varenos-pradzia')).toBe('Paskambinkite +370 699 91 184');
    for (const p of P) expect(pirmasZingsnis(p) ?? '', p.id).not.toMatch(/^Šiandien|kita proga|liko (mėnuo|\S+ savait)/);
  });
});

it('formoje nežymime rūšies, kai tikslui jų kelios', () => {
  const pr = (...tikslai: string[]) => ({ formos: ['mb'], tikslai }) as never;
  expect(pradinesReiksmes(VILNIAUS_R, pr('skaitmeninimas'), 1400, null).rusys).toEqual({}); expect(pradinesReiksmes(VILNIAUS_R, pr('iranga', 'skaitmeninimas'), 12000, null).rusys).toEqual({ iranga: 0 }); expect(pradinesReiksmes(VILNIAUS_R, pr('iranga'), 2500, null).rusys).toEqual({ iranga: 2500 });
  expect(pradinesReiksmes(PASVALIO_R, pr('skaitmeninimas'), 1400, null).rusys).toEqual({});
});
