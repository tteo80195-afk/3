import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FORMOS, formosIrasai, KAISIADORIU, KAISIADORIU_IDEJA, KAUNO_R, PASVALIO_R, patikraForma, pradinesReiksmes, prasomaDalis, suderinkReiksmes, TUSCIOS, VILNIAUS_R, daugiausia, type Forma, type Reiksmes } from '../src/variklis/formos';
import { medis, pildykDocx, pildykXml, tekstasIs } from '../src/variklis/docxforma';
import { rasykZip, zipFailai } from '../src/variklis/zip';
import priemones from '../data/priemones.json';
import type { Profilis } from '../src/tipai';

const failas = (f: Forma) => new Uint8Array(readFileSync(`data/formos/${f.failas}.docx`));
const xmlIs = async (b: Uint8Array) => new TextDecoder().decode(await zipFailai(b).get('word/document.xml')!());
const kunas = (x: string) => medis(x).vaikai[0]!.vaikai.find((m) => m.z === 'w:body')!.vaikai.filter((m) => m.z === 'w:p' || m.z === 'w:tbl');
const langelis = (x: string, b: number, e: number, l: number) => { const t = kunas(x)[b]!; const tc = t.vaikai.filter((m) => m.z === 'w:tr')[e]!.vaikai.filter((m) => m.z === 'w:tc')[l]!; return { t: tekstasIs(x, tc), zymeta: x.slice(tc.a, tc.g).includes('<w:checked/>') }; };

const VR: Reiksmes = { t: { vardas: 'Jonas <Pavyzdys> & Ko', asmensKodas: '00000000000', pazyma: 'IV-1', adresas: 'Pavyzdžio g. 1, Nemenčinė', veiklosAdresas: 'ten pat', telefonas: '+370 600 00000', pastas: 'jonas@example.lt', bankas: 'Pavyzdžio bankas', saskaita: 'LT00', evrk: '43.21', problema: 'Senas įrankis.\nGenda.', sprendimas: 'Naujas įrankis.', vieta: 'Nemenčinė', pasirasys: 'Jonas Pavyzdys' }, n: { darbuotojai: 2, vietiniai: 1, pajamos: 12000 }, b: {}, rusys: { iranga: 2500.5, nuoma: 4000 }, priedai: { saskaitos: 2 }, samata: [] };
const PV: Reiksmes = { ...TUSCIOS, t: { vardas: 'MB Pavyzdys', kodas: '000000000', aprasymas: 'Taisau techniką.', isteigta: '2026-01-05', pareigos: 'direktorius', pasirasys: 'Ona Pavyzdė' }, n: { prasoma: 1200, amzius: 27 }, b: { nauja: true, gavo: false, vmi: true, sodra: true, skolingas: false, susipazines: true }, rusys: { vietos: 0 }, priedai: { pasiulymai: 1 }, samata: [{ pav: 'Suvirinimo aparatas', suma: 1500 }, { pav: 'Stalas', suma: 300.4 }] };

describe('tikros savivaldybių formos', () => {
  it.each(FORMOS.map((f) => [f.failas, f] as const))('%s: visos vietos sutampa su formos tekstu, o tuščia forma nepasikeičia', async (_, f) => {
    const pries = await xmlIs(failas(f)); const po = await xmlIs(await pildykDocx(failas(f), [], f.zenklai)); expect(po).toBe(pries);
    expect(priemones.some((p) => p.id === f.priemone)).toBe(true);
  });
  it.each(FORMOS.map((f) => [f.failas, f] as const))('%s: faile nėra autoriaus vardo', async (_, f) => {
    const t = new TextDecoder().decode(await zipFailai(failas(f)).get('docProps/core.xml')!()); expect(t).not.toMatch(/<dc:creator>[^<]+/); expect(t).not.toMatch(/<cp:lastModifiedBy>[^<]+/);
  });
  it('Vilniaus r.: atsakymai patenka į savo langelius, savivaldybės tekstas lieka', async () => {
    const x = await xmlIs(await pildykDocx(failas(VILNIAUS_R), VILNIAUS_R.irasai(VR, '2026-12-28'), VILNIAUS_R.zenklai)); medis(x);
    expect(langelis(x, 14, 1, 1).t).toBe('Jonas <Pavyzdys> & Ko'); expect(langelis(x, 14, 2, 1).t).toBe('00000000000'); expect(langelis(x, 14, 9, 1).t).toBe('Pavyzdžio bankas, LT00');
    expect(langelis(x, 14, 11, 1).t).toContain('iš jų Vilniaus rajono gyventojų – 1'); expect(langelis(x, 18, 5, 1).t).toBe('X'); expect(langelis(x, 18, 5, 2).t).toContain('2 500,50'); expect(langelis(x, 18, 1, 1).t).toBe('');
    expect(langelis(x, 20, 1, 0).t).toContain('Senas įrankis.'); expect(langelis(x, 25, 3, 2).t).toBe('2'); expect(tekstasIs(x, kunas(x)[10]!)).toBe('2026 m. gruodžio 28 d.'); expect(tekstasIs(x, kunas(x)[34]!)).toContain('Jonas Pavyzdys');
  });
  it('Pasvalio r.: varnelės, sąmata vietoj pavyzdžio ir abi sumos', async () => {
    const x = await xmlIs(await pildykDocx(failas(PASVALIO_R), PASVALIO_R.irasai(PV, '2026-12-28'), PASVALIO_R.zenklai)); medis(x);
    expect(langelis(x, 21, 6, 0).zymeta).toBe(true); expect(langelis(x, 21, 5, 0).zymeta).toBe(false); expect(langelis(x, 25, 0, 1).t).toBe('MB Pavyzdys'); expect(langelis(x, 25, 26, 1).t).toBe('27'); expect(langelis(x, 25, 29, 0).t).toBe('Taisau techniką.');
    expect(langelis(x, 29, 0, 1).zymeta).toBe(true); expect(langelis(x, 29, 0, 2).zymeta).toBe(false); expect(langelis(x, 31, 0, 2).zymeta).toBe(true); expect(langelis(x, 31, 5, 2).zymeta).toBe(true);
    expect(langelis(x, 37, 1, 1).t).toBe('Suvirinimo aparatas'); expect(langelis(x, 37, 2, 1).t).toBe('Stalas'); expect(langelis(x, 37, 9, 1).t).toContain('1 800,40'); expect(langelis(x, 33, 2, 1).t).toContain('1 200'); expect(x).not.toContain('Parodos stendo');
    expect(langelis(x, 42, 9, 1).zymeta).toBe(true); expect(langelis(x, 46, 0, 0).zymeta).toBe(true); expect(langelis(x, 46, 1, 0).zymeta).toBe(false); expect(langelis(x, 50, 0, 4).t).toBe('Ona Pavyzdė');
  });
  it.each([[true, 'MB Pavyzdys', '000000000'], [false, 'Ona Pavyzdė', '00000000000']])('Kaišiadorių r. (įmonė: %s): pažymi tik savo langelius, rašo prašomą dalį, o ne sumokėtą sumą', async (imone, vardas, kodas) => {
    const r = { ...TUSCIOS, t: { vardas, kodas: '000000000', asmensKodas: '00000000000', pvm: 'LT000', saskaita: 'LT00', adresas: 'Pavyzdžio g. 1', veiklosAdresas: 'Pavyzdžio g. 2', telefonas: '+370 600 00000', pastas: 'ona@example.lt', isteigta: '2025-03-10', evrk: '31.00', pasirasys: 'Ona Pavyzdė', pareigos: 'direktorė' }, n: { darbuotojai: 2, pajamos: 12000, turtas: 5000 }, rusys: { steigimas: 120.5, parodos: 500 }, priedai: { saskaitos: 1 } };
    const x = await xmlIs(await pildykDocx(failas(KAISIADORIU), formosIrasai(KAISIADORIU, r, imone, '2026-12-28'), KAISIADORIU.zenklai)); medis(x); const k = kunas(x); const p = (b: number) => tekstasIs(x, k[b]!); const zym = (b: number) => x.slice(k[b]!.a, k[b]!.g).includes('<w:checked/>');
    expect([6, 8, 10, 19].map(p)).toEqual([vardas, 'Pavyzdžio g. 1', '+370 600 00000', '2026 m. gruodžio mėn. 28 d.']); expect([22, 24, 27, 30, 33].map(zym)).toEqual([false, true, false, true, false]);
    expect(p(25)).toBe('Pageidaujama dengti išlaidų suma – 120,50 Eur'); expect(p(28)).toContain('____'); expect(p(31)).toBe('Pageidaujama dengti išlaidų suma – 200,00 Eur'); expect(p(34)).toContain('____');
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((e) => langelis(x, 36, e, 1).t)).toEqual([vardas, kodas, 'LT000', 'LT00', 'Pavyzdžio g. 1Veikla: Pavyzdžio g. 2', '+370 600 00000, ona@example.lt', '2025-03-10', '2', '12 000 Eur', imone ? '5 000 Eur' : '', '31.00']);
    expect(langelis(x, 44, 0, 1).t).toBe('2026 m. gruodžio mėn. 28 d.'); expect(langelis(x, 46, 0, 1).t).toBe('Ona Pavyzdė'); expect(langelis(x, 48, 0, 1).t).toBe('direktorė'); expect(langelis(x, 50, 0, 1).t).toBe(''); expect(langelis(x, 54, 0, 1).t).toBe(''); expect(p(39)).toContain('informacija yra teisinga');
    expect(daugiausia(KAISIADORIU, r)).toBe(320.5); expect(patikraForma(KAISIADORIU, r, imone).filter((y) => y.svarbu)).toEqual([]);
  });
  it('prašoma dalis: procentai, riba ir apvalinimas žemyn', () => {
    const [st, , pa] = KAISIADORIU.rusys; expect(prasomaDalis(KAISIADORIU, st!, 149.99)).toBe(149.99); expect(prasomaDalis(KAISIADORIU, st!, 0.29)).toBe(0.29); expect(prasomaDalis(KAISIADORIU, st!, 151)).toBe(150); expect(prasomaDalis(KAISIADORIU, pa!, 100.01)).toBe(50);
  });
  const KR: Reiksmes = { ...TUSCIOS, t: { vardas: 'MB Pavyzdys', kodas: '000000000', pazyma: 'IV-1', adresas: 'Pavyzdžio g. 1', veiklosAdresas: 'Pavyzdžio g. 2', svetaine: 'pavyzdys.example.lt', telefonas: '+370 600 00000', pastas: 'ona@example.lt', bankas: 'Pavyzdžio bankas', bankoKodas: '00000', saskaita: 'LT00', veikla: 'Gaminame baldus.', problema: 'Mus žino tik kaimynai.', sprendimas: 'Užsakėme reklamą.', nauda: 'Atsipirks per 5 mėnesius.', gavoUz: 'Mokymai', gavoKada: '2021', pasirasys: 'Ona Pavyzdė', pareigos: 'direktorė' }, n: { darbuotojai: 2, pajamos: 48000, gavoSuma: 300 }, b: { gavo: true, valstybes: false }, rusys: { reklama: 3001 }, priedai: { registracija: 1, saskaitos: 4 } };
  it.each([[true, '000000000'], [false, 'IV-1']])('Kauno r. (įmonė: %s): atsakymai savo langeliuose, nurodymai pakeisti, suma be centų', async (imone, kodas) => {
    const x = await xmlIs(await pildykDocx(failas(KAUNO_R), formosIrasai(KAUNO_R, KR, imone, '2026-12-28'), KAUNO_R.zenklai)); medis(x); const p = (b: number) => tekstasIs(x, kunas(x)[b]!); const eile = (b: number, e: number) => [1, 2, 3].map((l) => langelis(x, b, e, l).t);
    expect(p(7)).toBe('2026 m. gruodžio mėn. 28 d.'); expect(p(8)).toBe('Kaunas'); expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map((e) => langelis(x, 12, e, 2).t)).toEqual(['MB Pavyzdys', kodas, 'Pavyzdžio g. 1', 'Pavyzdžio g. 2', 'pavyzdys.example.lt', '+370 600 00000, ona@example.lt', 'Pavyzdžio bankas', '00000', 'LT00']);
    expect(langelis(x, 16, 0, 0).t).toBe('Gaminame baldus.Darbuotojų skaičius: 2. Metinė apyvarta: 48 000 Eur.'); expect(langelis(x, 20, 0, 1).t).toBe('1 500'); expect(langelis(x, 24, 0, 0).t).toBe('Paramos prašoma: reklama ir leidiniai. Išlaidos be PVM – 3 001,00 Eur.Mus žino tik kaimynai.Užsakėme reklamą.'); expect(langelis(x, 28, 0, 0).t).toBe('Atsipirks per 5 mėnesius.');
    expect(eile(32, 1)).toEqual(['Mokymai', '2021', '300']); expect(eile(36, 1)).toEqual(['Negauta', '', '']); expect(eile(36, 2)).toEqual(['', '', '']); expect(eile(40, 1).slice(1)).toEqual(['Taip', '1']); expect(eile(40, 2).slice(1)).toEqual(['', '']); expect(eile(40, 4).slice(1)).toEqual(['Taip', '4']);
    expect([0, 1, 2].map((e) => langelis(x, 50, e, 2).t)).toEqual(['Ona Pavyzdė', 'direktorė', 'A. V.']); expect(p(48)).toContain('smulkaus ir vidutinio verslo subjektas');
  });
  it('Kauno r.: viena išlaidų rūšis, o apie ankstesnę paramą įspėjama šio fondo taisykle', () => {
    expect(daugiausia(KAUNO_R, KR)).toBe(1500); expect(daugiausia(KAUNO_R, { ...KR, rusys: { reklama: 9000 } })).toBe(2000); const t = patikraForma(KAUNO_R, KR, true); expect(t.filter((x) => x.svarbu)).toEqual([]); expect(t.map((x) => x.tekstas).join()).toContain('kartą per 3 kalendorinius metus'); expect(t.map((x) => x.tekstas).join()).not.toContain('per 2 metus');
    expect(patikraForma(KAUNO_R, { ...KR, rusys: { reklama: 100, kasa: 100 } }, true).some((x) => x.svarbu && x.tekstas.includes('Pažymėjote 2'))).toBe(true); expect(patikraForma(KAUNO_R, { ...KR, b: { gavo: false, valstybes: true } }, true).some((x) => x.tekstas.includes('neduos'))).toBe(true);
  });
  it.each([[true], [false]])('Kaišiadorių r. verslo idėja (įmonė: %s): iš tų pačių atsakymų užpildomos abi formos', async (imone) => {
    const f = KAISIADORIU_IDEJA; const t = Object.fromEntries(f.klausimai.filter((k) => k.rusis === 'tekstas' || k.rusis === 'ilgas').map((k) => [k.id, `<${k.id}>`]));
    const r: Reiksmes = { ...TUSCIOS, t: { ...t, isteigta: '2025-03-10' }, n: { darbuotojai: 2, papildomai: 1, bendraSuma: 4000, sanaudos1: 400, pajamos1: 1200, sanaudos2: 100, pajamos2: 350.5 }, rusys: { subsidija: 3500 }, priedai: imone ? {} : { pazyma: 1 } };
    const x = await xmlIs(await pildykDocx(failas(f), formosIrasai(f, r, imone, '2026-12-28'), f.zenklai)); medis(x); const l = (e: number, i = 1) => langelis(x, 6, e, i).t;
    expect(l(0, 0)).toBe('<idejosPav>'); expect([4, 5, 6, 8, 9, 17, 18, 19, 20, 22, 23, 24, 26, 27, 28, 29].map((e) => l(e))).toEqual(['<prekes>', '<kodelVeikla>', '<patirtis>', '<konkurentai>', '<pranasumas>', '2', '1', '<turima>', '<isigis>', '<pasiruosimas>', '<siemet>', '<kamLesos>', '4 000 Eur', '3 000 Eur', '<kitiSaltiniai>', '<kreditai>']);
    expect([12, 13, 14].map((e) => [1, 2, 3, 4].map((i) => l(e, i)))).toEqual([['<preke1>', '400 Eur', '1 200 Eur', ''], ['<preke2>', '100 Eur', '350,50 Eur', ''], ['', '', '', '']]); expect([1, 2].map((i) => l(15, i))).toEqual(['500 Eur', '1 550,50 Eur']); expect(l(4, 0)).toContain('Kokias prekes');
    expect(langelis(x, 13, 0, 1).t).toBe('2026 m. gruodžio mėn. 28 d.'); expect(langelis(x, 15, 0, 1).t).toBe('<pasirasys>'); expect(langelis(x, 19, 0, 1).t).toBe('');
    const y = await xmlIs(await pildykDocx(failas(f.kartu!), formosIrasai(f.kartu!, r, imone, '2026-12-28'), f.kartu!.zenklai)); medis(y); const k = kunas(y); expect([24, 27, 30, 33].map((b) => y.slice(k[b]!.a, k[b]!.g).includes('<w:checked/>'))).toEqual([false, false, false, true]); expect(tekstasIs(y, k[34]!)).toBe('Pageidaujama gauti subsidijos suma – 3 000,00 Eur'); expect(langelis(y, 36, 1, 1).t).toBe(imone ? '<kodas>' : '<asmensKodas>');
    expect(patikraForma(f, r, imone).filter((q) => q.svarbu)).toEqual([]); expect(patikraForma(f, { ...r, rusys: { subsidija: 0 } }, imone).some((q) => q.tekstas.startsWith('Kiek prašote'))).toBe(true);
  });
  it('pasikeitusios formos nepildo', async () => {
    const x = await xmlIs(failas(VILNIAUS_R)); expect(() => pildykXml(x, [], [{ v: { b: 14, e: 1, l: 0 }, yra: 'Kitas klausimas' }])).toThrow('forma pasikeitė');
  });
  it('asmens kodas ir sąskaita nesaugomi', () => {
    for (const f of FORMOS) { const s = JSON.stringify(suderinkReiksmes(f, VR)); expect(s).not.toContain('00000000000'); expect(s).not.toContain('LT00'); }
  });
  it('ribos: ne daugiau dviejų formų, dalis ir lubos', () => {
    expect(daugiausia(VILNIAUS_R, VR)).toBe(2500.5 + 1500); const trys = { ...VR, rusys: { ...VR.rusys, reklama: 100 } };
    expect(patikraForma(VILNIAUS_R, trys, false).some((x) => x.tekstas.includes('Pažymėjote 3'))).toBe(true); expect(patikraForma(VILNIAUS_R, { ...VR, t: { ...VR.t } }, false).filter((x) => x.svarbu)).toEqual([]);
    expect(patikraForma(PASVALIO_R, { ...PV, n: { ...PV.n, prasoma: 2500 } }, true).some((x) => x.tekstas.includes('daugiausia'))).toBe(true); expect(patikraForma(PASVALIO_R, { ...PV, b: { ...PV.b, sodra: false } }, true).some((x) => x.tekstas.includes('skola'))).toBe(true);
  });
  it('iš anketos paima tik tikslius skaičius', () => {
    const r = pradinesReiksmes(PASVALIO_R, { formos: ['mb'], amzius: 25, darbuotojai: { nuo: 1, iki: 9 }, tikslai: ['iranga'], veiklos_men: { nuo: 12, iki: 23 } } as never, 3000, null);
    expect(r.n).toEqual({ amzius: 25 }); expect(r.b).toMatchObject({ jaunas: true, nauja: true }); expect(r.rusys).toEqual({ vietos: 0 });
  });
  it('ZIP: kas įrašyta, tas perskaitoma', async () => {
    const z = zipFailai(rasykZip([['a.xml', new TextEncoder().encode('ąžuolas')], ['b/c.txt', new Uint8Array(0)]])); expect(new TextDecoder().decode(await z.get('a.xml')!())).toBe('ąžuolas'); expect(z.size).toBe(2);
  });
  it('Pasvalio r.: savivaldybės pavyzdžio formoje nelieka, o pusiau užpildyta eilutė pranešama', async () => {
    const eil = async (samata: Reiksmes['samata']) => { const x = await xmlIs(await pildykDocx(failas(PASVALIO_R), PASVALIO_R.irasai({ ...PV, samata }, '2026-12-28'), PASVALIO_R.zenklai)); medis(x); return [0, 1, 2].map((l) => langelis(x, 37, 1, l).t); };
    expect(await eil([{ pav: 'Aparatas', suma: 0 }, { pav: 'Stalas', suma: 300 }])).toEqual(['1.', 'Aparatas', '']); expect((await eil([{ pav: '', suma: 500 }, { pav: 'Stalas', suma: 300 }])).slice(0, 2)).toEqual(['1.', '']); expect(await eil([])).toEqual(['1.', '', '']);
    const t = patikraForma(PASVALIO_R, { ...PV, samata: [{ pav: 'Aparatas', suma: 0 }, { pav: '', suma: 500 }, { pav: 'Stalas', suma: 300 }] }, true).map((x) => x.tekstas); expect(t).toContain('Išlaida 1: įrašykite sumą.'); expect(t).toContain('Išlaida 2: parašykite, ką pirkote ar pirksite.');
  });
  it('Pasvalio r.: anketos projekto suma prašomos sumos neriboja', () => {
    const r = { ...PV, rusys: { vietos: 1000 }, samata: [{ pav: 'Aparatas', suma: 2500 }], n: { ...PV.n, prasoma: 2500 } }; expect(daugiausia(PASVALIO_R, r)).toBe(2500); expect(patikraForma(PASVALIO_R, r, true).some((x) => x.tekstas.includes('daugiausia'))).toBe(false);
  });
  it('į failą patenka tik dabar matomi atsakymai', async () => {
    const r = { ...VR, t: { ...VR.t, kodas: '302000000' } }; const gauk = async (imone: boolean) => { const x = await xmlIs(await pildykDocx(failas(VILNIAUS_R), formosIrasai(VILNIAUS_R, r, imone, '2026-12-28'), VILNIAUS_R.zenklai)); return [langelis(x, 14, 2, 1).t, langelis(x, 14, 3, 1).t]; };
    expect(await gauk(false)).toEqual(['00000000000', 'IV-1']); expect(await gauk(true)).toEqual(['302000000', '']);
  });
  it('ilgas tekstas neišmetamas', () => { expect(suderinkReiksmes(VILNIAUS_R, { ...VR, t: { problema: 'a'.repeat(7000) } })!.t.problema).toHaveLength(7000); });
});
it('už klientą: įmonės vardas ir skolų atsakymai iš lentelės, kodas į vardą nepatenka', () => {
  const pr = { formos: ['mb'], savivaldybe: 'Pasvalio r.', skolos: false } as Profilis;
  expect(pradinesReiksmes(PASVALIO_R, pr, null, null, 'MB „Pasvalio kepinys“').t.vardas).toBe('MB „Pasvalio kepinys“'); expect(pradinesReiksmes(PASVALIO_R, pr, null, null, 'Vardenis Pavardenis').t.vardas).toBe('Vardenis Pavardenis');
  for (const v of ['K-014', 'Pvz. 08 metalo gaminiai', 'keramikė']) expect(pradinesReiksmes(PASVALIO_R, pr, null, null, v).t.vardas, v).toBeUndefined();
  expect(pradinesReiksmes(PASVALIO_R, pr, null, null).b).toMatchObject({ vmi: true, sodra: true, skolingas: false }); expect(pradinesReiksmes(PASVALIO_R, { ...pr, skolos: true }, null, null).b.vmi).toBeUndefined();
});
