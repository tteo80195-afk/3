import { useEffect, useMemo, useState } from 'preact/hooks';
import { gauk, keisk, koduok, iskoduok, perjunk, useBukle, useSiandien } from '../saugykla';
import { eilutes, nebespesTekstas, type Eilute } from '../duomenys';
import { ics, priemonesIvykiai, grafikas } from '../variklis/kalendorius';
import { dataZodziais } from '../variklis/datos';
import { beTasko, eurai, euruTarpas } from '../variklis/formatai';
import { reikalingi } from '../variklis/dokumentai';
import { papildyk } from '../variklis/klausimai';
import { kasPirma, pirmaDiena } from '../variklis/eiga';
import { atsisiusti, pavadinimas, Skelbia, sumosTekstas, terminoTekstas, TIPU_PAV } from '../ui/bendri';

export function ManoPlanas() {
  const b = useBukle(); const siandien = useSiandien();
  const [zinute, setZinute] = useState('');
  const eil = useMemo(() => eilutes(b, siandien), [b, siandien]);
  const mano = b.planas.map((id) => eil.find((e) => e.p.id === id)).filter((e): e is Eilute => !!e);
  const siulomos = eil.filter((e) => (e.grupe === 'gali_dabar' || e.grupe === 'ruoskis') && !b.planas.includes(e.p.id)).slice(0, 5);
  const iv = mano.flatMap((e) => priemonesIvykiai(e.p, siandien, !nebespesTekstas(e)));
  const dok = [...new Map(mano.flatMap((e) => reikalingi(e.p, papildyk(b.atsakymai)).map((d) => ({ ...d, skelbia: e.p.skelbia }))).map((d) => [d.id, d])).values()];
  // Tą patį dokumentą prašo keli skelbėjai, kiekvienas savo formos: parašome, kuriam.
  const kartojasi = (d: { pavadinimas: string }) => dok.filter((x) => x.pavadinimas === d.pavadinimas).length > 1;
  const nuoroda = `${location.href.split('#')[0]}#/atidaryti/${koduok(b)}`;

  return (
    <article class="planas">
      <header>
        <h1 tabIndex={-1}>Mano planas</h1>
        <p class="tik-spausdinant">Paramų radaras, {dataZodziais(siandien)} Sprendimą priima tik skelbėjas – niekas negali garantuoti paramos.</p>
        {!mano.length && <p class="ivadas">Kol kas planas tuščias. Įtraukite galimybes, kurių sieksite, ir gausite vieną lapą su žingsniais, dokumentais ir datomis.</p>}
      </header>
      {mano.length > 0 && (
        <p class="mygtukai nespausdinti">
          <button type="button" class="mygtukas" onClick={() => window.print()}>Spausdinti arba išsaugoti PDF</button>
          {iv.length > 0 && <button type="button" class="mygtukas antras" onClick={() => atsisiusti(ics(iv, new Date()), 'mano-planas.ics', 'text/calendar;charset=utf-8')}>Datos kalendoriui (.ics)</button>}
        </p>
      )}
      {mano.length > 0 && <p class="nespausdinti nuorodos"><a href="#/pinigai">Kada išleisite ir kada grįš pinigai</a> <a href="#/deriniai">Ar šias galimybes galima imti kartu</a></p>}
      {mano.map((e) => <PlanoDalis key={e.p.id} e={e} siandien={siandien} />)}
      {dok.length > 0 && (
        <section class="pl-dok">
          <h2>Dokumentai</h2>
          <ul class="zymimi">{dok.map((d) => <li key={d.id}><label class="zymimas"><input type="checkbox" checked={b.turimiDokumentai.includes(d.id) || b.atlikta.includes(d.id)} onChange={() => perjunk(d.id.includes(':dok:') ? 'atlikta' : 'turimiDokumentai', d.id)} /><span>{d.pavadinimas}{kartojasi(d) && ` (${d.skelbia})`}</span></label></li>)}</ul>
        </section>
      )}
      {siulomos.length > 0 && (
        <section class="nespausdinti">
          <h2>{mano.length ? 'Galite pridėti' : 'Jums tinka'}</h2>
          <ul class="trumpos">{siulomos.map((e) => <li key={e.p.id} class="su-mygtuku"><span><a href={`#/priemone/${e.p.id}`}>{e.p.pavadinimas}</a><Skelbia p={e.p} /><p>{terminoTekstas(e.p, e.v, siandien)}</p></span><button type="button" class="mygtukas antras" onClick={() => perjunk('planas', e.p.id)} aria-label={`Įtraukti: ${e.p.pavadinimas}`}>Įtraukti</button></li>)}</ul>
        </section>
      )}
      {!mano.length && !siulomos.length && <p><a class="mygtukas" href="#/">Patikrinti, kas tinka</a></p>}
      <section class="nespausdinti">
        <h2>Atidaryti kitame įrenginyje</h2>
        <p>Nuorodoje yra jūsų atsakymai. Į serverį jie nesiunčiami, bet kas gaus nuorodą, juos matys – dalykitės tik su tais, kuriais pasitikite.</p>
        <p class="mygtukai"><button type="button" class="mygtukas antras" onClick={async () => {
          try { await navigator.clipboard.writeText(nuoroda); setZinute('Nuoroda nukopijuota.'); } catch { setZinute(nuoroda); }
        }}>Kopijuoti nuorodą</button></p>
        <p role="status" class="nuorodos-tekstas">{zinute}</p>
      </section>
    </article>
  );
}

function PlanoDalis({ e, siandien }: { e: Eilute; siandien: string }) {
  const { p, v, parama, srautas, maziausiai: m } = e; const pirma = p.reikia_pirma ? null : kasPirma(p); const nesp = nebespesTekstas(e); const g = grafikas(p, siandien).filter((d) => !nesp || d.data === p.terminas.iki); const s = p.saltiniai.find((x) => x.oficialus);
  return (
    <section class="pl-dalis">
      <div class="pl-pav"><h2><a href={`#/priemone/${p.id}`}>{pavadinimas(p)}</a></h2><button type="button" class="nuoroda nespausdinti" onClick={() => perjunk('planas', p.id)} aria-label={`Išimti: ${p.pavadinimas}`}>Išimti</button></div><Skelbia p={p} />
      <p class="pl-faktai">{TIPU_PAV[p.tipas]}. {beTasko(terminoTekstas(p, v, siandien))}. {parama ? <>{p.tipas === 'paskola' ? 'Paskola iki' : 'Duotų iki'} {euruTarpas((m ?? parama).parama, parama.parama)}, jūsų dalis {euruTarpas(parama.savi, (m ?? parama).savi)}, sumokėti iš anksto {eurai(srautas!.isAnksto)}.{e.aplinkybes.trukstaPinigu && <> <b>Jums trūksta {eurai(srautas!.truksta)}.</b> <a class="nespausdinti" href="#/pinigai">Kaip pergyventi iki išmokos</a></>}</> : <>{/^sum/i.test(sumosTekstas(p, e.dalis)) ? '' : 'Suma: '}{beTasko(sumosTekstas(p, e.dalis))}.{v.tikslasSutampa === false && ' Šiai priemonei reikia atskiro projekto.'}{e.reikiaProjekto && ` Reikia didesnio projekto: bent ${eurai(e.reikiaProjekto)}.`}</>}{e.turejoPrasideti && <> <b>{v.laikas}</b></>}{nesp && <> <b>{nesp}</b></>}{pirma && <> <b>{pirma.antraste}.</b> {pirma.tekstas}</>}{p.tik_jei && <> Tinka tik jei {p.tik_jei}.</>}</p>
      <div class="pl-stulpeliai">
        <div><h3>Pirma diena</h3><ol>{pirmaDiena(p).map((d) => <li key={d}>{d}</li>)}</ol>
          {g.length > 0 && <><h3>Datos</h3><ul>{g.map((d) => <li key={d.id}><b>{dataZodziais(d.data, false)}</b> {d.tekstas}.{d.pastaba && ` ${d.pastaba}`}</li>)}</ul></>}
        </div>
        <div>
          {p.rankines_salygos.length > 0 && <><h3>Pasitikrinti</h3><ul>{p.rankines_salygos.map((r) => <li key={r}>{r}</li>)}</ul></>}
        </div>
      </div>
      <p class="pl-kontaktai">Skelbia ir į klausimus atsako: {p.skelbia}.{s && <> <a href={s.url} target="_blank" rel="noreferrer noopener">{s.url}</a></>}{p.patikrinta && ` Tikrinta ${dataZodziais(p.patikrinta)}`}</p>
    </section>
  );
}

/** Nuoroda su atsakymais. Savų atsakymų be leidimo neperrašome. */
export function Atidaryti({ kodas }: { kodas: string }) {
  const [nauji] = useState(() => iskoduok(kodas));
  const [klausti] = useState(() => { const g = gauk(); return (g.eile.length > 0 || g.planas.length > 0 || g.turimiDokumentai.length > 0 || g.projektoSuma !== null) && koduok(g) !== kodas; });
  const imti = () => { keisk(() => nauji!); location.replace('#/rezultatai'); };
  useEffect(() => { if (nauji && !klausti) imti(); }, []);
  if (nauji && !klausti) return <h1 tabIndex={-1}>Atidaroma…</h1>;
  return (
    <section class="siauras">
      {nauji ? (
        <>
          <h1 tabIndex={-1}>Nuorodoje yra kiti atsakymai</h1>
          <p>Atidarius jie pakeis jūsų atsakymus, planą ir pažymėtus dokumentus šioje naršyklėje.</p>
          <p class="mygtukai"><button type="button" class="mygtukas" onClick={imti}>Atidaryti ir pakeisti</button><a class="mygtukas antras" href="#/rezultatai">Palikti mano</a></p>
        </>
      ) : (
        <><h1 tabIndex={-1}>Nuoroda sugadinta</h1><p>Tikriausiai ji nukopijuota ne visa. Paprašykite atsiųsti dar kartą.</p><p><a class="mygtukas" href="#/">Į pradžią</a></p></>
      )}
    </section>
  );
}
