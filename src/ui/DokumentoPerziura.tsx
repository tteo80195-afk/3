import type { Blokas, Dokumentas0 } from '../variklis/dokumentas';

export function Blokai({ b }: { b: Blokas[] }) {
  return (
    <>
      {b.map((x, i) => {
        if (x.t === 'h') return <h3 key={i}>{x.tekstas}</h3>;
        if (x.t === 'p') return <p key={i}>{x.tekstas}</p>;
        if (x.t === 'truksta') return <p key={i}><mark>[Papildyti: {x.tekstas}]</mark></p>;
        if (x.t === 'sarasas') return <ul key={i}>{x.eilutes.map((e) => <li key={e}>{e}</li>)}</ul>;
        const kl = (n: number) => (x.desineje.includes(n) ? 'des' : '');
        return (
          <div class="slenka" key={i} tabIndex={0} role="region" aria-label={`Lentelė: ${x.antraste.join(', ')}`}><table class="dok-lentele">
            <thead><tr>{x.antraste.map((t, n) => <th key={n} class={kl(n)}>{t}</th>)}</tr></thead>
            <tbody>{x.eilutes.map((e, k) => <tr key={k}>{e.map((t, n) => <td key={n} class={kl(n)}>{t}</td>)}</tr>)}</tbody>
            {x.suma && <tfoot><tr>{x.suma.map((t, n) => <td key={n} class={kl(n)}>{t}</td>)}</tr></tfoot>}
          </table></div>
        );
      })}
    </>
  );
}

export function DokumentoPerziura({ d }: { d: Dokumentas0 }) {
  return <div class="popierius"><h2>{d.pavadinimas}</h2>{d.paantraste.map((t) => <p key={t} class="blankus">{t}</p>)}<Blokai b={d.blokai} /></div>;
}
