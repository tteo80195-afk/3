import { useEffect, useState } from 'preact/hooks';
import type { Forma, Reiksmes } from '../variklis/formos';
import type { Blokas } from '../variklis/docxvaizdas';
import { formosVaizdas } from '../ekranai/Forma';

/** Užpildyta savivaldybės forma tokia, kokia bus faile. Paryškinta tai, ką įrašėme mes. */
export function FormosVaizdas({ f, r, imone, siandien, zyma }: { f: Forma; r: Reiksmes; imone: boolean; siandien: string; zyma?: string }) {
  const [b, setB] = useState<Blokas[] | null>(null); const [klaida, setKlaida] = useState(false); const raktas = JSON.stringify(r);
  useEffect(() => { let gyvas = true; formosVaizdas(f, r, imone, siandien).then((x) => gyvas && setB(x), () => gyvas && setKlaida(true)); return () => { gyvas = false; }; }, [f, raktas, imone, siandien]);
  if (klaida) return <p class="klaida" role="alert">Formos parodyti nepavyko.</p>;
  return <div class="formos-vaizdas" tabIndex={0} role="region" aria-label={`Užpildyta forma: ${f.pav}`}>{zyma && <p class="fv-zyma">{zyma}</p>}{b ? <Blokai b={b} /> : <p role="status">Pildome formą…</p>}</div>;
}
function Blokai({ b }: { b: Blokas[] }) {
  return <>{b.map((x, i) => (x.rusis === 'p'
    ? <p key={i} class={`${x.centre ? 'centre ' : ''}${x.stora ? 'stora' : ''}`}>{x.dalys.map((d, n) => (d.musu ? <mark key={n}>{d.t}</mark> : d.t))}</p>
    : <table key={i}><tbody>{x.eilutes.map((e, n) => <tr key={n}>{e.map((l, m) => <td key={m} colSpan={l.plotis}><Blokai b={l.blokai} /></td>)}</tr>)}</tbody></table>))}</>;
}
