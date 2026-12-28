import { describe, expect, it } from 'vitest';
import tikri from '../data/priemones.json';
import surinkta from '../data/surinkta.json';
import vadovo from './vadovo-profiliai.json';
import { PAVYZDZIAI } from './profiliai-mano';
import { priemone } from './profiliai';
import { antraste, kodelRealiausia, svarbiausiKlausimai } from '../src/ekranai/Rezultatai';
import { eilutes, pakopa, svarbiausia } from '../src/duomenys';
import { TUSCIA } from '../src/saugykla';
import { ikelk, nepatikrinta, tikrinkPriemones } from '../src/variklis/schema';
import { artimiausios } from '../src/variklis/artimiausia';
import { suderinkStatusa, suliek } from '../src/variklis/suliejimas';
import { laikoVerdiktas, menesiuSkirtumas, vertink } from '../src/variklis/vertink';
import type { Profilis } from '../src/tipai';
import { terminoTekstas } from '../src/ui/bendri';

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

/** Kur mūsų faktų auditas (data/pataisos.json) paneigė vadovo rankinį atsakymą. Kiekvienas – su šaltinio citata pataisoje; vadovui pranešta EIGA.md. */
const PO_AUDITO: Record<string, Record<string, { yra?: string[]; nera?: string[] }>> = {
  'it-su-skola': { gali_dabar: { yra: ['ilte-startuok'] } }, // šaltinyje – patikimo mokesčių mokėtojo reikalavimai, ne „jokių skolų“
  kooperatyvas: { ruoskis: { nera: ['vvg-telsiu-ukis'] } }, // kvietime – tik savo vardu ūkį įregistravęs ūkininkas
  'sodyba-moletai': { ruoskis: { nera: ['vvg-moletu-verte'] } }, // kvietime – tik jau veikiantis verslas
};
describe('vadovo profiliai: rankinis atsakymas', () => {
  const idai = new Set(vadovo.profiliai.flatMap((x) => Object.values(x.laukiama).flat() as string[]));
  for (const x of vadovo.profiliai) it(x.aprasymas, () => {
    const g: Record<string, string[]> = { gali_dabar: [], ruoskis: [], patikslink: [], laukti: [] };
    for (const p of P) if (idai.has(p.id)) { const v = vertink(x.profilis as Profilis, p, DIENA).verdiktas; if (v !== 'netinka') g[v]!.push(p.id); }
    for (const k of Object.keys(g)) { const d = PO_AUDITO[x.id]?.[k]; expect(g[k]!.sort(), k).toEqual([...(x.laukiama as Record<string, string[]>)[k]!.filter((y) => !d?.nera?.includes(y)), ...(d?.yra ?? [])].sort()); }
  });
});

describe('10 mūsų profilių per visą sąrašą', () => {
  for (const x of PAVYZDZIAI) it(x.kas, () => {
    const b = { ...TUSCIA, atsakymai: x.profilis };
    const eil = eilutes(b, DIENA, P);
    const g = (k: string) => eil.filter((e) => e.grupe === k).map((e) => e.p.id).sort();
    expect(g('gali_dabar')).toEqual([...x.dabar].sort());
    expect(g('ruoskis')).toEqual([...x.ruostis].sort());
    expect(svarbiausia(eil, DIENA)?.p.id).toBe(x.svarbiausia);
  });
});

describe('kai niekas netinka', () => {
  const D: Profilis = { kaimo_vietove: false, uzt_registruotas: false, skolos: false, de_minimis_3m: 0, nuosavos_lesos: 1000 };
  const a = (pr: Profilis) => artimiausios(eilutes({ ...TUSCIA, atsakymai: { ...D, ...pr } }, DIENA, P), { ...D, ...pr }, DIENA);
  it('veikiančiai per trumpai – sako, kiek laukti ir iki kada', () => {
    const p = priemone({ id: 'x', saltiniai: [{ pavadinimas: 'x', url: 'https://x.lt', oficialus: true }], patikrinta: DIENA, tipas: 'dotacija', tikslai: ['iranga'], salygos: [
      { laukas: 'formos', op: 'bent_viena', reiksme: ['mb'], jei_ne: 'netinka', tekstas: 'Tik MB' }, { laukas: 'veiklos_men', op: 'ne_maziau', reiksme: 12, jei_ne: 'netinka', tekstas: 'Bent 1 metai' }] });
    const pr: Profilis = { formos: ['mb'], veiklos_men: 8, tikslai: ['iranga'] };
    const r = artimiausios([{ p, v: vertink(pr, p, DIENA) }], pr, DIENA);
    expect(r[0]).toMatchObject({ atitinka: 1, isViso: 2 }); expect(r[0]!.truksta).toEqual([{ salyga: 'Bent 1 metai', zingsnis: 'Palaukite dar 4 mėnesius: atitiksite apie 2027\u00a0m. balandžio mėnesį.' }]);
  });
  it('bedarbiui Šiauliuose artimiausia negrąžinama – savo miesto, tereikia įregistruoti veiklą', () => {
    const r = a(PAVYZDZIAI.find((x) => x.id === 'bedarbis')!.profilis).filter((x) => x.p.tipas !== 'paskola')[0]!;
    expect(r.p.id).toMatch(/^siauliu-m-/); expect(r.truksta).toHaveLength(1); expect(r.truksta[0]!.zingsnis).toMatch(/^Įregistruokite veiklą/);
  });
  it('gyventojui pirmas žingsnis – įregistruoti veiklą', () => {
    const r = a({ formos: ['gyventojas'], savivaldybe: 'Alytaus m.', amzius: 40, sektorius: 'paslaugos', tikslai: ['patalpos'] });
    expect(r[0]!.truksta[0]!.zingsnis).toMatch(/^Įregistruokite veiklą/);
  });
  it('amžiaus ir jau tinkamų nesiūlo; „pirma reikia kitos“ – irgi ne', () => {
    for (const x of PAVYZDZIAI) for (const y of a(x.profilis)) { expect(x.dabar).not.toContain(y.p.id); expect(y.p.reikia_pirma).toBeUndefined(); expect(y.truksta.map((t) => t.zingsnis).join()).not.toMatch(/Amžiaus riba/); }
  });
});

describe('veiklos trukmė būsimam priėmimui', () => {
  const p = priemone({ statusas: 'planuojamas', terminas: { nuo: '2027-09-01', iki: '2027-09-30', tekstas: null }, salygos: [{ laukas: 'veiklos_men', op: 'ne_maziau', reiksme: 12, jei_ne: 'netinka', tekstas: 'Bent 1 metai' }] });
  it('10 mėnesių šiandien – 18 rugsėjį, todėl tinka ir paaiškinama', () => {
    const v = vertink({ veiklos_men: 10 }, p, DIENA);
    expect(v.verdiktas).toBe('ruoskis'); expect(v.isvados[0]!.pastaba).toBe('Dabar per anksti, bet kvietimo pradžioje jau tiks.');
  });
  it('dar nepradėtai veiklai mėnesių neprideda', () => { expect(vertink({ veiklos_men: 0 }, p, DIENA).verdiktas).toBe('netinka'); });
  it('intervalas pasislenka visas', () => { expect(vertink({ veiklos_men: { nuo: 0, iki: 5 } }, p, DIENA).verdiktas).toBe('patikslink'); });
  it('šiandien tinka, bet peraugs ribą', () => {
    const v = vertink({ veiklos_men: 10 }, { ...p, salygos: [{ laukas: 'veiklos_men', op: 'ne_daugiau', reiksme: 12, jei_ne: 'netinka', tekstas: 'Iki 1 metų' }] }, DIENA);
    expect(v.verdiktas).toBe('netinka'); expect(v.isvados[0]!.pastaba).toMatch(/peraugsite ribą/);
  });
  it('amžiaus nekeičiame, tik įspėjame apie gimtadienį', () => {
    const a = { ...p, salygos: [{ laukas: 'amzius' as const, op: 'ne_daugiau' as const, reiksme: 40, jei_ne: 'netinka' as const, tekstas: 'Iki 40 m.' }] };
    expect(vertink({ amzius: 40 }, a, DIENA)).toMatchObject({ verdiktas: 'ruoskis', isvados: [{ pastaba: 'Jei iki kvietimo pradžios jums sukaks 41, nebetiksite.' }] });
    expect(vertink({ amzius: 39 }, a, DIENA).isvados[0]!.pastaba).toBeUndefined();
  });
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

describe('statusas ir datos nesikerta', () => {
  it('nė vienas įrašas su būsima pradžia nevadinamas atviru', () => {
    for (const p of P) {
      if (p.statusas === 'patvirtintas') expect(p.terminas.nuo! > p.patikrinta!, p.id).toBe(true);
      if ((p.statusas === 'atviras' || p.statusas === 'nuolatinis') && p.terminas.nuo && p.patikrinta) expect(p.terminas.nuo <= p.patikrinta, p.id).toBe(true);
    }
    expect(P.filter((p) => p.statusas === 'patvirtintas').length).toBeGreaterThan(10);
  });
  it('schema neįleidžia „atviro“ su būsima pradžia, o sulieti jį pervadina', () => {
    const p = { ...P.find((x) => x.statusas === 'patvirtintas')!, statusas: 'atviras' as const };
    expect(tikrinkPriemones([p]).klaidos.join()).toContain('patvirtintas');
    expect(suderinkStatusa(p).statusas).toBe('patvirtintas'); expect(tikrinkPriemones([suderinkStatusa(p)]).klaidos).toEqual([]);
  });
  it('„patvirtintas“ atėjus dienai pats tampa galimu, o praėjus terminui – uždarytu', () => {
    const p = P.find((x) => x.id === 'siauliu-m-nuoma')!;
    expect(laikoVerdiktas(p, '2027-01-01').verdiktas).toBe('ruoskis'); expect(laikoVerdiktas(p, p.terminas.nuo!).verdiktas).toBe('gali_dabar');
  });
  it('kai datos iš naujienų portalo, tai parašyta prie datos', () => {
    const p = P.find((x) => x.id === 'labai-smulkiu-ukiu')!;
    expect(terminoTekstas(p, vertink({}, p, '2026-12-28'), '2026-12-28')).toContain('(data iš pienoukis.lt, neoficialu)');
    for (const x of P) if (x.saltiniai.some((s) => s.url.includes('kalendorius'))) expect(x.terminas_is, x.id).toBeTruthy();
  });
});

describe('antraštė visiems vadovo profiliams', () => {
  for (const x of vadovo.profiliai) it(x.id, () => {
    const eil = eilutes({ ...TUSCIA, atsakymai: x.profilis as Profilis }, DIENA, P); const s = svarbiausia(eil, DIENA);
    if (x.pirmoji) { expect(s?.p.id).toBe(x.pirmoji); return; }
    const t = s ? antraste(s, DIENA, false, eil.some((e) => e.grupe === 'patikslink' && pakopa(e.p) === 0)) : 'Dabar tinkamų galimybių neradome';
    expect(t).toMatch(/neradome|kelių atsakymų/);
  });
});

describe('rezultatų viršus', () => {
  const VP = (Array.isArray(vadovo) ? vadovo : (vadovo as { profiliai: unknown }).profiliai) as { id: string; profilis: unknown }[];
  const eil = (id: string, diena = DIENA) => eilutes({ ...TUSCIA, atsakymai: VP.find((x) => x.id === id)!.profilis as Profilis }, diena, P);
  it('sakiniai trumpi: ne ilgesni kaip 14 žodžių', () => {
    for (const x of VP) { const s = svarbiausia(eil(x.id), DIENA); if (s) for (const t of kodelRealiausia(s)) expect(t.split(/\s+/).length, `${x.id}: ${t}`).toBeLessThanOrEqual(14); }
    const s = svarbiausia(eil('sodyba-moletai', '2027-01-12'), '2027-01-12')!; expect(kodelRealiausia(s).join(' ')).not.toMatch(/dar nepriima|sulaukti/);
  });
  it('kai neaišku daug – klausiame to, kas išspręstų daugiausia', () => {
    const l = svarbiausiKlausimai(eil('nezino').filter((e) => e.grupe === 'patikslink')); expect(l.length).toBeLessThanOrEqual(3); expect(l[0]).toBe('savivaldybe');
  });
});
