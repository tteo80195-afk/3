import type { Priemone } from '../tipai';
import { dienuSkirtumas } from './vertink';

/** Savaitinės komandos `npm run nuorodos` rezultatas: `atverta` – puslapis gyvas, bet citatos palyginimui neturime. */
export type PatikrosBusena = 'sutampa' | 'pasikeite' | 'atverta' | 'neatverta';
export interface Patikra { kada: string; priemones: Record<string, { b: PatikrosBusena; kada: string }> }

/** „Pasikeitė“ lieka, kol žmogus peržiūri įrašą arba citata vėl randama: laikinai neatsivėręs puslapis nieko nepaneigia. */
export const kitaBusena = (sena: Patikra['priemones'][string] | undefined, b: PatikrosBusena, kada: string, tikrinta: string | null) =>
  (sena?.b === 'pasikeite' && sena.kada >= (tikrinta ?? '') && (b === 'neatverta' || b === 'atverta') ? sena : { b, kada });

/** Tiek dienų po patikros šaltiniu pasitikime be įspėjimo. */
export const SENA_PO = 45;
/** Paskutinė diena, kai suma ar terminas sutapo su šaltiniu: ranka arba automatiškai. */
export function patvirtinta(p: Priemone, x: Patikra): string | null {
  const a = x.priemones[p.id]; return a?.b === 'sutampa' && a.kada > (p.patikrinta ?? '') ? a.kada : p.patikrinta ?? null;
}
/** Kodėl žmogus turi pats atverti šaltinį; `null` – nereikia. */
export function senatis(p: Priemone, x: Patikra, siandien: string): string | null {
  const a = x.priemones[p.id]; const d = patvirtinta(p, x); if (!d) return null;
  if (a?.b === 'pasikeite' && a.kada >= (p.patikrinta ?? '')) return 'Šaltinis pasikeitė po mūsų patikros. Pasitikrinkite jame.';
  const n = dienuSkirtumas(d, siandien); return n > SENA_PO ? `Tikrinta prieš ${n} d. Pasitikrinkite šaltinyje.` : null;
}
