import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Priemone, Profilis } from '../src/tipai';
import { JUODRASTIS } from '../scripts/foto-ekranai.mjs';
import { dokumentas, isViso, naujasJuodrastis, paramaIs, patikra, priesSiunciant, santrauka, skyrius, suderinkJuodrasti } from '../src/variklis/juodrastis';
import { tekstu } from '../src/variklis/dokumentas';
import { tustiZodziai, tvarkyk } from '../src/variklis/tekstas';
import { iDocx, iPdf } from '../src/variklis/eksportas';
import { mb, priemone } from './profiliai';

const j = suderinkJuodrasti(JUODRASTIS)!;
const N = '\u00a0';

describe('teksto tvarkymas', () => {
  it.each([
    ['noriu nupirkti stakles', 'Noriu įsigyti stakles.'],
    ['kaina 9000 eurų ,o turiu 500eur', `Kaina 9${N}000${N}€, o turiu 500${N}€.`],
    ['pirmas sakinys. antras sakinys!  trečias', 'Pirmas sakinys. Antras sakinys! Trečias.'],
    ['žodžiu, dirbu 5 m. ir t. t.', 'Dirbu 5 m. ir t. t.'],
    ['perku pvz. grąžtą, 2,5 kg', 'Perku pvz. grąžtą, 2,5 kg.'],
    ['įmonė "Ąžuolas" - geriausia', 'Įmonė „Ąžuolas“ – geriausia.'],
    ['pagerės 30 procentų', `Pagerės 30${N}%.`],
    ['telefonas 1234567, 2027 metais', 'Telefonas 1234567, 2027 metais.'],
    ['šilta. ąžuolas', 'Šilta. Ąžuolas.'], ['', ''], ['   ', ''],
    ['nuomoju natūralias naudmenas', 'Nuomoju natūralias naudmenas.'],
    ['svetainė www.pavyzdys.lt veikia', 'Svetainė www.pavyzdys.lt veikia.'],
  ])('%s', (a, b) => { expect(tvarkyk(a)).toBe(b); });
  it('pakartotinai tvarkant tekstas nebesikeičia', () => { for (const k of ['veikla', 'problema', 'zala', 'sprendimas'] as const) expect(tvarkyk(tvarkyk(j[k]))).toBe(tvarkyk(j[k])); });
  it('randa tuščius žodžius', () => { expect(tustiZodziai('Dirbsime geriau ir kokybiškiau')).toEqual(['geriau', 'kokybiškiau']); expect(tustiZodziai('negeriau')).toEqual([]); });
});

describe('juodraštis', () => {
  it('sumos', () => {
    expect(isViso(j)).toBe(17999.99);
    expect(paramaIs(j)).toEqual({ parama: 10799.99, savi: 7200, apribota: false });
  });
  it('tuščias juodraštis nieko neišgalvoja – pažymi, ko trūksta', () => {
    const t = naujasJuodrastis('x', null, '');
    expect(santrauka(t)).toBe('');
    const d = dokumentas(t, {}, null, 'šiandien');
    expect(d.blokai.filter((b) => b.t === 'truksta').length).toBeGreaterThanOrEqual(12);
    expect(d.blokai.some((b) => b.t === 'p')).toBe(false);
    expect(patikra(t, {}, null).filter((x) => x.svarbi).length).toBeGreaterThan(6);
  });
  it('surašo žmogaus atsakymus tvarkingai', () => {
    const t = tekstu(skyrius('problema', j, mb));
    expect(t).toContain('staklėmis, po kiekvieno'); expect(t).toContain('Didesnių užsakymų'); expect(t).toContain(`9${N}000${N}€`);
    expect(tekstu(skyrius('pareiskejas', j, mb))).toContain('Pareiškėjas – mažoji bendrija „Medžio darbai“. Veiklos vieta – Ukmergės r. savivaldybė.');
    expect(tekstu(skyrius('rezultatai', j, mb))).toContain(`+2 (+50${N}%)`);
  });
  it('patikra pagauna neatitikimus', () => {
    const p = priemone({ suma: { min: 12000, max: 40000, tekstas: null } });
    const t = patikra(j, mb, p).map((x) => x.tekstas).join('\n');
    expect(t).toContain('mažesnė už mažiausią'); expect(t).toContain('Dar neturite tiekėjo pasiūlymo raštu: Dulkių'); expect(t).toContain('iš ko veikla gyvuos'); expect(t).toContain('Kada bus pasiektas'); expect(t).toContain('bent dvi rizikas');
  });
  it('sugadintas įrašas', () => { expect(suderinkJuodrasti(null)).toBeNull(); expect(suderinkJuodrasti({ id: 'a', pirkiniai: [null, { kaina: 'x' }], darbai: 'ne' })!.pirkiniai).toEqual([{ pav: '', kiekis: 1, kaina: 0, kam: '', pasiulymas: false }]); });
  it('.docx ir PDF sukuriami', async () => {
    const d = dokumentas(j, mb, priemone(), '2026 m. gruodžio 28 d.');
    const w = new Uint8Array(await (await iDocx(d)).arrayBuffer()); expect(String.fromCharCode(w[0]!, w[1]!)).toBe('PK'); expect(w.length).toBeGreaterThan(5000);
    const p = new Uint8Array(await (await iPdf(d)).arrayBuffer()); expect(String.fromCharCode(...p.slice(0, 5))).toBe('%PDF-');
  });
});

it('prieš išsiunčiant: sąrašas pagal tai, kas teikia ir kuri priemonė', () => {
  const P = JSON.parse(readFileSync('data/priemones.json', 'utf8')) as Priemone[]; const p = (id: string) => P.find((x) => x.id === id)!;
  const ids = (formos: string[], x: Priemone | null) => priesSiunciant({ formos } as Profilis, x).map((y) => y.id);
  expect(ids(['uab'], p('svv-marijampoles'))).toEqual(['pirkta', 'skolos', 'susijusios', 'deminimis', 'sumos', 'parasas', 'patikslinimai']);
  expect(ids(['bendruomene'], null)).toEqual(['skolos', 'nvo', 'sumos', 'parasas', 'patikslinimai']);
  expect(ids(['iv_pazyma'], p('sme-fund-2027'))[0]).toBe('nepirkta'); expect(ids(['iv_pazyma'], p('vvg-moletu-turizmas'))[0]).toBe('paklausta');
  expect(ids([], null)).toEqual(['skolos', 'sumos', 'parasas', 'patikslinimai']);
});
