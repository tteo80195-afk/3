import { describe, expect, it } from 'vitest';
import zali from '../data/priemones.json';
import type { Atsakymai, Priemone, Taisykle } from '../src/tipai';
import { patikrintiPriemones } from '../src/variklis/schema';
import { dabartineBusena } from '../src/variklis/busena';
import { spresti, tikrintiTaisykle } from '../src/variklis/taisykles';
import { matomiKlausimai, papildyti } from '../src/variklis/klausimai';
import { arData, dataZodziais, dienu, momentas, pridetiDienu, vilniausData } from '../src/variklis/datos';
import { ivertinti, rikiuoti } from '../src/variklis/ivertis';
import { suderinti, TUSCIA } from '../src/saugykla';

const P = zali as unknown as Priemone[];
const imk = (id: string): Priemone => structuredClone(P.find((p) => p.id === id)!);
const iranga = () => imk('demo-iranga-kaimo-meistrams');
const tikra = (x: Partial<Priemone>): Priemone => {
  const p = { ...iranga(), id: 'tikra', demo: false, pavadinimas: 'Tikra', nuoroda: 'https://example.lrv.lt/x', patikrinta: '2026-12-28', busena: 'atvira', ...x } as Priemone;
  delete p.demoBusena; return p;
};
const meistras: Atsakymai = {
  forma: 'individuali', sritis: 'gamyba', tikslai: ['iranga'], vieta: 'kaimas', veiklosMenesiai: 24, darbuotojai: 0, pajamos: 25000, amzius: 45,
  projektoSuma: 20000, saviPinigai: 25000, pradeta: 'ne', skolos: 'nera', deMinimis: 0, patirtis: 'teike',
};

describe('schema', () => {
  const kl = (p: unknown) => patikrintiPriemones([p]).klaidos.join('|');
  it('priima esamą failą, jame bent 10 DEMO', () => {
    expect(patikrintiPriemones(P).klaidos).toEqual([]);
    expect(P.filter((p) => p.demo).length).toBeGreaterThanOrEqual(10);
  });
  it('neleidžia atviros būsenos be nuorodos ar datos', () => {
    expect(kl(tikra({}))).toBe('');
    expect(kl(tikra({ nuoroda: null }))).toContain('be oficialios nuorodos');
    expect(kl(tikra({ patikrinta: null }))).toContain('be patikrinimo datos');
    expect(kl(tikra({ nuoroda: null, patikrinta: null, busena: 'nepatikrinta' }))).toBe('');
  });
  it('DEMO negali apsimesti tikra', () => {
    expect(kl({ ...iranga(), busena: 'atvira' })).toContain('gali būti tik „nepatikrinta“');
    expect(kl({ ...iranga(), pavadinimas: 'Įranga' })).toContain('DEMO');
    expect(kl({ ...iranga(), nuoroda: 'https://nma.lrv.lt' })).toContain('negali turėti nuorodos');
  });
  it('atmeta nežinomus laukus, variantus ir netikras datas', () => {
    expect(kl({ ...iranga(), kazkas: 1 })).toContain('nežinomas laukas');
    const p = iranga(); p.salygos[1]!.arba[0]!.reiksme = ['menulis'];
    expect(kl(p)).toContain('menulis');
    const q = iranga(); q.terminas.pabaiga = '2027-02-30';
    expect(kl(q)).toContain('tikra data');
    const { terminas: _t, ...be } = iranga();
    expect(kl(be)).toContain('trūksta lauko „terminas“');
    expect(kl(null)).toContain('objektas');
  });
  it('perspėja dėl neoficialios nuorodos', () => {
    expect(patikrintiPriemones([tikra({ nuoroda: 'https://paramos-garantuotos.example' })]).perspejimai).toHaveLength(1);
    expect(patikrintiPriemones([tikra({ nuoroda: 'https://netikraslrv.lt/x' })]).perspejimai).toHaveLength(1);
  });
});

describe('datos ir būsena', () => {
  it('skaičiuoja Vilniaus laiku žiemą ir vasarą', () => {
    expect(momentas('2027-02-26T17:00').toISOString()).toBe('2027-02-26T15:00:00.000Z');
    expect(momentas('2027-07-01').toISOString()).toBe('2027-07-01T20:59:59.000Z');
    expect(momentas('2027-03-28T12:00').toISOString()).toBe('2027-03-28T09:00:00.000Z');
    expect(vilniausData(new Date('2027-01-01T22:30:00Z'))).toBe('2027-01-02');
    expect(pridetiDienu('2027-02-27', 2)).toBe('2027-03-01');
    expect(arData('2027-02-29')).toBe(false);
  });
  it('linksniuoja', () => {
    expect([1, 2, 9, 10, 11, 21, 30, 111].map(dienu)).toEqual(['1 diena', '2 dienos', '9 dienos', '10 dienų', '11 dienų', '21 diena', '30 dienų', '111 dienų']);
    expect(dataZodziais('2027-02-26T17:00')).toBe('2027 m. vasario 26 d., 17:00 val.');
  });
  it('terminui praėjus užsidaro pati, minutės tikslumu', () => {
    const p = tikra({ terminas: { tipas: 'data', pradzia: null, pabaiga: '2027-02-26T17:00' } });
    expect(dabartineBusena(p, new Date('2027-02-26T14:59:00Z')).busena).toBe('atvira');
    expect(dabartineBusena(p, new Date('2027-02-26T15:01:00Z')).busena).toBe('uzdaryta');
  });
  it('nepatikrinta niekada netampa atvira', () => {
    const p = tikra({ busena: 'nepatikrinta', nuoroda: null, patikrinta: null });
    expect(dabartineBusena(p, new Date('2027-01-05T10:00:00Z')).busena).toBe('nepatikrinta');
  });
  it('planuojama su praėjusia pradžia tampa nepatikrinta, o ne atvira', () => {
    const p = tikra({ busena: 'planuojama', terminas: { tipas: 'data', pradzia: '2027-01-10', pabaiga: '2027-03-01' } });
    expect(dabartineBusena(p, new Date('2027-01-05T10:00:00Z')).busena).toBe('planuojama');
    expect(dabartineBusena(p, new Date('2027-01-10T10:00:00Z')).busena).toBe('nepatikrinta');
  });
  it('primena, kad patikrinta seniai', () => {
    expect(dabartineBusena(tikra({ terminas: { tipas: 'testinis', pradzia: null, pabaiga: null } }), new Date('2027-03-01T10:00:00Z')).pastaba).toContain('Tikrinta prieš');
  });
});

describe('taisyklės', () => {
  it('tinka su paaiškinimu', () => {
    const s = spresti(iranga(), meistras);
    expect(s.verdiktas).toBe('tinka');
    expect(s.priezastis).toMatch(/^Tinka, nes dirbate pagal/);
  });
  it('kiekviena sąlyga turi rezultatą ir žmogaus atsakymą', () => {
    for (const p of P) for (const i of spresti(p, meistras).isvados) { expect(i.jusu.length).toBeGreaterThan(3); expect(['taip', 'ne', 'nezinoma']).toContain(i.rezultatas); }
  });
  it('pasako, kas netiko ir ką žmogus atsakė', () => {
    const s = spresti(iranga(), { ...meistras, pradeta: 'taip' });
    expect(s.verdiktas).toBe('netinka');
    expect(s.priezastis).toContain('Projektas dar nepradėtas');
    expect(s.priezastis).toContain('Taip');
  });
  it('pataisoma kliūtis – „kol kas“', () => {
    expect(spresti(iranga(), { ...meistras, skolos: 'yra' }).verdiktas).toBe('kolkas');
    expect(spresti(iranga(), { ...meistras, skolos: 'yra', pradeta: 'taip' }).verdiktas).toBe('netinka');
  });
  it('trūkstamas atsakymas nėra „netinka“', () => {
    const s = spresti(iranga(), { ...meistras, skolos: undefined }, { skolos: true });
    expect(s.verdiktas).toBe('truksta');
    expect(s.truksta).toEqual(['skolos']);
    expect(spresti(iranga(), {}).verdiktas).toBe('truksta');
  });
  it('ribos imtinai; „arba“ tenkina viena sąlyga', () => {
    const t: Taisykle = { id: 'x', rusis: 'butina', tekstas: 'x', arba: [{ laukas: 'amzius', op: 'daugiausia', reiksme: 29 }, { laukas: 'amzius', op: 'bent', reiksme: 51 }] };
    expect([29, 30, 50, 51].map((amzius) => tikrintiTaisykle(t, { amzius }).rezultatas)).toEqual(['taip', 'ne', 'ne', 'taip']);
  });
  it('pakeitus „kas esate“ paslėptų klausimų likučiai neveikia', () => {
    expect(papildyti({ ...meistras, forma: 'planuoja' })).toMatchObject({ veiklosMenesiai: 0, darbuotojai: 0, pajamos: 0 });
    expect(papildyti({ ...meistras, forma: 'bendruomene' }).amzius).toBeUndefined();
    expect(matomiKlausimai({ forma: 'ukininkas' }).some((k) => k.id === 'hektarai')).toBe(true);
    expect(matomiKlausimai({ forma: 'imone' }).some((k) => k.id === 'hektarai')).toBe(false);
  });
  it('kiekviena anketos šaka kiekvienam įrašui duoda sprendimą', () => {
    for (const forma of ['individuali', 'imone', 'ukininkas', 'bendruomene', 'planuoja'] as const) for (const p of P) {
      const i = ivertinti(p, { ...meistras, forma }, {}, new Set(), 40);
      expect(i.sprendimas.priezastis.length).toBeGreaterThan(10);
      if (i.sprendimas.verdiktas === 'netinka') expect(i.tikimybe).toBeNull();
    }
  });
});

describe('įvertis', () => {
  const iv = (p: Priemone, a: Atsakymai, dok: string[] = [], liko = 60) => ivertinti(p, a, {}, new Set(dok), liko);
  it('tikimybės sudėtis matoma ir niekada nežada tikro rezultato', () => {
    const p = tikra({ sekmesDalis: { reiksme: 1, saltinis: 'https://x.lrv.lt' } });
    const t = iv(p, { ...meistras, patirtis: 'gavo' }).tikimybe!;
    expect(t.iki).toBeLessThanOrEqual(90);
    expect(t.isSaltinio).toBe(true);
    expect(iv(iranga(), meistras).tikimybe!.sudetis[0]!.tekstas).toContain('mūsų prielaida');
  });
  it('pinigų trūkumas ir artimas terminas mažina, patirtis didina', () => {
    const vid = (x: ReturnType<typeof iv>) => x.tikimybe!.nuo + x.tikimybe!.iki;
    const b = vid(iv(iranga(), meistras));
    expect(vid(iv(iranga(), { ...meistras, saviPinigai: 0 }))).toBeLessThan(b);
    expect(vid(iv(iranga(), meistras, [], 5))).toBeLessThan(b);
    expect(vid(iv(iranga(), { ...meistras, patirtis: 'gavo' }))).toBeGreaterThan(b);
  });
  it('turimi dokumentai mažina, pirmas kartas didina valandas', () => {
    const b = iv(iranga(), meistras).valandos;
    expect(iv(iranga(), meistras, iranga().dokumentai).valandos.iki).toBeLessThan(b.iki);
    expect(iv(iranga(), { ...meistras, patirtis: 'pirma' }).valandos.iki).toBeGreaterThan(b.iki);
  });
  it('tinkamos – viršuje', () => {
    const r = rikiuoti(P.map((p) => iv(p, meistras))).map((x) => x.sprendimas.verdiktas);
    const eile = ['tinka', 'truksta', 'kolkas', 'netinka'];
    expect([...r].sort((a, b) => eile.indexOf(a) - eile.indexOf(b))).toEqual(r);
  });
});

describe('saugykla', () => {
  it('sugadintas įrašas nesulaužo programos', () => {
    expect(suderinti(null)).toBe(TUSCIA);
    expect(suderinti({ v: 9 })).toBe(TUSCIA);
    expect(suderinti({ v: 1, atsakymai: 'x', turimiDokumentai: {}, atlikta: ['a'] })).toEqual({ ...TUSCIA, atlikta: ['a'] });
  });
});

describe('projekto dydis pagal ribą', () => {
  it('brangesniam sumanymui skaičiuoja tik paremiamą dalį', () => {
    const p = imk('demo-mokymai-meistrams'); // iki 2 000 €, 80 %
    const i = ivertinti(p, { ...meistras, tikslai: ['mokymai'], projektoSuma: 18000 }, {}, new Set(), 60);
    expect(i).toMatchObject({ projektas: 2500, sumazinta: true });
    expect(i.pinigai.parama).toBe(2000);
  });
});
