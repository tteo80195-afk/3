import type { Priemone } from '../tipai';

/** Faktų audito rezultatas: kas rasta iš naujo atvertame šaltinyje ir kuo tai pagrįsta. */
export interface Pataisa {
  verdiktas: 'OK' | 'KLAIDA' | 'NEPILNA' | 'NEATVERTA'; kada: string;
  laukai?: Partial<Priemone>; /** Keičiamų laukų ankstesnių reikšmių santrauka. */ pries?: string; irodymai?: Priemone['irodymai'];
  /** Ką auditas rado, žodžiais. */ rasta?: string[]; /** Šaltinio citatos, kuriomis pataisa remiasi. */ pagrindas?: { citata: string; url: string }[];
}
export type Pataisos = Record<string, Pataisa>;

/** Raktai abėcėlės tvarka visuose lygiuose – kad santrauka nepriklausytų nuo rašymo tvarkos. */
const tvarkingai = (x: unknown): unknown => Array.isArray(x) ? x.map(tvarkingai) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, tvarkingai(v)])) : x;
export const pries = (p: Priemone, laukai: string[]) => JSON.stringify(tvarkingai(Object.fromEntries(laukai.map((k) => [k, (p as unknown as Record<string, unknown>)[k] ?? null]))));

/** Pataisa galioja tik tam įrašui, kurį tikrinome: jei vadovas jį vėliau pakeitė, laimi vadovas. */
export function pritaikyk(priemones: Priemone[], pataisos: Pataisos, santrauka: (t: string) => string) {
  const pritaikyta: { id: string; kada: string; laukai: string[] }[] = []; const pasikeite: string[] = [];
  const nera = Object.keys(pataisos).filter((id) => !priemones.some((p) => p.id === id));
  const r = priemones.map((p) => {
    const x = pataisos[p.id]; if (!x) return p; const laukai = Object.keys(x.laukai ?? {}); let y = p;
    if (laukai.length) { if (x.pries !== santrauka(pries(p, laukai))) { pasikeite.push(p.id); return p; } y = { ...p, ...x.laukai }; if (x.laukai!.pakopos) delete y.dalys; /* pakopos ribas pasako tiksliau; abu laukai kartu negalimi */ pritaikyta.push({ id: p.id, kada: x.kada, laukai }); }
    if (x.irodymai?.length) { const seni = (y.irodymai ?? []).filter((i) => !x.irodymai!.some((j) => j.laukas === i.laukas)); y = { ...y, irodymai: [...x.irodymai, ...seni] }; }
    return x.verdiktas === 'NEATVERTA' ? y : { ...y, patikrinta: x.kada > (y.patikrinta ?? '') ? x.kada : y.patikrinta };
  });
  return { priemones: r, pritaikyta, pasikeite, nera };
}
