import { describe, expect, it } from 'vitest';
import { kasPirma, pagalSaskaita } from '../src/variklis/eiga';
import { pridetiMenesiu } from '../src/variklis/datos';
import { piniguSrautas, skaiciuokPriemone, tiksloDalis } from '../src/variklis/pinigai';
import { darboDiena, grafikas, ics, priemonesIvykiai } from '../src/variklis/kalendorius';
import { tikrinkPriemones } from '../src/variklis/schema';
import tikri from '../data/priemones.json';
import vad from './vadovo-profiliai.json';
import { eilute, eilutes, svarbiausia } from '../src/duomenys';
import { TUSCIA, type Bukle } from '../src/saugykla';
import { kiekDuotu, suma } from '../src/variklis/pasiulymai';
import { sumosTekstas } from '../src/ui/bendri';
import type { Priemone, Profilis } from '../src/tipai';

const P = tikri as unknown as Priemone[]; const p = (id: string) => P.find((x) => x.id === id)!; const D = '2026-12-28';
const PROF = Object.fromEntries(vad.profiliai.map((x) => [x.id, x.profilis as Profilis]));

describe('kas pirma', () => {
  it('savivaldybės kompensacija – pirma pirkti, EUIPO čekis – pirma teikti, kitur – klausti', () => {
    expect(kasPirma(p('siauliu-m-iranga'))).toMatchObject({ kas: 'pirk', tekstas: expect.stringContaining('per 9 mėnesius nuo išlaidų') });
    expect(kasPirma(p('svv-plunges-r'))!.tekstas).toContain('per 12 mėnesių nuo išlaidų');
    expect(kasPirma(p('sme-fund-2027'))).toMatchObject({ kas: 'teik' });
    expect(kasPirma(p('vvg-moletu-turizmas'))).toMatchObject({ kas: 'nezinoma', antraste: 'Prieš pirkdami paklauskite' });
    expect([p('svv-marijampoles'), p('sme-fund-2027'), p('svv-siauliu-r')].map((x) => kasPirma(x)!.kas)).toEqual(['pirk', 'teik', 'pirk']);
    expect(kasPirma(p('ilte-startuok'))).toBeNull(); expect(kasPirma(p('uzt-subsidija'))!.antraste).toBe('Neįdarbinkite, kol negavote patvirtinimo');
  });
  it('sąskaitos data', () => {
    const t = (id: string, s: string) => pagalSaskaita(p(id), s, D)!;
    // Kėdainiai: priimama nuolat, 3 mėnesiai.
    expect(t('svv-kedainiu-r', '2026-12-01')).toMatchObject({ tinka: true, iki: '2027-03-01' });
    expect(t('svv-kedainiu-r', '2026-09-28')).toMatchObject({ tinka: true, iki: D });
    expect(t('svv-kedainiu-r', '2026-09-27').tinka).toBe(false);
    // Šiaulių m.: priima nuo sausio 2 d., 9 mėnesiai.
    expect(t('siauliu-m-iranga', '2026-10-15')).toMatchObject({ tinka: true, iki: '2027-07-15', tekstas: expect.stringMatching(/nuo 2027\sm\. sausio 2/) });
    expect(t('siauliu-m-iranga', '2026-04-01')).toMatchObject({ tinka: false, tekstas: expect.stringContaining('Nespėsite') });
    // Plungė: priėmimas uždarytas, data nežinoma – nežadame.
    expect(t('svv-plunges-r', '2026-12-01').tekstas).toMatch(/^Dabar prašymų nepriima/);
    expect(pagalSaskaita(p('svv-vilniaus-r'), '2026-12-01', D)).toBeNull();
  });
  it('mėnesiai skaičiuojami iki paskutinės dienos', () => {
    expect([pridetiMenesiu('2026-11-30', 3), pridetiMenesiu('2026-12-31', 2), pridetiMenesiu('2027-01-31', 1), pridetiMenesiu('2026-10-15', 15)]).toEqual(['2027-02-28', '2027-02-28', '2027-02-28', '2028-01-15']);
  });
});

describe('pinigai, kai pirma perkama', () => {
  it('pirkimas eina prieš prašymą, avanso nėra', () => {
    const r = piniguSrautas({ projektas: 4000, parama: 2000, savi: 3000, avansas: 100, sprendimasMen: 2, darbaiMen: 1, ismokaMen: 1, pirmaPirk: true });
    expect(r).toMatchObject({ isAnksto: 4000, truksta: 1000, trukstaNuoMen: 1, grizimoMen: 4 });
    expect(r.menesiai.filter((m) => m.ivykiai.length).map((m) => [m.men, m.ivykiai])).toEqual([[1, ['Perkate ir sumokate patys', 'Teikiate prašymą su sąskaitomis']], [3, ['Sprendimas']], [4, ['Gaunate paramą']]]);
    expect(r.menesiai.at(-1)!.likutis).toBe(1000);
  });
  it('Šiaulių m. įranga: 4 000 € pirkinys grąžina 2 000 €', () => {
    const r = skaiciuokPriemone(p('siauliu-m-iranga'), 4000, 5000);
    expect(r.parama).toMatchObject({ parama: 2000, savi: 2000 }); expect(r.srautas!.menesiai[0]!.ivykiai).toEqual([]);
  });
  it('plane siūlome nusipirkti, o ne rinkti kainas', () => {
    expect(grafikas({ ...p('siauliu-m-iranga'), statusas: 'atviras', terminas: { nuo: null, iki: '2027-03-01', tekstas: null } }, D).map((x) => x.id)).toEqual(['kainos', 'pirkti', 'israsas', 'juodrastis', 'pateikti', 'terminas']);
  });
});

it('schema neleidžia blogų laukų', () => {
  const su = (x: object) => tikrinkPriemones([{ ...p('siauliu-m-iranga'), ...x }]).klaidos.join();
  expect(su({ tvarka: 'pirma_teikti', saskaita: { men: 9 }, dalys: { iranga: { nuo: 50, iki: 80, riba: 3000 }, steigimas: { iki: null } } })).toBe('');
  for (const x of [{ tvarka: 'gal' }, { saskaita: {} }, { saskaita: { men: 0 } }, { dalys: { iranga: { iki: 120 } } }, { dalys: { iranga: { nuo: 80, iki: 50 } } }, { dalys: { eksportas: { iki: 50 } } }]) expect(su(x), JSON.stringify(x)).not.toBe('');
});

describe('plano datos', () => {
  const g = (id: string, siandien = D) => grafikas(p(id), siandien); const teikti = (id: string, siandien = D) => g(id, siandien).find((d) => d.id === 'pateikti')!.data;
  it('Šiaulių r.: pirmą priėmimo dieną, paskutinė diena – atskirai', () => {
    expect(teikti('svv-siauliu-r')).toBe('2027-02-01'); expect(g('svv-siauliu-r').at(-1)).toMatchObject({ id: 'terminas', data: '2027-09-30' });
    const iv = priemonesIvykiai(p('svv-siauliu-r'), D, true); expect(iv.find((i) => i.uid.endsWith('-pateikti'))!.data).toBe('2027-02-01');
  });
  it('trumpas konkursas – nuo galo; savaitgalis ir šventė – kita darbo diena', () => {
    expect(teikti('vvg-moletu-turizmas')).toBe('2027-02-17');
    expect(teikti('siauliu-m-iranga')).toBe('2027-01-08'); // priima nuo šeštadienio, sausio 2 d., bet pirma reikia nusipirkti
    expect([darboDiena('2027-01-01'), darboDiena('2027-02-16'), darboDiena('2027-03-29')]).toEqual(['2027-01-04', '2027-02-17', '2027-03-30']);
  });
  it('nuolatinė – per tris savaites', () => { expect(teikti('svv-kedainiu-r')).toBe('2027-01-18'); });
  it('kai pirma perkama, planas veda per pirkimą tais pačiais metais ir jo negarantuoja', () => {
    const x = g('svv-siauliu-r'); expect(x.map((y) => y.id)).toEqual(['kainos', 'pirkti', 'israsas', 'juodrastis', 'pateikti', 'terminas']);
    const pirkti = x[1]!; expect(pirkti.data).toMatch(/^2027-01/); expect(pirkti.tekstas).toBe('Nusipirkti ir apmokėti banko pavedimu'); expect(pirkti.pastaba).toMatch(/grąžinimas negarantuotas/);
    const f = ics(priemonesIvykiai(p('svv-siauliu-r'), D, true), new Date(0)).replace(/\r\n /g, ''); expect(f).toContain('SUMMARY:Nusipirkti ir apmokėti banko pavedimu'); expect(f).toContain('grąžinimas negarantuotas');
    expect(g('sme-fund-2027').map((y) => y.id)).not.toContain('pirkti'); expect(g('svv-siauliu-r', '2027-06-10').at(-2)!.data).toBe('2027-07-01');
  });
  it('darbai – ne savaitgalį', () => {
    for (const siandien of [D, '2027-01-12', '2027-03-03', '2027-06-30']) for (const x of P) for (const d of grafikas(x, siandien)) if (d.id !== 'terminas') expect([0, 6].includes(new Date(d.data).getUTCDay()), `${siandien} ${x.id} ${d.id} ${d.data}`).toBe(false);
  });
  it('nė viena data ne praeityje ir ne po termino, eilės tvarka', () => {
    for (const siandien of [D, '2027-01-12', '2027-02-27', '2027-06-30']) for (const x of P) {
      const d = grafikas(x, siandien).map((y) => y.data); expect([...d].sort(), x.id).toEqual(d);
      if (d.length) { expect(d[0]! >= siandien, x.id).toBe(true); if (x.terminas.iki) expect(d.at(-1)! <= x.terminas.iki, x.id).toBe(true); }
    }
  });
});

describe('suma – tik tam, kam priemonė skirta', () => {
  const b = (tikslai: string[], projektoSuma = 5000, kita = {}) => ({ ...TUSCIA, atsakymai: { ...PROF.elektrikas!, tikslai }, projektoSuma, ...kita }) as Bukle;
  const e = (id: string, x: Bukle) => eilute(p(id), x, D);
  it('elektriko įrankiams ženklų fondas ir subsidija sumos nerodo', () => {
    for (const id of ['sme-fund-2027', 'uzt-subsidija']) expect(e(id, b(['iranga'])).parama, id).toBeNull();
    expect(e('svv-siauliu-r', b(['iranga'])).parama).toMatchObject({ parama: 1500, savi: 3500 });
    expect(e('sme-fund-2027', b(['iranga'], 5000, { skaiciuokles: { 'sme-fund-2027': { projektas: 800 } } })).parama!.parama).toBe(600);
  });
  it('pakopos: 80 % tik brangiam daiktui ir jaunai veiklai, kol neatsakyta – mažesnė suma', () => {
    const x = (projektas: number, daiktas?: number, men = 18) => e('svv-siauliu-r', { ...b(['iranga'], projektas, daiktas === undefined ? {} : { skaiciuokles: { 'svv-siauliu-r': { daiktas_3000: daiktas } } }), atsakymai: { ...PROF.elektrikas!, veiklos_men: men } } as Bukle);
    expect(x(5000)).toMatchObject({ parama: { parama: 1500 }, gali: { suma: 3000, vienetas: 3000 } }); expect(x(5000, 0)).toMatchObject({ parama: { parama: 1500 }, gali: null }); expect(x(5000, 1)).toMatchObject({ parama: { parama: 3000 }, gali: null });
    expect(x(2000)).toMatchObject({ parama: { parama: 1000 }, gali: null }); expect(x(5000, undefined, 30)).toMatchObject({ parama: { parama: 1500 }, gali: null });
    expect(x(20000, undefined, 30)).toMatchObject({ parama: { parama: 1500 }, gali: { suma: 3000, vienetas: 10000 } }); expect(x(200)).toMatchObject({ parama: null });
    const k = eilute(p('svv-radviliskio-r'), { ...TUSCIA, atsakymai: PROF['kirpeja-liudijimas']! } as Bukle, D); expect(k.dalis).toEqual({ nuo: null, iki: 20, riba: 2000 });
    const vyr = eilute(p('svv-radviliskio-r'), { ...TUSCIA, projektoSuma: 5000, atsakymai: { ...PROF['kirpeja-liudijimas']!, formos: ['mb'], veiklos_men: 6, amzius: undefined } } as Bukle, D); expect(vyr).toMatchObject({ parama: { parama: 1000 }, gali: { suma: 2500, vienetas: null } });
  });
  it('atlyginimo kompensacija – pusė paskolos: iš vienos 25 000 € paskolos daugiausia 12 500 €', () => {
    const x = e('esfa-darbo-uzmokestis', b(['idarbinimas'], 100000)); expect(x.p.suma.max).toBe(12500); expect(sumosTekstas(x.p, x.dalis)).toMatch(/^iki 12\s500\s€$/);
    expect(JSON.stringify([x.p.suma, x.p.irodymai, x.p.rankines_salygos, kiekDuotu(x)])).not.toMatch(/25\s000/);
  });
  it('jaunas iki 29 m. pirmus 12 mėn. – 80 % be klausimo apie daiktą; kitiems lieka 50 %', () => {
    const x = (kita: object) => e('svv-siauliu-r', { ...b(['iranga']), atsakymai: { ...PROF.elektrikas!, tikslai: ['iranga'], veiklos_men: 8, formos: ['individuali_veikla'], amzius: 24, ...kita } } as Bukle);
    expect(x({})).toMatchObject({ dalis: { iki: 80, riba: 3000 }, gali: null, parama: { parama: 3000 } });
    for (const y of [{ amzius: 45 }, { amzius: undefined }, { formos: ['mb'] }]) expect(x(y)).toMatchObject({ parama: { parama: 1500 }, gali: { suma: 3000, vienetas: 3000 } });
    expect(x({ amzius: 45, veiklos_men: 40 })).toMatchObject({ parama: { parama: 1500 }, gali: null });
  });
  it('kai tikrai žinome, kad tikslui neduoda, visos programos ribos nerodome', () => {
    const x = (tikslai: string[], veiklos_men?: number) => e('svv-prienu-r', { ...b(tikslai), atsakymai: { ...PROF.elektrikas!, savivaldybe: 'Prienų r.', tikslai, veiklos_men } } as Bukle);
    const ne = x(['iranga'], 60); expect(ne).toMatchObject({ grupe: 'kitam_tikslui', parama: null, gali: null, dalis: { riba: null, neduoda: expect.stringContaining('Jūsų atsakymai to neatitinka') } });
    expect(kiekDuotu(ne)).toBe('Šiam tikslui jūsų atveju neduoda'); expect(sumosTekstas(ne.p, ne.dalis)).toBe('šiam tikslui jūsų atveju neduoda'); expect(suma(ne)).toBeNull();
    expect(x(['iranga', 'mokymai'], 60)).toMatchObject({ grupe: 'gali_dabar', parama: { parama: 300 } });
    expect(x(['iranga'], 20)).toMatchObject({ grupe: 'gali_dabar', parama: { parama: 2500 } });
    expect(x(['iranga']).dalis.neduoda).toBeUndefined();
  });
  it('Kėdainiuose įranga – tik pirmaisiais metais: 30 mėn. neduoda ir sako kodėl, 8 mėn. – 60 %, be atsakymo klausia', () => {
    const x = (veiklos_men?: number, tikslai = ['iranga'], projektas: number | null = null) => e('svv-kedainiu-r', { ...TUSCIA, projektoSuma: projektas, atsakymai: { ...PROF.elektrikas!, savivaldybe: 'Kėdainių r.', tikslai, veiklos_men } } as Bukle);
    const ne = x(30); expect(ne.grupe).toBe('kitam_tikslui'); expect(ne.dalis.neduoda).toBe('Jūsų tikslui duoda tik tai: „Įranga pirmaisiais veiklos metais“. Jūsų atsakymai to neatitinka.');
    expect(kiekDuotu(ne) + sumosTekstas(ne.p, ne.dalis)).not.toMatch(/\d/); expect(x(30, ['iranga'], 5000)).toMatchObject({ grupe: 'kitam_tikslui', parama: null, gali: null });
    expect(x(30, ['iranga', 'skaitmeninimas'], 5000)).toMatchObject({ grupe: 'gali_dabar', parama: { parama: 500 } });
    expect(x(8)).toMatchObject({ grupe: 'gali_dabar', dalis: { iki: 60, riba: 3000 } }); expect(x(8, ['iranga'], 4000).parama!.parama).toBe(2400);
    const nez = x(undefined); expect(nez).toMatchObject({ grupe: 'patikslink', dalis: { gali: { suma: 3000 } } }); expect(nez.v.trukstaLauku).toContain('veiklos_men'); expect(sumosTekstas(nez.p, nez.dalis)).toMatch(/^gali būti iki 3\s000\s€$/);
  });
  it('nežinoma pakopos sąlyga tampa klausimu, net kai pačios priemonės sąlygos atsakytos', () => {
    const q = { ...p('svv-prienu-r'), salygos: [], pakopos: [{ tikslai: ['iranga'], procentai: 50, riba: 4500, tekstas: 'Įranga jaunam verslui', salygos: [{ laukas: 'veiklos_men', op: 'ne_daugiau', reiksme: 36, jei_ne: 'netinka', tekstas: 'Iki 3 metų' }] }] } as unknown as Priemone;
    const x = (veiklos_men?: number) => eilute(q, { ...TUSCIA, atsakymai: { formos: ['mb'], tikslai: ['iranga'], veiklos_men } } as Bukle, D);
    expect(x()).toMatchObject({ grupe: 'patikslink', v: { trukstaLauku: ['veiklos_men'] } }); expect(x(10).grupe).toBe('gali_dabar'); expect(x(50).grupe).toBe('kitam_tikslui');
  });
  it('dalis pagal tikslą, o ne didžiausia programoje', () => {
    expect(tiksloDalis(p('svv-raseiniu-r'), ['iranga'])).toEqual({ nuo: null, iki: 50, riba: 500 });
    const nauja = { profilis: { veiklos_men: 8 } }; expect(tiksloDalis(p('svv-kedainiu-r'), ['iranga'], nauja)).toEqual({ nuo: null, iki: 60, riba: 3000 });
    expect(tiksloDalis(p('svv-kedainiu-r'), ['iranga', 'skaitmeninimas'], nauja)).toEqual({ nuo: 60, iki: 70, riba: 3000 });
    expect(tiksloDalis(p('svv-druskininku'), ['iranga'])).toEqual({ nuo: null, iki: null, riba: 3000 });
    expect(tiksloDalis(p('ukio-peremimas'), ['steigimas'])).toEqual({ nuo: null, iki: 100, riba: 70000 }); expect(tiksloDalis(p('ukio-peremimas'), ['steigimas', 'ukio_modernizavimas'])).toEqual({ nuo: 80, iki: 100, riba: 200000 });
    expect(skaiciuokPriemone(p('kaimo-bendruomenes'), 2000, 0, {}, ['bendruomenes_veikla'])).toMatchObject({ parama: { parama: 2000 }, maziausiai: { parama: 1900, savi: 100 } });
    expect(skaiciuokPriemone(p('jaunuju-ukininku-dotacija'), 50000, 0, {}, ['iranga']).parama).toBeNull();
  });
});

it('planuotas kvietimas, kurio pradžia atėjo, – pačiame viršuje', () => {
  const x = { ...TUSCIA, atsakymai: PROF['sodyba-moletai']! } as Bukle;
  const r = eilutes(x, '2027-01-12', P); expect(r[0]!.p.id).toBe('vvg-moletu-turizmas');
  expect(r[0]).toMatchObject({ grupe: 'ruoskis', turejoPrasideti: true }); expect(r[0]!.v.laikas).toMatch(/^Turėjo prasidėti sausio 11\sd\. Pasitikrinkite šiandien\.$/); expect(svarbiausia(r, '2027-01-12')!.p.id).toBe('vvg-moletu-turizmas');
  expect(eilutes(x, D, P)[0]!.turejoPrasideti).toBe(false); expect(eilutes(x, '2027-02-23', P).find((e) => e.p.id === 'vvg-moletu-turizmas')!.grupe).toBe('laukti');
});
