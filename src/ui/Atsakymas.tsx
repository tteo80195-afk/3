import { useState } from 'preact/hooks';
import type { Skaicius } from '../tipai';
import { pasirinkta, type Klausimas } from '../variklis/klausimai';
import { ieskokSavivaldybes } from '../variklis/savivaldybes';
import { SkaiciausLaukas } from './bendri';

/** Atsakymo pasirinkimas: naudojamas ir anketoje, ir prie konkrečios priemonės. `rinktis` – galutinis pasirinkimas. */
export function Atsakymas({ k, reiksme, rinktis, zymeti, etikete, tikTiksliai }: {
  k: Klausimas; reiksme: unknown; rinktis: (v: unknown) => void;
  /** Keli pasirinkimai: pažymėti neišeinant iš klausimo. */
  zymeti?: (v: unknown) => void;
  etikete: string; tikTiksliai?: boolean;
}) {
  if (k.tipas === 'savivaldybe') return <SavivaldybesPaieska reiksme={reiksme as string | undefined} rinktis={rinktis} />;
  if (k.tipas === 'keli') {
    const s = (reiksme as string[] | undefined) ?? [];
    return (
      <div class="variantai" role="group" aria-label={etikete}>
        {k.variantai.map((v) => (
          <label key={String(v.reiksme)} class="variantas">
            <input type="checkbox" checked={s.includes(v.reiksme as string)} onChange={(e) => {
              const n = e.currentTarget.checked ? [...s, v.reiksme] : s.filter((x) => x !== v.reiksme);
              zymeti?.(n.length ? n : undefined);
            }} />
            <b>{v.tekstas}</b>
          </label>
        ))}
      </div>
    );
  }
  if (k.tipas === 'skaicius') return <SkaiciausAtsakymas k={k} reiksme={reiksme as Skaicius | undefined} rinktis={rinktis} etikete={etikete} tikTiksliai={tikTiksliai} />;
  return (
    <div class="variantai" role="group" aria-label={etikete}>
      {k.variantai.map((v) => {
        const r = k.id === 'formos' ? [v.reiksme] : v.reiksme;
        return (
          <button type="button" key={String(v.reiksme)} class="variantas" aria-pressed={pasirinkta({ ...v, reiksme: r }, reiksme)} onClick={() => rinktis(r)}>
            <b>{v.tekstas}</b>{v.paaiskinimas && <small>{v.paaiskinimas}</small>}
          </button>
        );
      })}
    </div>
  );
}

function SkaiciausAtsakymas({ k, reiksme, rinktis, etikete, tikTiksliai }: { k: Klausimas; reiksme?: Skaicius; rinktis: (v: unknown) => void; etikete: string; tikTiksliai?: boolean }) {
  const [t, setT] = useState<number | undefined>(typeof reiksme === 'number' ? reiksme : undefined);
  const [klaida, setKlaida] = useState(false);
  return (
    <>
      {!tikTiksliai && (
        <div class="variantai skaiciu" role="group" aria-label={etikete}>
          {k.variantai.map((v) => <button type="button" key={v.tekstas} class="variantas" aria-pressed={pasirinkta(v, reiksme)} onClick={() => rinktis(v.reiksme)}><b>{v.tekstas}</b></button>)}
        </div>
      )}
      <form class="tikslus" onSubmit={(e) => { e.preventDefault(); if (t === undefined) setKlaida(true); else rinktis(t); }}>
        <SkaiciausLaukas etikete={tikTiksliai ? 'Įrašykite tiksliai' : 'Arba įrašykite tiksliai'} vienetas={k.vienetas} max={k.max} reiksme={t} keisti={(n) => { setT(n); setKlaida(false); }} />
        <button class="mygtukas antras">Išsaugoti</button>
      </form>
      {klaida && <p class="klaida" role="alert">Įrašykite skaičių.</p>}
    </>
  );
}

const DAZNOS = ['Vilniaus m.', 'Kauno m.', 'Klaipėdos m.', 'Šiaulių m.', 'Panevėžio m.', 'Alytaus m.'];
function SavivaldybesPaieska({ reiksme, rinktis }: { reiksme?: string; rinktis: (v: string) => void }) {
  const [q, setQ] = useState('');
  const imti = (s: string) => { setQ(''); rinktis(s); };
  const rasta = q.trim() ? ieskokSavivaldybes(q).slice(0, 8) : [...new Set([...(reiksme ? [reiksme] : []), ...DAZNOS])];
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (q.trim() && rasta[0]) imti(rasta[0]); }}>
      <div class="laukas">
        <label for="sav">Įrašykite savivaldybės pradžią</label>
        <input id="sav" type="search" autocomplete="off" enterKeyHint="done" placeholder="pvz., ukmer" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
      </div>
      <div class="variantai skaiciu" role="group" aria-label="Savivaldybės">
        {rasta.map((s) => <button type="button" key={s} class="variantas" aria-pressed={s === reiksme} onClick={() => imti(s)}><b>{s}</b></button>)}
      </div>
      <p role="status" class={rasta.length ? 'tik-skaitytuvui' : ''}>{rasta.length ? `Rasta: ${rasta.length}` : 'Tokios savivaldybės nėra. Pabandykite trumpiau, pvz., „ute“.'}</p>
    </form>
  );
}
