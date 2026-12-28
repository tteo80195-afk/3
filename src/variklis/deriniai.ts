import type { Priemone } from '../tipai';
import zinios from '../../data/deriniai.json';
import { arData, pridetiDienu, pridetiMenesiu } from './datos';

export type Isvada = 'galima' | 'eile' | 'skirtingoms' | 'negalima' | 'klauskite';
export interface Taisykle { isvada: Isvada; tekstas: string; riba?: number; citata?: string; saltinis?: string; url?: string }
export const RIBOS = zinios.ribos;
export const DERINIAI_TIKRINTA = zinios.patikrinta;
export const TAISYKLES = zinios.taisykles as (Taisykle & { a: string[]; b: string[] })[];
const BENDROS = zinios.bendros as Record<string, Taisykle>;

const dotacija = (p: Priemone) => p.tipas === 'dotacija' || p.tipas === 'subsidija' || p.tipas === 'ismoka';
const yra = (s: string[], p: Priemone) => s.includes(p.id) || (s.includes('@garantija') && p.tipas === 'garantija') || (s.includes('@dotacija') && dotacija(p));

/** Ką šaltiniai sako apie dvi priemones kartu. Kai nesako nieko – taip ir pasakome, nespėjame. */
export function derinys(x: Priemone, y: Priemone): Taisykle {
  const t = TAISYKLES.find((r) => (yra(r.a, x) && yra(r.b, y)) || (yra(r.a, y) && yra(r.b, x))); if (t) return t;
  if (x.reikia_pirma === y.id || y.reikia_pirma === x.id) return { isvada: 'eile', tekstas: 'Viena įmanoma tik gavus kitą.' };
  if (x.dalis_is === y.id || y.dalis_is === x.id || (x.dalis_is && x.dalis_is === y.dalis_is)) return BENDROS.tas_pats_kvietimas!;
  if (dotacija(x) && dotacija(y)) return BENDROS.dvi_dotacijos!;
  const tipai = [x.tipas, y.tipas]; const paskola = tipai.includes('paskola');
  if (paskola && tipai.includes('garantija')) return BENDROS.garantija_paskola!;
  if (x.tipas === 'paskola' && y.tipas === 'paskola') return BENDROS.dvi_paskolos!;
  if (paskola && (dotacija(x) || dotacija(y))) return BENDROS.dotacija_paskola!;
  return BENDROS.kita!;
}
export interface Pora { t: Taisykle; p: [Priemone, Priemone][] }
const EILE: Isvada[] = ['negalima', 'skirtingoms', 'eile', 'galima', 'klauskite'];
/** Pirma tai, kas gali sugadinti planą. Poros su ta pačia išvada – kartu. */
export function poros(p: Priemone[]): Pora[] {
  const r = new Map<Taisykle, [Priemone, Priemone][]>(); p.forEach((x, i) => p.slice(i + 1).forEach((y) => { const t = derinys(x, y); r.set(t, [...(r.get(t) ?? []), [x, y]]); }));
  return [...r].map(([t, s]) => ({ t, p: s })).sort((a, b) => EILE.indexOf(a.t.isvada) - EILE.indexOf(b.t.isvada));
}

/* ---------- De minimis ---------- */

export interface Gauta { id: string; data: string; suma: number; kas: string; /** Žemės ūkio gamybai – atskira, mažesnė riba. */ ukiui?: boolean }
export const arGauta = (x: unknown): x is Gauta => { const o = x as Gauta | null; return !!o && typeof o === 'object' && typeof o.id === 'string' && typeof o.kas === 'string' && typeof o.data === 'string' && o.data.length === 10 && arData(o.data) && typeof o.suma === 'number' && o.suma > 0 && o.suma < 1e8; };

/** Ar priemonės aprašyme parašyta, kad tai de minimis pagalba. `false` reiškia „neparašyta“, o ne „nėra“. */
export const arDeMinimis = (p: Priemone) => p.salygos.some((s) => s.laukas === 'de_minimis_3m') || p.rankines_salygos.some((r) => /de minimis/i.test(r));

/** Pirma diena, kai suma nebeskaičiuojama. Dieną po trejų metų – atsargiai, kad nesuklystume riboje. */
export const atsilaisvina = (g: Gauta) => pridetiDienu(pridetiMenesiu(g.data, 36), 1);
export interface Skaitiklis { galioja: Gauta[]; pasibaige: Gauta[]; viso: number; liko: number; ukiui: number; likoUkiui: number; /** Kada ir kiek vietos atsiras. */ laisveja: { data: string; suma: number; liks: number }[] }
/** Slenkantys treji metai atgal nuo dienos, kai bus suteikta nauja pagalba. */
export function skaitiklis(gauta: Gauta[], diena: string): Skaitiklis {
  const galioja = gauta.filter((g) => atsilaisvina(g) > diena).sort((a, b) => a.data.localeCompare(b.data)); const sum = (s: Gauta[]) => Math.round(s.reduce((n, g) => n + g.suma, 0) * 100) / 100;
  const viso = sum(galioja); const ukiui = sum(galioja.filter((g) => g.ukiui)); const R = RIBOS.bendra.suma;
  const datos = [...new Set(galioja.map(atsilaisvina))].sort();
  const laisveja = datos.map((data) => ({ data, suma: sum(galioja.filter((g) => atsilaisvina(g) === data)), liks: Math.max(0, R - sum(galioja.filter((g) => atsilaisvina(g) > data))) }));
  return { galioja, pasibaige: gauta.filter((g) => !galioja.includes(g)), viso, liko: Math.max(0, R - viso), ukiui, likoUkiui: Math.max(0, Math.min(RIBOS.zemes_ukis.suma - ukiui, R - viso)), laisveja };
}
/** Kada pakaks vietos tokiai sumai; `null` – niekada (didesnė už ribą). */
export function kadaTelpa(gauta: Gauta[], suma: number, diena: string, ukiui = false): string | null {
  const telpa = (d: string) => { const s = skaitiklis(gauta, d); return (ukiui ? s.likoUkiui : s.liko) >= suma; };
  return [diena, ...gauta.map(atsilaisvina).filter((d) => d > diena).sort()].find(telpa) ?? null;
}
/**
 * Paskola su bent 50 % užstatu: 1 500 000 € penkeriems metams arba 750 000 € dešimčiai prilygsta visai ribai,
 * mažesnė ar trumpesnė – atitinkamai mažiau (2023/2831 4 str. 3 d. b p.).
 */
export const paskolosEkvivalentas = (suma: number, metai: number): number | null => (suma > 0 && metai > 0 && metai <= 10 && suma <= (metai > 5 ? 750_000 : 1_500_000) ? Math.round(RIBOS.bendra.suma * (suma / 1_500_000) * (metai / 5)) : null);
