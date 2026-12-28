import { describe, expect, it } from 'vitest';
import {
  AMATAI, arVerta, klaustiIki, pretenzijaIki, naujasPasiulymas, paieskosNuoroda, pasiulymoDokumentas, PRADINE_KAINA, pranesimuKodai, prisistatymas, skaiciuokKaina, suderinkPasiulyma, valandosIkainis, vietosZodis, type Pasiulymas,
} from '../src/variklis/pirkimai';
import { tekstu } from '../src/variklis/dokumentas';

const K = { ...PRADINE_KAINA, medziagos: 1000, valandos: 20, ikainis: 25, km: 100, kmKaina: 0.3, kita: 50, rengimoVal: 4, atsarga: 10, pelnas: 20 };
const P: Pasiulymas = { ...naujasPasiulymas('p1', ''), pavadinimas: 'Šviestuvai', terminas: '2027-01-20', atsakymai: { reikalavimai: 'taip', spesiu: 'taip', dokumentai: 'taip' }, kaina: { ...K, biudzetas: 3000 } };
const S = '2027-01-10';

describe('pasiūlymo kaina', () => {
  it('suskaičiuoja savikainą, atsargą, pelną ir pinigus iki apmokėjimo', () => {
    // 1000 + 500 + 30 + 50 + 100 = 1680; atsarga 168; pelnas 20 % nuo 1848
    expect(skaiciuokKaina(K)).toEqual({ darbas: 500, kelione: 30, rengimas: 100, savikaina: 1680, atsarga: 168, pelnas: 369.6, kaina: 2217.6, pvm: 0, suPvm: 2217.6, isKisenes: 1080 });
  });
  it('PVM pridedamas tik mokėtojui', () => { const r = skaiciuokKaina({ ...K, pvmMoketojas: true })!; expect(r.pvm).toBe(465.7); expect(r.suPvm).toBe(2683.3); });
  it('kol nėra darbo ar medžiagų, kainos nerodo', () => { expect(skaiciuokKaina(PRADINE_KAINA)).toBeNull(); expect(skaiciuokKaina({ ...PRADINE_KAINA, ikainis: 20, km: 50 })).toBeNull(); });
  it('valandos įkainis iš norimų pajamų apvalinamas į viršų', () => { expect(valandosIkainis(2000, 400, 100)).toBe(24); expect(valandosIkainis(2000, 401, 100)).toBe(24.5); expect(valandosIkainis(2000, 0, 0)).toBeNull(); });
});

describe('ar verta', () => {
  const v = (x: Partial<Pasiulymas>, savi: number | undefined = 5000) => arVerta({ ...P, ...x }, S, savi);
  it('viskas gerai – verta', () => expect(v({}).verdiktas).toBe('verta'));
  it('pasibaigęs terminas, reikalavimai ar kaina žemiau savikainos – neverta', () => {
    expect(v({ terminas: '2027-01-09' }).verdiktas).toBe('neverta');
    expect(v({ atsakymai: { ...P.atsakymai, reikalavimai: 'ne' } }).verdiktas).toBe('neverta');
    const r = v({ kaina: { ...K, biudzetas: 1500 } }); expect(r.verdiktas).toBe('neverta'); expect(r.priezastys.some((x) => /nuostolingai/.test(x.tekstas))).toBe(true);
  });
  it('kaina virš vertės, bet savikaina telpa – atsargiai', () => expect(v({ kaina: { ...K, biudzetas: 2000 } }).verdiktas).toBe('atsargiai'));
  it('paskutinė diena dar tinka, bet įspėjama', () => { const r = v({ terminas: S }); expect(r.verdiktas).toBe('atsargiai'); expect(r.priezastys[0]!.tekstas).toContain('šiandiena'); });
  it('trūkstant savų pinigų – atsargiai, ne neverta', () => expect(v({}, 100).verdiktas).toBe('atsargiai'));
  it('neatsakyta – nespėja', () => { expect(v({ atsakymai: {} }).verdiktas).toBe('patikslink'); expect(v({ kaina: PRADINE_KAINA }).verdiktas).toBe('patikslink'); });
  it('nenurodyta pirkimo vertė ir savi pinigai verdikto neblokuoja', () => expect(arVerta({ ...P, kaina: { ...K, biudzetas: null } }, S).verdiktas).toBe('verta'));
});

describe('pasiūlymo dokumentas', () => {
  const t = (x: Partial<Pasiulymas>) => { const d = pasiulymoDokumentas({ ...P, vardas: 'Vardenis', darbai: 'sumontuosiu šviestuvus', atlikimas: 'per 10 dienų', ...x }, '2027 m. sausio 10 d.'); return tekstu(d.blokai); };
  it('pirkėjui neparodo savikainos, atsargos ir pelno', () => { const s = t({}); expect(s).not.toMatch(/savikain|peln|atsarg/i); expect(s).toContain('nėra PVM mokėtojas'); expect(s).not.toContain('PAPILDYTI'); });
  it('medžiagos ir darbai atskirai sudaro tą pačią sumą', () => {
    const d = pasiulymoDokumentas({ ...P, atskirai: true }, ''); const l = d.blokai.find((x) => x.t === 'lentele')!; if (l.t !== 'lentele') throw new Error();
    const n = (s: string) => Number(s.replace(/[^\d,]/g, '').replace(',', '.')); expect(n(l.eilutes[0]![1]!) + n(l.eilutes[1]![1]!)).toBeCloseTo(2217.6, 2); expect(n(l.suma![1]!)).toBe(2217.6);
  });
  it('trūkstamas vietas pažymi', () => expect(t({ vardas: '', darbai: '', atlikimas: '', kaina: PRADINE_KAINA }).match(/PAPILDYTI/g)).toHaveLength(4));
});

describe('paieška ir duomenys', () => {
  it('nuoroda veda tik į atvirus CVP IS pirkimus, lietuviškos raidės užkoduotos', () => {
    const u = new URL(paieskosNuoroda({ zodis: 'patalpų remont', iki: 20000 }));
    expect(u.host).toBe('viesiejipirkimai.lt'); expect(u.searchParams.get('status')).toBe('cft.status.tender.submission'); expect(u.searchParams.get('title')).toBe('patalpų remont'); expect(u.searchParams.get('estimatedValueMax')).toBe('20000');
    expect(u.search).not.toContain('+'); expect(paieskosNuoroda({ zodis: 'a', visi: true })).not.toContain('status');
  });
  it('savivaldybės žodis be „r.“ ir „m.“', () => { expect(vietosZodis('Ukmergės r.')).toBe('Ukmergės'); expect(vietosZodis('Vilniaus m.')).toBe('Vilniaus'); expect(vietosZodis('Neringos')).toBe('Neringos'); });
  it('kodai aštuonženkliai, id nesikartoja, pranešimams – viršutiniai', () => {
    expect(new Set(AMATAI.map((a) => a.id)).size).toBe(AMATAI.length);
    for (const a of AMATAI) { for (const [k] of a.kodai) expect(k).toMatch(/^\d{8}$/); for (const k of pranesimuKodai(a)) expect(k).toMatch(/^\d\d000000$/); }
    expect(pranesimuKodai(AMATAI[0]!)).toEqual(['45000000', '50000000']);
  });
  it('laiške pažymi, ko trūksta', () => { expect(prisistatymas(AMATAI[0]!, '', '', '', '')).toContain('[jūsų vardas]'); expect(prisistatymas(AMATAI[0]!, 'Ukmergės rajono', 'Vardenis', 'dirbu 6 metus', '+370')).not.toContain('['); });
  it('sugadintas įrašas sutvarkomas, ne vartotojo pavidalo – atmetamas', () => {
    expect(suderinkPasiulyma(null)).toBeNull(); expect(suderinkPasiulyma({})).toBeNull();
    const p = suderinkPasiulyma({ id: 'x', vardas: 5, terminas: 'rytoj', atsakymai: { spesiu: 'gal' }, kaina: { valandos: -3, ikainis: 'a', biudzetas: 'x', medziagos: 5 } })!;
    expect(p.vardas).toBe(''); expect(p.terminas).toBe(''); expect(p.atsakymai).toEqual({}); expect(p.kaina).toEqual({ ...PRADINE_KAINA, medziagos: 5 });
    expect(suderinkPasiulyma(P)).toEqual(P);
  });
});

it('terminai darbo dienomis: savaitgaliai ir šventės neskaičiuojami, pati diena – taip pat', () => {
  expect(pretenzijaIki('2026-12-28')).toBe('2027-01-05'); // sausio 1 d. – šventė, 2–3 d. – savaitgalis
  expect(pretenzijaIki('2027-01-08')).toBe('2027-01-15');
  expect(klaustiIki('2027-01-15')).toBe('2027-01-13'); expect(klaustiIki('2027-01-18')).toBe('2027-01-14');
  expect(klaustiIki('2027-01-15T10:00'.slice(0, 10))).toBe('2027-01-13');
});
it('patikros sąrašas: senas įrašas be jo ir svetimi raktai nesulaužo', () => {
  const p = naujasPasiulymas('p1', ''); const { patikrinta: _, ...senas } = p;
  expect(suderinkPasiulyma(senas)!.patikrinta).toEqual([]);
  expect(suderinkPasiulyma({ ...p, patikrinta: ['busena', 'blogas', 5, 'kaina'] })!.patikrinta).toEqual(['kaina', 'busena']);
});
