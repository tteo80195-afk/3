import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { Menuo, Srautas } from '../variklis/pinigai';
import { eurai } from '../variklis/formatai';

/** Mėnesio viduryje, prieš išmoką, pinigų gali būti mažiau nei gale. */
const maziau = (x: Menuo) => (x.dugnas < Math.min(x.likutis, 0) - 0.5 ? `prieš išmoką ${eurai(x.dugnas)}` : '');

/** Kiek savų pinigų lieka kiekvieno mėnesio gale. Žemiau nulio – pinigų trūksta. */
export function SrautoGrafikas({ s, menesis, nuo, antraste = 'Jūsų pinigai mėnesio gale' }: { s: Pick<Srautas, 'menesiai'>; /** Kalendoriaus mėnuo vietoj eilės numerio: trumpai ašiai ir pilnai. */ menesis?: (men: number) => [string, string]; antraste?: string; /** Nuo ko skaičiuojami mėnesiai, jei ne nuo paraiškos. */ nuo?: string }) {
  const id = useId();
  const [rodo, setRodo] = useState<number | null>(null);
  // Piešiame tikru pločiu, kad telefone skaičiai liktų įskaitomi.
  const vieta = useRef<HTMLElement>(null); const [W, setW] = useState(320);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => { const w = Math.round(e!.contentRect.width); if (w > 0) setW(w); });
    if (vieta.current) o.observe(vieta.current);
    return () => o.disconnect();
  }, []);
  const m = s.menesiai;
  const H = 250; const kaire = 8; const virsus = 26; const apacia = 28;
  const max = Math.max(0, ...m.map((x) => x.likutis)); const min = Math.min(0, ...m.map((x) => x.likutis));
  const mastelis = (H - virsus - apacia - (min < 0 ? 18 : 0)) / (max - min || 1);
  const y = (v: number) => virsus + (max - v) * mastelis;
  const plotis = (W - kaire * 2) / m.length; const bw = Math.min(40, plotis - 4);
  const nulis = y(0); const kas = Math.max(1, Math.ceil(m.length * (menesis ? 34 : 18) / W)); const vardas = (n: number) => menesis?.(n)[1] ?? `${n} mėn.`;
  const zemiausias = m.reduce((a, b) => (b.likutis < a.likutis ? b : a));
  const paskutinis = m.at(-1)!;
  const etiketes = new Set([0, zemiausias.men, paskutinis.men]);
  const r = rodo === null ? null : m[rodo]!;
  return (
    <figure class="grafikas" ref={vieta}>
      <figcaption id={id}>{antraste}{min < 0 && <span class="legenda"><i class="g-gerai" /> yra <i class="g-truksta" /> trūksta</span>}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-labelledby={id} onMouseLeave={() => setRodo(null)}>
        <line x1={kaire} x2={W - kaire} y1={nulis} y2={nulis} class="g-nulis" />
        {m.map((x) => {
          const cx = kaire + plotis * (x.men + 0.5); const auksti = Math.max(2, Math.abs(x.likutis) * mastelis);
          const neig = x.likutis < 0; const k = Math.min(4, auksti / 2);
          const d = neig
            ? `M${cx - bw / 2} ${nulis}h${bw}v${auksti - k}q0 ${k} ${-k} ${k}h${-(bw - 2 * k)}q${-k} 0 ${-k} ${-k}z`
            : `M${cx - bw / 2} ${nulis}h${bw}v${-(auksti - k)}q0 ${-k} ${-k} ${-k}h${-(bw - 2 * k)}q${-k} 0 ${-k} ${k}z`;
          return (
            <g key={x.men}>
              {x.likutis !== 0 && <path d={d} class={neig ? 'g-truksta' : 'g-gerai'} />}
              {etiketes.has(x.men) && <text x={cx} y={neig && x.men === paskutinis.men && plotis < 90 && x.men !== zemiausias.men && (m[x.men - 1]?.likutis ?? 0) < x.likutis ? nulis - 8 : neig ? nulis + auksti + 18 : nulis - auksti - 8} class="g-suma" text-anchor={x.men === 0 && plotis < 90 ? 'start' : x.men === paskutinis.men && plotis < 90 ? 'end' : 'middle'} dx={x.men === 0 && plotis < 90 ? -bw / 2 : x.men === paskutinis.men && plotis < 90 ? bw / 2 : 0}>{eurai(x.likutis)}</text>}
              {x.men % kas === 0 && <text x={cx} y={H - 6} class="g-men" text-anchor="middle">{menesis ? menesis(x.men)[0] : x.men}</text>}
              <rect x={cx - plotis / 2} y={0} width={plotis} height={H} fill="transparent" onMouseEnter={() => setRodo(x.men)} onClick={() => setRodo(x.men)} />
            </g>
          );
        })}
      </svg>
      <p class="g-paaiskinimas" aria-live="polite">{r ? <><b>{vardas(r.men)}{menesis && '.'}</b> Lieka {eurai(r.likutis)}{r.islaidos > 0 && `, sumokate ${eurai(r.islaidos)}`}{r.iplaukos > 0 && `, gaunate ${eurai(r.iplaukos)}`}.{maziau(r) && ` Mėnesio eigoje, ${maziau(r)}.`} {r.ivykiai.join('. ')}</> : menesis ? 'Palieskite stulpelį ir pamatysite, kas tą mėnesį vyksta.' : `${nuo ?? 'Mėnesiai nuo paraiškos pateikimo.'} Palieskite stulpelį.`}</p>
      <details>
        <summary>Visi mėnesiai lentelėje</summary>
        <div class="slenka" tabIndex={0} role="region" aria-label="Pinigų lentelė"><table>
          <thead><tr><th>Mėn.</th><th>Kas vyksta</th><th>Pokytis</th><th>Mėnesio gale</th></tr></thead>
          <tbody>{m.map((x) => <tr key={x.men}><td>{menesis ? <>{menesis(x.men)[0]}<span class="tik-skaitytuvui"> ({vardas(x.men)})</span></> : x.men}</td><td>{[...x.ivykiai, maziau(x)].filter(Boolean).join('; ') || '–'}</td><td>{x.islaidos > 0 && <div>−{eurai(x.islaidos)}</div>}{x.iplaukos > 0 && <div>+{eurai(x.iplaukos)}</div>}{!x.islaidos && !x.iplaukos && '–'}</td><td class={x.likutis < 0 ? 'klaida' : ''}>{eurai(x.likutis)}</td></tr>)}</tbody>
        </table></div>
      </details>
    </figure>
  );
}
