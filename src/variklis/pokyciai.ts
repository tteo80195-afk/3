import type { Priemone } from '../tipai';
import { dienuSkirtumas, laikoVerdiktas } from './vertink';

/** Ką žmogus matė paskutinį kartą: tik datos, statusas ir suma. Sąlygas vertiname iš naujo pagal dabartinius atsakymus. */
export interface Matyta { data: string; p: Record<string, MatytaPriemone> }
export interface MatytaPriemone { s: Priemone['statusas']; nuo: string | null; iki: string | null; max: number | null; pav: string }
export const uzfiksuok = (priemones: Priemone[], data: string): Matyta =>
  ({ data, p: Object.fromEntries(priemones.map((p) => [p.id, { s: p.statusas, nuo: p.terminas.nuo, iki: p.terminas.iki, max: p.suma.max, pav: p.pavadinimas }])) });

const DATA = /^\d{4}-\d{2}-\d{2}$/;
/** Sugadinto ar svetimo įrašo nepriimame – tada pradedame iš naujo. */
export function arMatyta(x: unknown): x is Matyta {
  const m = x as Matyta | null;
  return !!m && typeof m === 'object' && DATA.test(String(m.data)) && !!m.p && typeof m.p === 'object'
    && Object.values(m.p).every((y) => !!y && typeof y === 'object' && typeof y.pav === 'string' && typeof y.s === 'string' && [y.nuo, y.iki].every((d) => d === null || DATA.test(String(d))) && (y.max === null || typeof y.max === 'number'));
}

/** Artėjančia vadiname datą, iki kurios liko tiek dienų. */
export const ARTEJA = 30;
export type Rusis = 'nauja' | 'prasidejo' | 'arteja_pabaiga' | 'arteja_pradzia' | 'pasikeite' | 'baigesi';
export interface Pokytis { p: Priemone; rusis: Rusis; data: string | null; buvo?: MatytaPriemone }
export interface Pokyciai { nuo: string; sarasas: Pokytis[]; /** Buvo plane, o sąraše jos nebėra. */ dingo: { id: string; pav: string }[]; /** Ar po to apsilankymo apskritai ką nors tikrinome iš naujo. */ atnaujinta: boolean }

const langas = (d: string | null, nuo: string) => d !== null && d >= nuo && dienuSkirtumas(nuo, d) <= ARTEJA;

/**
 * Skirtumas tarp paskutinio apsilankymo ir šiandien. `tinka` – ar žmogus atitinka visas sąlygas, kurias galime patikrinti
 * (laiko neskaičiuojant), arba pats įsitraukė priemonę į planą. Kiekvienai priemonei – vienas, svarbiausias pokytis.
 */
export function pokyciai(m: Matyta, priemones: Priemone[], tinka: (p: Priemone) => boolean, planas: string[], siandien: string): Pokyciai {
  const sarasas: Pokytis[] = [];
  for (const p of priemones) {
    if (!tinka(p)) continue;
    const { nuo, iki } = p.terminas; const dabar = laikoVerdiktas(p, siandien).verdiktas; const b = m.p[p.id];
    if (!b) { if (dabar !== 'laukti') sarasas.push({ p, rusis: 'nauja', data: nuo && nuo > siandien ? nuo : iki }); continue; }
    const tada = laikoVerdiktas({ ...p, statusas: b.s, terminas: { ...p.terminas, nuo: b.nuo, iki: b.iki } }, m.data).verdiktas;
    if (dabar === 'laukti') { if (tada !== 'laukti') sarasas.push({ p, rusis: 'baigesi', data: iki && iki < siandien ? iki : null, buvo: b }); continue; }
    const turejo = p.statusas === 'planuojamas' && nuo !== null && nuo <= siandien && nuo > m.data;
    if (turejo || (tada !== 'gali_dabar' && dabar === 'gali_dabar')) sarasas.push({ p, rusis: 'prasidejo', data: iki, buvo: b });
    else if (langas(iki, siandien) && !langas(b.iki, m.data)) sarasas.push({ p, rusis: 'arteja_pabaiga', data: iki, buvo: b });
    else if (b.nuo !== nuo && (nuo ?? '') > siandien || b.iki !== iki || b.max !== p.suma.max) sarasas.push({ p, rusis: 'pasikeite', data: nuo && nuo > siandien ? nuo : iki, buvo: b });
    else if (nuo !== null && nuo > siandien && langas(nuo, siandien) && !langas(b.nuo, m.data)) sarasas.push({ p, rusis: 'arteja_pradzia', data: nuo, buvo: b });
  }
  sarasas.sort((x, y) => (x.data ?? '9').localeCompare(y.data ?? '9'));
  const yra = new Set(priemones.map((p) => p.id));
  return {
    nuo: m.data, sarasas, dingo: planas.filter((id) => !yra.has(id) && m.p[id]).map((id) => ({ id, pav: m.p[id]!.pav })),
    atnaujinta: priemones.some((p) => (p.patikrinta ?? '') > m.data),
  };
}
