import type { Laukas, Profilis } from '../tipai';
import type { Irasas, Vieta, Zenklas } from './docxforma';
import { MENESIAI_KILM } from './datos';
import { atsargiai, euraiCentais } from './formatai';
import type { Juodrastis } from './juodrastis';

/**
 * Tikros savivaldybių prašymų formos. Klausiame paprastai, o atsakymai įrašomi į pačios savivaldybės .docx failą.
 * Visos ribos – iš savivaldybės puslapio (`saltinis`), langelių vietos – iš failo (`failoSha256`).
 */
export type Zingsnis = 'jus' | 'parama' | 'kodel' | 'failas';
export const ZINGSNIAI: { id: Zingsnis; pav: string }[] = [{ id: 'jus', pav: 'Kas prašo' }, { id: 'parama', pav: 'Už ką prašote' }, { id: 'kodel', pav: 'Kodėl reikia' }, { id: 'failas', pav: 'Priedai ir failas' }];

export interface Rusis { id: string; pav: string; /** Dalis ir riba iš savivaldybės puslapio. */ procentai: number | null; riba: number; pastaba?: string; tikslai: string[]; v: Vieta }
export interface Klausimas {
  id: string; z: Zingsnis; rusis: 'tekstas' | 'ilgas' | 'skaicius' | 'data' | 'taipne' | 'patvirtinu';
  klausimas: string; /** Kaip šis langelis vadinasi formoje. */ formoje: string; pagalba?: string; pvz?: string; vienetas?: string;
  /** Asmens kodas, banko sąskaita: neišsaugome net naršyklėje. */ jautrus?: true; privaloma?: true; kam?: 'imone' | 'zmogus'; jei?: (r: Reiksmes) => boolean;
  /** Taip / ne klausimui: atsakymas, dėl kurio paramos gali neduoti, ir ką tada parašyti. */ ispeja?: { kai: boolean; tekstas: string };
}
export interface Priedas { id: string; pav: string; /** Nėra – formoje priedų sąrašo nėra, primename tik žmogui. */ v?: Vieta; /** Kada reikia: visada, tik pagal pasirinktą paramą arba tik žmogui. */ kada?: string[] | 'zmogus' }
export interface Samata { pav: string; suma: number }
export interface Reiksmes { t: Record<string, string>; n: Record<string, number>; b: Record<string, boolean>; rusys: Record<string, number>; priedai: Record<string, number>; samata: Samata[] }
export interface Forma {
  priemone: string; pav: string; puslapis: string; failoUrl: string; failoSha256: string; tikrinta: string; failas: string;
  kurSiusti: string; didziausia: number; /** Kiek metų galioja bendra riba. */ ribaPer: string; daugiausiaRusiu?: { n: number; tekstas: string };
  /** Kai bendros ribos nėra: ką savivaldybė sako apie dažnumą ir sumas. */ ribosTekstas?: string;
  /** Į formą rašoma prašoma dalis (pagal procentus ir ribą), o ne visa sumokėta suma. */ prasoma?: 'centais' | 'eurais';
  /** Kai pinigai dar neišleisti: „Kiek prašote“ vietoj „Kiek sumokėjote“. */ kiekEtikete?: string;
  /** Kita to paties prašymo forma: pildoma iš tų pačių atsakymų, atsisiunčiama atskirai. */ kartu?: Forma; /** Kaip vadinti failą, kai jų du. */ trumpai?: string;
  rusys: Rusis[]; klausimai: Klausimas[]; priedai: Priedas[]; priedoLapai: boolean; samatosEiluciu: number; zinotina: string[];
  zenklai: Zenklas[]; irasai: (r: Reiksmes, siandien: string) => Irasas[];
}
export const TUSCIOS: Reiksmes = { t: {}, n: {}, b: {}, rusys: {}, priedai: {}, samata: [] };

const tx = (v: Vieta, tekstas: string | undefined, vietoj = false): Irasas[] => (tekstas?.trim() ? [{ v, tekstas: tekstas.trim(), ...(vietoj ? { vietoj } : {}) }] : []);
const sk = (n: number | undefined) => (n === undefined ? undefined : n.toLocaleString('lt-LT', { maximumFractionDigits: 2 }).replace(/\u00a0/g, ' '));
const cen = (n: number) => euraiCentais(n).replace(/\s*€$/, '').replace(/\u00a0/g, ' ');
const eur = (n: number | undefined) => (n === undefined ? undefined : `${Number.isInteger(n) ? sk(n) : cen(n)} Eur`);
const ilgaData = (d: string) => { const [m, men, dd] = d.split('-'); return `${m} m. ${MENESIAI_KILM[Number(men) - 1]} ${Number(dd)} d.`; };
const menData = (d: string) => { const [m, men, dd] = d.split('-'); return `${m} m. ${MENESIAI_KILM[Number(men) - 1]} mėn. ${Number(dd)} d.`; };
/** Kiek už šią išlaidų rūšį galima prašyti: dalis nuo sumokėtos sumos, bet ne daugiau už ribą. */
export const prasomaDalis = (f: Forma, x: Rusis, sumoketa: number) => { const c = Math.min(x.riba * 100, Math.floor(sumoketa * (x.procentai ?? 100) + 1e-6)); return f.prasoma === 'eurais' ? Math.floor(c / 100) : c / 100; };
export const rusiuSuma = (r: Reiksmes) => Object.values(r.rusys).reduce((n, x) => n + x, 0);

const BENDRI = {
  vardas: { id: 'vardas', z: 'jus', rusis: 'tekstas', klausimas: 'Kas teikia prašymą?', pagalba: 'Įmonės pavadinimas arba jūsų vardas ir pavardė.', privaloma: true },
  kodasI: { id: 'kodas', z: 'jus', rusis: 'tekstas', klausimas: 'Įmonės kodas', kam: 'imone', privaloma: true },
  kodasZ: { id: 'asmensKodas', z: 'jus', rusis: 'tekstas', klausimas: 'Asmens kodas', kam: 'zmogus', jautrus: true, pagalba: 'Neišsaugome. Galite palikti tuščią ir įrašyti ranka atsispausdinę.' },
  adresas: { id: 'adresas', z: 'jus', rusis: 'tekstas', klausimas: 'Kur registruota įmonė arba kur deklaravote gyvenamąją vietą?', privaloma: true },
  veiklosAdresas: { id: 'veiklosAdresas', z: 'jus', rusis: 'tekstas', klausimas: 'Kur iš tikrųjų dirbate?', privaloma: true },
  telefonas: { id: 'telefonas', z: 'jus', rusis: 'tekstas', klausimas: 'Telefonas', privaloma: true },
  pastas: { id: 'pastas', z: 'jus', rusis: 'tekstas', klausimas: 'El. paštas', privaloma: true },
  bankas: { id: 'bankas', z: 'jus', rusis: 'tekstas', klausimas: 'Kokiame banke jūsų sąskaita?', privaloma: true },
  saskaita: { id: 'saskaita', z: 'jus', rusis: 'tekstas', klausimas: 'Sąskaitos numeris', jautrus: true, pagalba: 'Neišsaugome: uždarius puslapį reikės įrašyti iš naujo.' },
  evrk: { id: 'evrk', z: 'jus', rusis: 'tekstas', klausimas: 'Ką darote ir koks veiklos kodas (EVRK)?', pvz: 'Pvz., Elektros instaliacijos įrengimas, 43.21', pagalba: 'Kodą rasite individualios veiklos pažymoje arba Registrų centro išraše.', privaloma: true },
  darbuotojai: { id: 'darbuotojai', z: 'jus', rusis: 'skaicius', klausimas: 'Kiek turite darbuotojų?', vienetas: 'žm.' },
  pajamos: { id: 'pajamos', z: 'jus', rusis: 'skaicius', klausimas: 'Kiek pajamų gavote per metus?', vienetas: '€' },
  turtas: { id: 'turtas', z: 'jus', rusis: 'skaicius', klausimas: 'Kokia turto vertė balanse?', vienetas: '€', kam: 'imone' },
  pareigos: { id: 'pareigos', z: 'failas', rusis: 'tekstas', klausimas: 'Kas pasirašys: pareigos', pagalba: 'Pvz., direktorius. Jei veikiate pats, palikite tuščią.' },
  pasirasys: { id: 'pasirasys', z: 'failas', rusis: 'tekstas', klausimas: 'Kas pasirašys: vardas ir pavardė' },
} satisfies Record<string, Omit<Klausimas, 'formoje'>>;

/** Vilniaus r. formoje parašo stulpeliai išlygiuoti tabuliatoriais (po 36 pt): tiek jų ir dedame, kad vardas liktų virš savo užrašo. */
const parasoEilute = (pareigos = '', vardas = '') => { const p = pareigos.trim() || '_'.repeat(20); return `${p}${'\t'.repeat(Math.max(1, 5 - Math.floor(p.length * 5.5 / 36)))}${'_'.repeat(14)}\t\t${vardas.trim() || '_'.repeat(22)}`; };

const VR = 'https://vrsa.lt/verslui/vilniaus-rajono-savivaldybes-smulkiojo-ir-vidutinio-verslo-remimo-fondas/50';
const c = (b: number, e: number, l = 1): Vieta => ({ b, e, l });

export const VILNIAUS_R: Forma = {
  priemone: 'svv-vilniaus-r', pav: 'Paraiška skirti paramą iš Vilniaus rajono savivaldybės smulkiojo ir vidutinio verslo rėmimo fondo', failas: 'vilniaus-r', puslapis: VR, tikrinta: '2026-12-28',
  failoUrl: 'https://vrsa.lt/data/public/uploads/2026/07/svvparaiska2026.docx', failoSha256: '0dc5ebc2c6e398f775560fac2e628893af4307012356c13df092fa0318eecd54',
  kurSiusti: 'Paklauskite savivaldybės, kaip pateikti: tel. +370 5 275 5064. Puslapyje to neparašyta.', didziausia: 6000, ribaPer: 'per 3 metus', daugiausiaRusiu: { n: 2, tekstas: 'Per metus vienam verslui duodamos ne daugiau kaip dvi paramos formos.' },
  rusys: [
    { id: 'kvalifikacija', pav: 'Mokymai ir kvalifikacija', procentai: 100, riba: 1000, tikslai: ['mokymai'], v: c(18, 1) }, { id: 'parodos', pav: 'Parodos Lietuvoje ar užsienyje', procentai: 50, riba: 1500, tikslai: ['eksportas'], v: c(18, 2) },
    { id: 'reklama', pav: 'Reklama', procentai: 100, riba: 1500, tikslai: ['rinkodara'], v: c(18, 3) }, { id: 'svetaine', pav: 'Svetainė ar el. parduotuvė', procentai: 100, riba: 2000, tikslai: ['skaitmeninimas'], v: c(18, 4) },
    { id: 'iranga', pav: 'Įranga ir įrankiai', procentai: 100, riba: 3000, tikslai: ['iranga'], v: c(18, 5) }, { id: 'programos', pav: 'Speciali programinė įranga', procentai: 100, riba: 1500, tikslai: ['skaitmeninimas'], v: c(18, 6) },
    { id: 'nuoma', pav: 'Patalpų nuoma', procentai: 50, riba: 1500, pastaba: 'Valstybės ir savivaldybės patalpos netinka.', tikslai: ['patalpos'], v: c(18, 7) }, { id: 'knygos', pav: 'Knygų leidyba', procentai: 100, riba: 2000, tikslai: [], v: c(18, 8) },
    { id: 'sertifikatai', pav: 'Gaminių ar paslaugų sertifikavimas', procentai: 100, riba: 1000, tikslai: [], v: c(18, 9) },
  ],
  klausimai: [
    { ...BENDRI.vardas, formoje: 'Pareiškėjo pavadinimas / vardas, pavardė' }, { ...BENDRI.kodasI, formoje: 'Juridinio / fizinio asmens kodas' }, { ...BENDRI.kodasZ, formoje: 'Juridinio / fizinio asmens kodas' },
    { id: 'pazyma', z: 'jus', rusis: 'tekstas', klausimas: 'Verslo liudijimo arba individualios veiklos pažymos numeris', formoje: 'Verslo liudijimo / individualios pažymos numeris', kam: 'zmogus', privaloma: true },
    { ...BENDRI.adresas, formoje: 'Įmonės registracijos adresas / fizinio asmens deklaruotos vietos adresas' }, { ...BENDRI.veiklosAdresas, formoje: 'Veiklos vykdymo adresas' }, { ...BENDRI.telefonas, formoje: 'Telefonas' }, { ...BENDRI.pastas, formoje: 'Elektroninis paštas' },
    { id: 'svetaine', z: 'jus', rusis: 'tekstas', klausimas: 'Interneto svetainė, jei turite', formoje: 'Interneto svetainė' }, { ...BENDRI.bankas, formoje: 'Banko duomenys' }, { ...BENDRI.saskaita, formoje: 'Banko duomenys' }, { ...BENDRI.evrk, formoje: 'Veiklos pobūdis (EVRK kodas)' },
    { ...BENDRI.darbuotojai, formoje: 'SVV subjekto darbuotojų skaičius' }, { id: 'vietiniai', z: 'jus', rusis: 'skaicius', vienetas: 'žm.', klausimas: 'Kiek iš jų gyvena Vilniaus rajone?', formoje: 'iš jų Vilniaus rajono gyventojų', jei: (r) => (r.n.darbuotojai ?? 0) > 0 },
    { ...BENDRI.pajamos, formoje: 'SVV subjekto metinės pajamos, Eur' }, { ...BENDRI.turtas, formoje: 'SVV subjekto balanse nurodyta turto vertė, Eur' },
    { id: 'problema', z: 'kodel', rusis: 'ilgas', klausimas: 'Kas šiandien trukdo dirbti?', formoje: '4. Problema ar situacijos analizė', pagalba: 'Paprastai, su bent vienu skaičiumi: valandos, eurai, prarasti klientai.', pvz: 'Senas pjovimo stalas stringa, vienam užsakymui sugaištu 6 valandas. Pernai atsisakiau 14 užsakymų.', privaloma: true },
    { id: 'sprendimas', z: 'kodel', rusis: 'ilgas', klausimas: 'Ką įsigijote ar įsigysite ir kas dėl to pasikeis?', formoje: '5. Trumpas įgyvendintos priemonės pristatymas', pagalba: 'Paminėkite, jei veikiate rajone ilgiau nei 4 metus, kuriate darbo vietas kaime, puoselėjate tradicinį amatą: už tai pirmenybė. Reikia bent 45 balų iš 100.', pvz: 'Nusipirkau naujas stakles. Užsakymui užteks 3 valandų, per metus padarysiu apie 20 darbų daugiau.', privaloma: true },
    { id: 'kitas', z: 'failas', rusis: 'tekstas', klausimas: 'Kitas dokumentas, kurį pridėsite', formoje: '6. (Kiti dokumentai)', pvz: 'Pvz., „Vienos įmonės“ deklaracija' },
    { id: 'vieta', z: 'failas', rusis: 'tekstas', klausimas: 'Kur pildote prašymą?', formoje: '(sudarymo vieta)', pvz: 'Pvz., Nemenčinė' }, { ...BENDRI.pareigos, formoje: '(pareigos)' }, { ...BENDRI.pasirasys, formoje: '(vardas, pavardė)' },
  ],
  priedai: [
    { id: 'sodra', pav: '„Sodros“ pažyma, kad nėra skolų', v: c(25, 2, 2), kada: 'zmogus' }, { id: 'saskaitos', pav: 'Sąskaitų kopijos', v: c(25, 3, 2) }, { id: 'apmokejimas', pav: 'Apmokėjimo įrodymai: banko išrašai, kvitai', v: c(25, 4, 2) },
    { id: 'irodymai', pav: 'Įrodymai, kad padaryta: sutartis, pažymėjimas, nuotraukos', v: c(25, 5, 2) }, { id: 'igaliojimas', pav: 'Įgaliojimas, jei prašymą teikia kitas žmogus', v: c(25, 6, 2), kada: [] }, { id: 'kitas', pav: 'Kitas dokumentas', v: c(25, 7, 2), kada: [] },
  ],
  priedoLapai: true, samatosEiluciu: 0,
  zinotina: ['Atskirai užpildykite „Vienos įmonės“ deklaraciją – jos forma yra tame pačiame puslapyje.', 'Tos pačios išlaidos negali būti apmokėtos iš kitos paramos.', 'Skolų VMI, „Sodrai“ ar savivaldybei turėti negalima.'],
  zenklai: [
    { v: { b: 11 }, yra: '(data)' }, { v: { b: 13 }, yra: '(sudarymo vieta)' }, { v: c(14, 1, 0), yra: 'Pareiškėjo pavadinimas' }, { v: c(14, 2, 0), yra: 'asmens kodas' }, { v: c(14, 3, 0), yra: 'Verslo liudijimo' }, { v: c(14, 4, 0), yra: 'registracijos adresas' }, { v: c(14, 5, 0), yra: 'Veiklos vykdymo adresas' }, { v: c(14, 6, 0), yra: 'Telefonas' }, { v: c(14, 7, 0), yra: 'Elektroninis paštas' }, { v: c(14, 8, 0), yra: 'svetainė' }, { v: c(14, 9, 0), yra: 'Banko duomenys' }, { v: c(14, 11, 0), yra: 'darbuotojų skaičius' }, { v: c(14, 12, 0), yra: 'metinės pajamos' }, { v: c(14, 13, 0), yra: 'turto vertė' },
    { v: c(16, 2, 0), yra: 'EVRK' }, ...['47.1', '47.2', '47.3', '47.4', '47.5', '47.6', '47.7', '47.8', '47.9'].map((n, i) => ({ v: c(18, i + 1, 0), yra: n })), { v: c(18, 0, 2), yra: 'Patirtų išlaidų suma' }, { v: c(20, 0, 0), yra: '4. Problema' }, { v: c(22, 0, 0), yra: '5. Trumpas' }, { v: c(25, 2, 1), yra: 'draudimo' }, { v: c(25, 3, 1), yra: 'Patirtas išlaidas' }, { v: c(25, 4, 1), yra: 'apmokėjimą' }, { v: c(25, 5, 1), yra: 'Įgyvendinimą' }, { v: c(25, 6, 1), yra: 'Įgaliojimas' }, { v: c(25, 7, 1), yra: 'Kiti dokumentai' }, { v: { b: 35 }, yra: '(pareigos)' },
  ],
  irasai: (r, siandien) => [
    ...tx({ b: 10 }, ilgaData(siandien)), ...tx({ b: 12 }, r.t.vieta), ...tx(c(14, 1), r.t.vardas), ...tx(c(14, 2), r.t.kodas || r.t.asmensKodas), ...tx(c(14, 3), r.t.pazyma), ...tx(c(14, 4), r.t.adresas), ...tx(c(14, 5), r.t.veiklosAdresas), ...tx(c(14, 6), r.t.telefonas), ...tx(c(14, 7), r.t.pastas), ...tx(c(14, 8), r.t.svetaine), ...tx(c(14, 9), [r.t.bankas, r.t.saskaita].filter(Boolean).join(', ')),
    ...tx(c(14, 11), r.n.darbuotojai === undefined ? undefined : `${sk(r.n.darbuotojai)}${r.n.darbuotojai ? `, iš jų Vilniaus rajono gyventojų – ${sk(r.n.vietiniai) ?? '…'}` : ''}`), ...tx(c(14, 12), sk(r.n.pajamos)), ...tx(c(14, 13), sk(r.n.turtas)), ...tx(c(16, 2), r.t.evrk),
    ...VILNIAUS_R.rusys.filter((x) => x.id in r.rusys).flatMap((x) => [...tx(x.v, 'X'), ...(r.rusys[x.id]! > 0 ? tx({ ...x.v, l: 2 }, cen(r.rusys[x.id]!)) : [])]),
    ...tx(c(20, 1, 0), r.t.problema), ...tx(c(22, 1, 0), r.t.sprendimas), ...VILNIAUS_R.priedai.flatMap((p) => (p.v && r.priedai[p.id] ? tx(p.v, String(r.priedai[p.id])) : [])), ...tx(c(25, 7), r.t.kitas, true),
    ...tx({ b: 34 }, r.t.pareigos || r.t.pasirasys ? parasoEilute(r.t.pareigos, r.t.pasirasys) : undefined, true),
  ],
};

const taipNe = (b: number, e: number, x: boolean | undefined): Irasas[] => (x === undefined ? [] : [{ v: c(b, e, x ? 1 : 2), pazymek: true }]);
const PV = 'https://www.pasvalys.lt/nvo/savivaldybes-biudzeto-lesomis-finansuojamos-programos-projektai/smulkaus-verslo-remimo-programa/3105';
export const PASVALIO_R: Forma = {
  priemone: 'svv-pasvalio-r', pav: 'Paraiška dėl lėšų skyrimo iš Pasvalio rajono savivaldybės Smulkaus verslo rėmimo programos', failas: 'pasvalio-r', puslapis: PV, tikrinta: '2026-12-28',
  failoUrl: 'https://www.pasvalys.lt/data/public/uploads/2022/04/smulkaus-verslo-lesu-paraiskos-forma.docx', failoSha256: 'bfd832be0706a8d4e4f8a633b0c7c70d11eda55edea635ef320a0091135a35c0',
  kurSiusti: 'Pasirašytą siųskite el. paštu dokumentai@pasvalys.lt, paštu Vytauto Didžiojo a. 1, LT-39143 Pasvalys, arba atneškite į savivaldybę.', didziausia: 3000, ribaPer: 'vienam pareiškėjui', 
  rusys: [
    { id: 'steigimas', pav: 'Įmonės įregistravimas', procentai: null, riba: 100, tikslai: ['steigimas'], v: c(21, 0, 0) }, { id: 'palukanos', pav: 'Banko paskolos palūkanos', procentai: null, riba: 500, tikslai: [], v: c(21, 1, 0) }, { id: 'parodos', pav: 'Parodos ir mugės', procentai: null, riba: 3000, pastaba: 'Lietuvoje iki 1 000 €, užsienyje iki 3 000 €.', tikslai: ['eksportas'], v: c(21, 2, 0) },
    { id: 'nuoma', pav: 'Patalpų nuoma', procentai: null, riba: 500, tikslai: ['patalpos'], v: c(21, 3, 0) }, { id: 'reklama', pav: 'Svetainė ir reklama', procentai: null, riba: 500, tikslai: ['rinkodara'], v: c(21, 4, 0) }, { id: 'planas', pav: 'Verslo planas ar investicinis projektas', procentai: null, riba: 1000, tikslai: [], v: c(21, 5, 0) },
    { id: 'vietos', pav: 'Nauja darbo vieta: įrankiai ir įranga', procentai: null, riba: 3000, tikslai: ['iranga', 'idarbinimas'], v: c(21, 6, 0) }, { id: 'aplinka', pav: 'Projektas, gerinantis rajono verslo aplinką', procentai: null, riba: 2000, tikslai: [], v: c(21, 7, 0) },
  ],
  klausimai: [
    { ...BENDRI.vardas, formoje: 'Įmonės pavadinimas (fizinio asmens vardas, pavardė)' }, { ...BENDRI.adresas, formoje: 'Įmonės buveinės adresas (fizinio asmens deklaruota gyvenamoji vieta)' }, { ...BENDRI.kodasI, formoje: 'Įmonės kodas' },
    { id: 'vadovas', z: 'jus', rusis: 'tekstas', klausimas: 'Įmonės vadovo vardas ir pavardė', formoje: 'Įmonės vadovo vardas, pavardė', kam: 'imone', privaloma: true }, { ...BENDRI.telefonas, formoje: 'Telefono numeris (-iai)' }, { ...BENDRI.pastas, formoje: 'Elektroninio pašto adresas (-ai)' }, { ...BENDRI.bankas, formoje: 'Banko pavadinimas, sąskaitos Nr.' }, { ...BENDRI.saskaita, formoje: 'Banko pavadinimas, sąskaitos Nr.' },
    { id: 'isteigta', z: 'jus', rusis: 'data', klausimas: 'Kada pradėjote veiklą?', formoje: 'Įmonės įsteigimo data', privaloma: true }, { ...BENDRI.pajamos, formoje: 'Įmonės metinės pajamos, Eur' }, { ...BENDRI.turtas, formoje: 'Įmonės balanse nurodyto turto vertė, Eur' }, { ...BENDRI.evrk, formoje: 'Pagrindinė pareiškėjo vykdoma veikla (EVRK)' },
    { ...BENDRI.veiklosAdresas, formoje: 'Pagrindinės veiklos vykdymo vieta' }, { ...BENDRI.darbuotojai, formoje: 'Įmonės darbuotojų skaičius paraiškos teikimo dieną' }, { id: 'amzius', z: 'jus', rusis: 'skaicius', vienetas: 'm.', klausimas: 'Kiek jums metų?', formoje: 'Pareiškėjo amžius paraiškos pateikimo dieną', privaloma: true },
    { id: 'prasoma', z: 'parama', rusis: 'skaicius', vienetas: '€', klausimas: 'Kiek prašote?', formoje: 'Prašoma SVV rėmimo lėšų suma, Eur', privaloma: true },
    { id: 'aprasymas', z: 'kodel', rusis: 'ilgas', klausimas: 'Už ką prašote pinigų, kodėl to reikia ir kaip tai susiję su jūsų darbu?', formoje: 'Trumpai aprašykite, kodėl prašoma tokios paramos', pagalba: '3–5 sakiniai. Pradėkite tuo, ką darote.', pvz: 'Taisau žemės ūkio techniką Pasvalio rajone. Prašau kompensuoti dalį suvirinimo aparato kainos: senas sugedo, dėl to pernai atsisakiau 9 remontų.', privaloma: true },
    { id: 'nauja', z: 'kodel', rusis: 'taipne', klausimas: 'Ar veikiate pirmus arba antrus metus?', formoje: '1. Veikla vykdoma pirmaisiais ar antraisiais veiklos metais' }, { id: 'vietosKuriamos', z: 'kodel', rusis: 'taipne', klausimas: 'Ar kuriate naujų darbo vietų?', formoje: '2. Kuriamos naujos darbo vietos' }, { id: 'jaunas', z: 'kodel', rusis: 'taipne', klausimas: 'Ar jums 18–29 metai?', formoje: '3. Pareiškėjo amžius 18–29 metai' },
    { id: 'paslaugos', z: 'kodel', rusis: 'taipne', klausimas: 'Ar pagrindinė veikla – paslaugos arba gamyba?', formoje: '4. Pagrindinė veiklos sritis yra paslaugos arba gamyba' }, { id: 'netradicinis', z: 'kodel', rusis: 'taipne', klausimas: 'Ar toks verslas rajone naujas, neįprastas?', formoje: '5. Plėtojamas naujas, netradicinis verslas' }, { id: 'inovacijos', z: 'kodel', rusis: 'taipne', klausimas: 'Ar diegiate naujoves?', formoje: '6. Versle diegiamos inovacijos' }, { id: 'vietiniai', z: 'kodel', rusis: 'taipne', klausimas: 'Ar įdarbinate Pasvalio rajono gyventojus?', formoje: '7. Įdarbinami gyventojai, deklaravę gyvenamąją vietą Pasvalio rajone' },
    { id: 'gavo', z: 'kodel', rusis: 'taipne', klausimas: 'Ar jau esate gavę šios programos pinigų?', formoje: 'Ar įmonė anksčiau naudojosi SVV rėmimo lėšomis?', privaloma: true, pagalba: 'Parama duodama kartą per 2 metus.' }, { id: 'gavoKada', z: 'kodel', rusis: 'tekstas', klausimas: 'Kada ir už ką?', formoje: 'Jei taip, nurodykite datą, paramos formą', jei: (r) => r.b.gavo === true },
    { id: 'vmi', z: 'kodel', rusis: 'taipne', klausimas: 'Ar sumokėjote visus mokesčius VMI?', formoje: 'Ar esate atsiskaitęs su Valstybine mokesčių inspekcija?', privaloma: true }, { id: 'sodra', z: 'kodel', rusis: 'taipne', klausimas: 'Ar sumokėjote visas įmokas „Sodrai“?', formoje: 'Ar esate atsiskaitęs su Valstybiniu socialinio draudimo fondu?', privaloma: true }, { id: 'skolingas', z: 'kodel', rusis: 'taipne', klausimas: 'Ar esate skolingi valstybei ar savivaldybei?', formoje: 'Ar esate skolingas valstybės ir (ar) savivaldybės biudžetams?', privaloma: true },
    { id: 'kitas', z: 'failas', rusis: 'tekstas', klausimas: 'Kiti dokumentai, kuriuos pridėsite', formoje: '7. Kiti dokumentai, pagrindžiantys lėšų poreikį', jei: (r) => !!r.priedai.kiti }, { ...BENDRI.pareigos, formoje: '(pareigos)' }, { ...BENDRI.pasirasys, formoje: '(vardas, pavardė)' },
    { id: 'susipazines', z: 'failas', rusis: 'patvirtinu', klausimas: 'Perskaičiau programos sąlygas ir žinau, kokie įsipareigojimai iš jų kyla.', formoje: 'Su Programos rėmimo lėšų gavimo sąlygomis … esu susipažinęs (-usi)', privaloma: true }, { id: 'teisinga', z: 'failas', rusis: 'patvirtinu', klausimas: 'Duomenys teisingi, savivaldybė gali juos patikrinti.', formoje: 'Tvirtinu, kad visi šioje paraiškoje … pateikti duomenys yra teisingi', privaloma: true },
  ],
  priedai: [
    { id: 'saskaitos', pav: 'Sąskaitų ir apmokėjimo kopijos', v: c(42, 0) }, { id: 'kreditas', pav: 'Kredito sutartis ir pažyma apie sumokėtas palūkanas', v: c(42, 1), kada: ['palukanos'] }, { id: 'nuoma', pav: 'Nuomos sutartis ir Registrų centro išrašas', v: c(42, 2), kada: ['nuoma'] }, { id: 'es', pav: 'ES ar kito fondo paramos sutartis', v: c(42, 3), kada: [] },
    { id: 'darbo', pav: 'Darbo sutarčių kopijos, jei jau įdarbinote', v: c(42, 5), kada: ['vietos'] }, { id: 'turtas', pav: 'Turto apskaitos kortelės, jei jau nusipirkote', v: c(42, 6), kada: ['vietos'] }, { id: 'draudimas', pav: 'Turto draudimo dokumentai, jei jau nusipirkote', v: c(42, 7), kada: ['vietos'] }, { id: 'darboAprasymas', pav: 'Darbo vietos pareigų ir įrangos aprašymas', v: c(42, 8), kada: ['vietos'] }, { id: 'pasiulymai', pav: 'Trys tiekėjų pasiūlymai, jei dar nenusipirkote', v: c(42, 9), kada: ['vietos'] },
    { id: 'santrauka', pav: 'Projekto santrauka', v: c(42, 10), kada: ['aplinka'] }, { id: 'kiti', pav: 'Kiti dokumentai', v: c(42, 11), kada: [] },
  ],
  priedoLapai: false, samatosEiluciu: 8,
  zinotina: ['Paramą galima gauti kartą per 2 metus, todėl prašykite už viską iš karto.', 'Formoje sumos rašomos be PVM.', 'Jei metų pabaigoje pinigai baigiasi, prašymą grąžina.'],
  zenklai: [
    { v: { b: 7 }, yra: 'Įmonės pavadinimas, kodas' }, { v: { b: 17 }, yra: '(data)' }, ...['įregistravimo', 'Palūkanų', 'parodose', 'nuomos', 'svetainės', 'Verslo planų', 'darbo vietų', 'aplinkos gerinimo'].map((yra, i) => ({ v: c(21, i), yra })),
    ...([[0, 'Įmonės pavadinimas'], [2, 'buveinės adresas'], [4, 'Įmonės kodas'], [6, 'vadovo vardas'], [8, 'Telefono'], [10, 'pašto adresas'], [12, 'Banko pavadinimas'], [14, 'įsteigimo data'], [16, 'metinės pajamos'], [18, 'turto vertė'], [20, 'EVRK'], [22, 'vykdymo vieta'], [24, 'darbuotojų skaičius'], [26, 'amžius'], [29, 'Pvz.']] as const).map(([e, yra]) => ({ v: c(25, e, 0), yra })),
    ...['pirmaisiais', 'darbo vietos', '18–29', 'paslaugos arba gamyba', 'netradicinis', 'inovacijos', 'Įdarbinami'].map((yra, i) => ({ v: c(29, i, 0), yra })), { v: c(31, 0, 0), yra: 'anksčiau naudojosi' }, { v: c(31, 3, 0), yra: 'mokesčių inspekcija' }, { v: c(31, 4, 0), yra: 'draudimo fondu' }, { v: c(31, 5, 0), yra: 'skolingas' }, { v: c(33, 0, 0), yra: 'patirtų išlaidų suma' }, { v: c(33, 2, 0), yra: 'Prašoma' }, { v: c(37, 1, 1), yra: 'stendo' }, { v: c(37, 9, 0), yra: 'BENDRA SUMA' },
    ...([[0, 'Patirtų išlaidų'], [1, 'Kredito'], [2, 'nuomos'], [3, 'ES ar kito'], [5, '5.1'], [6, '5.2'], [7, '5.3'], [8, '5.4'], [9, '5.5'], [10, 'santrauka'], [11, 'Kiti dokumentai']] as const).map(([e, yra]) => ({ v: c(42, e, 0), yra })), { v: c(46, 0), yra: 'susipažinęs' }, { v: c(46, 1), yra: 'Tvirtinu' }, { v: c(48, 0, 0), yra: 'užpildymo data' }, { v: c(50, 1, 0), yra: '(pareigos)' }, { v: c(50, 1, 4), yra: '(vardas, pavardė)' },
  ],
  irasai: (r, siandien) => {
    const viso = r.samata.reduce((n, x) => n + (x.suma || 0), 0);
    return [
      ...tx(c(6, 0, 0), [r.t.vardas, r.t.kodas].filter(Boolean).join(', ')), ...tx(c(15, 0, 0), siandien), ...PASVALIO_R.rusys.filter((x) => x.id in r.rusys).map((x): Irasas => ({ v: x.v, pazymek: true })),
      ...([[0, r.t.vardas], [2, r.t.adresas], [4, r.t.kodas], [6, r.t.vadovas], [8, r.t.telefonas], [10, r.t.pastas], [12, [r.t.bankas, r.t.saskaita].filter(Boolean).join(', ')], [14, r.t.isteigta], [16, sk(r.n.pajamos)], [18, sk(r.n.turtas)], [20, r.t.evrk], [22, r.t.veiklosAdresas], [24, sk(r.n.darbuotojai)], [26, sk(r.n.amzius)]] as const).flatMap(([e, t]) => tx(c(25, e), t)), ...tx(c(25, 29, 0), r.t.aprasymas, true),
      ...['nauja', 'vietosKuriamos', 'jaunas', 'paslaugos', 'netradicinis', 'inovacijos', 'vietiniai'].flatMap((k, i) => taipNe(29, i, r.b[k])), ...taipNe(31, 0, r.b.gavo), ...(r.b.gavo ? tx(c(31, 1, 0), r.t.gavoKada) : []), ...taipNe(31, 3, r.b.vmi), ...taipNe(31, 4, r.b.sodra), ...taipNe(31, 5, r.b.skolingas),
      ...(viso > 0 ? [...tx(c(33, 0), cen(viso)), ...tx(c(37, 9), cen(viso))] : []), ...(r.n.prasoma ? tx(c(33, 2), cen(r.n.prasoma)) : []),
      // Pirmoje eilutėje – savivaldybės pavyzdys: jį pakeičiame pirma tikra išlaida, o ko žmogus neįrašė, paliekame tuščia.
      ...(() => { const s = r.samata.filter((x) => x.pav.trim() || x.suma).slice(0, 8); return s.length ? s : [{ pav: '', suma: 0 }]; })().flatMap((x, i): Irasas[] => [`${i + 1}.`, x.pav.trim(), x.suma ? cen(x.suma) : ''].map((tekstas, l) => ({ v: c(37, i + 1, l), tekstas, vietoj: true }))),
      ...PASVALIO_R.priedai.flatMap((p): Irasas[] => (p.v && r.priedai[p.id] ? [{ v: p.v, pazymek: true }] : [])), ...(r.priedai.kiti ? tx({ b: 44 }, r.t.kitas) : []), ...(r.b.susipazines ? [{ v: c(46, 0, 0), pazymek: true } as Irasas] : []), ...(r.b.teisinga ? [{ v: c(46, 1, 0), pazymek: true } as Irasas] : []),
      ...tx({ ...c(48, 0), p: 1 }, ilgaData(siandien), true), ...tx(c(50, 0, 0), r.t.pareigos), ...tx(c(50, 0, 4), r.t.pasirasys),
    ];
  },
};

const KS = 'https://kaisiadorys.lt/verslininkams/parama-verslui/75';
const KS_SIUSTI = 'Siųskite el. paštu dokumentai@kaisiadorys.lt arba atneškite į Kaišiadorių rajono savivaldybės administraciją, 119 kab.';
/** Buveinė ir veiklos vieta formoje – vienas langelis. */
const dviVietos = (r: Reiksmes) => { const [a, v] = [r.t.adresas?.trim(), r.t.veiklosAdresas?.trim()]; return a && v && a !== v ? `${a}\nVeikla: ${v}` : a || v; };
const SUBSIDIJA: Rusis = { id: 'subsidija', pav: 'Subsidija verslo idėjai', procentai: null, riba: 3000, tikslai: ['steigimas', 'iranga'], v: { b: 33 } };
export const KAISIADORIU: Forma = {
  priemone: 'svv-kaisiadoriu-islaidos', pav: 'Paraiška suteikti paramą. Kaišiadorių rajono savivaldybės smulkiojo verslo skatinimo nuostatų 1 priedas', failas: 'kaisiadoriu-r', trumpai: 'bendra paraiška', puslapis: KS, tikrinta: '2026-12-28',
  failoUrl: 'https://kaisiadorys.lt/lt/doclib/cv49drsvmez5yjzx9uhwxn1cc9yts6x5', failoSha256: 'e084e0579a32099f17149e96f8e15152d52a4931a69897bec3837af09d322cea',
  kurSiusti: KS_SIUSTI, didziausia: 550, ribaPer: 'vienoje paraiškoje', ribosTekstas: 'Per metus mokymams duoda iki 200 €, parodoms iš viso iki 400 €. Sumas rašykite be PVM.', prasoma: 'centais',
  rusys: [
    { id: 'steigimas', pav: 'Įmonės steigimas', procentai: 100, riba: 150, pastaba: 'Notaras, Registrų centras, dokumentų parengimas.', tikslai: ['steigimas'], v: { b: 24 } },
    { id: 'mokymai', pav: 'Privalomi mokymai', procentai: 100, riba: 200, pastaba: 'Tik darbuotojų sauga ir sveikata, priešgaisrinė sauga, buhalterinė apskaita.', tikslai: ['mokymai'], v: { b: 27 } },
    { id: 'parodos', pav: 'Dalyvavimas parodose', procentai: 50, riba: 200, pastaba: 'Registracija, plotas, stendas, reklama, eksponatų draudimas, kelionė.', tikslai: ['eksportas'], v: { b: 30 } },
  ],
  klausimai: [
    { ...BENDRI.vardas, formoje: 'Įmonės pavadinimas arba asmens vardas, pavardė' }, { ...BENDRI.kodasI, formoje: 'Įmonės arba asmens kodas' }, { ...BENDRI.kodasZ, formoje: 'Įmonės arba asmens kodas' },
    { id: 'pvm', z: 'jus', rusis: 'tekstas', klausimas: 'PVM mokėtojo kodas, jei turite', formoje: 'PVM mokėtojo kodas' }, { ...BENDRI.saskaita, formoje: 'Atsiskaitomoji sąskaita' },
    { ...BENDRI.adresas, formoje: 'Verslo vykdymo (buveinės) adresas ir pagrindinė veiklos vykdymo vieta' }, { ...BENDRI.veiklosAdresas, formoje: 'Verslo vykdymo (buveinės) adresas ir pagrindinė veiklos vykdymo vieta' }, { ...BENDRI.telefonas, formoje: 'Telefonas ir elektroninio pašto adresas' }, { ...BENDRI.pastas, formoje: 'Telefonas ir elektroninio pašto adresas' },
    { id: 'isteigta', z: 'jus', rusis: 'data', klausimas: 'Kada pradėjote veiklą?', formoje: 'Veiklos vykdymo pradžia', privaloma: true }, { ...BENDRI.darbuotojai, formoje: 'Darbuotojų skaičius' }, { ...BENDRI.pajamos, formoje: 'Ataskaitinio laikotarpio metinė apyvarta' }, { ...BENDRI.turtas, formoje: 'Turimo turto vertė (nurodyta balanse)' }, { ...BENDRI.evrk, formoje: 'Pagrindinė vykdoma veikla' },
    { ...BENDRI.pasirasys, formoje: 'Vardas, pavardė' }, { ...BENDRI.pareigos, formoje: 'Pareigos įmonėje' },
  ],
  priedai: [{ id: 'saskaitos', pav: 'Išlaidų dokumentų kopijos: sąskaitos, sutartys' }, { id: 'apmokejimas', pav: 'Apmokėjimo įrodymai: banko išrašai, kvitai' }, { id: 'pazyma', pav: 'Verslo liudijimo arba individualios veiklos pažymos kopija', kada: 'zmogus' }],
  priedoLapai: false, samatosEiluciu: 0,
  zinotina: ['Tinka išlaidos, patirtos ne anksčiau kaip prieš 12 mėnesių iki prašymo.', 'Veikla turi būti ne ilgesnė kaip 5 metai, o buveinė ir pagrindinė veikla – Kaišiadorių rajone.', 'Netinka, jei savivaldybei ar „Sodrai“ skolingi 10 € ar daugiau.', 'Pasirašydami patvirtinate, kad jums nėra bankroto bylos ir kad nepažeidėte kitos paramos sutarties.'],
  zenklai: [
    { v: { b: 6 }, yra: '____' }, { v: { b: 8 }, yra: '____' }, { v: { b: 10 }, yra: '____' }, { v: { b: 11 }, yra: 'Pareiškėjo pavadinimas, buveinės adresas, telefono numeris' }, { v: { b: 19 }, yra: 'mėn.' },
    { v: { b: 24 }, yra: 'steigimo' }, { v: { b: 25 }, yra: 'Pageidaujama dengti išlaidų suma – ____' }, { v: { b: 27 }, yra: 'Kvalifikacijos' }, { v: { b: 28 }, yra: 'Pageidaujama dengti išlaidų suma – ____' }, { v: { b: 30 }, yra: 'parodose' }, { v: { b: 31 }, yra: 'Pageidaujama dengti išlaidų suma – ____' }, { v: { b: 33 }, yra: 'Subsidija' }, { v: { b: 34 }, yra: 'Pageidaujama gauti subsidijos suma – ____' },
    ...['Įmonės pavadinimas', 'asmens kodas', 'PVM', 'Atsiskaitomoji', 'buveinės', 'Telefonas', 'pradžia', 'Darbuotojų', 'apyvarta', 'turto', 'Pagrindinė vykdoma'].map((yra, e) => ({ v: c(36, e, 0), yra })), { v: c(44, 0, 0), yra: 'užpildymo data' }, { v: c(44, 0, 1), yra: 'mėn.' }, { v: c(46, 0, 0), yra: 'Vardas, pavardė' }, { v: c(48, 0, 0), yra: 'Pareigos' }, { v: c(50, 0, 0), yra: 'Parašas' },
  ],
  irasai: (r, siandien) => [
    ...tx({ b: 6 }, r.t.vardas, true), ...tx({ b: 8 }, r.t.adresas, true), ...tx({ b: 10 }, r.t.telefonas, true), ...tx({ b: 19 }, menData(siandien), true),
    ...[...KAISIADORIU.rusys, SUBSIDIJA].filter((x) => x.id in r.rusys).flatMap((x): Irasas[] => [{ v: x.v, pazymek: true }, ...(r.rusys[x.id]! > 0 ? tx({ b: x.v.b + 1 }, `${x === SUBSIDIJA ? 'Pageidaujama gauti subsidijos' : 'Pageidaujama dengti išlaidų'} suma – ${cen(prasomaDalis(KAISIADORIU, x, r.rusys[x.id]!))} Eur`, true) : [])]),
    ...[r.t.vardas, r.t.kodas || r.t.asmensKodas, r.t.pvm, r.t.saskaita, dviVietos(r), [r.t.telefonas, r.t.pastas].filter(Boolean).join(', '), r.t.isteigta, sk(r.n.darbuotojai), eur(r.n.pajamos), eur(r.n.turtas), r.t.evrk].flatMap((t, e) => tx(c(36, e), t)),
    ...tx(c(44, 0), menData(siandien), true), ...tx(c(46, 0), r.t.pasirasys), ...tx(c(48, 0), r.t.pareigos),
  ],
};

const ks = (id: string, klausimas: string, formoje: string, kita: Partial<Klausimas> = {}): Klausimas => ({ id, z: 'kodel', rusis: 'ilgas', klausimas, formoje, privaloma: true, ...kita });
export const KAISIADORIU_IDEJA: Forma = {
  priemone: 'svv-kaisiadoriu-ideja', pav: 'Paraiška gauti subsidiją verslo idėjai įgyvendinti. Kaišiadorių rajono savivaldybės smulkiojo verslo skatinimo nuostatų 1 ir 2 priedai', failas: 'kaisiadoriu-ideja', trumpai: 'verslo idėja', kartu: KAISIADORIU, puslapis: KS, tikrinta: '2026-12-28',
  failoUrl: 'https://kaisiadorys.lt/lt/doclib/kx9a7b4aivfqw77tsgadsfr8wfuyqfkk', failoSha256: 'e4302b94ecf2d8afe4ded1e58b050e700087aa246b7d70f1eb2edfe405a2593b',
  kurSiusti: `${KS_SIUSTI} Kartu reikia abiejų formų.`, didziausia: 3000, ribaPer: 'per dvejus metus', ribosTekstas: 'Iš viso iki 3 000 € per dvejus metus. Dar nieko nepirkite: tinka tik išlaidos po savivaldybės sprendimo.', prasoma: 'centais', kiekEtikete: 'Kiek prašote',
  rusys: [SUBSIDIJA],
  klausimai: [
    ...KAISIADORIU.klausimai,
    { id: 'bendraSuma', z: 'parama', rusis: 'skaicius', vienetas: '€', klausimas: 'Kiek iš viso kainuos įgyvendinti idėją?', formoje: 'Verslo idėjai įgyvendinti reikalinga bendra lėšų suma', privaloma: true },
    ks('kamLesos', 'Kam išleisite prašomus pinigus?', 'Kam konkrečiai bus išleistos prašomos gauti subsidijos lėšos?', { z: 'parama', pagalba: 'Išvardykite pirkinius ir kainas.', pvz: 'Įrankių komplektas – 2 200 €, priekaba – 800 €.' }),
    ks('kitiSaltiniai', 'Iš ko sumokėsite likusią dalį?', 'Kiti finansavimo šaltiniai', { z: 'parama', rusis: 'tekstas', pagalba: 'Jei subsidijos užteks viskam, parašykite „Nėra“.', pvz: 'Pvz., savos lėšos, 1 000 €' }), ks('kreditai', 'Ar turite paskolų ir kiek liko grąžinti?', 'Turimi kreditoriniai įsipareigojimai', { z: 'parama', rusis: 'tekstas', pagalba: 'Jei neturite, parašykite „Nėra“.' }),
    ks('idejosPav', 'Kaip trumpai pavadintumėte savo idėją?', '(verslo idėjos pavadinimas)', { rusis: 'tekstas', pvz: 'Pvz., Baldų taisymas kliento namuose' }), ks('prekes', 'Ką parduosite ar kokias paslaugas teiksite?', '1. Kokias prekes ar paslaugas siūlysite?'), ks('kodelVeikla', 'Kodėl būtent tai?', '1. Kodėl imatės tokios veiklos?', { pvz: 'Rajone tokios paslaugos nėra, klientai baldus veža į Kauną.' }), ks('patirtis', 'Ką jau mokate ir kiek turite patirties?', '1. Kokius reikiamus įgūdžius ir patirtį turite?'),
    ks('konkurentai', 'Kas dar siūlo tą patį?', '2. Įvardinkite ir apibūdinkite pagrindinius savo konkurentus'), ks('pranasumas', 'Kuo būsite geresni už juos?', '2. Nurodykite patį svarbiausią savo konkurencinį pranašumą', { pagalba: 'Vienas svarbiausias dalykas.' }),
    ks('preke1', 'Pagrindinė prekė ar paslauga', '3. Paslaugos / prekės pavadinimas (1)', { rusis: 'tekstas' }), ks('sanaudos1', 'Kiek ji jums kainuos per mėnesį?', '3. Planuojamos sąnaudos per mėnesį (1)', { rusis: 'skaicius', vienetas: '€' }), ks('pajamos1', 'Kiek iš jos gausite per mėnesį?', '3. Planuojamos pajamos per mėnesį (1)', { rusis: 'skaicius', vienetas: '€' }),
    ks('preke2', 'Antra prekė ar paslauga, jei bus', '3. Paslaugos / prekės pavadinimas (2)', { rusis: 'tekstas', privaloma: undefined }), ...([['sanaudos2', 'Kiek antroji kainuos per mėnesį?', 'sąnaudos'], ['pajamos2', 'Kiek iš antrosios gausite per mėnesį?', 'pajamos']] as const).map(([id, k, s]) => ks(id, k, `3. Planuojamos ${s} per mėnesį (2)`, { rusis: 'skaicius', vienetas: '€', jei: (r) => !!r.t.preke2?.trim() })),
    ks('papildomai', 'Kiek žmonių dar įdarbinsite?', '4. Kiek darbuotojų planuojate įdarbinti papildomai?', { rusis: 'skaicius', vienetas: 'žm.' }), ks('turima', 'Kokius įrankius, patalpas ar transportą jau turite?', '4. Kokią įrangą ar turtą (patalpas, transportą) turite?'), ks('isigis', 'Ką dar pirksite ar nuomosite?', '4. Kokią įrangą ar turtą planuojate įsigyti / nuomoti?'),
    ks('pasiruosimas', 'Ką reikia padaryti prieš pradedant?', '5. Kokie yra planuojami pasiruošiamieji darbai'), ks('siemet', 'Ką padarysite iki šių metų pabaigos?', '5. Kas bus padaryta einamaisiais metais?'),
  ],
  priedai: [{ id: 'pazyma', pav: 'Verslo liudijimo arba individualios veiklos pažymos kopija', kada: 'zmogus' }], priedoLapai: false, samatosEiluciu: 0,
  zinotina: ['Prašymus priima nuo vasario 1 d. iki kovo 31 d., sprendžia iki birželio 30 d.', 'Dar nieko nepirkite: tinka tik išlaidos nuo sprendimo iki tų pačių metų gruodžio 31 d.', 'Netinka, jei savivaldybei ar „Sodrai“ skolingi 10 € ar daugiau arba jei per dvejus metus šią subsidiją gavo artimas žmogus.', 'Pasirašydami sutinkate pristatyti idėją komisijai, o gavę pinigų – kad apie ją rašytų savivaldybė.'],
  zenklai: [
    ...([[1, 'verslo idėjos pavadinimas'], [4, 'Kokias prekes'], [5, 'Kodėl imatės'], [6, 'įgūdžius'], [8, 'konkurentus'], [9, 'pranašumą'], [15, 'Viso'], [17, 'Kiek darbuotojų turite'], [18, 'papildomai'], [19, 'turite'], [20, 'įsigyti'], [22, 'pasiruošiamieji'], [23, 'einamaisiais metais'], [24, 'subsidijos lėšos'], [26, 'bendra lėšų suma'], [27, 'Prašoma Savivaldybės'], [28, 'Kiti finansavimo'], [29, 'kreditoriniai']] as const).map(([e, yra]) => ({ v: c(6, e, 0), yra })),
    { v: c(6, 11, 1), yra: 'prekės pavadinimas' }, { v: c(6, 11, 2), yra: 'sąnaudos' }, { v: c(6, 11, 3), yra: 'pajamos' }, { v: c(6, 12, 0), yra: '1.' }, { v: c(6, 13, 0), yra: '2.' }, { v: c(13, 0, 0), yra: 'užpildymo data' }, { v: c(13, 0, 1), yra: 'mėn.' }, { v: c(15, 0, 0), yra: 'Vardas, pavardė' }, { v: c(17, 0, 0), yra: 'Pareigos' }, { v: c(19, 0, 0), yra: 'Parašas' },
  ],
  irasai: (r, siandien) => {
    const suma = (a: number | undefined, b: number | undefined) => (a === undefined && b === undefined ? undefined : (a ?? 0) + (b ?? 0)); const prasoma = daugiausia(KAISIADORIU_IDEJA, r);
    const l = (e: number, ...t: (string | undefined)[]) => t.flatMap((y, i) => tx(c(6, e, i + 1), y)); const k = (e: number, t: string | undefined): Irasas[] => (t?.trim() ? [{ v: c(6, e), tekstas: t.trim(), kaip: c(6, e, 0) }] : []);
    return [
      ...tx(c(6, 0, 0), r.t.idejosPav), ...k(4, r.t.prekes), ...k(5, r.t.kodelVeikla), ...k(6, r.t.patirtis), ...k(8, r.t.konkurentai), ...k(9, r.t.pranasumas),
      ...l(12, r.t.preke1, eur(r.n.sanaudos1), eur(r.n.pajamos1)), ...l(13, r.t.preke2, eur(r.n.sanaudos2), eur(r.n.pajamos2)), ...l(15, eur(suma(r.n.sanaudos1, r.n.sanaudos2)), eur(suma(r.n.pajamos1, r.n.pajamos2))),
      ...l(17, sk(r.n.darbuotojai)), ...l(18, sk(r.n.papildomai)), ...l(19, r.t.turima), ...l(20, r.t.isigis), ...l(22, r.t.pasiruosimas), ...l(23, r.t.siemet), ...l(24, r.t.kamLesos), ...l(26, eur(r.n.bendraSuma)), ...(prasoma > 0 ? l(27, eur(prasoma)) : []), ...l(28, r.t.kitiSaltiniai), ...l(29, r.t.kreditai),
      ...tx(c(13, 0), menData(siandien), true), ...tx(c(15, 0), r.t.pasirasys), ...tx(c(17, 0), r.t.pareigos),
    ];
  },
};

/** Anksčiau gauta parama: viena eilutė – už ką, kada, kiek. Atsakius „Ne“ rašome „Negauta“, kad tuščia lentelė neatrodytų pamiršta. */
const gauta = (b: number, yra: boolean | undefined, uz?: string, kada?: string, suma?: number): Irasas[] => (yra === undefined ? [] : yra ? [...tx(c(b, 1, 1), uz), ...tx(c(b, 1, 2), kada), ...tx(c(b, 1, 3), sk(suma))] : tx(c(b, 1, 1), 'Negauta'));
export const KAUNO_R: Forma = {
  priemone: 'svv-kauno-r', pav: 'Paraiška skirti paramą iš Kauno rajono savivaldybės smulkiojo ir vidutinio verslo skatinimo fondo', failas: 'kauno-r', puslapis: 'https://kaunorajonas.lt/investuok/parama-verslui/kauno-rajono-svv-skatinimo-fondas/', tikrinta: '2026-12-28',
  failoUrl: 'https://kaunorajonas.lt/wp-content/uploads/2026/09/SVV-paraiskos-forma-2026.docx', failoSha256: '7311bea9c6128f66caab9a712c4d1f16fd1abd321366233ce855deed9f0fc0cb',
  kurSiusti: 'Siųskite el. paštu info@krs.lt arba atneškite į Kauno rajono savivaldybę, Savanorių pr. 371, Kaunas (Gyventojų aptarnavimo ir dokumentų valdymo skyrius).', didziausia: 2000, ribaPer: 'per 3 kalendorinius metus',
  daugiausiaRusiu: { n: 1, tekstas: 'Parama duodama tik už vieną išlaidų rūšį.' }, ribosTekstas: 'Gauti galima kartą per 3 kalendorinius metus. Darbo įrangai prašymų nepriima. Sumas rašykite be PVM.', prasoma: 'eurais',
  rusys: [
    { id: 'mokymai', pav: 'Mokymai ir seminarai', procentai: 50, riba: 1000, pastaba: 'Darbo saugos ir duomenų apsaugos dokumentų tvarkymas netinka.', tikslai: ['mokymai'], v: c(24, 0, 0) }, { id: 'reklama', pav: 'Reklama ir leidiniai', procentai: 50, riba: 2000, tikslai: ['rinkodara'], v: c(24, 0, 0) },
    { id: 'parodos', pav: 'Dalyvavimas parodose', procentai: 50, riba: 2000, pastaba: 'Registracija, ploto ir stendo nuoma.', tikslai: ['eksportas'], v: c(24, 0, 0) }, { id: 'steigimas', pav: 'Įmonės steigimas', procentai: 50, riba: 1000, pastaba: 'Registrų centras, notaras, dokumentų parengimas, antspaudas.', tikslai: ['steigimas'], v: c(24, 0, 0) },
    { id: 'kasa', pav: 'Išmanusis kasos aparatas', procentai: 50, riba: 300, tikslai: [], v: c(24, 0, 0) },
  ],
  klausimai: [
    { ...BENDRI.vardas, formoje: 'Pavadinimas / vardas, pavardė' }, { ...BENDRI.kodasI, formoje: 'Kodas / verslo liudijimo numeris' }, { id: 'pazyma', z: 'jus', rusis: 'tekstas', klausimas: 'Verslo liudijimo arba individualios veiklos pažymos numeris', formoje: 'Kodas / verslo liudijimo numeris', kam: 'zmogus', privaloma: true },
    { ...BENDRI.adresas, formoje: 'Įmonės registracijos adresas / gyvenamosios vietos adresas' }, { ...BENDRI.veiklosAdresas, formoje: 'Veiklos vykdymo adresas' }, { id: 'svetaine', z: 'jus', rusis: 'tekstas', klausimas: 'Interneto svetainė arba socialinio tinklo paskyra, jei turite', formoje: 'Internetinės svetainės adresas arba socialinių tinklų profilis' },
    { ...BENDRI.telefonas, formoje: 'Telefonas, el. paštas' }, { ...BENDRI.pastas, formoje: 'Telefonas, el. paštas' }, { ...BENDRI.bankas, formoje: 'Banko pavadinimas' }, { id: 'bankoKodas', z: 'jus', rusis: 'tekstas', klausimas: 'Banko kodas', formoje: 'Banko kodas', pagalba: '5 skaitmenys. Lietuviškoje sąskaitoje jie eina po LT ir dviejų pirmų skaitmenų.' }, { ...BENDRI.saskaita, formoje: 'Atsiskaitomosios sąskaitos Nr.' },
    { id: 'veikla', z: 'jus', rusis: 'ilgas', klausimas: 'Ką darote ir nuo kada?', formoje: '2. Informacija apie įmonę arba fizinį asmenį', pagalba: '2–3 sakiniai.', pvz: 'Gaminame virtuvės baldus pagal užsakymą. Dirbame nuo 2023 m., klientai – Kauno rajono šeimos.', privaloma: true }, { ...BENDRI.darbuotojai, formoje: '2. Darbuotojų skaičius' }, { ...BENDRI.pajamos, formoje: '2. Metinė apyvarta' },
    { id: 'problema', z: 'kodel', rusis: 'ilgas', klausimas: 'Kaip sekasi dabar ir ko trūksta?', formoje: '4. Informacija apie paramos įgyvendinimą', pagalba: 'Paprastai, su bent vienu skaičiumi.', pvz: 'Apie mus žino tik kaimynai. Pernai turėjome 14 užsakymų, galėtume padaryti 30.', privaloma: true },
    { id: 'sprendimas', z: 'kodel', rusis: 'ilgas', klausimas: 'Už ką sumokėjote ir ko tuo siekiate?', formoje: '4. Informacija apie paramos įgyvendinimą', pvz: 'Išspausdinome katalogą ir užsakėme reklamą internete. Per metus norime 16 naujų užsakymų.', privaloma: true },
    { id: 'nauda', z: 'kodel', rusis: 'ilgas', klausimas: 'Per kiek laiko išlaidos atsipirks ir kokia nauda jums bei rajonui?', formoje: '5. Laukiami rezultatai', pvz: 'Atsipirks per 5 mėnesius. Įdarbinsime dar vieną rajono gyventoją.', privaloma: true },
    { id: 'gavo', z: 'kodel', rusis: 'taipne', klausimas: 'Ar jau esate gavę šio fondo pinigų?', formoje: '6. Anksčiau gautas finansavimas iš Kauno rajono savivaldybės SVV skatinimo fondo', privaloma: true, ispeja: { kai: true, tekstas: 'Parama duodama kartą per 3 kalendorinius metus. Pasitikrinkite, ar jau praėjo.' } },
    { id: 'gavoUz', z: 'kodel', rusis: 'tekstas', klausimas: 'Už ką fondas davė?', formoje: '6. Pavadinimas', jei: (r) => r.b.gavo === true }, { id: 'gavoKada', z: 'kodel', rusis: 'tekstas', klausimas: 'Kada fondas davė?', formoje: '6. Paramos gavimo data', jei: (r) => r.b.gavo === true }, { id: 'gavoSuma', z: 'kodel', rusis: 'skaicius', vienetas: '€', klausimas: 'Kiek fondas davė?', formoje: '6. Paramos suma', jei: (r) => r.b.gavo === true },
    { id: 'valstybes', z: 'kodel', rusis: 'taipne', klausimas: 'Ar esate gavę valstybės biudžeto paramą verslui?', formoje: '7. Gautas finansavimas iš valstybės biudžeto', privaloma: true, ispeja: { kai: true, tekstas: 'Jei valstybės paramą gavote už šiuos ar praėjusius metus, šis fondas pinigų neduos.' } },
    { id: 'valstybesUz', z: 'kodel', rusis: 'tekstas', klausimas: 'Kokią valstybės paramą gavote?', formoje: '7. Pavadinimas', jei: (r) => r.b.valstybes === true }, { id: 'valstybesKada', z: 'kodel', rusis: 'tekstas', klausimas: 'Kada valstybės paramą gavote?', formoje: '7. Paramos gavimo data', jei: (r) => r.b.valstybes === true }, { id: 'valstybesSuma', z: 'kodel', rusis: 'skaicius', vienetas: '€', klausimas: 'Kiek valstybės paramos gavote?', formoje: '7. Paramos suma', jei: (r) => r.b.valstybes === true },
    { ...BENDRI.pasirasys, formoje: 'Vardas, pavardė' }, { ...BENDRI.pareigos, formoje: 'Pareigos' },
  ],
  priedai: [{ id: 'registracija', pav: 'Veiklos registravimo dokumento kopija', v: c(40, 1, 3) }, { id: 'vmi', pav: 'VMI pažyma, kad nėra mokesčių skolų', v: c(40, 2, 3) }, { id: 'sodra', pav: '„Sodros“ pažyma, kad nėra skolų', v: c(40, 3, 3) }, { id: 'saskaitos', pav: 'PVM sąskaita faktūra ir apmokėjimo įrodymai', v: c(40, 4, 3) }],
  priedoLapai: true, samatosEiluciu: 0,
  zinotina: ['Prašymus priima iki gegužės 15 d. 12:00. Antras etapas, iki spalio 15 d. 12:00, būna tik tada, jei lieka pinigų.', 'Tinka tik šių ir praėjusių metų išlaidos. Apmokėtos grynaisiais netinka.', 'Kauno rajone turite būti įregistruoti ir veikti bent 6 mėnesius.', 'Skolų valstybės ar savivaldybės biudžetui turėti negalima.'],
  zenklai: [
    { v: { b: 7 }, yra: 'mėn.' }, ...['Pavadinimas / vardas', 'verslo liudijimo', 'registracijos adresas', 'vykdymo adresas', 'svetainės', 'Telefonas', 'Banko pavadinimas', 'Banko kodas', 'sąskaitos Nr.'].map((yra, e) => ({ v: c(12, e), yra })),
    { v: c(16, 0, 0), yra: 'Informacija apie įmonės veiklą' }, { v: c(20, 0, 0), yra: 'Suma Eur (be PVM)' }, { v: c(24, 0, 0), yra: 'kokiai veiklos rūšiai' }, { v: c(28, 0, 0), yra: 'atsipirks' }, { v: { b: 30 }, yra: 'Kauno rajono savivaldybės SVV' }, { v: { b: 34 }, yra: 'valstybės biudžeto' },
    ...[32, 36].flatMap((b) => [{ v: c(b, 0, 1), yra: 'Pavadinimas' }, { v: c(b, 0, 2), yra: 'data' }, { v: c(b, 0, 3), yra: 'suma' }]), { v: c(40, 0, 2), yra: 'Pridėta' }, { v: c(40, 0, 3), yra: 'Lapų' }, ...['registravimo', 'mokesčių inspekcijos', 'draudimo fondo', 'sąskaita faktūra'].map((yra, i) => ({ v: c(40, i + 1), yra })),
    { v: c(50, 0), yra: 'Vardas, pavardė' }, { v: c(50, 1), yra: 'Pareigos' }, { v: c(50, 2), yra: 'Parašas' },
  ],
  irasai: (r, siandien) => {
    const rusys = KAUNO_R.rusys.filter((x) => x.id in r.rusys); const viso = rusiuSuma(r); const suma = daugiausia(KAUNO_R, r); const eil = (...x: (string | undefined | false)[]) => x.map((y) => y && y.trim()).filter(Boolean).join('\n');
    return [
      ...tx({ b: 7 }, menData(siandien), true), ...[r.t.vardas, r.t.kodas || r.t.pazyma, r.t.adresas, r.t.veiklosAdresas, r.t.svetaine, [r.t.telefonas, r.t.pastas].filter(Boolean).join(', '), r.t.bankas, r.t.bankoKodas, r.t.saskaita].flatMap((t, e) => tx(c(12, e, 2), t)),
      ...tx(c(16, 0, 0), eil(r.t.veikla, `${r.n.darbuotojai === undefined ? '' : `Darbuotojų skaičius: ${sk(r.n.darbuotojai)}. `}${r.n.pajamos === undefined ? '' : `Metinė apyvarta: ${eur(r.n.pajamos)}.`}`), true), ...(suma > 0 ? tx(c(20, 0), sk(suma)) : []),
      // Išlaidų rūšiai atskiro langelio formoje nėra: ją prašoma parašyti šio teksto pradžioje.
      ...tx(c(24, 0, 0), eil(rusys.length > 0 && `Paramos prašoma: ${rusys.map((x) => x.pav.charAt(0).toLowerCase() + x.pav.slice(1)).join(', ')}.${viso > 0 ? ` Išlaidos be PVM – ${cen(viso)} Eur.` : ''}`, r.t.problema, r.t.sprendimas), true), ...tx(c(28, 0, 0), r.t.nauda, true),
      ...gauta(32, r.b.gavo, r.t.gavoUz, r.t.gavoKada, r.n.gavoSuma), ...gauta(36, r.b.valstybes, r.t.valstybesUz, r.t.valstybesKada, r.n.valstybesSuma),
      ...KAUNO_R.priedai.flatMap((p) => (p.v && r.priedai[p.id] ? [...tx({ ...p.v, l: 2 }, 'Taip'), ...tx(p.v, String(r.priedai[p.id]))] : [])), ...tx(c(50, 0, 2), r.t.pasirasys), ...tx(c(50, 1, 2), r.t.pareigos),
    ];
  },
};

export const FORMOS: Forma[] = [VILNIAUS_R, PASVALIO_R, KAISIADORIU, KAISIADORIU_IDEJA, KAUNO_R];
export const formaPagal = (priemone: string) => FORMOS.find((f) => f.priemone === priemone) ?? null;

export const arImone = (pr: Profilis) => !!pr.formos?.some((f) => ['mb', 'uab', 'ii', 'kooperatyvas', 'vsi', 'asociacija', 'bendruomene'].includes(f));
export const klausimaiKam = (f: Forma, imone: boolean, r: Reiksmes) => f.klausimai.filter((k) => (!k.kam || k.kam === (imone ? 'imone' : 'zmogus')) && (!k.jei || k.jei(r)));
/** Kas įrašoma į failą: tik į dabar matomus klausimus. Perjungus „Žmogus / Įmonė“ senas atsakymas lieka atmintyje, bet ne formoje. */
export function formosIrasai(f: Forma, r: Reiksmes, imone: boolean, siandien: string): Irasas[] {
  const id = new Set(klausimaiKam(f, imone, r).map((k) => k.id)); const like = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => id.has(k)));
  return f.irasai({ ...r, t: like(r.t), n: like(r.n), b: like(r.b) }, siandien);
}
export const reikiaPriedo = (p: Priedas, r: Reiksmes, imone: boolean) => (p.kada === undefined ? true : p.kada === 'zmogus' ? !imone : p.kada.some((x) => x in r.rusys));

/** Kodas „K-014“ ar „keramikė“ – ne pareiškėjo vardas, todėl į formą rašome tik tai, kas panašu į įmonę ar žmogų. */
const tikrasVardas = (v: string) => (/(^|\s)(UAB|MB|AB|IĮ|VšĮ|ŽŪB|ŽŪK|KB)(\s|$|,)|„[^“”]+[“”]/u.test(v) || /^\p{Lu}\p{Ll}+(\s\p{Lu}[\p{L}-]+)+$/u.test(v.trim()) ? v : undefined);
/** Ką jau žinome iš anketos ir juodraščio – kad to paties neklaustume dukart. Tik tikslius skaičius: intervalo į formą nerašome. */
export function pradinesReiksmes(f: Forma, pr: Profilis, projektas: number | null, j: Juodrastis | null, klientas?: string): Reiksmes {
  const tikslus = (l: Laukas) => { const v = pr[l] as unknown; return typeof v === 'number' ? v : undefined; }; const nuo = atsargiai(pr.veiklos_men); const r: Reiksmes = structuredClone(TUSCIOS);
  const n = (k: string, v: number | undefined) => { if (v !== undefined && f.klausimai.some((x) => x.id === k)) r.n[k] = v; }; const b = (k: string, v: boolean | undefined) => { if (v !== undefined && f.klausimai.some((x) => x.id === k)) r.b[k] = v; }; const t = (k: string, v: string | undefined) => { if (v?.trim() && f.klausimai.some((x) => x.id === k)) r.t[k] = v.trim(); };
  n('darbuotojai', tikslus('darbuotojai')); n('pajamos', tikslus('apyvarta')); n('amzius', tikslus('amzius'));
  if (klientas) t('vardas', tikrasVardas(klientas)); if (pr.skolos === false) { b('vmi', true); b('sodra', true); b('skolingas', false); }
  b('nauja', nuo === undefined || (typeof pr.veiklos_men === 'object' && pr.veiklos_men && nuo < 24 && (pr.veiklos_men.iki ?? 99) >= 24) ? undefined : nuo < 24); b('jaunas', r.n.amzius === undefined ? undefined : r.n.amzius >= 18 && r.n.amzius <= 29); b('paslaugos', pr.sektorius ? ['paslaugos', 'gamyba', 'statyba', 'it'].includes(pr.sektorius) || undefined : undefined);
  // Tikslas, kuriam formoje yra kelios rūšys („programos“ – svetainė ar programinė įranga?), nieko nepažymi: pasirenka žmogus. Tada ir visos sumos vienai rūšiai nepriskiriame.
  const pagal = (pr.tikslai ?? []).map((y) => f.rusys.filter((x) => x.tikslai.includes(y))); const aiskios = new Set(pagal.filter((x) => x.length === 1).map((x) => x[0]!)); const visosAiskios = pagal.every((x) => x.length === 1);
  const tinka = f.rusys.filter((x) => aiskios.has(x)).slice(0, f.daugiausiaRusiu?.n ?? 9); for (const x of tinka) r.rusys[x.id] = !f.samatosEiluciu && tinka.length === 1 && visosAiskios && projektas ? projektas : 0;
  if (j) {
    t('vardas', j.vardas); t('problema', [j.problema, j.zala].filter((x) => x.trim()).join(' ')); const atskiraNauda = f.klausimai.some((x) => x.id === 'nauda'); t('veikla', j.veikla); t('nauda', j.nauda); t('sprendimas', [j.sprendimas, atskiraNauda ? '' : j.nauda].filter((x) => x.trim()).join(' ')); t('aprasymas', [j.veikla, j.problema, j.sprendimas].filter((x) => x.trim()).join(' '));
    if (f.samatosEiluciu) r.samata = j.pirkiniai.filter((x) => x.pav.trim()).slice(0, f.samatosEiluciu).map((x) => ({ pav: x.pav, suma: Math.round(x.kiekis * x.kaina * 100) / 100 }));
  }
  return r;
}
/** Ilgesnio už tiek ženklų atsakymo neišmetame, tik nukerpame galą. */
const ILGIS = 50_000;
/** Tik žinomi laukai ir tinkami tipai: įrašas gali būti iš senos ar svetimos kopijos. */
export function suderinkReiksmes(f: Forma, x: unknown): Reiksmes | null {
  if (!x || typeof x !== 'object') return null; const o = x as Record<string, unknown>;
  const im = <T>(v: unknown, zinomi: string[], ar: (y: unknown) => y is T): Record<string, T> => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k, y]) => zinomi.includes(k) && ar(y))) as Record<string, T>;
  const sk0 = (y: unknown): y is number => typeof y === 'number' && Number.isFinite(y) && y >= 0; const id = f.klausimai.filter((k) => !k.jautrus).map((k) => k.id);
  const t = im(o.t, id, (y): y is string => typeof y === 'string'); for (const k in t) t[k] = t[k]!.slice(0, ILGIS);
  return { t, n: im(o.n, id, sk0), b: im(o.b, id, (y): y is boolean => typeof y === 'boolean'), rusys: im(o.rusys, f.rusys.map((q) => q.id), sk0), priedai: im(o.priedai, f.priedai.map((q) => q.id), sk0),
    samata: Array.isArray(o.samata) ? o.samata.filter((y): y is Samata => !!y && typeof y === 'object' && typeof (y as Samata).pav === 'string' && sk0((y as Samata).suma)).slice(0, f.samatosEiluciu) : [] };
}

/** Kiek daugiausia leidžia puslapyje nurodytos ribos. */
export function daugiausia(f: Forma, r: Reiksmes): number {
  const s = f.rusys.filter((x) => x.id in r.rusys).reduce((n, x) => n + (f.prasoma ? prasomaDalis(f, x, r.rusys[x.id]!) : Math.min(x.riba, f.samatosEiluciu ? x.riba : r.rusys[x.id]! * (x.procentai ?? 100) / 100)), 0);
  return Math.min(f.didziausia, s, f.samatosEiluciu && r.samata.length ? r.samata.reduce((n, x) => n + x.suma, 0) || Infinity : Infinity);
}
export interface Truksta { z: Zingsnis; tekstas: string; svarbu: boolean; /** Įrašyta, bet netinka – rodome iškart prie laukų. */ klaida?: true }
export function patikraForma(f: Forma, r: Reiksmes, imone: boolean): Truksta[] {
  const s: Truksta[] = []; const p = (z: Zingsnis, tekstas: string, svarbu = true, klaida?: true) => s.push({ z, tekstas, svarbu, ...(klaida ? { klaida } : {}) });
  for (const k of klausimaiKam(f, imone, r)) { const yra = k.rusis === 'skaicius' ? r.n[k.id] !== undefined : k.rusis === 'taipne' ? r.b[k.id] !== undefined : k.rusis === 'patvirtinu' ? r.b[k.id] === true : !!r.t[k.id]?.trim(); if (k.privaloma && !yra) p(k.z, k.rusis === 'patvirtinu' ? `Nepatvirtinta: ${k.klausimas.charAt(0).toLowerCase()}${k.klausimas.slice(1)}` : k.klausimas); }
  const yra = f.rusys.filter((x) => x.id in r.rusys); if (!yra.length) p('parama', 'Pažymėkite, už ką prašote pinigų.');
  if (f.daugiausiaRusiu && yra.length > f.daugiausiaRusiu.n) p('parama', `Pažymėjote ${yra.length}. ${f.daugiausiaRusiu.tekstas}`, true, true);
  if (!f.samatosEiluciu) for (const x of yra) if (!r.rusys[x.id]) p('parama', `${f.kiekEtikete ?? 'Kiek sumokėjote'}: ${x.pav.toLowerCase()}?`);
  if (f.samatosEiluciu) { const e = r.samata.filter((x) => x.pav.trim() && x.suma > 0); if (!e.length) p('parama', 'Surašykite bent vieną išlaidą su suma.'); r.samata.forEach((x, i) => { if (!!x.pav.trim() !== x.suma > 0) p('parama', x.suma > 0 ? `Išlaida ${i + 1}: parašykite, ką pirkote ar pirksite.` : `Išlaida ${i + 1}: įrašykite sumą.`); }); const m = daugiausia(f, r); if (r.n.prasoma && yra.length && r.n.prasoma > m) p('parama', `Prašote ${euraiCentais(r.n.prasoma)}, o pagal ribas galima daugiausia ${euraiCentais(m)}.`, true, true); }
  const viso = r.n.bendraSuma ?? 0; const praso = yra.reduce((n, x) => n + (f.prasoma ? prasomaDalis(f, x, r.rusys[x.id] ?? 0) : r.rusys[x.id] ?? 0), 0); if (viso > 0 && praso > viso) p('parama', `Prašote ${euraiCentais(praso)}, o visa idėja kainuos ${euraiCentais(viso)}. Prašyti daugiau, nei kainuoja, negalima.`, true, true);
  for (const k of klausimaiKam(f, imone, r)) if (k.rusis === 'skaicius' && ['žm.', 'm.'].includes(k.vienetas ?? '') && !Number.isInteger(r.n[k.id] ?? 0)) p(k.z, `${k.klausimas} Įrašykite sveiką skaičių.`, true, true);
  if ((r.n.vietiniai ?? 0) > (r.n.darbuotojai ?? Infinity)) p('jus', `Darbuotojų ${r.n.darbuotojai}, o gyvenančių rajone – ${r.n.vietiniai}. Pasitikrinkite skaičius.`, true, true);
  if (r.b.vmi === false || r.b.sodra === false || r.b.skolingas === true) p('kodel', 'Su skola prašymą greičiausiai atmes. Pirma sumokėkite.', true, true);
  const ispejimai = klausimaiKam(f, imone, r).filter((k) => k.ispeja && r.b[k.id] === k.ispeja.kai); for (const k of ispejimai) p(k.z, k.ispeja!.tekstas, false, true);
  if (r.b.gavo && !ispejimai.some((k) => k.id === 'gavo')) p('kodel', 'Parama duodama kartą per 2 metus. Pasitikrinkite, ar jau praėjo.', false, true);
  if (!Object.values(r.priedai).some(Boolean) && f.priedai.some((x) => reikiaPriedo(x, r, imone))) p('failas', 'Pažymėkite, kokius dokumentus pridedate.');
  for (const k of f.klausimai.filter((q) => q.jautrus && (!q.kam || q.kam === (imone ? 'imone' : 'zmogus')))) if (!r.t[k.id]?.trim()) p('jus', `${k.klausimas}: liks tuščia, įrašysite ranka.`, false);
  return s;
}
