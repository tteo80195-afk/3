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
}
export const SRAUTO_PRIELAIDOS = { sprendimasMen: 3, darbaiMen: 3, ismokaMen: 2 };

export interface Menuo { men: number; islaidos: number; iplaukos: number; likutis: number; ivykiai: string[] }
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
  const pabaiga = S + D; const galas = pabaiga + I;
  const av = apv(i.parama * Math.min(100, Math.max(0, i.avansas)) / 100); const likusi = apv(i.parama - av);
  let kaupta = 0; let isAnksto = 0; let trukstaNuoMen: number | null = null;
  const menesiai: Menuo[] = [];
  for (let m = 0; m <= galas + 1; m++) {
    const islaidos = m > S && m <= pabaiga ? i.projektas / D : 0;
    const pradzioje = m === S + 1 ? av : 0;
    const gale = m === galas ? likusi : 0;
    const dugnas = kaupta + pradzioje - islaidos; // išmoka pabaigoje ateina jau po to mėnesio išlaidų
    if (-dugnas > isAnksto) isAnksto = -dugnas;
    if (trukstaNuoMen === null && i.savi + dugnas < -0.005) trukstaNuoMen = m;
    kaupta = dugnas + gale;
    const ivykiai: string[] = [];
    if (m === 0) ivykiai.push('Pateikiate paraišką');
    if (m === S && S > 0) ivykiai.push('Sprendimas');
    if (pradzioje > 0) ivykiai.push(likusi > 0 ? 'Gaunate avansą' : 'Gaunate pinigus');
    if (m === S + 1) ivykiai.push('Pradedate pirkti');
    if (m === pabaiga) ivykiai.push('Darbai baigti, teikiate ataskaitą');
    if (gale > 0) ivykiai.push(av > 0 ? 'Gaunate likusią dalį' : 'Gaunate paramą');
    menesiai.push({ men: m, islaidos: apv(islaidos), iplaukos: apv(pradzioje + gale), likutis: apv(i.savi + kaupta), ivykiai });
  }
  return { menesiai, isAnksto: apv(isAnksto), truksta: apv(Math.max(0, isAnksto - i.savi)), trukstaNuoMen, grizimoMen: likusi > 0 ? galas : S + 1 };
}

export interface Skaiciavimas { procentai: number | null; riba: number | null; savi: number | undefined; avansas: number; laikas: typeof SRAUTO_PRIELAIDOS; parama: Parama | null; srautas: Srautas | null }
/** Vienas skaičiavimas visiems ekranams: šaltinio ir anketos reikšmės su žmogaus pataisymais iš skaičiuoklės. */
export function skaiciuokPriemone(p: Priemone, projektas: number, anketosSavi: number | undefined, mano: Record<string, number> = {}): Skaiciavimas {
  const procentai = mano.procentai ?? p.intensyvumas.max; const riba = mano.riba ?? p.suma.max;
  const savi = mano.savi ?? anketosSavi; const avansas = mano.avansas ?? p.avansas ?? (ismokamaIskart(p) ? 100 : 0);
  const laikas = { sprendimasMen: mano.sprendimasMen ?? p.trukmes?.sprendimas_men ?? SRAUTO_PRIELAIDOS.sprendimasMen, darbaiMen: mano.darbaiMen ?? SRAUTO_PRIELAIDOS.darbaiMen, ismokaMen: mano.ismokaMen ?? p.trukmes?.ismokejimas_men ?? SRAUTO_PRIELAIDOS.ismokaMen };
  const parama = skaiciuokParama(projektas, procentai, riba);
  return { procentai, riba, savi, avansas, laikas, parama, srautas: parama && piniguSrautas({ projektas, parama: parama.parama, savi: savi ?? 0, avansas, ...laikas }) };
}
