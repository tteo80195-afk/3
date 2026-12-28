import type { Priemone } from '../tipai';

const apv = (n: number) => Math.round(n * 100) / 100;

export interface Parama { parama: number; savi: number; apribota: boolean }

/** Kiek duos ir kiek savų. Jei dalis nenurodyta – null: skaičiaus neišgalvojame. */
export function skaiciuokParama(projektas: number, procentai: number | null, riba: number | null): Parama | null {
  if (procentai === null || !(projektas > 0)) return null;
  const pagalDali = projektas * procentai / 100;
  const parama = apv(riba === null ? pagalDali : Math.min(pagalDali, riba));
  return { parama, savi: apv(projektas - parama), apribota: riba !== null && pagalDali > riba };
}

/** Kaip dažniausiai išmokama. Tai prielaida: schemoje tokio lauko nėra, vartotojas gali pakeisti. */
export const ismokamaIskart = (p: Priemone) => p.tipas === 'paskola' || p.tipas === 'investicija' || p.tipas === 'ismoka';
/** Ar priemonė apskritai duoda pinigų į rankas. */
export const duodaPinigu = (p: Priemone) => p.tipas !== 'paslauga' && p.tipas !== 'garantija';
export const grazinama = (p: Priemone) => p.tipas === 'paskola' || p.tipas === 'garantija';

export interface SrautoIvestis {
  projektas: number;
  parama: number;
  savi: number;
  /** Kokia paramos dalis išmokama iš karto, 0–100 %. */
  avansas: number;
  sprendimasMen: number;
  darbaiMen: number;
  ismokaMen: number;
  /** Kompensacija už jau nupirktą daiktą: pirkimas eina prieš paraišką. */
  pirmaPirk?: boolean;
}
export const SRAUTO_PRIELAIDOS = { sprendimasMen: 3, darbaiMen: 3, ismokaMen: 2 };

export interface Menuo { men: number; islaidos: number; iplaukos: number; likutis: number; /** Mažiausiai per mėnesį – dar prieš išmoką mėnesio gale. */ dugnas: number; ivykiai: string[] }
export interface Srautas {
  menesiai: Menuo[];
  /** Didžiausia suma, kurią vienu metu dengiate patys. */
  isAnksto: number;
  truksta: number;
  trukstaNuoMen: number | null;
  /** Kada gaunama paskutinė paramos dalis. */
  grizimoMen: number;
}

/** Pinigų judėjimas mėnesiais nuo paraiškos pateikimo. Išlaidos dalijamos tolygiai. */
export function piniguSrautas(i: SrautoIvestis): Srautas {
  const S = Math.max(0, Math.round(i.sprendimasMen)); const D = Math.max(1, Math.round(i.darbaiMen)); const I = Math.max(0, Math.round(i.ismokaMen));
  const pradzia = i.pirmaPirk ? 0 : S; const pabaiga = pradzia + D; const galas = pabaiga + (i.pirmaPirk ? S : 0) + I;
  const av = i.pirmaPirk ? 0 : apv(i.parama * Math.min(100, Math.max(0, i.avansas)) / 100); const likusi = apv(i.parama - av);
  let kaupta = 0; let isAnksto = 0; let trukstaNuoMen: number | null = null;
  const menesiai: Menuo[] = [];
  for (let m = 0; m <= galas + 1; m++) {
    const islaidos = m > pradzia && m <= pabaiga ? i.projektas / D : 0;
    const pradzioje = m === pradzia + 1 ? av : 0;
    const gale = m === galas ? likusi : 0;
    const dugnas = kaupta + pradzioje - islaidos; // išmoka pabaigoje ateina jau po to mėnesio išlaidų
    if (-dugnas > isAnksto) isAnksto = -dugnas;
    if (trukstaNuoMen === null && i.savi + dugnas < -0.005) trukstaNuoMen = m;
    kaupta = dugnas + gale;
    const ivykiai: string[] = [];
    if (m === 0 && !i.pirmaPirk) ivykiai.push('Pateikiate paraišką');
    if (m === (i.pirmaPirk ? pabaiga + S : S) && S > 0) ivykiai.push('Sprendimas');
    if (pradzioje > 0) ivykiai.push(likusi > 0 ? 'Gaunate avansą' : 'Gaunate pinigus');
    if (m === pradzia + 1) ivykiai.push(i.pirmaPirk ? 'Perkate ir sumokate patys' : 'Pradedate pirkti');
    if (m === pabaiga) ivykiai.push(i.pirmaPirk ? 'Teikiate prašymą su sąskaitomis' : 'Darbai baigti, teikiate ataskaitą');
    if (gale > 0) ivykiai.push(av > 0 ? 'Gaunate likusią dalį' : 'Gaunate paramą');
    menesiai.push({ men: m, islaidos: apv(islaidos), iplaukos: apv(pradzioje + gale), likutis: apv(i.savi + kaupta), dugnas: apv(i.savi + dugnas), ivykiai });
  }
  return { menesiai, isAnksto: apv(isAnksto), truksta: apv(Math.max(0, isAnksto - i.savi)), trukstaNuoMen, grizimoMen: likusi > 0 ? galas : pradzia + 1 };
}

/** Dalis ir riba būtent šiems tikslams: ta pati programa įrankiams dažnai duoda perpus mažiau nei steigimui. */
export function tiksloDalis(p: Priemone, tikslai: readonly string[] = []): { nuo: number | null; iki: number | null; riba: number | null } {
  // „100 %“, prie kurių parašytas ir mažesnis procentas, galioja ne visoms išlaidoms.
  const maziausia = p.intensyvumas.max === 100 && !p.dalys ? Math.min(...[...(p.intensyvumas.tekstas ?? '').matchAll(/(\d{1,3})\s*%/g)].map((x) => Number(x[1])), 100) : 100;
  const bendra = { nuo: maziausia < 100 ? maziausia : null, iki: p.fiksuota ? null : p.intensyvumas.max, riba: p.suma.max };
  const tinka = tikslai.filter((t) => p.tikslai.includes(t));
  if (!p.dalys || !tinka.length) return bendra;
  const d = tinka.map((t) => { const x = p.dalys![t]; return x ? { nuo: x.nuo ?? x.iki, iki: x.iki, riba: x.riba ?? p.suma.max } : { ...bendra, nuo: bendra.nuo ?? bendra.iki }; });
  const riba = d.some((x) => x.riba === null) ? null : Math.max(...d.map((x) => x.riba!));
  if (d.some((x) => x.iki === null)) return { nuo: null, iki: null, riba };
  const iki = Math.max(...d.map((x) => x.iki!)); const nuo = Math.min(...d.map((x) => x.nuo!));
  return { nuo: nuo < iki ? nuo : null, iki, riba };
}

export interface Skaiciavimas { procentai: number | null; riba: number | null; /** Mažiausiai, kai dalis priklauso nuo aplinkybių. */ maziausiai: Parama | null; savi: number | undefined; avansas: number; laikas: typeof SRAUTO_PRIELAIDOS; parama: Parama | null; srautas: Srautas | null }
/** Vienas skaičiavimas visiems ekranams: šaltinio ir anketos reikšmės su žmogaus pataisymais iš skaičiuoklės. */
export function skaiciuokPriemone(p: Priemone, projektas: number, anketosSavi: number | undefined, mano: Record<string, number> = {}, tikslai: readonly string[] = []): Skaiciavimas {
  const dalis = tiksloDalis(p, tikslai); const pirmaPirk = p.tvarka === 'pirma_pirkti';
  const procentai = mano.procentai ?? dalis.iki; const riba = mano.riba ?? dalis.riba;
  const savi = mano.savi ?? anketosSavi; const avansas = mano.avansas ?? p.avansas ?? (ismokamaIskart(p) ? 100 : 0);
  const laikas = { sprendimasMen: mano.sprendimasMen ?? p.trukmes?.sprendimas_men ?? SRAUTO_PRIELAIDOS.sprendimasMen, darbaiMen: mano.darbaiMen ?? (pirmaPirk ? 1 : SRAUTO_PRIELAIDOS.darbaiMen), ismokaMen: mano.ismokaMen ?? p.trukmes?.ismokejimas_men ?? SRAUTO_PRIELAIDOS.ismokaMen };
  const parama = skaiciuokParama(projektas, procentai, riba);
  const maziausiai = mano.procentai === undefined && parama && dalis.nuo ? skaiciuokParama(projektas, dalis.nuo, riba) : null;
  return { procentai, riba, maziausiai: maziausiai && maziausiai.parama < parama!.parama ? maziausiai : null, savi, avansas, laikas, parama, srautas: parama && piniguSrautas({ projektas, parama: parama.parama, savi: savi ?? 0, avansas, ...laikas, pirmaPirk }) };
}
