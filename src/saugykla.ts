import { useEffect, useState } from 'preact/hooks';
import type { Laukas, Profilis, Skaicius } from './tipai';
import { KLAUSIMAI, type Nezinau } from './variklis/klausimai';
import { SAVIVALDYBES } from './variklis/savivaldybes';
import type { Patirtis } from './variklis/ivertis';
import { arMatyta, type Matyta } from './variklis/pokyciai';
import { arGauta, type Gauta } from './variklis/deriniai';
import { vilniausData } from './variklis/datos';

/** Visa vartotojo informacija. Lieka tik šioje naršyklėje. */
export interface Bukle {
  v: 2;
  atsakymai: Profilis;
  nezinau: Nezinau;
  /** Kokia tvarka atsakyta – kad anketos klausimai neperšoktų. */
  eile: Laukas[];
  projektoSuma: number | null;
  patirtis: Patirtis | null;
  turimiDokumentai: string[];
  /** Priemonių skaičiuoklių pakeitimai. */
  skaiciuokles: Record<string, Record<string, number>>;
  /** Į „Mano planą“ įtrauktos priemonės. */
  planas: string[];
  /** Pažymėti darbai: `priemonė:darbas`. */
  atlikta: string[];
  juodrasciai: Record<string, unknown>;
  pirkimai: Record<string, unknown>;
  /** Pildomos savivaldybių formos: priemonės id → atsakymai (be asmens kodo ir sąskaitos). */
  formos: Record<string, unknown>;
  /** Ką matė paskutinį kartą – kad grįžus parodytume tik pokyčius. */
  matyta: Matyta | null;
  /** Jau gauta smulkioji (de minimis) pagalba – trejų metų skaitikliui. */
  gauta: Gauta[];
}

const RAKTAS = 'paramu-radaras';
export const TUSCIA: Bukle = {
  v: 2, atsakymai: {}, nezinau: {}, eile: [], projektoSuma: null, patirtis: null, turimiDokumentai: [], skaiciuokles: {}, planas: [], atlikta: [], juodrasciai: {}, pirkimai: {}, formos: {}, matyta: null, gauta: [],
};

export let saugojimasVeikia = true;

const arSkaicius = (x: unknown): x is Skaicius => (typeof x === 'number' && Number.isFinite(x) && x >= 0)
  || (!!x && typeof x === 'object' && typeof (x as { nuo: unknown }).nuo === 'number' && (typeof (x as { iki: unknown }).iki === 'number' || (x as { iki: unknown }).iki === null));

/** Palieka tik žinomus laukus su galimomis reikšmėmis (atsakymai gali ateiti ir iš svetimos nuorodos). */
export function valykProfili(x: unknown): Profilis {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>; const r: Record<string, unknown> = {};
  for (const k of KLAUSIMAI) {
    const v = o[k.id];
    if (v === undefined || v === null) continue;
    const zinomas = (y: unknown) => k.variantai.some((q) => q.reiksme === y);
    if (k.id === 'savivaldybe') { if (SAVIVALDYBES.includes(v as string)) r[k.id] = v; }
    else if (k.tipas === 'skaicius') { if (arSkaicius(v)) r[k.id] = v; }
    else if (k.tipas === 'keli' || k.id === 'formos') { const s = Array.isArray(v) ? v.filter(zinomas) : []; if (s.length) r[k.id] = s; }
    else if (zinomas(v)) r[k.id] = v;
  }
  return r as Profilis;
}

/** Priima tik to paties pavidalo reikšmes – sugadintas įrašas neturi sulaužyti puslapio. */
export function suderink(x: unknown): Bukle {
  if (!x || typeof x !== 'object' || (x as Bukle).v !== 2) return TUSCIA;
  const o = x as Record<string, unknown>; const b: Record<string, unknown> = { ...TUSCIA };
  for (const [k, v] of Object.entries(TUSCIA)) {
    const n = o[k];
    const ok = k === 'projektoSuma' ? n === null || (typeof n === 'number' && n > 0)
      : k === 'gauta' ? Array.isArray(n) && n.every(arGauta)
      : k === 'matyta' ? n === null || arMatyta(n)
      : k === 'patirtis' ? n === null || ['pirma', 'teike', 'gavo'].includes(n as string)
        : Array.isArray(v) ? Array.isArray(n) && n.every((y) => typeof y === 'string')
          : typeof v === 'object' ? !!n && typeof n === 'object' && !Array.isArray(n) : n === v;
    if (ok) b[k] = n;
  }
  b.atsakymai = valykProfili(b.atsakymai);
  const zinomi = new Set<string>(KLAUSIMAI.map((k) => k.id));
  b.eile = (b.eile as string[]).filter((l) => zinomi.has(l));
  return b as unknown as Bukle;
}

function skaityk(): Bukle {
  try { return suderink(JSON.parse(localStorage.getItem(RAKTAS) ?? 'null')); } catch { return TUSCIA; }
}
let dabartine = skaityk();
const klausytojai = new Set<() => void>();
const pranesk = () => klausytojai.forEach((f) => f());

export function keisk(f: (b: Bukle) => Partial<Bukle>) {
  dabartine = { ...dabartine, ...f(dabartine) };
  try { localStorage.setItem(RAKTAS, JSON.stringify(dabartine)); saugojimasVeikia = true; } catch { saugojimasVeikia = false; }
  pranesk();
}
export function istrinkViska() {
  dabartine = TUSCIA;
  try { localStorage.removeItem(RAKTAS); } catch { /* nėra ko trinti */ }
  pranesk();
}
export const gauk = () => dabartine;

export function atsakyk(l: Laukas, v: unknown) {
  keisk((b) => {
    const nezinau = { ...b.nezinau }; const atsakymai = { ...b.atsakymai } as Record<string, unknown>;
    delete nezinau[l]; delete atsakymai[l];
    if (v === null) nezinau[l] = true; else if (v !== undefined) atsakymai[l] = v;
    return { atsakymai, nezinau, eile: v === undefined ? b.eile.filter((x) => x !== l) : b.eile.includes(l) ? b.eile : [...b.eile, l] };
  });
}
export const perjunk = (laukas: 'turimiDokumentai' | 'planas' | 'atlikta', id: string) =>
  keisk((b) => ({ [laukas]: b[laukas].includes(id) ? b[laukas].filter((x) => x !== id) : [...b[laukas], id] }));

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === RAKTAS || e.key === null) { dabartine = skaityk(); pranesk(); } });
}

export function useBukle(): Bukle {
  const [, perpiesk] = useState(0);
  useEffect(() => {
    const f = () => perpiesk((n) => n + 1);
    klausytojai.add(f);
    return () => { klausytojai.delete(f); };
  }, []);
  return dabartine;
}

/** Šiandiena Vilniuje; persiskaičiuoja grįžus į puslapį, tad palikta atidaryta kortelė nemeluoja. */
export function useSiandien(): string {
  const [d, set] = useState(() => vilniausData(new Date()));
  useEffect(() => {
    const f = () => set(vilniausData(new Date()));
    const t = setInterval(f, 60_000);
    document.addEventListener('visibilitychange', f);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); };
  }, []);
  return d;
}

/* ---------- Nuoroda su atsakymais ---------- */

/** Atsakymai nuorodoje po „#“ – naršyklė šios dalies serveriui nesiunčia. */
export function koduok(b: Bukle): string {
  const j = JSON.stringify({ a: b.atsakymai, n: Object.keys(b.nezinau), e: b.eile, s: b.projektoSuma, t: b.patirtis, d: b.turimiDokumentai, p: b.planas });
  let s = ''; for (const x of new TextEncoder().encode(j)) s += String.fromCharCode(x);
  return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
export function iskoduok(t: string): Partial<Bukle> | null {
  try {
    const s = atob(t.replaceAll('-', '+').replaceAll('_', '/'));
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0))));
    const b = suderink({ v: 2, atsakymai: o.a, nezinau: Object.fromEntries((o.n ?? []).map((l: string) => [l, true])), eile: o.e, projektoSuma: o.s, patirtis: o.t, turimiDokumentai: o.d, planas: o.p });
    if (![Object.keys(b.atsakymai), Object.keys(b.nezinau), b.turimiDokumentai, b.planas].some((x) => x.length) && b.projektoSuma === null) return null;
    const { atsakymai, nezinau, eile, projektoSuma, patirtis, turimiDokumentai, planas } = b;
    return { atsakymai, nezinau, eile, projektoSuma, patirtis, turimiDokumentai, planas };
  } catch { return null; }
}
