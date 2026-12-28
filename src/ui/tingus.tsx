import type { ComponentType } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

/**
 * Pirmam vaizdui užtenka pradžios ekrano. Priemonių sąrašas ir kiti ekranai atkeliauja vėliau: iškart po pirmo vaizdo arba kai jų prireikia.
 * Kartą įkeltas dalykas rodomas be jokio laukimo.
 */
interface Tingus<T> { gauk: () => T | null; krauk: () => Promise<T> }
export function tingiai<T>(is: () => Promise<T>): Tingus<T> {
  let x: T | null = null; let p: Promise<T> | null = null;
  return { gauk: () => x, krauk: () => (p ??= is().then((y) => (x = y), (e) => { p = null; throw e; })) };
}
/** Dalykas arba `null`, kol dar keliauja; `klaida` – nepavyko atsisiųsti. */
export function useTingus<T>(t: Tingus<T>): { x: T | null; klaida: boolean } {
  const [, set] = useState(0); const [klaida, setKlaida] = useState(false); const x = t.gauk();
  // Galėjo atkeliauti tarp piešimo ir šios vietos, todėl klausiame `x`, o ne `t.gauk()`.
  useEffect(() => { let gyvas = true; if (!x) t.krauk().then(() => gyvas && set((n) => n + 1), () => gyvas && setKlaida(true)); return () => { gyvas = false; }; }, []);
  return { x, klaida };
}
export const DUOMENYS = tingiai(() => import('../duomenys'));

export function Kraunama({ klaida }: { klaida: boolean }) {
  return klaida ? <section class="siauras"><h1 tabIndex={-1}>Nepavyko įkelti</h1><p>Patikrinkite interneto ryšį. Jūsų atsakymai išliko.</p><p><button type="button" class="mygtukas" onClick={() => location.reload()}>Bandyti iš naujo</button></p></section>
    : <p class="kraunama" role="status">Kraunama…</p>;
}

/** Ekranas atskirame faile. `tyliai` – kol keliauja, nieko nerodome. */
export function tingusEkranas<P extends object>(is: () => Promise<ComponentType<P>>, tyliai = false): ComponentType<P> & { krauk: () => Promise<unknown> } {
  const t = tingiai(async () => ({ C: await is() }));
  function Ekranas(props: P) {
    const { x, klaida } = useTingus(t); const velavo = useRef(!x);
    // Antraštė atsirado vėliau nei pasikeitė adresas, todėl dėmesį į ją perkeliame čia.
    useLayoutEffect(() => { if (x && velavo.current && !tyliai) { velavo.current = false; document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }); } }, [x]);
    return x ? <x.C {...props} /> : tyliai ? null : <Kraunama klaida={klaida} />;
  }
  return Object.assign(Ekranas as ComponentType<P>, { krauk: t.krauk });
}

/** Kai pirmas vaizdas jau matomas, likusius ekranus atsisiunčiame iš anksto – vėliau nebereikia laukti. */
export function isAnksto(visi: (() => Promise<unknown>)[]) {
  const pradek = () => { void visi.reduce<Promise<unknown>>((p, k) => p.then(k).catch(() => undefined), Promise.resolve()); };
  const kai = () => ('requestIdleCallback' in window ? requestIdleCallback(pradek, { timeout: 2500 }) : setTimeout(pradek, 600));
  if (document.readyState === 'complete') kai(); else window.addEventListener('load', kai, { once: true });
}
