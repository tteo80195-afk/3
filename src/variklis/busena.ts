import type { Busena, Priemone } from '../tipai';
import { dienuSkirtumas, momentas, vilniausData } from './datos';

export interface BusenosIsvada {
  busena: Busena;
  /** Kodėl būsena tokia, jei ji skiriasi nuo įrašytos arba verta įspėti. */
  pastaba?: string;
  /** Kalendorinės dienos iki termino; null, jei termino nėra. */
  likoDienu: number | null;
}

/** Po tiek dienų nuo patikrinimo primename pasitikrinti šaltinyje. */
export const SENAS_PO_DIENU = 30;

/** Tikroji būsena duotu momentu. Terminui praėjus priemonė užsidaro pati. */
export function dabartineBusena(p: Priemone, dabar: Date): BusenosIsvada {
  const siandien = vilniausData(dabar);
  const { pradzia, pabaiga } = p.terminas;
  const likoDienu = pabaiga ? dienuSkirtumas(siandien, pabaiga) : null;
  const irasyta = p.demo ? (p.demoBusena ?? 'nepatikrinta') : p.busena;

  if (irasyta === 'uzdaryta') return { busena: 'uzdaryta', likoDienu };
  if (pabaiga && dabar > momentas(pabaiga)) return { busena: 'uzdaryta', pastaba: 'Terminas pasibaigė.', likoDienu };
  if (irasyta === 'nepatikrinta') return { busena: 'nepatikrinta', pastaba: 'Neturime patikrinto oficialaus šaltinio.', likoDienu };
  if (irasyta === 'atvira' && pradzia && dabar < momentas(pradzia, 'pradzia')) return { busena: 'planuojama', pastaba: 'Paraiškos dar nepradėtos priimti.', likoDienu };
  if (irasyta === 'planuojama' && !p.demo && pradzia && dabar >= momentas(pradzia, 'pradzia')) {
    return { busena: 'nepatikrinta', pastaba: 'Planuota pradžia jau praėjo, bet ar kvietimas tikrai paskelbtas, dar nepatikrinta.', likoDienu };
  }
  if (p.patikrinta && dienuSkirtumas(p.patikrinta, siandien) > SENAS_PO_DIENU) {
    return { busena: irasyta, pastaba: `Tikrinta prieš ${dienuSkirtumas(p.patikrinta, siandien)} d. Prieš pradėdami pasitikrinkite šaltinyje.`, likoDienu };
  }
  return { busena: irasyta, likoDienu };
}
