import type { Pakopa, Priemone, Profilis, Salyga } from '../tipai';
import { kiek } from './datos';
import { eurai } from './formatai';
import { tikrinkSalyga } from './vertink';

const apv = (n: number) => Math.round(n * 100) / 100;

export interface Parama { parama: number; savi: number; apribota: boolean }

/** Kiek duos ir kiek savų. Jei dalis nenurodyta – null: skaičiaus neišgalvojame. */
export function skaiciuokParama(projektas: number, procentai: number | null, riba: number | null): Parama | null {
  if (procentai === null || !(projektas > 0)) return null;
  const pagalDali = projektas * procentai / 100;
  const parama = apv(riba === null ? pagalDali : Math.min(pagalDali, riba));
  return { parama, savi: apv(projektas - parama), apribota: riba !== null && pagalDali > riba };
}

export function fiksuotaParama(projektas: number, suma: number | null | undefined, riba: number | null): Parama | null {
  if (!suma || !(projektas > 0)) return null;
  const parama = riba === null ? suma : Math.min(suma, riba); return { parama, savi: apv(Math.max(0, projektas - parama)), apribota: suma > parama };
}
/** „600–1 200 €“ be „per mėnesį“ atrodytų kaip visa suma. Kai tekste yra ir „iš viso“, rodome bendrą sumą. */
export const perMenesi = (p: Priemone) => (/^[\d\s–-]+€ per mėnesį(?!.*iš viso)/.test(p.suma.tekstas ?? '') ? ' per mėnesį' : '');

/** Kaip dažniausiai išmokama. Tai prielaida: schemoje tokio lauko nėra, vartotojas gali pakeisti. */
export const ismokamaIskart = (p: Priemone) => p.tipas === 'paskola' || p.tipas === 'investicija' || p.tipas === 'ismoka';
/** Ar priemonė apskritai duoda pinigų į rankas. */
export const duodaPinigu = (p: Priemone) => p.tipas !== 'paslauga' && p.tipas !== 'garantija';
export const grazinama = (p: Priemone) => p.tipas === 'paskola' || p.tipas === 'garantija';

/** Kai nuo projekto kainos neišeina nė mažiausia galima suma – kiek bent turėtų kainuoti projektas. Kitaip null. */
export function reikiaProjekto(p: Priemone, projektas: number | null, procentai: number | null): number | null {
  if (!projektas || !p.suma.min || p.fiksuota || p.tipas === 'ismoka' || p.tipas === 'paslauga') return null;
  const reikia = Math.ceil(apv(p.suma.min / ((procentai || 100) / 100))); return projektas < reikia ? reikia : null;
}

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
  /** Kiek mėnesių po pirkimo dar laukiama, kol prasidės priėmimas. */
  laukiaMen?: number;
}
export const SRAUTO_PRIELAIDOS = { sprendimasMen: 3, darbaiMen: 3, ismokaMen: 2 };

export interface Menuo { men: number; islaidos: number; iplaukos: number; likutis: number; /** Mažiausiai per mėnesį – dar prieš išmoką mėnesio gale. */ dugnas: number; ivykiai: string[] }
export interface Srautas {
  menesiai: Menuo[];
  /** Didžiausia suma, kurią vienu metu dengiate patys. */
  isAnksto: number;
  truksta: number;
  trukstaNuoMen: number | null;
  /** Po kiek mėnesių gaunama paskutinė paramos dalis: nuo paraiškos, o kai pirma perkama – nuo pirkimo mėnesio. */
  grizimoMen: number;
}

/** Pinigų judėjimas mėnesiais nuo paraiškos pateikimo. Išlaidos dalijamos tolygiai. */
export function piniguSrautas(i: SrautoIvestis): Srautas {
  const S = Math.max(0, Math.round(i.sprendimasMen)); const D = Math.max(1, Math.round(i.darbaiMen)); const I = Math.max(0, Math.round(i.ismokaMen));
  const pradzia = i.pirmaPirk ? 0 : S; const pabaiga = pradzia + D; const pateikta = pabaiga + (i.pirmaPirk ? Math.max(0, i.laukiaMen ?? 0) : 0); const galas = pateikta + (i.pirmaPirk ? S : 0) + I;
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
    if (m === (i.pirmaPirk ? pateikta + S : S) && S > 0) ivykiai.push('Sprendimas');
    if (pradzioje > 0) ivykiai.push(likusi > 0 ? 'Gaunate avansą' : 'Gaunate pinigus');
    if (m === pradzia + 1) ivykiai.push(i.pirmaPirk ? 'Perkate ir sumokate patys' : 'Pradedate pirkti');
    if (m === pateikta) ivykiai.push(i.pirmaPirk ? 'Teikiate prašymą su sąskaitomis' : 'Darbai baigti, teikiate ataskaitą');
    if (gale > 0) ivykiai.push(av > 0 ? 'Gaunate likusią dalį' : 'Gaunate paramą');
    menesiai.push({ men: m, islaidos: apv(islaidos), iplaukos: apv(pradzioje + gale), likutis: apv(i.savi + kaupta), dugnas: apv(i.savi + dugnas), ivykiai });
  }
  return { menesiai, isAnksto: apv(isAnksto), truksta: apv(Math.max(0, isAnksto - i.savi)), trukstaNuoMen, grizimoMen: likusi > 0 ? galas - (i.pirmaPirk ? 1 : 0) : pradzia + 1 };
}

/** Ko reikia pakopai parinkti. `mano['daiktas_3000']`: 1 – bent vienas daiktas tiek kainuoja, 0 – ne. */
export interface DaliesAplinkybes { profilis?: Profilis; projektas?: number | null; mano?: Record<string, number> }
/** Didesnė suma, kurios dar negalime žadėti. `vienetas` – klausti, ar bent vienas daiktas tiek kainuoja. */
export interface GalButi { suma: number; tekstas: string; vienetas: number | null }
export interface Dalis { nuo: number | null; iki: number | null; riba: number | null; /** Riba, galiojanti kartu su `nuo`. */ nuoRiba?: number | null; gali?: GalButi; /** Nė viena pakopa šiems tikslams netinka, ir tai tikrai žinome: visos programos ribos rodyti negalima. Tekstas – priežastis. */ neduoda?: string; /** Be šių atsakymų nežinome, ar šiems tikslams iš viso duotų. */ klausti?: Salyga[] }
/** Rašome vietoj sumos, kai `Dalis.neduoda`. */
export const NEDUODA = 'šiam tikslui jūsų atveju neduoda';
const pakopos1 = (projektas: number, x: Pakopa) => (projektas ? skaiciuokParama(projektas, x.procentai, x.riba)?.parama ?? 0 : x.riba ?? 0);

/**
 * Keli tikslai – kelios poros „dalis ir riba“. Poros neišardome: steigimui 100 % iki 150 €, įrangai 80 % iki 3 000 € nėra „100 % iki 3 000 €“.
 * Rodome tą, kuri už šią kainą duoda daugiausia (kainos nežinant – su didžiausia riba), ir mažiausią, jei viskas atitektų kitam tikslui.
 */
function geriausiaPora(poros: { nuo: number | null; iki: number | null; riba: number | null }[], projektas: number, visosRiba: number | null): Dalis {
  const x = poros.map((y) => ({ ...y, riba: y.riba ?? visosRiba })); const su = x.filter((y) => y.iki !== null);
  if (!su.length) return { nuo: null, iki: null, riba: x.some((y) => y.riba === null) ? null : Math.max(...x.map((y) => y.riba!)) };
  const verte = (proc: number | null, riba: number | null) => (projektas ? skaiciuokParama(projektas, proc, riba)!.parama : riba ?? Infinity);
  const g = [...su].sort((a, b) => (verte(b.iki, b.riba) === verte(a.iki, a.riba) ? 0 : verte(b.iki, b.riba) - verte(a.iki, a.riba)) || b.iki! - a.iki!)[0]!;
  const m = [...su].sort((a, b) => (verte(a.nuo, a.riba) === verte(b.nuo, b.riba) ? 0 : verte(a.nuo, a.riba) - verte(b.nuo, b.riba)) || a.nuo! - b.nuo!)[0]!;
  const skiriasi = m.nuo !== g.iki || m.riba !== g.riba; return { nuo: skiriasi ? m.nuo : null, iki: g.iki, riba: g.riba, ...(skiriasi ? { nuoRiba: m.riba } : {}) };
}

/** Vienam tikslui: geriausia tikra pakopa ir ta, kuri dar priklauso nuo daikto kainos ar nežinomo atsakymo. */
function pagalPakopas(visos: Pakopa[], a: DaliesAplinkybes): { tikra: Pakopa | null; gali: GalButi | null; neduoda: string[]; klausti: Salyga[] } {
  const projektas = a.projektas ?? 0; const zemiausia = Math.min(...visos.map((x) => x.vienetas_nuo ?? 0));
  const s = visos.filter((x) => !(projektas && x.vienetas_nuo && projektas < x.vienetas_nuo)).map((x) => {
    const r = (x.salygos ?? []).map((y) => tikrinkSalyga(y, a.profilis ?? {})); const klausti = (x.salygos ?? []).filter((_, i) => r[i] === 'NEZINOMA'); const v = x.vienetas_nuo;
    // Atsakymas apie vieną ribą tinka ir kitoms: brangesnis už 10 000 € brangesnis ir už 3 000 €.
    const ats = Object.entries(a.mano ?? {}).flatMap(([k, y]) => (k.startsWith('daiktas_') ? [[Number(k.slice(8)), y] as const] : []));
    const daiktas = !v || v === zemiausia || ats.some(([n, y]) => y === 1 && n >= v) ? true : ats.some(([n, y]) => y === 0 && n <= v) ? false : null;
    return { x, ne: r.includes('NE') || daiktas === false, neaisku: !!x.klausti || klausti.length > 0, klausti, daiktas };
  }).filter((y) => !y.ne);
  const geriau = (p: Pakopa, q: Pakopa) => pakopos1(projektas, q) - pakopos1(projektas, p);
  const tikra = s.filter((y) => y.daiktas && !y.neaisku).map((y) => y.x).sort(geriau)[0] ?? null;
  const dar = s.filter((y) => !y.daiktas || y.neaisku).filter((y) => pakopos1(projektas, y.x) > (tikra ? pakopos1(projektas, tikra) : 0));
  // Klausiame pigiausio daikto, dėl kurio suma jau keistųsi; apie jį žmogus atsako čia pat, todėl jis eina prieš nežinomus anketos atsakymus.
  const g = dar.sort((p, q) => Number(p.neaisku) - Number(q.neaisku) || (p.x.vienetas_nuo ?? 0) - (q.x.vienetas_nuo ?? 0) || geriau(p.x, q.x))[0];
  // Per pigus pirkinys – ne „neduoda“: tą sprendžia kaina, o ne žmogaus atsakymai.
  const atmestos = visos.filter((x) => (x.salygos ?? []).some((y) => tikrinkSalyga(y, a.profilis ?? {}) === 'NE'));
  return { tikra, neduoda: s.length ? [] : atmestos.map((x) => x.tekstas), klausti: tikra ? [] : g?.klausti ?? [], gali: g ? { suma: pakopos1(projektas, g.x), tekstas: g.x.tekstas, vienetas: g.neaisku ? null : g.x.vienetas_nuo ?? null } : null };
}

/** Parama nuo darbuotojo atlyginimo: iš projekto kainos jos neskaičiuojame niekur, net jei žmogus įrašė procentą. */
/** „užteks maždaug 3 projektams“: konkurencija, suprantama be procentų. Skaičiuojame pagal didžiausią sumą vienam, jei skelbėjas projektų skaičiaus nepasakė. */
export function uzteks(p: Priemone): string | null {
  const b = p.biudzetas; if (!b) return null; if (!b.projektu && !p.suma.max) return '';
  const n = b.projektu ?? b.suma / p.suma.max!; const m = Math.max(1, Math.round(n)); const tiksliai = !!b.projektu || Math.abs(n - m) < 0.02;
  if (m > 200) return '';
  return b.projektu ? `planuojama projektų: ${b.projektu}` : `užteks ${tiksliai ? '' : 'maždaug '}${m === 1 ? 'vienam projektui' : kiek(m, 'projektui', 'projektams', 'projektų')}${m === 1 ? ' už' : ' po'} ${eurai(p.suma.max!)}`;
}
export function biudzetoTekstas(p: Priemone): string | null {
  const b = p.biudzetas; if (!b) return null; const u = uzteks(p);
  return `${b.metai && p.terminas.nuo && b.metai < Number(p.terminas.nuo.slice(0, 4)) ? `${b.metai} m. visam kvietimui buvo` : 'Visam kvietimui –'} ${eurai(b.suma)}${u ? `: ${u}` : ''}`;
}
/** Senas laisvas tekstas apie biudžetą, kai tą patį sako `biudzetas`. */
export const konkurencija = (p: Priemone) => (p.konkurencija && !(p.biudzetas && /^(visam )?kvietimui |kvietimo biudžetas|kvietimui skirta/i.test(p.konkurencija)) ? p.konkurencija : null);
export const nuoAtlyginimo = (p: Priemone) => p.pagrindas === 'atlyginimas';
/** Dalis ir riba būtent šiems tikslams: ta pati programa įrankiams dažnai duoda perpus mažiau nei steigimui. */
export function tiksloDalis(p: Priemone, tikslai: readonly string[] = [], a: DaliesAplinkybes = {}): Dalis {
  if (nuoAtlyginimo(p)) return { nuo: null, iki: null, riba: null };
  // „100 %“, prie kurių parašytas ir mažesnis procentas, galioja ne visoms išlaidoms.
  const maziausia = p.intensyvumas.max === 100 && !p.dalys && !p.pakopos ? Math.min(...[...(p.intensyvumas.tekstas ?? '').matchAll(/(\d{1,3})\s*%/g)].map((x) => Number(x[1])), 100) : 100;
  const bendra: Dalis = { nuo: maziausia < 100 ? maziausia : null, iki: p.fiksuota ? null : p.intensyvumas.max, riba: p.suma.max };
  const tinka = tikslai.filter((t) => p.tikslai.includes(t));
  if (p.pakopos) {
    const r = tinka.map((t) => p.pakopos!.filter((x) => x.tikslai.includes(t))).filter((x) => x.length).map((x) => pagalPakopas(x, a));
    if (!r.length) return { nuo: null, iki: null, riba: p.suma.max }; // tikslas nežinomas – procento nespėjame
    if (r.length === tinka.length && r.every((x) => x.neduoda.length)) return { nuo: null, iki: null, riba: null, neduoda: `Jūsų tikslui duoda tik tai: ${[...new Set(r.flatMap((x) => x.neduoda))].map((x) => `„${x}“`).join(' arba ')}. Jūsų atsakymai to neatitinka.` };
    const tikros = r.flatMap((x) => (x.tikra ? [x.tikra] : [])); const suma = (x: GalButi | null) => x?.suma ?? 0;
    const klausti = tikros.length ? [] : r.flatMap((x) => x.klausti);
    const gali = r.map((x) => x.gali).sort((x, y) => suma(y) - suma(x))[0] ?? undefined;
    const pora = tikros.length ? geriausiaPora(tikros.map((x) => ({ nuo: x.procentai, iki: x.procentai, riba: x.riba })), a.projektas ?? 0, p.suma.max) : { nuo: null, iki: null, riba: null };
    return { ...pora, ...(gali ? { gali } : {}), ...(klausti.length ? { klausti } : {}) };
  }
  if (!p.dalys || !tinka.length) return bendra;
  const d = tinka.map((t) => { const x = p.dalys![t]; return x ? { nuo: x.nuo ?? x.iki, iki: x.iki, riba: x.riba ?? p.suma.max } : { ...bendra, nuo: bendra.nuo ?? bendra.iki }; });
  if (d.some((x) => x.iki === null)) return { nuo: null, iki: null, riba: d.some((x) => x.riba === null) ? null : Math.max(...d.map((x) => x.riba!)) };
  return geriausiaPora(d, a.projektas ?? 0, p.suma.max);
}

export interface Skaiciavimas { procentai: number | null; riba: number | null; /** Mažiausiai, kai dalis priklauso nuo aplinkybių. */ maziausiai: Parama | null; /** Kiek dar gali būti, jei paaiškėtų viena sąlyga. */ gali: GalButi | null; savi: number | undefined; avansas: number; laikas: typeof SRAUTO_PRIELAIDOS; parama: Parama | null; srautas: Srautas | null }
/** Vienas skaičiavimas visiems ekranams: šaltinio ir anketos reikšmės su žmogaus pataisymais iš skaičiuoklės. */
export function skaiciuokPriemone(p: Priemone, projektas: number, anketosSavi: number | undefined, mano: Record<string, number> = {}, tikslai: readonly string[] = [], profilis?: Profilis, laukiaMen = 0): Skaiciavimas {
  const dalis = tiksloDalis(p, tikslai, { profilis, projektas, mano }); const pirmaPirk = p.tvarka === 'pirma_pirkti';
  const procentai = mano.procentai ?? dalis.iki; const riba = mano.riba ?? (dalis.neduoda ? p.suma.max : dalis.riba);
  const savi = mano.savi ?? anketosSavi; const avansas = mano.avansas ?? p.avansas ?? (ismokamaIskart(p) ? 100 : 0);
  const laikas = { sprendimasMen: mano.sprendimasMen ?? p.trukmes?.sprendimas_men ?? SRAUTO_PRIELAIDOS.sprendimasMen, darbaiMen: mano.darbaiMen ?? (pirmaPirk ? 1 : SRAUTO_PRIELAIDOS.darbaiMen), ismokaMen: mano.ismokaMen ?? p.trukmes?.ismokejimas_men ?? SRAUTO_PRIELAIDOS.ismokaMen };
  // Fiksuota išmoka nuo kainos nepriklauso: žmogus įrašo sumą, o ne procentą.
  const parama = nuoAtlyginimo(p) ? null : p.fiksuota ? fiksuotaParama(projektas, mano.suma, riba) : skaiciuokParama(projektas, procentai, riba);
  const maziausiai = mano.procentai === undefined && parama && dalis.nuo ? skaiciuokParama(projektas, dalis.nuo, mano.riba ?? dalis.nuoRiba ?? riba) : null;
  const gali = mano.procentai === undefined && mano.riba === undefined && dalis.gali && dalis.gali.suma > (parama?.parama ?? 0) ? dalis.gali : null;
  return { procentai, riba, gali, maziausiai: maziausiai && maziausiai.parama < parama!.parama ? maziausiai : null, savi, avansas, laikas, parama, srautas: parama && piniguSrautas({ projektas, parama: parama.parama, savi: savi ?? 0, avansas, ...laikas, pirmaPirk, laukiaMen }) };
}
