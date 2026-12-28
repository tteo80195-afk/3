import { useMemo } from 'preact/hooks';
import { useBusena } from '../saugykla';
import { PRIEMONES, visosEilutes } from '../duomenys';
import { Antspaudas, BusenosZyma, DemoZyma, SukciuIspejimas, terminoTekstas } from '../ui/bendri';
import { klausimas } from '../variklis/klausimai';
import { dataZodziais } from '../variklis/datos';

export function PriemonesPuslapis({ id }: { id: string }) {
  const b = useBusena();
  const p = PRIEMONES.find((x) => x.id === id);
  const e = useMemo(() => visosEilutes({ ...b, rodytiDemo: true }).find((x) => x.priemone.id === id), [b, id]);
  if (!p || !e) return <section class="siauras"><h1 tabIndex={-1}>Tokios priemonės nėra</h1><p><a class="mygtukas" href="#/rezultatai">Į rezultatus</a></p></section>;
  const s = e.sprendimas;
  return (
    <article class="priemone">
      <header class="p-virsus">
        <p><a href="#/rezultatai">← Rezultatai</a></p>
        <div class="p-pav"><h1 tabIndex={-1}>{p.pavadinimas}</h1><Antspaudas v={s.verdiktas} didelis /></div>
        <p class="zymos">{p.demo && <DemoZyma />}<BusenosZyma b={e.busena} p={p} /> <span>{terminoTekstas(p, e.busena)}</span></p>
        <p class="ivadas">{p.santrauka}</p>
        {e.busena.pastaba && <p class="pastaba">{e.busena.pastaba}</p>}
      </header>
      <section>
        <h2>Ar tinka</h2>
        <p class="nes">{s.priezastis}</p>
        <ul class="salygos">
          {s.isvados.map((i) => (
            <li key={i.taisykle.id} class={`s-${i.rezultatas}${i.taisykle.rusis === 'privalumas' ? ' privalumas' : ''}`}>
              <b>{i.taisykle.tekstas}{i.taisykle.rusis === 'privalumas' && <small> (privalumas, ne reikalavimas)</small>}</b>
              <span>Jūsų atsakymas: {i.jusu}</span>
              {i.rezultatas === 'ne' && i.taisykle.rusis === 'butina' && <em>{i.taisykle.kaipIstaisyti ?? 'Šios sąlygos pakeisti negalite.'}</em>}
              {i.truksta.length > 0 && <a href={`#/anketa/${i.truksta[0]}`}>Atsakyti: {klausimas(i.truksta[0]!).trumpai.toLowerCase()}</a>}
              {i.taisykle.saltinis && <small>{i.taisykle.saltinis}</small>}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Šaltinis</h2>
        {p.nuoroda
          ? <p><a href={p.nuoroda} target="_blank" rel="noreferrer">Oficialus kvietimas ({p.skelbia})</a>. Tikrinta {p.patikrinta ? dataZodziais(p.patikrinta) : 'nežinia kada'}</p>
          : <p>Oficialios nuorodos neturime. {p.demo ? 'Tai bandomasis įrašas, tokios paramos nėra.' : 'Kol jos nėra, šiuo įrašu nesiremkite.'}</p>}
      </section>
      <SukciuIspejimas />
    </article>
  );
}
