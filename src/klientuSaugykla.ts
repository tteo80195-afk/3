import { useEffect, useState } from 'preact/hooks';
import { valykProfili } from './saugykla';
import type { Klientas, Nesuprasta } from './variklis/klientai';
import { KLAUSIMAI } from './variklis/klausimai';

/** Klientų sąrašas laikomas atskirai nuo žmogaus paties atsakymų ir taip pat tik šioje naršyklėje. */
export interface KlientuBukle { v: 1; klientai: Klientas[]; /** `klientas|priemonė` → kada pasiūlyta. */ pasiulyta: Record<string, string>; /** `klientas|priemonė` → pildoma savivaldybės forma (be asmens kodo ir sąskaitos). */ formos: Record<string, unknown>; /** `klientas|` → buhalterės pataisytas laiškas. */ laiskai: Record<string, string> }
export const KLIENTU_RAKTAS = 'paramu-radaras-klientai';
const TUSCIA: KlientuBukle = { v: 1, klientai: [], pasiulyta: {}, formos: {}, laiskai: {} };

/** Senesniuose įrašuose šio lauko nėra. */
const nesuprasta = (x: unknown): { nesuprasta?: Nesuprasta } => { const r = Object.entries(x && typeof x === 'object' ? x : {}).filter(([k, t]) => (k === 'projektas' || KLAUSIMAI.some((q) => q.id === k)) && typeof t === 'string' && t.trim()).map(([k, t]) => [k, (t as string).slice(0, 80)]); return r.length ? { nesuprasta: Object.fromEntries(r) as Nesuprasta } : {}; };
export function suderinkKlientus(x: unknown): KlientuBukle {
  const o = x as KlientuBukle | null; if (!o || typeof o !== 'object' || o.v !== 1 || !Array.isArray(o.klientai)) return TUSCIA;
  const klientai = o.klientai.filter((k) => k && typeof k.id === 'string' && typeof k.vardas === 'string').map((k) => ({ id: k.id, vardas: k.vardas, atsakymai: valykProfili(k.atsakymai), projektoSuma: typeof k.projektoSuma === 'number' && k.projektoSuma > 0 ? k.projektoSuma : null, ...nesuprasta(k.nesuprasta) }));
  const pasiulyta = Object.fromEntries(Object.entries(o.pasiulyta && typeof o.pasiulyta === 'object' ? o.pasiulyta : {}).filter(([, d]) => /^\d{4}-\d{2}-\d{2}$/.test(String(d))));
  const yra = new Set(klientai.map((k) => k.id)); const esamu = <T,>(y: Record<string, T> | undefined) => Object.fromEntries(Object.entries(y && typeof y === 'object' ? y : {}).filter(([k]) => yra.has(k.slice(0, k.lastIndexOf('|')))));
  return { v: 1, klientai, pasiulyta, formos: esamu(o.formos), laiskai: Object.fromEntries(Object.entries(esamu(o.laiskai)).filter(([, t]) => typeof t === 'string')) };
}
const skaityk = () => { try { return suderinkKlientus(JSON.parse(localStorage.getItem(KLIENTU_RAKTAS) ?? 'null')); } catch { return TUSCIA; } };
let dabar = skaityk(); const klausytojai = new Set<() => void>(); const pranesk = () => klausytojai.forEach((f) => f());
/** Grąžina `false`, jei naršyklė neleido įrašyti – tada sąrašas dings uždarius puslapį. */
export function keiskKlientus(f: (b: KlientuBukle) => Partial<KlientuBukle>): boolean {
  dabar = { ...dabar, ...f(dabar) }; let gerai = true;
  try { localStorage.setItem(KLIENTU_RAKTAS, JSON.stringify(dabar)); } catch { gerai = false; }
  pranesk(); return gerai;
}
export const gaukKlientus = () => dabar;
export function istrinkKlientus() { dabar = TUSCIA; try { localStorage.removeItem(KLIENTU_RAKTAS); } catch { /* nėra ko trinti */ } pranesk(); }
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KLIENTU_RAKTAS || e.key === null) { dabar = skaityk(); pranesk(); } });
export function useKlientai(): KlientuBukle {
  const [, p] = useState(0);
  useEffect(() => { const f = () => p((n) => n + 1); klausytojai.add(f); return () => { klausytojai.delete(f); }; }, []);
  return dabar;
}
