import type { Priemone, Profilis } from '../tipai';
import { reikalingi } from './dokumentai';
import { kiek } from './datos';
import type { Vertinimas } from './vertink';

/**
 * Šansai ir darbo laikas. Tikimybės procentų nerodome: tikrų duomenų jiems neturime.
 * Sakome tik tai, ką žinome – kas šansus didina ir kas mažina. Verdikto (tinka / netinka) tai nekeičia.
 */
export type Patirtis = 'pirma' | 'teike' | 'gavo';
export interface Sansai { didina: string[]; mazina: string[] }

export interface Aplinkybes { patirtis: Patirtis | null; trukstaPinigu: boolean; turimi: ReadonlySet<string> }

export function sansai(p: Priemone, v: Vertinimas, pr: Profilis, a: Aplinkybes): Sansai | null {
  if (v.verdiktas === 'netinka' || v.verdiktas === 'laukti') return null;
  const didina: string[] = []; const mazina: string[] = [];
  if (vietine(p) && !v.neaisku.length) didina.push('Kreiptis gali tik jūsų savivaldybės žmonės');
  if (a.patirtis === 'gavo') didina.push('Jau esate gavę paramą, žinote tvarką');
  const dok = reikalingi(p, pr);
  if (dok.length && dok.every((d) => a.turimi.has(d.id))) didina.push('Turite visus prašomus dokumentus');
  if (pr.skolos === false && p.tipas !== 'paslauga') didina.push('Neturite skolų VMI ir „Sodrai“');
  if (pr.skolos === true) mazina.push('Turite skolą VMI ar „Sodrai“');
  for (const i of v.ispejimai) mazina.push(i.salyga.tekstas);
  if (v.neaisku.length) mazina.push('Dar ne viską atsakėte');
  if (a.trukstaPinigu) mazina.push('Neužtenka savų pinigų, kol laukiate išmokos');
  if (v.verdiktas === 'gali_dabar' && v.likoDienu !== null && v.likoDienu < 14) mazina.push('Iki termino liko mažai laiko');
  if (a.patirtis === 'pirma') mazina.push('Pirma jūsų paraiška: duokite kam nors ją perskaityti');
  return { didina, mazina };
}
export const vietine = (p: Priemone) => p.salygos.some((s) => s.laukas === 'savivaldybe' && s.jei_ne === 'netinka');

/** „apie 1–2 dienas“ – tikslesnis skaičius būtų netikras. */
export function darboTrukme(v: Valandos): string {
  if (v.iki <= 4) return 'kelios valandos';
  const n = Math.max(1, Math.round(v.nuo / 8)); const m = Math.max(n, Math.round(v.iki / 8));
  return `apie ${n === m ? '' : `${n}–`}${kiek(m, 'dieną', 'dienas', 'dienų')}`;
}

/** Kiek klausimų turi savivaldybės forma, kurią pildome programoje (testas tikrina pagal `formos.ts`). */
export const FORMU_KLAUSIMAI: Record<string, number> = { 'svv-vilniaus-r': 22, 'svv-pasvalio-r': 34, 'svv-kaisiadoriu-islaidos': 16, 'svv-kaisiadoriu-ideja': 37, 'svv-kauno-r': 27 };

/** Per kiek kalendorinių dienų žmogus realiai pasiruoš: darbas po 3–4 valandas per darbo dieną, o pažymų ir kainų laukiama tuo pačiu metu. */
export interface Pasiruosimas { nuo: number; iki: number; /** Ilgiausiai laukiamas dokumentas. */ laukia: string | null }
export function pasiruosimas(p: Priemone, pr: Profilis, a: Aplinkybes, w: Valandos): Pasiruosimas {
  let l: [number, number] = [0, 0]; let laukia: string | null = null;
  for (const d of reikalingi(p, pr)) if (d.laukti && !a.turimi.has(d.id)) { if (d.laukti[1] > l[1]) laukia = d.pavadinimas; l = [Math.max(l[0], d.laukti[0]), Math.max(l[1], d.laukti[1])]; }
  const dienos = (darbo: number, laukti: number) => Math.max(1, Math.ceil(Math.max(darbo, laukti) * 7 / 5));
  return { nuo: dienos(w.nuo / 4, l[0]), iki: dienos(w.iki / 3, l[1]), laukia };
}
/** „per 2–5 savaites“, „per 3–6 dienas“. */
export function pasiruosimoTekstas({ nuo, iki }: Pasiruosimas): string {
  if (iki <= 10) return nuo === iki ? kiek(iki, 'dieną', 'dienas', 'dienų') : `${nuo}–${kiek(iki, 'dieną', 'dienas', 'dienų')}`;
  const n = Math.max(1, Math.round(nuo / 7)); const m = Math.max(n, Math.round(iki / 7));
  return `${n === m ? '' : `${n}–`}${kiek(m, 'savaitę', 'savaites', 'savaičių')}`;
}

export interface Valandos { nuo: number; iki: number; sudetis: { tekstas: string; nuo: number; iki: number }[] }

export function darboValandos(p: Priemone, pr: Profilis, a: Aplinkybes): Valandos {
  const didele = (p.suma.max ?? 0) > 30000; const maza = p.suma.max !== null && p.suma.max <= 5000;
  const [nuo, iki] = ({
    dotacija: didele ? [20, 40] : maza ? [6, 12] : [12, 24], subsidija: didele ? [12, 24] : maza ? [3, 6] : [6, 14],
    paskola: [5, 10], garantija: [3, 6], investicija: [30, 60], ismoka: [2, 5], paslauga: [1, 3],
  } as Record<Priemone['tipas'], [number, number]>)[p.tipas];
  const forma = FORMU_KLAUSIMAI[p.id]; // savivaldybės forma, kurią užpildome čia: po 3–6 min. klausimui ir valanda pasitikrinti
  const sudetis = [forma ? { tekstas: `Savivaldybės forma: ${kiek(forma, 'klausimas', 'klausimai', 'klausimų')} čia, programoje`, nuo: forma / 20 + 1, iki: forma / 10 + 1 } : { tekstas: 'Paraiškos pildymas ir derinimas', nuo, iki }];
  const truksta = reikalingi(p, pr).filter((d) => !a.turimi.has(d.id));
  const val = truksta.reduce((s, d) => s + d.valandos, 0);
  if (val) sudetis.push({ tekstas: `Dokumentai, kurių dar neturite (${truksta.length})`, nuo: val * 0.7, iki: val * 1.4 });
  if (a.patirtis === 'pirma') sudetis.push({ tekstas: 'Pirmas kartas: taisyklių skaitymas, klaidų taisymas', nuo: nuo * 0.25, iki: iki * 0.4 });
  const s = (k: 'nuo' | 'iki') => Math.max(1, Math.round(sudetis.reduce((x, y) => x + y[k], 0)));
  return { nuo: s('nuo'), iki: s('iki'), sudetis: sudetis.map((x) => ({ ...x, nuo: Math.round(x.nuo), iki: Math.round(x.iki) })) };
}
