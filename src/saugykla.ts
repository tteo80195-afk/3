import { useEffect, useState } from 'preact/hooks';
import type { Atsakymai, Nezinau } from './tipai';
import type { PinigaiIvestis } from './variklis/pinigai';

/** Visa vartotojo informacija. Lieka tik šioje naršyklėje. */
export interface Busena0 {
  v: 1;
  atsakymai: Atsakymai;
  nezinau: Nezinau;
  turimiDokumentai: string[];
  skaiciuokles: Record<string, Partial<PinigaiIvestis>>;
  /** Pažymėti planuojami darbai: `${priemone}:${darbas}` */
  atlikta: string[];
  rodytiDemo: boolean | null;
  juodrasciai: Record<string, unknown>;
  pirkimai: Record<string, unknown>;
}

const RAKTAS = 'paramu-radaras';
export const TUSCIA: Busena0 = {
  v: 1, atsakymai: {}, nezinau: {}, turimiDokumentai: [], skaiciuokles: {}, atlikta: [], rodytiDemo: null, juodrasciai: {}, pirkimai: {},
};

export let saugojimasVeikia = true;

export function suderinti(x: unknown): Busena0 {
  if (!x || typeof x !== 'object' || (x as Busena0).v !== 1) return TUSCIA;
  const o = x as Record<string, unknown>;
  const b = { ...TUSCIA } as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(TUSCIA)) {
    if (!(k in o)) continue;
    // Priimame tik to paties pavidalo reikšmes – sugadintas įrašas neturi sulaužyti puslapio.
    const tinka = k === 'rodytiDemo' ? o[k] === null || typeof o[k] === 'boolean'
      : Array.isArray(v) ? Array.isArray(o[k]) : typeof v === 'object' ? !!o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) : typeof o[k] === typeof v;
    if (tinka) b[k] = o[k];
  }
  return b as unknown as Busena0;
}

function skaityti(): Busena0 {
  try { return suderinti(JSON.parse(localStorage.getItem(RAKTAS) ?? 'null')); } catch { return TUSCIA; }
}

let dabartine = skaityti();
const klausytojai = new Set<() => void>();
const pranesti = () => klausytojai.forEach((f) => f());

export function keisti(f: (b: Busena0) => Partial<Busena0>) {
  dabartine = { ...dabartine, ...f(dabartine) };
  try { localStorage.setItem(RAKTAS, JSON.stringify(dabartine)); saugojimasVeikia = true; } catch { saugojimasVeikia = false; }
  pranesti();
}
export function istrintiViska() {
  dabartine = TUSCIA;
  try { localStorage.removeItem(RAKTAS); } catch { /* nėra ko trinti */ }
  pranesti();
}
export const gauti = () => dabartine;

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === RAKTAS || e.key === null) { dabartine = skaityti(); pranesti(); } });
}

export function useBusena(): Busena0 {
  const [, perpiesti] = useState(0);
  useEffect(() => {
    const f = () => perpiesti((n) => n + 1);
    klausytojai.add(f);
    return () => { klausytojai.delete(f); };
  }, []);
  return dabartine;
}
