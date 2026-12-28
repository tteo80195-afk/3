import type { ComponentChildren } from 'preact';
import { useEffect, useId, useState } from 'preact/hooks';
import type { Verdiktas } from '../variklis/taisykles';
import type { BusenosIsvada } from '../variklis/busena';
import type { Priemone } from '../tipai';
import { dataZodziais, dienu } from '../variklis/datos';

export function useKelias(): string[] {
  const imti = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [k, set] = useState(imti);
  useEffect(() => {
    const f = () => { set(imti()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return k;
}
export const eiti = (k: string) => { location.hash = `#/${k}`; };

export const VERDIKTAI: Record<Verdiktas, string> = { tinka: 'Tinka', truksta: 'Gali tikti', kolkas: 'Kol kas ne', netinka: 'Netinka' };

export function Antspaudas({ v, didelis }: { v: Verdiktas; didelis?: boolean }) {
  return <span class={`antspaudas a-${v}${didelis ? ' didelis' : ''}`}>{VERDIKTAI[v]}</span>;
}

export function DemoZyma() {
  return <span class="demo">DEMO – tikros paramos nėra</span>;
}

export function BusenosZyma({ b, p }: { b: BusenosIsvada; p: Priemone }) {
  const pav = { atvira: 'Atvira', planuojama: 'Planuojama', uzdaryta: 'Uždaryta', nepatikrinta: 'Nepatikrinta' }[b.busena];
  return <span class={`busena b-${b.busena}`}>{p.demo && b.busena !== 'uzdaryta' ? `${pav} (bandomoji)` : pav}</span>;
}

export function terminoTekstas(p: Priemone, b: BusenosIsvada): string {
  const { tipas, pradzia, pabaiga } = p.terminas;
  if (tipas === 'nezinomas') return 'Terminas nežinomas';
  if (b.busena === 'planuojama' && pradzia) return `Nuo ${dataZodziais(pradzia)}`;
  if (!pabaiga) return tipas === 'testinis' ? 'Priimama nuolat' : 'Terminas nežinomas';
  if (b.busena === 'uzdaryta') return `Baigėsi ${dataZodziais(pabaiga)}`;
  if (b.likoDienu === 0) return `Baigiasi šiandien${pabaiga.length > 10 ? `, ${pabaiga.slice(11)} val.` : ''}`;
  return `Iki ${dataZodziais(pabaiga)}${b.likoDienu !== null ? ` (liko ${dienu(b.likoDienu)})` : ''}`;
}

/** „12 500,50“ → 12500.5; tuščia ar klaidinga – null */
export function skaitytiSkaiciu(t: string): number | null {
  const s = t.replace(/[\s\u00a0€%]/g, '').replace(',', '.');
  if (!s || !/^\d*\.?\d*$/.test(s) || s === '.') return null;
  return Number(s);
}
export const rasytiSkaiciu = (n: number) => n.toLocaleString('lt-LT', { maximumFractionDigits: 2 });

export function SkaiciausLaukas(props: {
  etikete: ComponentChildren; reiksme: number | undefined; keisti: (n: number | undefined) => void;
  vienetas?: string; max?: number; pagalba?: ComponentChildren; slepti?: boolean; vietoj?: string; autoFocus?: boolean;
}) {
  const id = useId();
  const [t, setT] = useState(props.reiksme === undefined ? '' : rasytiSkaiciu(props.reiksme));
  const [aktyvus, setAktyvus] = useState(false);
  useEffect(() => { if (!aktyvus) setT(props.reiksme === undefined ? '' : rasytiSkaiciu(props.reiksme)); }, [props.reiksme, aktyvus]);
  const sk = skaitytiSkaiciu(t);
  const klaida = t.trim() && sk === null ? 'Įrašykite skaičių, pvz., 2500' : sk !== null && props.max !== undefined && sk > props.max ? `Daugiausia ${rasytiSkaiciu(props.max)}` : '';
  return (
    <div class="laukas">
      <label for={id} class={props.slepti ? 'tik-skaitytuvui' : ''}>{props.etikete}</label>
      <div class="su-vienetu">
        <input
          id={id} type="text" inputMode="decimal" autocomplete="off" value={t} placeholder={props.vietoj}
          aria-invalid={!!klaida} aria-describedby={klaida || props.pagalba ? `${id}-p` : undefined}
          onFocus={() => setAktyvus(true)}
          onBlur={() => setAktyvus(false)}
          onInput={(e) => {
            const v = e.currentTarget.value; setT(v);
            const n = skaitytiSkaiciu(v);
            if (!v.trim()) props.keisti(undefined);
            else if (n !== null && (props.max === undefined || n <= props.max)) props.keisti(n);
          }}
        />
        {props.vienetas && <span aria-hidden="true">{props.vienetas}</span>}
      </div>
      {(klaida || props.pagalba) && <small id={`${id}-p`} class={klaida ? 'klaida' : ''}>{klaida || props.pagalba}</small>}
    </div>
  );
}

export function TekstoLaukas(props: {
  etikete: ComponentChildren; reiksme: string; keisti: (t: string) => void; pagalba?: ComponentChildren; eilutes?: number; vietoj?: string; data?: boolean;
}) {
  const id = useId();
  const bendra = {
    id, value: props.reiksme, placeholder: props.vietoj, 'aria-describedby': props.pagalba ? `${id}-p` : undefined,
    onInput: (e: { currentTarget: { value: string } }) => props.keisti(e.currentTarget.value),
  };
  return (
    <div class="laukas">
      <label for={id}>{props.etikete}</label>
      {props.eilutes ? <textarea rows={props.eilutes} {...bendra} /> : <input type={(props.data ? 'date' : 'text') as 'text'} {...bendra} />}
      {props.pagalba && <small id={`${id}-p`}>{props.pagalba}</small>}
    </div>
  );
}

export function SukciuIspejimas({ trumpas }: { trumpas?: boolean }) {
  return (
    <aside class="ispejimas">
      <strong>Niekas negali garantuoti paramos.</strong>{' '}
      {trumpas
        ? <>Jei kas nors žada „100 %“ arba prašo pinigų už „vietą eilėje“, tai apgavystė. <a href="#/apsauga">Kaip atpažinti</a></>
        : <>Sprendimą priima tik skelbėjas. Šis puslapis padeda pasirengti, bet nieko nepažada.</>}
    </aside>
  );
}

export function atsisiusti(turinys: Blob | string, vardas: string, tipas = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(typeof turinys === 'string' ? new Blob([turinys], { type: tipas }) : turinys);
  const a = document.createElement('a');
  a.href = url; a.download = vardas;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
/** Failo vardas be lietuviškų raidžių ir tarpų. */
export const failoVardas = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'failas';
