import type { Priemone } from '../tipai';
import { dataZodziais, menesius, pridetiMenesiu } from './datos';

/** Tikslai, kuriems žmogus dažniausiai perka daiktus ar darbus – jiems svarbu, kas pirma. */
export const PERKAMA = ['iranga', 'steigimas', 'skaitmeninimas', 'patalpos', 'rinkodara', 'energetika', 'transportas', 'ukio_modernizavimas', 'di', 'mtep'];

export interface Patarimas { kas: 'pirk' | 'teik' | 'nezinoma'; antraste: string; tekstas: string }

/** Dvi dažniausios atmetimo priežastys viena kitai prieštarauja: vienur nupirkta per anksti, kitur dar nenupirkta. */
export function kasPirma(p: Priemone): Patarimas | null {
  if (p.tvarka === 'pirma_pirkti') {
    const riba = p.saskaita?.men ? `Prašykite ne vėliau kaip per ${menesius(p.saskaita.men)} nuo išlaidų.` : p.saskaita?.pastaba ?? '';
    return { kas: 'pirk', antraste: 'Pirma nusipirkite ir apmokėkite, tada prašykite', tekstas: `${riba} Prieš pirkdami paklauskite skelbėjo, ar pirkinys tinka.`.trim() };
  }
  if (p.tvarka === 'pirma_teikti') {
    const darbas = p.tikslai.every((t) => t === 'idarbinimas' || t === 'mokymai');
    return { kas: 'teik', antraste: `${darbas ? 'Neįdarbinkite' : 'Nepirkite'}, kol negavote patvirtinimo`, tekstas: p.saskaita?.pastaba ?? `${darbas ? 'Įdarbinus' : 'Nupirkus'} anksčiau parama prarandama.` };
  }
  if ((p.tipas !== 'dotacija' && p.tipas !== 'subsidija') || p.fiksuota || !p.tikslai.some((t) => PERKAMA.includes(t))) return null;
  return { kas: 'nezinoma', antraste: 'Prieš pirkdami paklauskite', tekstas: `Šaltinyje neradome, ar išlaidos turi būti patirtos iki ar po paraiškos.${p.saskaita?.pastaba ? ` ${p.saskaita.pastaba}` : ''}` };
}

/** Kai pirma perkama, pažymos ir prašymas – po pirkimo: jos galioja trumpai. */
export const pirmasZingsnis = (p: Priemone): string | undefined => (p.tvarka === 'pirma_pirkti' && /pažym|prašym/i.test(p.pirma_diena[0] ?? '') ? 'Paklauskite skelbėjo, ar pirkinys tinka, tada pirkite. Pažymas imkite tik po pirkimo.' : p.pirma_diena[0]);
export const pirmaDiena = (p: Priemone): string[] => { const z = pirmasZingsnis(p); return z && z !== p.pirma_diena[0] ? [z, ...p.pirma_diena] : p.pirma_diena; };

export interface SaskaitosAtsakymas { tinka: boolean; iki: string; tekstas: string }

/** Iki kada galima prašyti pagal sąskaitos datą ir ar per tą laiką bus kam prašyti. */
export function pagalSaskaita(p: Priemone, saskaita: string, siandien: string): SaskaitosAtsakymas | null {
  const men = p.tvarka === 'pirma_pirkti' ? p.saskaita?.men : undefined;
  if (!men) return null;
  const iki = pridetiMenesiu(saskaita, men); const d = (x: string) => dataZodziais(x);
  if (iki < siandien) return { tinka: false, iki, tekstas: `Ši sąskaita jau per sena: prašyti reikėjo iki ${d(iki)}` };
  const nuo = p.terminas.nuo && p.terminas.nuo > siandien ? p.terminas.nuo : null;
  if (nuo && nuo > iki) return { tinka: false, iki, tekstas: `Nespėsite: priimama nuo ${d(nuo)}, o sąskaita tinka tik iki ${d(iki)}` };
  if (nuo) return { tinka: true, iki, tekstas: `Tinka. Prašymą teikite nuo ${d(nuo)} iki ${d(iki)}` };
  if (!['atviras', 'patvirtintas', 'nuolatinis'].includes(p.statusas)) return { tinka: true, iki, tekstas: `Dabar prašymų nepriima. Ši sąskaita tiks, jei priims iki ${d(iki)}` };
  const galas = p.terminas.iki && p.terminas.iki < iki ? p.terminas.iki : iki;
  if (galas < siandien) return { tinka: false, iki, tekstas: 'Priėmimas jau baigėsi' };
  return { tinka: true, iki: galas, tekstas: `Tinka. Prašymą pateikite iki ${d(galas)}` };
}

/** Brangiausia paraiškų klaida – nupirkti ne tada. Viena eilutė kliento laiškui ir CSV. */
export const pirkimoTvarka = (p: Priemone): string => (p.tvarka === 'pirma_pirkti' ? 'Pirmiausia perkama, tada prašoma. Prieš pirkdami pasitarkite su manimi'
  : p.tvarka === 'pirma_teikti' ? 'Nieko nepirkite, kol negautas patvirtinimas' : 'Prieš pirkdami ar samdydami paklauskite manęs');
