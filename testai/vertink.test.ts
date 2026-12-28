import { describe, expect, it } from 'vitest';
import demo from '../data/demo.json';
import type { Priemone, Profilis } from '../src/tipai';
import { regionas, tikrinkSalyga, vertink } from '../src/variklis/vertink';
import { SAVIVALDYBES } from '../src/variklis/savivaldybes';
import { mb, priemone, salyga, SIANDIEN } from './profiliai';

const v = (pr: Profilis, x: Partial<Priemone> = {}, d = SIANDIEN) => vertink(pr, priemone(x), d);

describe('operatoriai: TAIP, NE, NEŽINOMA', () => {
  it('bent_viena', () => {
    const s = salyga('formos', 'bent_viena', ['mb', 'uab']);
    expect([{ formos: ['gyventojas', 'mb'] }, { formos: ['ukininkas'] }, { formos: null }, {}, { formos: [] }].map((p) => tikrinkSalyga(s, p))).toEqual(['TAIP', 'NE', 'NEZINOMA', 'NEZINOMA', 'NEZINOMA']);
  });
  it('yra', () => {
    const s = salyga('sektorius', 'yra', ['statyba', 'gamyba']);
    expect([{ sektorius: 'gamyba' }, { sektorius: 'it' }, { sektorius: null }].map((p) => tikrinkSalyga(s, p))).toEqual(['TAIP', 'NE', 'NEZINOMA']);
    expect(tikrinkSalyga(salyga('savivaldybe', 'yra', ['Šiaulių r. sav.']), { savivaldybe: 'Šiaulių r.' })).toBe('TAIP');
  });
  it('lygu, taip pat su false ir 0', () => {
    const s = salyga('skolos', 'lygu', false);
    expect([{ skolos: false }, { skolos: true }, { skolos: null }].map((p) => tikrinkSalyga(s, p))).toEqual(['TAIP', 'NE', 'NEZINOMA']);
    expect(tikrinkSalyga(salyga('darbuotojai', 'lygu', 0), { darbuotojai: 0 })).toBe('TAIP');
  });
  it('ne_maziau ir ne_daugiau – ribos imtinai', () => {
    const m = salyga('veiklos_men', 'ne_maziau', 12); const d = salyga('darbuotojai', 'ne_daugiau', 9);
    expect([12, 11, null].map((veiklos_men) => tikrinkSalyga(m, { veiklos_men }))).toEqual(['TAIP', 'NE', 'NEZINOMA']);
    expect([9, 10, null].map((darbuotojai) => tikrinkSalyga(d, { darbuotojai }))).toEqual(['TAIP', 'NE', 'NEZINOMA']);
  });
  it('intervalas, apimantis ribą, yra NEŽINOMA, o ne spėjimas', () => {
    const m = salyga('apyvarta', 'ne_maziau', 20000);
    expect([{ nuo: 30000, iki: 99999 }, { nuo: 0, iki: 9999 }, { nuo: 10000, iki: 29999 }, { nuo: 10000, iki: null }].map((apyvarta) => tikrinkSalyga(m, { apyvarta }))).toEqual(['TAIP', 'NE', 'NEZINOMA', 'NEZINOMA']);
    const d = salyga('darbuotojai', 'ne_daugiau', 249);
    expect([{ nuo: 50, iki: 249 }, { nuo: 250, iki: null }].map((darbuotojai) => tikrinkSalyga(d, { darbuotojai }))).toEqual(['TAIP', 'NE']);
  });
  it('regionas išvedamas iš savivaldybės', () => {
    expect(regionas('Ukmergės r.')).toBe('sostines');
    expect(regionas('Vilniaus m. sav.')).toBe('sostines');
    expect(regionas('Kauno m.')).toBe('vvl');
    expect(regionas(null)).toBeNull();
    expect(SAVIVALDYBES.filter((s) => regionas(s) === 'sostines')).toHaveLength(8);
    expect(new Set(SAVIVALDYBES).size).toBe(60);
    const s = salyga('regionas', 'lygu', 'vvl');
    expect(tikrinkSalyga(s, { savivaldybe: 'Kauno m.' })).toBe('TAIP');
    expect(tikrinkSalyga(s, {})).toBe('NEZINOMA');
    expect(v({ formos: ['mb'] }, { salygos: [s] }).trukstaLauku).toEqual(['savivaldybe']);
  });
});

describe('verdiktas', () => {
  it('gali dabar; terminas šiandien dar galima, vakar – laukti', () => {
    const t = (iki: string) => v(mb, { terminas: { nuo: null, iki, tekstas: null } }).verdiktas;
    expect(t('2027-02-01')).toBe('gali_dabar');
    expect(t(SIANDIEN)).toBe('gali_dabar');
    expect(t('2026-12-27')).toBe('laukti');
  });
  it('statusai', () => {
    const s = (statusas: Priemone['statusas'], nuo: string | null = null, iki: string | null = null) => v(mb, { statusas, terminas: { nuo, iki, tekstas: null } }).verdiktas;
    expect(s('nuolatinis')).toBe('gali_dabar');
    expect(s('planuojamas')).toBe('ruoskis');
    expect(s('atviras', '2027-01-04', '2027-03-01')).toBe('ruoskis');
    expect(s('atviras', SIANDIEN, '2027-03-01')).toBe('gali_dabar');
    expect(s('uzdarytas', null, '2027-03-01')).toBe('laukti');
    expect(s('sustabdytas')).toBe('laukti');
    expect(s('nuolatinis', null, '2026-01-01')).toBe('laukti');
    expect(s('planuojamas', null, '2026-01-01')).toBe('laukti');
  });
  it('netinka rodo VISAS priežastis ir nugali nežinomybę bei terminą', () => {
    const x = v({ ...mb, formos: ['ukininkas'], skolos: true, amzius: null }, { statusas: 'uzdarytas', salygos: [salyga('formos', 'bent_viena', ['mb']), salyga('skolos', 'lygu', false), salyga('amzius', 'ne_daugiau', 40)] });
    expect(x.verdiktas).toBe('netinka');
    expect(x.netinkaDel.map((i) => i.salyga.laukas)).toEqual(['formos', 'skolos']);
  });
  it('null kietoje sąlygoje niekada neduoda gali_dabar', () => {
    for (const laukas of Object.keys(mb) as (keyof Profilis)[]) {
      const val = mb[laukas]; const s = salyga(laukas, Array.isArray(val) ? 'bent_viena' : 'lygu', (Array.isArray(val) ? val : val) as never);
      expect(v(mb, { salygos: [s] }).verdiktas).toBe('gali_dabar');
      for (const tuscia of [null, undefined]) {
        const r = v({ ...mb, [laukas]: tuscia }, { salygos: [s] });
        expect(r.verdiktas).toBe('patikslink');
        expect(r.trukstaLauku).toEqual([laukas]);
      }
    }
  });
  it('minkšta sąlyga neatmeta, bet įspėja; nežinoma minkšta – neatmeta', () => {
    const s = [salyga('veiklos_men', 'ne_maziau', 36, 'ispeja')];
    const x = v(mb, { salygos: s });
    expect(x.verdiktas).toBe('gali_dabar');
    expect(x.ispejimai).toHaveLength(1);
    expect(v({ ...mb, veiklos_men: null }, { salygos: s })).toMatchObject({ verdiktas: 'gali_dabar', ispejimai: [] });
  });
  it('kitas tikslas neatmeta, tik pažymimas', () => {
    expect(v({ ...mb, tikslai: ['eksportas'] })).toMatchObject({ verdiktas: 'gali_dabar', tikslasSutampa: false });
    expect(v({ ...mb, tikslai: null }).tikslasSutampa).toBeNull();
  });
  it('gryna funkcija: tie patys duomenys – tas pats atsakymas, įvestis nekeičiama', () => {
    for (const p of demo as unknown as Priemone[]) {
      const pries = JSON.stringify([mb, p]);
      expect(vertink(mb, p, SIANDIEN)).toEqual(vertink(mb, p, SIANDIEN));
      expect(JSON.stringify([mb, p])).toBe(pries);
    }
  });
});
