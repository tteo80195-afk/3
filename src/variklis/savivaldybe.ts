import type { Profilis } from '../tipai';
import { kiek } from './datos';
import { eurai } from './formatai';
import { atsakymoTekstas } from './klausimai';

/** Mūsų radinys apie savivaldybę (data/savivaldybiu-zinios.json). */
export interface SavivaldybesZinia {
  savivaldybe: string;
  /** `skaityta` – radome ir perskaitėme pranešimą; `puslapis` – radome tik nuorodą, puslapis mums neatsidarė; `neradome` – ieškojome be rezultato. */
  lygis: 'skaityta' | 'puslapis' | 'neradome';
  puslapis: string; kas?: string; pirma_pirkti?: boolean;
  /** Mūsų patikrinti šios programos įrašai (data/surinkta.json). */
  priemones?: string[];
  saltinis?: { pavadinimas: string; url: string; oficialus: boolean };
  /** Trumpa ištrauka, pagal kurią galima pasitikrinti. */
  citata?: string; patikrinta: string;
  /** Kiek pagal šią programą jau paskirta – suskaičiuota valstybės pagalbos registre KOTIS. Tai ne programos ribos. */
  ismoketa?: { metai: number; kiek: number; viso: number; didziausia?: number; pastaba?: string };
}
export const KOTIS = 'https://kotis.kt.gov.lt/';
/** Sąlygų neperskaitėme, bet registras rodo, kad pinigai tikrai dalijami ir kokio dydžio. */
export const ismoketaTekstas = (x: NonNullable<SavivaldybesZinia['ismoketa']>) => `${x.metai} m. savivaldybė verslui jau paskyrė ${kiek(x.kiek, 'paramą', 'paramas', 'paramų')}, iš viso ${eurai(x.viso)}${x.didziausia ? `, didžiausia – ${eurai(x.didziausia)}` : ''}.${x.pastaba ? ` ${x.pastaba}` : ''} Tai kitiems paskirtos sumos, ne programos riba.`;
/** Vadovo sąrašas (DUOMENYS/savivaldybes.json). */
export type Programa = 'yra' | 'yra_be_salygu' | 'nerasta' | 'netikrinta';
export interface VadovoSavivaldybes { patikrinta: string; savivaldybes: Record<string, { verslo_programa: Programa; priemones: string[]; pastaba?: string }> }
/** Abu kartu (data/savivaldybes.json) – tai rodo programa. */
export interface Savivaldybe { savivaldybe: string; verslo_programa: Programa; priemones: string[]; pastaba?: string; patikrinta: string; zinia?: Omit<SavivaldybesZinia, 'savivaldybe'> }

/** Vadovo statusas ir pastaba laimi. Išimtys dvi: jis netikrino, o mes pranešimą apie programą perskaitėme; mes patikrinome sąlygas ir turime įrašą. */
export function suliekSavivaldybes(v: VadovoSavivaldybes, mano: SavivaldybesZinia[]): Savivaldybe[] {
  return Object.entries(v.savivaldybes).map(([savivaldybe, x]) => {
    const m = x.verslo_programa === 'yra' ? undefined : mano.find((y) => y.savivaldybe === savivaldybe);
    if (m?.priemones?.length) return { savivaldybe, verslo_programa: 'yra' as const, priemones: [...new Set([...x.priemones, ...m.priemones])], patikrinta: m.patikrinta };
    const radome = x.verslo_programa === 'netikrinta' && m?.lygis === 'skaityta';
    const { savivaldybe: _, ...zinia } = m ?? {} as SavivaldybesZinia;
    return { savivaldybe, verslo_programa: radome ? 'yra_be_salygu' as const : x.verslo_programa, priemones: x.priemones, ...(x.pastaba && !radome ? { pastaba: x.pastaba } : {}), patikrinta: v.patikrinta, ...(m ? { zinia } : {}) };
  });
}

const PLANUOJU: Partial<Record<string, string>> = {
  iranga: 'pirkti įrangą ar įrankius', skaitmeninimas: 'susikurti svetainę ar įsidiegti programą', rinkodara: 'užsakyti reklamą', idarbinimas: 'įdarbinti žmogų', mokymai: 'mokytis naujų įgūdžių', steigimas: 'pradėti veiklą',
  patalpos: 'susitvarkyti ar išsinuomoti patalpas', eksportas: 'dalyvauti parodose ir ieškoti pirkėjų užsienyje', transportas: 'pirkti darbui transporto priemonę', energetika: 'mažinti energijos sąnaudas', intelektine_nuosavybe: 'registruoti prekės ženklą',
};

/** Laiškas savivaldybei: penki klausimai, nuo kurių priklauso, ar verta teikti paraišką. */
export function laiskasSavivaldybei(sav: string, pr: Profilis, suma: number | null): string {
  const dirba = pr.formos?.length && !pr.formos.includes('gyventojas'); const forma = dirba ? atsakymoTekstas('formos', pr) : ''; const ka = (pr.tikslai ?? []).map((t) => PLANUOJU[t]).filter(Boolean);
  return [
    'Laba diena,',
    `${forma ? `${forma.charAt(0).toLowerCase()}${forma.slice(1)}. ` : ''}${dirba ? 'Veiklos vieta' : 'Planuojamos veiklos vieta'} – ${sav} savivaldybė. Planuoju ${ka.join(' ir ') || 'plėsti veiklą'}${suma ? `, tai kainuotų apie ${eurai(suma)}` : ''}. Prašau atsakyti:`,
    ['1. Ar kitais metais savivaldybė rems smulkųjį verslą ir kada priims paraiškas?', '2. Ar galiu kreiptis aš?', '3. Kokią dalį tokių išlaidų ir iki kokios sumos kompensuojate?', '4. Ar pirkti reikia prieš paraišką, ar tik gavus jūsų sprendimą?', '5. Kokių dokumentų reikės?'].join('\n'),
    'Ačiū,\n[jūsų vardas, telefonas]',
  ].join('\n\n');
}
