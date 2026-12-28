import type { ComponentChildren } from 'preact';
import { useMemo } from 'preact/hooks';
import { keisk, perjunk, useBukle, useSiandien } from '../saugykla';
import { eilute, PRIEMONES, type Eilute } from '../duomenys';
import { Antspaudas, atsisiusti, DemoZyma, failoVardas, Irodymai, Saltinis, SukciuIspejimas, terminoTekstas, TipoZyma } from '../ui/bendri';
import { atsakymoTekstas, klausimas, papildyk } from '../variklis/klausimai';
import { dataZodziais, valandu } from '../variklis/datos';
import { grafikas, ics, priemonesIvykiai } from '../variklis/kalendorius';
import { dokumentai } from '../variklis/dokumentai';
import { duodaPinigu } from '../variklis/pinigai';
import { Dalinai } from './Rezultatai';
import { sukurkJuodrasti } from './Paraiskos';
import { Skaiciuokle } from './Skaiciuokle';
import type { Laukas } from '../tipai';

export function PriemonesPuslapis({ id }: { id: string }) {
  const b = useBukle(); const siandien = useSiandien();
  const p = PRIEMONES.find((x) => x.id === id);
  const e = useMemo(() => p && eilute(p, b, siandien), [b, p, siandien]);
  if (!p || !e) return <section class="siauras"><h1 tabIndex={-1}>Tokios galimybės nėra</h1><p>Gal ji pašalinta iš sąrašo.</p><p><a class="mygtukas" href="#/rezultatai">Į rezultatus</a></p></section>;
  const v = e.v; const itraukta = b.planas.includes(p.id);
  const rizikos = p.atmetimo_rizika ? [p.atmetimo_rizika].flat() : [];
  return (
    <article class="priemone">
      <header class="p-virsus">
        <p><a href="#/rezultatai">Visi rezultatai</a></p>
        <div class="p-pav"><h1 tabIndex={-1}>{p.pavadinimas}</h1>{e.grupe === 'nepatikrinta' ? <span class="antspaudas didelis a-laukti">Nepatikrinta</span> : <Antspaudas v={v.verdiktas} didelis />}</div>
        <p class="zymos">{p.demo && <DemoZyma />}<TipoZyma p={p} /><span>{terminoTekstas(p, v, siandien)}</span></p>
        <p>Skelbia: {p.skelbia}{p.suma.tekstas && `. ${p.suma.tekstas}`}</p>
        {e.grupe === 'nepatikrinta' && <p class="ispejimas">Neturime patikrinto oficialaus šaltinio, todėl nežinome, ar šis kvietimas tikrai vyksta. Prieš ką nors darydami paklauskite skelbėjo.</p>}
        {v.laikas && <p class="pastaba">{v.laikas}</p>}
        <p class="mygtukai"><button type="button" class="mygtukas" aria-pressed={itraukta} onClick={() => perjunk('planas', p.id)}>{itraukta ? 'Plane ✓' : 'Į mano planą'}</button>{duodaPinigu(p) && v.verdiktas !== 'netinka' && <button type="button" class="mygtukas antras" onClick={() => sukurkJuodrasti(p.id)}>Rengti paraiškos juodraštį</button>}{itraukta && <a href="#/planas">Atidaryti planą</a>}</p>
      </header>
      <section>
        <h2>{v.verdiktas === 'netinka' ? 'Kodėl netinka' : v.verdiktas === 'patikslink' ? 'Ką jau žinome ir ko trūksta' : e.grupe === 'nepatikrinta' ? 'Kurias sąlygas atitiktumėte' : 'Kodėl tinka'}</h2>
        <Salygos e={e} />
        <Dalinai p={p} />
        {p.rankines_salygos.length > 0 && <><h3>Pasitikrinkite patys</h3><p>Šių sąlygų pagal jūsų atsakymus patikrinti negalime.</p><ul>{p.rankines_salygos.map((r) => <li key={r}>{r}</li>)}</ul></>}
        {rizikos.length > 0 && <><h3>Dėl ko dažniausiai atmeta</h3>{rizikos.map((r) => <p key={r}>{r}</p>)}</>}
      </section>
      {duodaPinigu(p) && <section><h2>Pinigai: kiek duotų ir kada grįš</h2><Skaiciuokle p={p} /></section>}
      <Darbai e={e} siandien={siandien} />
      <Ivertis e={e} />
      <section><h2>Šaltinis</h2>{!!p.irodymai?.length && <p>Taip parašyta oficialiame puslapyje:</p>}<Irodymai p={p} /><Saltinis p={p} siandien={siandien} /></section>
      <SukciuIspejimas />
    </article>
  );
}

function Salygos({ e }: { e: Eilute }) {
  const b = useBukle(); const a = papildyk(b.atsakymai);
  if (!e.v.isvados.length) return <p>Šaltinyje nėra sąlygų, kurias galėtume patikrinti patys. Žiūrėkite sąrašą žemiau.</p>;
  return (
    <ul class="salygos">
      {e.v.isvados.map((i) => {
        const l: Laukas = i.salyga.laukas; const minksta = i.salyga.jei_ne === 'ispeja'; const kl = l === 'regionas' ? 'savivaldybe' : l;
        return (
          <li key={i.salyga.tekstas} class={`s-${i.rezultatas}${minksta ? ' minksta' : ''}`}>
            <b>{i.salyga.tekstas}{minksta && <small> (pageidavimas, ne reikalavimas)</small>}</b>
            <span>{klausimas(kl).trumpai}: {atsakymoTekstas(kl, a, b.nezinau)} <a href={kl === 'formos' ? '#/' : `#/anketa/${kl}`}>{i.rezultatas === 'NEZINOMA' ? 'Atsakyti' : 'Keisti'}</a></span>
            {i.pastaba && <small>{i.pastaba}</small>}
          </li>
        );
      })}
    </ul>
  );
}

function DarboEilute({ r, children }: { r: string; children: ComponentChildren }) {
  const b = useBukle();
  return <li><label class="zymimas"><input type="checkbox" checked={b.atlikta.includes(r)} onChange={() => perjunk('atlikta', r)} /><span>{children}</span></label></li>;
}

function Darbai({ e, siandien }: { e: Eilute; siandien: string }) {
  const b = useBukle(); const { p } = e;
  const g = grafikas(p, siandien); const iv = priemonesIvykiai(p, siandien, true);
  const dok = dokumentai(p, papildyk(b.atsakymai));
  const turi = dok.filter((d) => b.turimiDokumentai.includes(d.id)).length;
  return (
    <>
      <section>
        <h2>Ką daryti pirmą dieną</h2>
        {p.pirma_diena.length ? <ol class="zymimi">{p.pirma_diena.map((d, i) => <DarboEilute key={d} r={`${p.id}:d${i}`}>{d}</DarboEilute>)}</ol> : <p>Žingsnių dar neturime. Pradėkite nuo kvietimo aprašo šaltinyje.</p>}
        {g.length > 0 && (
          <>
            <h3>Toliau iki termino</h3>
            <ol class="zymimi">{g.map((d) => <DarboEilute key={d.id} r={`${p.id}:${d.id}`}><b>{dataZodziais(d.data)}</b> {d.tekstas}</DarboEilute>)}</ol>
            <p>Datas paskaičiavome nuo termino atgal, su kelių dienų atsarga.</p>
          </>
        )}
        {iv.length > 0 && <p><button type="button" class="mygtukas antras" onClick={() => atsisiusti(ics(iv, new Date()), `${failoVardas(p.pavadinimas)}.ics`, 'text/calendar;charset=utf-8')}>Įsidėti datas į kalendorių (.ics)</button></p>}
      </section>
      <section>
        <h2>Dokumentai: turite {turi} iš {dok.length}</h2>
        <p>Tai dažniausiai prašomi dokumentai. Tikslus sąrašas yra kvietimo apraše.</p>
        <ul class="zymimi">
          {dok.map((d) => (
            <li key={d.id}><label class="zymimas"><input type="checkbox" checked={b.turimiDokumentai.includes(d.id)} onChange={() => perjunk('turimiDokumentai', d.id)} /><span><b>{d.pavadinimas}</b><small>{d.kur}</small></span></label></li>
          ))}
        </ul>
        {!!p.dokumentai?.length && <><h3>Šis kvietimas prašo</h3><ul class="zymimi">{p.dokumentai.map((d) => <DarboEilute key={d} r={`${p.id}:dok:${d}`}>{d}</DarboEilute>)}</ul></>}
        {p.kontaktai && <p>Pasiteirauti: {p.kontaktai}</p>}
      </section>
    </>
  );
}

function Ivertis({ e }: { e: Eilute }) {
  const b = useBukle(); const { tikimybe: t, valandos: w } = e;
  return (
    <section>
      <h2>Kiek darbo ir kokia tikimybė</h2>
      <p>Tai mūsų įvertis, ne skelbėjo statistika. Žemiau matote, iš ko jis sudėtas.</p>
      <div class="laukas patirtis">
        <span class="etikete" id="pat">Ar esate teikę paraišką paramai?</span>
        <div class="segmentai" role="group" aria-labelledby="pat">
          {([['pirma', 'Ne, pirmas kartas'], ['teike', 'Taip, bet negavau'], ['gavo', 'Taip, gavau']] as const).map(([id, tx]) => (
            <button type="button" key={id} aria-pressed={b.patirtis === id} onClick={() => keisk(() => ({ patirtis: b.patirtis === id ? null : id }))}>{tx}</button>
          ))}
        </div>
      </div>
      <div class="iverciai">
        <div>
          <h3>Darbas: {w.nuo}–{valandu(w.iki)}</h3>
          <table><tbody>{w.sudetis.map((x) => <tr key={x.tekstas}><td>{x.tekstas}</td><td>{x.nuo}–{x.iki} val.</td></tr>)}</tbody></table>
        </div>
        {t && (
          <div>
            <h3>Tikimybė: {t.lygis}, {t.nuo}–{t.iki} %</h3>
            <table><tbody>{t.sudetis.map((x, i) => <tr key={x.tekstas}><td>{x.tekstas}</td><td>{i ? (x.pokytis > 0 ? '+' : '−') : ''}{Math.abs(x.pokytis)} %</td></tr>)}</tbody></table>
          </div>
        )}
      </div>
    </section>
  );
}
