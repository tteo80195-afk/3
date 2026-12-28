import type { Profilis } from '../tipai';
import { eurai } from './formatai';
import { atsakymoTekstas } from './klausimai';

/** Ką žinome apie savivaldybę, kurios verslo rėmimo programos tarp priemonių dar neturime. */
export interface SavZinia {
  savivaldybe: string;
  /** `skaityta` – radome ir perskaitėme pranešimą; `puslapis` – radome tik nuorodą, puslapis mums neatsidarė; `neradome` – ieškojome be rezultato. */
  lygis: 'skaityta' | 'puslapis' | 'neradome';
  puslapis: string; kas?: string; pirma_pirkti?: boolean;
  saltinis?: { pavadinimas: string; url: string; oficialus: boolean };
  /** Trumpa ištrauka, pagal kurią galima pasitikrinti. */
  citata?: string; patikrinta: string;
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
