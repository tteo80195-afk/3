import type { Atsakymai, LaukoId, Nezinau, Priemone, Salyga, Taisykle } from '../tipai';
import { atsakymoTekstas, klausimas, papildyti } from './klausimai';

export type Loginis = 'taip' | 'ne' | 'nezinoma';

export function tikrintiSalyga(s: Salyga, a: Atsakymai): Loginis {
  const v = a[s.laukas];
  if (v === undefined) return 'nezinoma';
  const r = s.reiksme;
  const ok = (() => {
    switch (s.op) {
      case 'lygu': return v === r;
      case 'nelygu': return v !== r;
      case 'vienas_is': return (r as unknown[]).includes(v);
      case 'nera_tarp': return !(r as unknown[]).includes(v);
      case 'turi_bent_viena': return (v as string[]).some((x) => (r as unknown[]).includes(x));
      case 'bent': return (v as number) >= (r as number);
      case 'daugiausia': return (v as number) <= (r as number);
    }
  })();
  return ok ? 'taip' : 'ne';
}

export interface TaisyklesIsvada {
  taisykle: Taisykle;
  rezultatas: Loginis;
  /** „Jūs nurodėte: ...“ – ką žmogus atsakė. */
  jusu: string;
  /** Laukai, kurių trūksta atsakymui. */
  truksta: LaukoId[];
}

export function tikrintiTaisykle(t: Taisykle, a: Atsakymai, nezinau: Nezinau = {}): TaisyklesIsvada {
  const rez = t.arba.map((s) => tikrintiSalyga(s, a));
  const rezultatas: Loginis = rez.includes('taip') ? 'taip' : rez.includes('nezinoma') ? 'nezinoma' : 'ne';
  const laukai = [...new Set(t.arba.map((s) => s.laukas))];
  const jusu = laukai.map((l) => (laukai.length > 1 ? `${klausimas(l).trumpai.toLowerCase()} – ` : '') + atsakymoTekstas(l, a, nezinau)).join('; ');
  return { taisykle: t, rezultatas, jusu, truksta: rezultatas === 'nezinoma' ? laukai.filter((l) => a[l] === undefined) : [] };
}

/** tinka – visos būtinos sąlygos tenkinamos; truksta – reikia dar atsakymų; kolkas – netinka, bet pataisoma; netinka – nepakeičiama. */
export type Verdiktas = 'tinka' | 'truksta' | 'kolkas' | 'netinka';

export interface Sprendimas {
  verdiktas: Verdiktas;
  /** Sakinys su „nes“. */
  priezastis: string;
  isvados: TaisyklesIsvada[];
  truksta: LaukoId[];
}

const mazaja = (t: string) => {
  // Santrumpos (VMI, MB) lieka didžiosiomis.
  const zodis = t.split(/[\s,]/)[0] ?? '';
  return zodis.length > 1 && zodis === zodis.toUpperCase() ? t : t.charAt(0).toLowerCase() + t.slice(1);
};
const beTasko = (t: string) => t.replace(/[.\s]+$/, '');
const sujungti = (s: string[]) => (s.length < 2 ? s.join('') : `${s.slice(0, -1).join(', ')} ir ${s.at(-1)}`);

export function spresti(p: Priemone, ats: Atsakymai, nezinau: Nezinau = {}): Sprendimas {
  const a = papildyti(ats);
  const isvados = p.salygos.map((t) => tikrintiTaisykle(t, a, nezinau));
  const butinos = isvados.filter((i) => i.taisykle.rusis === 'butina');
  const blogos = butinos.filter((i) => i.rezultatas === 'ne');
  const neaiskios = butinos.filter((i) => i.rezultatas === 'nezinoma');
  const truksta = [...new Set(neaiskios.flatMap((i) => i.truksta))];

  if (blogos.length) {
    // Pirmiausia sakome tai, ko pakeisti negalima.
    const nepakeiciamos = blogos.filter((i) => !i.taisykle.kaipIstaisyti);
    const svarbiausia = nepakeiciamos[0] ?? blogos[0]!;
    const dar = blogos.length - 1;
    return {
      verdiktas: nepakeiciamos.length ? 'netinka' : 'kolkas',
      priezastis: `${nepakeiciamos.length ? 'Netinka' : 'Kol kas netinka'}, nes neatitinkate sąlygos „${beTasko(svarbiausia.taisykle.tekstas)}“. Jūsų atsakymas: ${svarbiausia.jusu}.${dar ? ` Yra ir kitų kliūčių (${dar}).` : ''}`,
      isvados, truksta,
    };
  }
  if (neaiskios.length) {
    return {
      verdiktas: 'truksta',
      priezastis: `Gali tikti, bet dar nežinome: ${sujungti(truksta.map((l) => klausimas(l).trumpai.toLowerCase()))}.`,
      isvados, truksta,
    };
  }
  const nes = butinos.slice(0, 3).map((i) => mazaja(beTasko(i.taisykle.tekstas)));
  return {
    verdiktas: 'tinka',
    priezastis: nes.length ? `Tinka, nes ${sujungti(nes)}${butinos.length > 3 ? ` (iš viso tenkinate visas ${butinos.length} būtinas sąlygas)` : ''}.` : 'Būtinų sąlygų nenurodyta – pasitikrinkite šaltinyje.',
    isvados, truksta,
  };
}
