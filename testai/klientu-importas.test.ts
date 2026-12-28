import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { importuok, importuokEilutes, sujunkKlientus, turiAntraste } from '../src/variklis/klientai';
import { suderinkKlientus } from '../src/klientuSaugykla';
import { skaitykXlsx } from '../src/variklis/excel';

const D = '2026-12-28';
const a = (h: string, e: string) => { const r = importuok(`Klientas;Forma;Savivaldybė;${h}\nUAB Miglė;UAB;Utenos r.;${e}`, D); return { ...r, k: r.klientai[0]!, at: r.klientai[0]!.atsakymai }; };

describe('lentelės pavidalas', () => {
  it('„Iš viso“ eilutė – ne klientas, bet pasakoma, kad praleista', () => {
    for (const e of [';Iš viso:;;;45 000', 'Iš viso;;;;45 000', '3;Total;;;1', ';;;Iš viso;1']) { const r = importuok(`Nr.;Klientas;Forma;Savivaldybė;Suma\n1;Rasa;MB;Trakų r.;5 000\n${e}`, D); expect(r.klientai.map((k) => k.vardas), e).toEqual(['Rasa']); expect(r.praleistos, e).toEqual([3]); }
    const r = importuok('Klientas;Forma;Savivaldybė\nViso gero, UAB;UAB;Trakų r.\nSuma;MB;Utenos r.', D); expect(r.klientai).toHaveLength(2); expect(r.praleistos).toEqual([]);
  });
  it('eilutės numeris toks, koks faile, nors yra tuščių eilučių', () => {
    const r = importuok('Mano klientai\n\nKlientas;Forma;Savivaldybė\nA;MB;Trakų r.\n\n;;\nB;kažkas;Trakų r.', D); expect(r.bedos.map((x) => x.eilute)).toEqual([7]);
  });
  it('pavadinimo eilutės skirtukas gali skirtis nuo lentelės', () => {
    for (const s of [';', '\t', ',', '|']) for (const p of ['Klientai, 2026 m., gruodis, UAB Išgalvota', 'Klientai; gruodis; visi; trys', 'Klientai']) expect(importuok(`${p}\n${['Klientas', 'Forma', 'Savivaldybė'].join(s)}\n${['A', 'MB', 'Trakų r.'].join(s)}`, D).klientai[0]?.atsakymai, `${s} ${p}`).toEqual({ formos: ['mb'], savivaldybe: 'Trakų r.' });
  });
  it('„Excel“: imamas pirmas lapas, kuriame yra atpažįstama antraštė', async () => {
    const b = new Uint8Array(readFileSync('testai/klientai-du-lapai.xlsx')); expect(turiAntraste(await skaitykXlsx(b))).toBe(false);
    const r = importuokEilutes(await skaitykXlsx(b, turiAntraste), D); expect(r.klaida).toBeNull(); expect(r.klientai.map((k) => k.vardas)).toEqual(['UAB Rytmetis', 'Ona Pavyzdė']); expect(r.praleistos).toEqual([5]);
  });
});

describe('antraštės', () => {
  it('valiuta, metai, skliaustai ir sinonimai', () => {
    for (const h of ['Juridinė forma', 'Teisinis statusas', 'Miestas / rajonas', 'Buveinė', 'EVRK veikla', 'Įregistravimo data', 'Darbuotojų sk.', 'Darb. sk.', 'Apyvarta 2025 m.', 'Pajamos, EUR', 'Pajamos (Eur)', 'Metų pajamos, tūkst. Eur', 'Pardavimo pajamos', 'Vadovo gim. metai', 'Savininko gimimo data', 'Ką planuoja pirkti', 'Investicijos', 'Investicijos suma', 'Projekto suma, Eur', 'Įsiskolinimas', 'De minimis per 3 metus', 'Valstybės pagalba']) expect(a(h, '5').nepanaudoti, h).toEqual([]);
    expect(a('Įmonės kodas', '1').nepanaudoti).toEqual(['Įmonės kodas']);
  });
  it('„tūkst.“ antraštėje daugina iš 1000, bet ne tada, kai vienetas parašytas langelyje', () => {
    for (const [e, n] of [['320', 320000], ['95,5', 95500], ['40 tūkst.', 40000], ['1,2 mln.', 1200000], ['0', 0]] as const) expect(a('Apyvarta 2025 m., tūkst. Eur', e).at.apyvarta, e).toBe(n);
    const r = a('Apyvarta, tūkst. Eur', '25 000 €'); expect(r.at.apyvarta).toBeUndefined(); expect(r.bedos[0]!.tekstas).toContain('tūkst.'); expect(a('Projekto suma, tūkst. Eur', '12').k.projektoSuma).toBe(12000);
    expect(a('Darbuotojai', '5').at.darbuotojai).toBe(5);
  });
  it('„Investicijos“ – suma arba pirkinys, pagal tai, kas parašyta', () => {
    expect(a('Investicijos', '12 000 €').k.projektoSuma).toBe(12000); expect(a('Investicijos', 'staklės').at.tikslai).toEqual(['iranga']);
    const r = importuok('Forma;Savivaldybė;Investicijos\nMB;Trakų r.;5000\nMB;Trakų r.;staklės', D); expect(r.nepanaudoti).toEqual(['Investicijos']); // mišru – nespėjame
  });
});

describe('žodynai', () => {
  it('pirkiniai', () => {
    for (const [t, x] of [['gamybos linija', 'iranga'], ['kepimo krosnis', 'iranga'], ['keltuvas', 'iranga'], ['sandėlis', 'patalpos'], ['šilumos siurblys', 'energetika'], ['mikroautobusas', 'transportas'], ['elektromobilis', 'transportas'], ['vilkikas', 'transportas'], ['renovacija', 'patalpos'], ['baldai', 'iranga'], ['kavos aparatas', 'iranga'], ['pirtis', 'patalpos'], ['kompiuteriai', 'iranga'], ['ekskavatorius', 'iranga'], ['noriu pradėti verslą', 'steigimas']]) expect(a('Ko reikia', t!).at.tikslai, t).toEqual([x]);
    for (const t of ['melžimo robotas', 'aptvarai', 'sėjamoji', 'bičių aviliai']) expect(a('Ko reikia', t).at.tikslai, t).toEqual(['ukio_modernizavimas', 'iranga']);
    expect(a('Ko reikia', 'serveriai, programinė įranga').at.tikslai).toEqual(['iranga', 'skaitmeninimas']);
    for (const t of ['paskola', 'sertifikatas ISO']) { const r = a('Ko reikia', t); expect(r.at.tikslai, t).toBeUndefined(); expect(r.k.nesuprasta).toEqual({ tikslai: t }); expect(r.bedos).toHaveLength(1); }
  });
  it('sritys ir EVRK kodai', () => {
    for (const [t, x] of [['Medienos apdirbimas', 'gamyba'], ['grūdininkystė', 'zemes_ukis'], ['Pienininkystė', 'zemes_ukis'], ['Pieno perdirbimas', 'maistas'], ['nekilnojamasis turtas', 'kita'], ['krovinių vežimas', 'transportas'], ['62.01', 'it'], ['62,01', 'it'], ['561000', 'maistas'], ['EVRK 43.21', 'statyba'], ['43.21 Elektros įrengimas', 'statyba'], ['47', 'prekyba'], ['45.20', 'paslaugos'], ['1,11', 'zemes_ukis'], ['11100', 'zemes_ukis']]) expect(a('Sritis', t!).at.sektorius, t).toBe(x);
    for (const t of ['111', '5', 'suvenyrai', '24/7', '04.10']) { const r = a('Sritis', t); expect(r.at.sektorius, t).toBeUndefined(); expect(r.bedos, t).toHaveLength(1); }
  });
  it('formos: trumpiniai suprantami, neturimos – pranešamos', () => {
    const f = (t: string) => importuok(`Klientas;Forma;Savivaldybė\nRasa;${t};Trakų r.`, D);
    for (const [t, x] of [['Ind. veikla', 'individuali_veikla'], ['I.V.', 'individuali_veikla'], ['ind. veikla pagal pažymą', 'individuali_veikla'], ['U.A.B.', 'uab'], ['Uždaroji akc. bendrovė', 'uab'], ['dar neįsteigta', 'gyventojas'], ['Ind. įmonė', 'ii']]) expect(f(t!).klientai[0]!.atsakymai.formos, t).toEqual([x]);
    for (const t of ['TŪB', 'ŽŪB', 'KŪB', 'Žemės ūkio bendrovė', 'Tikroji ūkinė bendrija']) { const r = f(t); expect(r.klientai[0]!.atsakymai.formos, t).toBeUndefined(); expect(r.klientai[0]!.nesuprasta).toEqual({ formos: t }); expect(r.bedos[0]!.tekstas, t).toContain('tokios formos programoje nėra'); }
    expect(f('fizinis asmuo').bedos[0]!.tekstas).toContain('nesupratome');
  });
  it('skolos', () => {
    for (const [t, x] of [['Nėra skolų', false], ['0,00 €', false], ['nėra', false], ['1 200 €', true], ['yra 1 200 €', true], ['taip 15 000', true], ['neskolinga', false]] as const) expect(a('Skolos', t).at.skolos, t).toBe(x);
    for (const t of ['permoka 50 €', 'nėra VMI, 200 € Sodrai', 'gal']) { expect(a('Skolos', t).at.skolos, t).toBeUndefined(); expect(a('Skolos', t).bedos, t).toHaveLength(1); }
    for (const e of ['ne;taip', 'taip;ne']) expect(a('Skola VMI;Skola Sodrai', e).at.skolos, e).toBe(true); expect(a('Skola VMI;Skola Sodrai', 'gal;ne').at.skolos).toBeUndefined();
  });
  it('datos, gimimo metai ir „nebuvo“', () => {
    for (const [t, m] of [['2024 05 03', 31], ['2015 m. kovo 12 d.', 141], ['2025 m. gruodis', 12], ['2025 m. 06 mėn. 01 d.', 18]] as const) expect(a('Veikia nuo', t).at.veiklos_men, t).toBe(m);
    expect(a('Veikia nuo', '31.02.2020').bedos[0]!.tekstas).not.toContain('mėnesį'); expect(a('Veikia nuo', '2024 m. 13 d.').at.veiklos_men).toBeUndefined();
    expect(a('Vadovo gim. metai', '1979').at.amzius).toEqual({ nuo: 46, iki: 47 }); expect(a('Gimimo data', '1964-07-08').at.amzius).toBe(62); expect(a('Gimimo metai', '45').bedos).toHaveLength(1);
    const r = a('Savininko amžius', '1979'); expect(r.at.amzius).toBeUndefined(); expect(r.bedos[0]!.tekstas).toContain('„Gimimo metai“'); expect(a('Gauta parama per 3 m.', 'nebuvo').at.de_minimis_3m).toBe(0);
  });
});

describe('nesuprastas tekstas lieka prie kliento', () => {
  it('išsaugomas, senas įrašas be jo galioja, asmens kodas nepatenka', () => {
    const { k } = a('Ko reikia;Skolos', 'staklės ir kažkas;38001010000'); expect(k.nesuprasta).toEqual({ tikslai: 'kažkas' });
    expect(suderinkKlientus(JSON.parse(JSON.stringify({ v: 1, klientai: [k], pasiulyta: {}, formos: {} }))).klientai[0]!.nesuprasta).toEqual({ tikslai: 'kažkas' });
    const s = suderinkKlientus({ v: 1, klientai: [{ id: 'a', vardas: 'A', atsakymai: {}, projektoSuma: null }, { id: 'b', vardas: 'B', atsakymai: {}, projektoSuma: null, nesuprasta: { x: 'y', formos: 5 } }], pasiulyta: {}, formos: {} }); expect(s.klientai).toHaveLength(2); expect(s.klientai.some((x) => 'nesuprasta' in x)).toBe(false);
  });
  it('kita lentelė su suprastu atsakymu jį panaikina', () => {
    const [x] = sujunkKlientus([a('Ko reikia;Sritis', 'kažkas;suvenyrai').k], [a('Ko reikia', 'staklės').k]); expect(x!.nesuprasta).toEqual({ sektorius: 'suvenyrai' }); expect(x!.atsakymai.tikslai).toEqual(['iranga']);
    const [y] = sujunkKlientus([a('Sritis', 'prekyba').k], [a('Sritis', 'suvenyrai').k]); expect(y!.nesuprasta).toBeUndefined(); expect(y!.atsakymai.sektorius).toBe('prekyba');
  });
  it('bėdas galima grupuoti pagal priežastį', () => {
    const r = importuok('Klientas;Forma;Savivaldybė;Savininko amžius\nA;MB;Trakų r.;1979\nB;MB;Trakų r.;1985', D); expect(new Set(r.bedos.flatMap((b) => b.sarasas.map((x) => x.kas))).size).toBe(1); expect(r.bedos[1]!.sarasas[0]!.radome).toBe('„1985“');
  });
});
