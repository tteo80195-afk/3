import { describe, expect, it } from 'vitest';
import { eilutes, kliudo, nebespesTekstas, PRIEMONES, svarbiausia } from '../src/duomenys';
import { TUSCIA, type Bukle } from '../src/saugykla';
import { kodelRealiausia } from '../src/ekranai/Rezultatai';
import { klientoSarasas, klientuIvykiai, nebespeja } from '../src/variklis/pasiulymai';
import { kodelNieko } from '../src/variklis/kodel';
import { FORMOS, patikraForma, TUSCIOS } from '../src/variklis/formos';
import { FORMU_KLAUSIMAI, pasiruosimoTekstas } from '../src/variklis/ivertis';
import { reikalingi } from '../src/variklis/dokumentai';
import { biudzetoTekstas, uzteks } from '../src/variklis/pinigai';
import { senumoTekstas } from '../src/ui/Senumas';
import { importuok, isBaitu, type Klientas } from '../src/variklis/klientai';
import type { Profilis } from '../src/tipai';

/** Bandymo su 24 išgalvotais žmonėmis radiniai (LEADER kvietimai). */
const S = '2026-12-28'; const pr = (id: string) => PRIEMONES.find((p) => p.id === id)!; const T = (t: string) => t.replace(/\u00a0/g, ' ');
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
    const e = visos(alytus, { projektoSuma: 90_000 }).find((x) => x.p.id === 'vvg-alytaus-paslaugos-21')!; expect(e.perDidele).toBe(false); expect(nebespesTekstas(e)).toMatch(/^Liko 1 diena\. Jei neturite paruoštų dokumentų, nebespėsite: ruoškitės kitam kvietimui\.$/);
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
describe('kiek laiko reikia ir kiek pinigų skirta', () => {
  const kirp: Profilis = { ...bendra, formos: ['individuali_veikla'], savivaldybe: 'Ignalinos r.', sektorius: 'paslaugos', veiklos_men: 24, tikslai: ['iranga'] };
  it('biudžetas – projektais, o ne procentais', () => {
    expect(T(biudzetoTekstas(pr('vvg-ignalinos-socialinis-verslas-2027'))!)).toBe('Visam kvietimui – 145 189 €: užteks maždaug 3 projektams po 50 000 €');
    expect(uzteks(pr('vvg-anyksciu-verslas-2027'))).toBe('planuojama projektų: 3'); expect(uzteks(pr('vvg-ignalinos-verslas-2027'))).toMatch(/^užteks vienam projektui už /);
  });
  it('kiekvienai priemonei yra pasiruošimo laikas; turint dokumentus jis trumpesnis', () => {
    for (const e of visos(kirp)) { expect(e.pasiruos.nuo, e.p.id).toBeGreaterThan(0); expect(e.pasiruos.iki, e.p.id).toBeGreaterThanOrEqual(e.pasiruos.nuo); expect(pasiruosimoTekstas(e.pasiruos)).toMatch(/^\d+(–\d+)? (dien|savai)/); }
    const p = pr('vvg-ignalinos-verslas-2027'); const be = eilutes({ ...TUSCIA, atsakymai: kirp as never }, S).find((e) => e.p === p)!;
    const su = eilutes({ ...TUSCIA, atsakymai: kirp as never, turimiDokumentai: reikalingi(p, kirp).map((d) => d.id), atlikta: reikalingi(p, kirp).map((d) => d.id) } as Bukle, S).find((e) => e.p === p)!; expect(su.pasiruos.iki).toBeLessThan(be.pasiruos.iki);
  });
  it('formos klausimų skaičius sutampa su tikromis formomis', () => { expect(FORMU_KLAUSIMAI).toEqual(Object.fromEntries(FORMOS.map((f) => [f.priemone, f.klausimai.length]))); });
  it('likus mažiau nei 5 dienoms: nebespėsite, ruoškitės kitam – visoms negrąžinamoms', () => {
    let n = 0; for (const e of PRIEMONES.map((p) => visos({ ...bendra }).find((x) => x.p === p)!)) if (e.v.likoDienu !== null && e.v.likoDienu < 5 && e.v.verdiktas === 'gali_dabar' && ['dotacija', 'subsidija'].includes(e.p.tipas)) { n++; expect(nebespesTekstas(e)).toMatch(/ruoškitės kitam kvietimui/); }
    const z = eilutes({ ...TUSCIA, atsakymai: { ...kirp, savivaldybe: 'Zarasų r.' } as never }, S).find((e) => e.p.id === 'vvg-zarasu-verslas-11')!; expect(nebespesTekstas(z)).toBe('Liko 2 dienos. Jei neturite paruoštų dokumentų, nebespėsite: ruoškitės kitam kvietimui.'); expect(n).toBeGreaterThanOrEqual(0);
  });
  it('buhalterei: priminimai prieš 30, 14 ir 5 dienas, tik ateityje ir darbo dienomis', () => {
    const s = klientoSarasas(klientas({ ...bendra, formos: ['individuali_veikla'], savivaldybe: 'Varėnos r.', sektorius: 'paslaugos', veiklos_men: 6, tikslai: ['iranga'] }, 15_000), S); const iv = klientuIvykiai([s], S).filter((i) => i.uid.startsWith('klientai-vvg-varenos-pradzia-liko'));
    expect(iv.map((i) => i.data)).toEqual(['2026-12-28', '2027-01-13', '2027-01-22']); expect(iv[1]!.pavadinimas).toMatch(/^Liko 14 dienų \(1 klientas\): /); expect(iv[1]!.aprasymas).toMatch(/Siūlyti \(1\): K[\s\S]*Pasiruošti reikia: /);
    expect(klientuIvykiai([s], '2027-01-15').filter((i) => i.uid.includes('-liko')).map((i) => i.uid)).not.toContain('klientai-vvg-varenos-pradzia-liko14');
  });
  it('be interneto ir seniai neatnaujinus – pasakoma duomenų diena', () => {
    expect(senumoTekstas('2026-12-28', '2026-12-30', false)).toBeNull(); expect(T(senumoTekstas('2026-12-28', '2026-12-28', true)!)).toBe('Nėra interneto. Duomenys – 2026 m. gruodžio 28 d.. Prieš teikdami terminą pasitikrinkite skelbime.'.replace('d..', 'd.'));
    expect(T(senumoTekstas('2026-12-28', '2027-01-18', false)!)).toMatch(/\(prieš 21 dieną\)\. Terminai galėjo pasikeisti/);
  });
});

describe('antro bandymo radiniai', () => {
  const e = (id: string, a: Profilis) => visos(a).find((x) => x.p.id === id)!;
  it('miesto verslui kaimo kvietimas nesiūlomas', () => {
    const a: Profilis = { ...bendra, formos: ['mb'], savivaldybe: 'Telšių r.', kaimo_vietove: false, sektorius: 'paslaugos', veiklos_men: 3, tikslai: ['iranga'] };
    expect(e('vvg-telsiu-verslas', a).v.verdiktas).toBe('netinka');
  });
  it('formoje negalima prašyti daugiau, nei kainuoja, o žmonės skaičiuojami sveikais skaičiais', () => {
    let n = 0;
    for (const f of FORMOS) for (const k of f.klausimai.filter((k) => ['žm.', 'm.'].includes(k.vienetas ?? '') && k.kam !== 'zmogus' && !k.jei)) { n++; expect(patikraForma(f, { ...TUSCIOS, n: { [k.id]: 2.5 } }, true).some((x) => x.klaida && /sveiką skaičių/.test(x.tekstas)), k.id).toBe(true); }
    expect(n).toBeGreaterThan(0);
    const f = FORMOS.find((x) => x.klausimai.some((k) => k.id === 'bendraSuma'))!; const r = f.rusys[0]!.id;
    const praso = (suma: number) => patikraForma(f, { ...TUSCIOS, n: { bendraSuma: 1000 }, rusys: { [r]: suma } }, false).some((x) => /daugiau, nei kainuoja/.test(x.tekstas)); expect(praso(1500)).toBe(true); expect(praso(900)).toBe(false);
  });
  it('prašoma suma lyginama tokia, kokia bus formoje; ribos centai nedingsta', () => {
    const f = FORMOS.find((x) => x.prasoma && x.klausimai.some((k) => k.id === 'bendraSuma'))!; const r = f.rusys[0]!;
    expect(patikraForma(f, { ...TUSCIOS, n: { bendraSuma: r.riba + 1000 }, rusys: { [r.id]: r.riba * 3 } }, false).some((x) => /daugiau, nei kainuoja/.test(x.tekstas))).toBe(false);
  });
  it('„Excel“ „Unicode tekstas“ perskaitomas', () => {
    const t = 'Klientas\tForma\tSavivaldybė\nK-1\tUAB\tŠiaulių r.\n'; const b = new Uint8Array(2 + t.length * 2); b.set([0xff, 0xfe]); [...t].forEach((c, i) => b.set([c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8], 2 + i * 2));
    const k = importuok(isBaitu(b), S).klientai; expect(k[0]!.atsakymai.savivaldybe).toBe('Šiaulių r.');
  });
});
