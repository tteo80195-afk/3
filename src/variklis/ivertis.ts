import type { Priemone, Profilis } from '../tipai';
import { dokumentai } from './dokumentai';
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
  const dok = dokumentai(p, pr);
  if (dok.length && dok.every((d) => a.turimi.has(d.id))) didina.push('Turite visus dažniausiai prašomus dokumentus');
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

export interface Valandos { nuo: number; iki: number; sudetis: { tekstas: string; nuo: number; iki: number }[] }

export function darboValandos(p: Priemone, pr: Profilis, a: Aplinkybes): Valandos {
  const didele = (p.suma.max ?? 0) > 30000; const maza = p.suma.max !== null && p.suma.max <= 5000;
  const [nuo, iki] = ({
    dotacija: didele ? [20, 40] : maza ? [6, 12] : [12, 24], subsidija: didele ? [12, 24] : maza ? [3, 6] : [6, 14],
    paskola: [5, 10], garantija: [3, 6], investicija: [30, 60], ismoka: [2, 5], paslauga: [1, 3],
  } as Record<Priemone['tipas'], [number, number]>)[p.tipas];
  const sudetis = [{ tekstas: 'Paraiškos pildymas ir derinimas', nuo, iki }];
  const truksta = dokumentai(p, pr).filter((d) => !a.turimi.has(d.id));
  const val = truksta.reduce((s, d) => s + d.valandos, 0);
  if (val) sudetis.push({ tekstas: `Dokumentai, kurių dar neturite (${truksta.length})`, nuo: val * 0.7, iki: val * 1.4 });
  if (a.patirtis === 'pirma') sudetis.push({ tekstas: 'Pirmas kartas: taisyklių skaitymas, klaidų taisymas', nuo: nuo * 0.25, iki: iki * 0.4 });
  const s = (k: 'nuo' | 'iki') => Math.max(1, Math.round(sudetis.reduce((x, y) => x + y[k], 0)));
  return { nuo: s('nuo'), iki: s('iki'), sudetis: sudetis.map((x) => ({ ...x, nuo: Math.round(x.nuo), iki: Math.round(x.iki) })) };
}
