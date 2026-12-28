import { ikelk } from '../src/variklis/schema';
import { describe, expect, it } from 'vitest';
import type { Laukas, Priemone, Profilis } from '../src/tipai';
import demo from '../data/demo.json';
import { arData, dataZodziais, dienu, momentas, pridetiDienu, vilniausData } from '../src/variklis/datos';
import { anketosKlausimai, atsakymoTekstas, DAUGIAUSIA_KLAUSIMU, KLAUSIMAI } from '../src/variklis/klausimai';
import { piniguSrautas, skaiciuokParama, SRAUTO_PRIELAIDOS } from '../src/variklis/pinigai';
import { grafikas, ics, priemonesIvykiai } from '../src/variklis/kalendorius';
import { darboTrukme, darboValandos, sansai } from '../src/variklis/ivertis';
import { ieskokSavivaldybes } from '../src/variklis/savivaldybes';
import { vertink } from '../src/variklis/vertink';
import { iskoduok, koduok, suderink, TUSCIA, type Bukle } from '../src/saugykla';
import { eilutes } from '../src/duomenys';
import { mb, priemone, salyga, SIANDIEN } from './profiliai';

const D = demo as unknown as Priemone[];

describe('datos', () => {
  it('Vilniaus laikas žiemą ir vasarą', () => {
    expect(momentas('2027-02-26T17:00').toISOString()).toBe('2027-02-26T15:00:00.000Z');
    expect(momentas('2027-07-01').toISOString()).toBe('2027-07-01T20:59:59.000Z');
    expect(vilniausData(new Date('2027-01-01T22:30:00Z'))).toBe('2027-01-02');
    expect(pridetiDienu('2027-02-27', 2)).toBe('2027-03-01');
    expect(arData('2027-02-29')).toBe(false);
  });
  it('linksniuoja', () => {
    expect([1, 2, 10, 11, 21, 111].map(dienu)).toEqual(['1 diena', '2 dienos', '10 dienų', '11 dienų', '21 diena', '111 dienų']);
    expect(dataZodziais('2027-02-26')).toBe('2027\u00a0m. vasario 26\u00a0d.');
  });
});

describe('anketa', () => {
  const eiti = (atsakymai: Record<string, unknown>) => {
    // Atsako į viską iš eilės, kaip žmogus.
    const p: Record<string, unknown> = {}; const eile: Laukas[] = []; const n = {};
    for (let i = 0; i < 20; i++) {
      const k = anketosKlausimai(p as Profilis, n, eile, D, SIANDIEN).find((x) => !(x.id in p));
      if (!k) break;
      p[k.id] = atsakymai[k.id] ?? (k.id === 'formos' ? ['mb'] : k.variantai[0]!.reiksme); eile.push(k.id);
    }
    return eile;
  };
  it('daugiausia 10 klausimų, pirmi trys visada tie patys', () => {
    for (const f of KLAUSIMAI[0]!.variantai) {
      const e = eiti({ formos: [f.reiksme], savivaldybe: 'Kauno m.', tikslai: ['iranga'] });
      expect(e.length).toBeLessThanOrEqual(DAUGIAUSIA_KLAUSIMU);
      expect(e.slice(0, 3)).toEqual(['formos', 'savivaldybe', 'tikslai']);
    }
  });
  it('gyventojo be veiklos neklausia apyvartos, darbuotojų ir veiklos trukmės', () => {
    const e = eiti({ formos: ['gyventojas'], savivaldybe: 'Kauno m.', tikslai: ['steigimas'] });
    for (const l of ['apyvarta', 'darbuotojai', 'veiklos_men']) expect(e).not.toContain(l);
  });
  it('neklausia to, kas nieko nebekeičia', () => {
    const p = [priemone({ salygos: [salyga('formos', 'bent_viena', ['mb']), salyga('amzius', 'ne_daugiau', 29)] })];
    const id = (formos: string[]) => anketosKlausimai({ formos }, {}, ['formos'], p, SIANDIEN).map((k) => k.id);
    expect(id(['mb'])).toContain('amzius');
    expect(id(['uab'])).not.toContain('amzius');
  });
  it('atsakymą parodo žodžiais', () => {
    expect(atsakymoTekstas('darbuotojai', { darbuotojai: { nuo: 2, iki: 4 } })).toBe('2–4\u00a0žm.');
    expect(atsakymoTekstas('skolos', { skolos: false })).toBe('Neturiu');
    expect(atsakymoTekstas('amzius', {}, { amzius: true })).toBe('nežinau');
  });
  it('savivaldybės paieška be lietuviškų raidžių', () => {
    expect(ieskokSavivaldybes('sirv')).toEqual(['Širvintų r.']);
    expect(ieskokSavivaldybes('siau')).toEqual(['Šiaulių m.', 'Šiaulių r.']);
    expect(ieskokSavivaldybes('zzz')).toEqual([]);
  });
});

describe('pinigai', () => {
  it('vadovo pavyzdžiai', () => {
    expect(skaiciuokParama(10000, 65, 5000)).toEqual({ parama: 5000, savi: 5000, apribota: true });
    expect(skaiciuokParama(10000, 65, null)).toEqual({ parama: 6500, savi: 3500, apribota: false });
    expect(skaiciuokParama(10000, null, 5000)).toBeNull();
  });
  const s = (x = {}) => piniguSrautas({ projektas: 10000, parama: 6000, savi: 5000, avansas: 0, ...SRAUTO_PRIELAIDOS, ...x });
  it('po išlaidų: iš anksto dengiama viskas, pinigai grįžta gale', () => {
    const r = s();
    expect(r).toMatchObject({ isAnksto: 10000, truksta: 5000, trukstaNuoMen: 5, grizimoMen: 8 });
    expect(r.menesiai.at(-1)!.likutis).toBe(1000);
    expect(r.menesiai.reduce((a, m) => a + m.iplaukos - m.islaidos, 0)).toBeCloseTo(-4000, 1);
  });
  it('avansas sumažina poreikį', () => { expect(s({ avansas: 50 }).isAnksto).toBe(7000); });
  it('visa suma iš karto – dengiama tik sava dalis', () => { expect(s({ avansas: 100 })).toMatchObject({ isAnksto: 4000, truksta: 0, trukstaNuoMen: null, grizimoMen: 4 }); });
  it('kraštiniai: nulinės trukmės', () => { expect(s({ sprendimasMen: 0, darbaiMen: 0, ismokaMen: 0 }).menesiai.at(-1)!.likutis).toBe(1000); });
});

describe('įvertis', () => {
  const a = { patirtis: null, trukstaPinigu: false, turimi: new Set<string>() };
  const p = priemone(); const v = vertink(mb, p, SIANDIEN);
  it('šansai – tik žodžiais, be skaičių ir procentų', () => {
    const t = sansai(p, v, mb, { ...a, trukstaPinigu: true, patirtis: 'gavo' })!;
    expect(t.didina.join()).toMatch(/Jau esate gavę/); expect(t.mazina.join()).toMatch(/savų pinigų/);
    expect(JSON.stringify(t)).not.toContain('%');
  });
  it('darbo laikas – dienomis', () => {
    const d = (nuo: number, iki: number) => darboTrukme({ nuo, iki, sudetis: [] });
    expect([d(2, 4), d(6, 10), d(9, 17), d(20, 40), d(60, 90)]).toEqual(['kelios valandos', 'apie 1 dieną', 'apie 1–2 dienas', 'apie 3–5 dienas', 'apie 8–11 dienų']);
    expect(darboValandos(p, mb, { ...a, patirtis: 'pirma' }).iki).toBeGreaterThan(darboValandos(p, mb, a).iki);
    expect(darboValandos(p, mb, { ...a, turimi: new Set(['pasiulymai']) }).iki).toBeLessThan(darboValandos(p, mb, a).iki);
  });
  it('netinkamoms šansų nerodo', () => { expect(sansai(p, vertink({ ...mb, formos: ['ukininkas'] }, p, SIANDIEN), mb, a)).toBeNull(); });
});

describe('kalendorius', () => {
  it('atbulinis grafikas telpa tarp šiandien ir termino', () => {
    for (const iki of ['2026-12-28', '2026-12-29', '2027-01-05', '2027-06-30']) {
      const g = grafikas(priemone({ terminas: { nuo: null, iki, tekstas: null } }), SIANDIEN).map((d) => d.data);
      expect([...g].sort()).toEqual(g);
      expect(g[0]! >= SIANDIEN && g.at(-1)! <= iki).toBe(true);
    }
    expect(grafikas(priemone({ terminas: { nuo: null, iki: '2026-12-01', tekstas: null } }), SIANDIEN)).toEqual([]);
  });
  it('.ics pagal RFC 5545', () => {
    const p = priemone({ pavadinimas: 'Parama, skirta „ąčęėįšųūž“; labai ilgas pavadinimas, kad eilutė tikrai netilptų į septyniasdešimt penkis baitus' });
    const t = ics(priemonesIvykiai(p, SIANDIEN, true), new Date('2026-12-28T10:00:00Z'));
    expect(t.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(t.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
    for (const e of t.split('\r\n')) expect(new TextEncoder().encode(e).length).toBeLessThanOrEqual(75);
    const v = t.replaceAll('\r\n ', '');
    expect(v).toContain('DTSTART;VALUE=DATE:20270201\r\nDTEND;VALUE=DATE:20270202');
    expect(v).toContain('SUMMARY:Terminas: Parama\\, skirta „ąčęėįšųūž“\\;');
    expect(v).toContain('DTSTAMP:20261228T100000Z');
    expect(v.match(/BEGIN:VEVENT/g)).toHaveLength(v.match(/END:VEVENT/g)!.length);
    const uid = [...v.matchAll(/UID:(.+)/g)].map((m) => m[1]); expect(new Set(uid).size).toBe(uid.length);
  });
});

describe('saugykla ir nuoroda', () => {
  const b: Bukle = { ...TUSCIA, atsakymai: { formos: ['mb'], savivaldybe: 'Šiaulių r.', darbuotojai: { nuo: 2, iki: 4 }, skolos: false }, eile: ['formos', 'savivaldybe'], nezinau: { amzius: true }, projektoSuma: 5000, planas: ['x'] };
  it('nuoroda atkuria tą patį rezultatą', () => {
    const k = koduok(b); expect(k).toMatch(/^[\w-]+$/);
    const nauja = { ...TUSCIA, ...iskoduok(k)! };
    expect(nauja).toEqual(b);
    expect(eilutes(nauja, SIANDIEN)).toEqual(eilutes(b, SIANDIEN));
  });
  it('sugadinta ar pikta nuoroda nieko nesulaužo', () => {
    for (const x of ['', 'abc', '%%%', btoa('{}'), btoa('{"a":{"formos":"mb"}}'), btoa('null')]) expect(iskoduok(x)).toBeNull();
    expect(iskoduok(btoa(JSON.stringify({ a: { formos: ['mb', '<img>'], darbuotojai: 'daug', __proto__: { x: 1 } }, e: ['x', 'formos'] })))).toMatchObject({ atsakymai: { formos: ['mb'] }, eile: ['formos'] });
  });
  it('sugadintas įrašas', () => {
    expect(suderink(null)).toBe(TUSCIA); expect(suderink({ v: 1 })).toBe(TUSCIA);
    expect(suderink({ v: 2, atsakymai: 'x', turimiDokumentai: {}, atlikta: ['a'], projektoSuma: -5 })).toEqual({ ...TUSCIA, atlikta: ['a'] });
  });
});

describe('rezultatų eilutės', () => {
  it('paskola nėra realiausia, kai yra lygiavertė dotacija; nepatikrinta neatsiduria tarp galimų', () => {
    const e = eilutes({ ...TUSCIA, atsakymai: { ...mb, tikslai: ['iranga', 'mokymai'], sektorius: 'gamyba', kaimo_vietove: true } }, SIANDIEN, ikelk(demo)).filter((x) => x.grupe === 'gali_dabar');
    expect(e.length).toBeGreaterThan(1);
    expect(e[0]!.p.tipas).not.toBe('paskola');
  });
});
