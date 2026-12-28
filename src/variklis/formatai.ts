import type { Skaicius } from '../tipai';

const TARPAS = '\u00a0';
export const skaicius = (n: number) => Math.round(n).toLocaleString('lt-LT').replace(/\s/g, TARPAS);
/** „2 500–4 000 €“; kai skirtumo nėra – viena suma. */
export const euruTarpas = (a: number, b: number) => (Math.round(a) === Math.round(b) ? eurai(a) : `${eurai(Math.min(a, b)).replace(/[\s\u00a0]*€$/, '')}–${eurai(Math.max(a, b))}`);
export const eurai = (n: number) => `${skaicius(n)}${TARPAS}€`;
export const euraiCentais = (n: number) => `${n.toLocaleString('lt-LT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\s/g, TARPAS)}${TARPAS}€`;

export function skaiciausTekstas(s: Skaicius, vienetas: string): string {
  if (typeof s === 'number') return `${skaicius(s)}${TARPAS}${vienetas}`;
  if (s.iki === null) return `${skaicius(s.nuo)}${TARPAS}${vienetas} ar daugiau`;
  if (s.nuo === 0) return `iki ${skaicius(s.iki)}${TARPAS}${vienetas}`;
  return `${skaicius(s.nuo)}–${skaicius(s.iki)}${TARPAS}${vienetas}`;
}
/** Atsargus skaičius skaičiavimams: iš intervalo imama apatinė riba. */
export const atsargiai = (s: Skaicius | null | undefined): number | undefined => (s == null ? undefined : typeof s === 'number' ? s : s.nuo);

export const didzioji = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const beTasko = (t: string) => t.trim().replace(/[.;\s]+$/, '');
export const sujungti = (s: string[], jungtukas = 'ir') => (s.length < 2 ? s.join('') : `${s.slice(0, -1).join(', ')} ${jungtukas} ${s.at(-1)}`);

/** „10.000“ ir „1.234.567,50“ – taškas skiria tūkstančius, „0.125“ ir „12.5“ – dešimtaines. */
const beTukstanciu = (s: string) => (/^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(s) ? s.replaceAll('.', '') : s).replace(',', '.');
/** „12 500,50“ → 12500.5; tuščia ar klaidinga – null */
export function skaitytiSkaiciu(t: string): number | null {
  const s = beTukstanciu(t.replace(/\s*(eur|eurai|eurų|euro|eurus)\.?\s*$/i, '').replace(/[\s\u00a0€%]/g, ''));
  if (!s || !/^\d*\.?\d*$/.test(s) || s === '.') return null;
  return Number(s);
}
/** Skaičius teksto pradžioje: „9.000 eurų“ → 9000; nėra – null */
export function skaiciusPradzioje(t: string): number | null {
  const m = t.replace(/[\s\u00a0]/g, '').match(/^(-?)(\d+(?:[.,]\d+)*)/);
  if (!m) return null;
  const n = Number(beTukstanciu(m[2]!));
  return Number.isFinite(n) ? (m[1] ? -n : n) : null;
}

/** Pirma raidė maža, bet santrumpos („UAB“, „ES“) lieka. */
export const mazoji = (t: string) => (/^[A-ZĄČĘĖĮŠŲŪŽ][a-ząčęėįšųūž]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

/** Didžiausia galima atsakymo reikšmė: rėžio viršus arba pats skaičius. */
export const virsutine = (s: number | { nuo: number; iki: number | null } | null | undefined): number | null => (s === null || s === undefined ? null : typeof s === 'number' ? s : s.iki);
