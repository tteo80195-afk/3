import { useEffect, useState } from 'preact/hooks';
import { useSiandien } from '../saugykla';
import { dataZodziais, dienu } from '../variklis/datos';
import { dienuSkirtumas } from '../variklis/vertink';

/** Duomenys atnaujinami kas savaitę; po dviejų savaičių apie tai pasakome. */
const SENA_PO = 14;
export function senumoTekstas(diena: string, siandien: string, beRysio: boolean): string | null {
  const n = dienuSkirtumas(diena, siandien); const sena = n > SENA_PO;
  if (!beRysio && !sena) return null;
  return `${beRysio ? 'Nėra interneto. ' : ''}Duomenys – ${dataZodziais(diena)}${n > 0 ? ` (prieš ${dienu(n).replace('diena', 'dieną').replace('dienos', 'dienas')})` : ''}${n > 0 ? '.' : ''} ${sena ? 'Terminai galėjo pasikeisti, naujų kvietimų čia gali nebūti. ' : ''}Prieš teikdami terminą pasitikrinkite skelbime.`;
}
/** Kad be interneto ar seniai neatnaujinta kopija neatrodytų kaip šios dienos. */
export function Senumas() {
  const siandien = useSiandien(); const [be, setBe] = useState(!navigator.onLine);
  useEffect(() => { const k = () => setBe(!navigator.onLine); addEventListener('online', k); addEventListener('offline', k); return () => { removeEventListener('online', k); removeEventListener('offline', k); }; }, []);
  const t = senumoTekstas(__DUOMENU_DIENA__, siandien, be);
  return t ? <p class="ispejimas senumas" role="status">{t}</p> : null;
}
