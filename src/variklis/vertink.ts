import type { Laukas, Priemone, Profilis, Salyga, Skaicius } from '../tipai';
import { dataZodziais } from './datos';

/**
 * Tinkamumo variklis pagal DUOMENYS/SCHEMA.md.
 * Grynos funkcijos: data perduodama parametru, jokio atsitiktinumo.
 */
export type Trireiksme = 'TAIP' | 'NE' | 'NEZINOMA';
export type Verdiktas = 'gali_dabar' | 'ruoskis' | 'patikslink' | 'laukti' | 'netinka';

export interface SalygosIsvada { salyga: Salyga; rezultatas: Trireiksme; /** Kai vertinta būsimai priėmimo dienai, o ne šiandienai. */ pastaba?: string }

export interface Vertinimas {
  verdiktas: Verdiktas;
  /** Visos sąlygos su rezultatais, ta pačia tvarka kaip duomenyse. */
  isvados: SalygosIsvada[];
  /** Kietos sąlygos, kurių žmogus netenkina – visos, ne tik pirma. */
  netinkaDel: SalygosIsvada[];
  /** Kietos sąlygos, kurioms trūksta atsakymo. */
  neaisku: SalygosIsvada[];
  /** Minkštos sąlygos, kurių netenkina: neatmeta, bet įspėjame. */
  ispejimai: SalygosIsvada[];
  /** Laukai, kurių atsakymo trūksta kietoms sąlygoms. */
  trukstaLauku: Laukas[];
  /** Ar priemonės tikslai kertasi su žmogaus tikslais; null – tikslai nenurodyti. */
  tikslasSutampa: boolean | null;
  /** Paaiškinimas dėl statuso ar termino. */
  laikas: string | null;
  /** Dienos iki termino pabaigos (0 – šiandien); null – termino nėra. */
  likoDienu: number | null;
}

const SOSTINES = ['Vilniaus m.', 'Vilniaus r.', 'Elektrėnų', 'Šalčininkų r.', 'Širvintų r.', 'Švenčionių r.', 'Trakų r.', 'Ukmergės r.'];
export const beSav = (s: string) => s.replace(/\s*(sav\.?|savivaldybė)$/i, '').replace(/\bmiesto$/, 'm.').replace(/\brajono$/, 'r.').trim();
export function regionas(savivaldybe: string | null | undefined): string | null {
  if (!savivaldybe) return null;
  return SOSTINES.includes(beSav(savivaldybe)) ? 'sostines' : 'vvl';
}

const ribos = (s: Skaicius): [number, number] => (typeof s === 'number' ? [s, s] : [s.nuo, s.iki ?? Infinity]);
const isSkaicius = (v: unknown): v is Skaicius => typeof v === 'number' || (!!v && typeof v === 'object' && 'nuo' in v);

export function tikrinkSalyga(s: Salyga, p: Profilis): Trireiksme {
  let v: unknown = p[s.laukas];
  if (s.laukas === 'regionas' && v == null) v = regionas(p.savivaldybe);
  if (v === null || v === undefined || (Array.isArray(v) && v.length === 0)) return 'NEZINOMA';
  const lyginti = (x: unknown) => (s.laukas === 'savivaldybe' && typeof x === 'string' ? beSav(x) : x);
  const t = (b: boolean): Trireiksme => (b ? 'TAIP' : 'NE');

  switch (s.op) {
    case 'bent_viena': case 'yra': {
      const sarasas = [s.reiksme].flat().map(lyginti);
      if (isSkaicius(v)) return intervalas(v, sarasas as number[]);
      return t([v].flat().some((x) => sarasas.includes(lyginti(x) as string)));
    }
    case 'lygu':
      if (isSkaicius(v)) return intervalas(v, [s.reiksme as number]);
      if (Array.isArray(v)) return t(v.length === 1 && v[0] === s.reiksme);
      return t(lyginti(v) === lyginti(s.reiksme));
    case 'ne_maziau': case 'ne_daugiau': {
      if (!isSkaicius(v) || typeof s.reiksme !== 'number') return 'NEZINOMA';
      const [nuo, iki] = ribos(v);
      // Jei riba patenka į intervalo vidų, atsakymo dar nežinome – spėti negalima.
      if (s.op === 'ne_maziau') return nuo >= s.reiksme ? 'TAIP' : iki < s.reiksme ? 'NE' : 'NEZINOMA';
      return iki <= s.reiksme ? 'TAIP' : nuo > s.reiksme ? 'NE' : 'NEZINOMA';
    }
  }
}
function intervalas(v: Skaicius, sarasas: number[]): Trireiksme {
  const [nuo, iki] = ribos(v);
  if (nuo === iki) return sarasas.includes(nuo) ? 'TAIP' : 'NE';
  return sarasas.some((x) => x >= nuo && x <= iki) ? 'NEZINOMA' : 'NE';
}

export function dienuSkirtumas(nuo: string, iki: string): number {
  return Math.round((Date.parse(`${iki}T00:00:00Z`) - Date.parse(`${nuo}T00:00:00Z`)) / 86_400_000);
}

/** Ką leidžia statusas ir terminas, neatsižvelgiant į žmogų. Terminas šiandien – dar galima. */
export function laikoVerdiktas(p: Priemone, siandien: string): { verdiktas: 'gali_dabar' | 'ruoskis' | 'laukti'; laikas: string | null } {
  const { nuo, iki } = p.terminas;
  if (p.statusas === 'sustabdytas') return { verdiktas: 'laukti', laikas: 'Paraiškų priėmimas sustabdytas.' };
  if (p.statusas === 'uzdarytas') return { verdiktas: 'laukti', laikas: 'Paraiškos nebepriimamos.' };
  if (iki && iki < siandien) return { verdiktas: 'laukti', laikas: 'Terminas pasibaigė.' };
  if (p.statusas === 'planuojamas') {
    return { verdiktas: 'ruoskis', laikas: nuo && nuo <= siandien ? `Turėjo prasidėti ${dataZodziais(nuo, false)} Pasitikrinkite šiandien.` : 'Kvietimas planuojamas, bet dar nepaskelbtas.' };
  }
  if (nuo && nuo > siandien) return { verdiktas: 'ruoskis', laikas: null }; // pradžios data ir taip rodoma prie termino
  return { verdiktas: 'gali_dabar', laikas: null };
}

/** Pilni mėnesiai tarp dviejų datų. */
export function menesiuSkirtumas(nuo: string, iki: string): number {
  const [m1, n1, d1] = nuo.split('-').map(Number) as [number, number, number]; const [m2, n2, d2] = iki.split('-').map(Number) as [number, number, number];
  return Math.max(0, (m2 - m1) * 12 + n2 - n1 - (d2 < d1 ? 1 : 0));
}

/**
 * Kol priėmimas prasidės, veikla „pasens“: šiandien 10 mėnesių veikiantis ūkis rugsėjį atitiks 12 mėnesių reikalavimą.
 * Dar nepradėtai veiklai (lygiai 0) mėnesių nepridedame.
 */
export function busimasProfilis(p: Profilis, priemone: Priemone, siandien: string): { profilis: Profilis; prideta: number } {
  const { nuo } = priemone.terminas; const v = p.veiklos_men;
  const prideta = nuo && nuo > siandien && v !== null && v !== undefined && v !== 0 ? menesiuSkirtumas(siandien, nuo) : 0;
  if (!prideta) return { profilis: p, prideta: 0 };
  return { prideta, profilis: { ...p, veiklos_men: typeof v === 'number' ? v + prideta : { nuo: v!.nuo + prideta, iki: v!.iki === null ? null : v!.iki + prideta } } };
}

/** Gimtadienio nežinome: jei iki pradžios žmogus gali peržengti amžiaus ribą, tik įspėjame. */
function amziausPastaba(s: Salyga, p: Profilis, priemone: Priemone, siandien: string, r: Trireiksme): string | undefined {
  const { nuo } = priemone.terminas;
  if (!nuo || nuo <= siandien || p.amzius == null || typeof s.reiksme !== 'number') return undefined;
  const metai = Math.ceil(dienuSkirtumas(siandien, nuo) / 365); const [maziausias, didziausias] = ribos(p.amzius);
  if (r === 'TAIP' && s.op === 'ne_daugiau' && didziausias + metai > s.reiksme) return `Jei iki kvietimo pradžios jums sukaks ${s.reiksme + 1}, nebetiksite.`;
  if (r === 'NE' && s.op === 'ne_maziau' && maziausias + metai >= s.reiksme) return `Jei iki kvietimo pradžios jums sukaks ${s.reiksme}, amžius jau tiks.`;
  return undefined;
}

/** `siandien` – kalendorinė data YYYY-MM-DD (Vilniaus laiku). */
export function vertink(profilis: Profilis, priemone: Priemone, siandien: string): Vertinimas {
  const { profilis: tada, prideta } = busimasProfilis(profilis, priemone, siandien);
  const isvados = priemone.salygos.map((salyga): SalygosIsvada => {
    const rezultatas = tikrinkSalyga(salyga, tada);
    const pastaba = salyga.laukas === 'veiklos_men' && prideta > 0 && rezultatas !== tikrinkSalyga(salyga, profilis)
      ? rezultatas === 'TAIP' && salyga.op === 'ne_maziau' ? 'Dabar per anksti, bet kvietimo pradžioje jau tiks.'
        : rezultatas === 'NE' && salyga.op === 'ne_daugiau' ? 'Dabar tiktų, bet iki kvietimo pradžios peraugsite ribą.'
          : `Skaičiuojame kvietimo pradžiai: iki jos praeis dar ${prideta} mėn.`
      : salyga.laukas === 'amzius' ? amziausPastaba(salyga, profilis, priemone, siandien, rezultatas) : undefined;
    return { salyga, rezultatas, ...(pastaba ? { pastaba } : {}) };
  });
  const kietos = isvados.filter((i) => i.salyga.jei_ne === 'netinka');
  const netinkaDel = kietos.filter((i) => i.rezultatas === 'NE');
  const neaisku = kietos.filter((i) => i.rezultatas === 'NEZINOMA');
  const ispejimai = isvados.filter((i) => i.salyga.jei_ne === 'ispeja' && i.rezultatas === 'NE');
  const trukstaLauku = [...new Set(neaisku.map((i) => (i.salyga.laukas === 'regionas' ? 'savivaldybe' : i.salyga.laukas)))];
  const { verdiktas: pagalLaika, laikas } = laikoVerdiktas(priemone, siandien);
  const tikslai = profilis.tikslai;
  return {
    verdiktas: netinkaDel.length ? 'netinka' : neaisku.length ? 'patikslink' : pagalLaika,
    isvados, netinkaDel, neaisku, ispejimai, trukstaLauku, laikas,
    tikslasSutampa: tikslai?.length ? priemone.tikslai.some((t) => tikslai.includes(t)) : null,
    likoDienu: priemone.terminas.iki ? dienuSkirtumas(siandien, priemone.terminas.iki) : null,
  };
}
