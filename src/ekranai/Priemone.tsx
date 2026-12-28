import type { ComponentChildren } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { keisk, perjunk, useBukle, useSiandien } from '../saugykla';
import { eilute, nebespesTekstas, pradekiteSiandien, PIRMA_KARTA, pirmaKarta, PRIEMONES, type Eilute } from '../duomenys';
import { Antspaudas, atsisiusti, DemoZyma, failoVardas, Irodymai, Kontaktai, pavadinimas, Saltinis, SukciuIspejimas, terminoTekstas, TipoZyma } from '../ui/bendri';
import { atsakymoTekstas, klausimas, papildyk } from '../variklis/klausimai';
import { dataZodziais } from '../variklis/datos';
import { grafikas, ics, priemonesIvykiai } from '../variklis/kalendorius';
import { kasPirma, pagalSaskaita, pirmaDiena } from '../variklis/eiga';
import { darboTrukme, pasiruosimoTekstas } from '../variklis/ivertis';
import { dokumentai } from '../variklis/dokumentai';
import { beTasko, didzioji, mazoji } from '../variklis/formatai';
import { biudzetoTekstas, duodaPinigu, konkurencija } from '../variklis/pinigai';
import { Nezinom, Turejo } from './Rezultatai';
import { formaPagal } from '../variklis/formos';
import { sukurkJuodrasti } from './Paraiskos';
import { Skaiciuokle } from './Skaiciuokle';
import type { Laukas } from '../tipai';
import type { SalygosIsvada } from '../variklis/vertink';

export function PriemonesPuslapis({ id }: { id: string }) {
  const b = useBukle(); const siandien = useSiandien();
  const p = PRIEMONES.find((x) => x.id === id);
  const e = useMemo(() => p && eilute(p, b, siandien), [b, p, siandien]);
  if (!p || !e) return <section class="siauras"><h1 tabIndex={-1}>Tokios galimybės nėra</h1><p>Gal ji pašalinta iš sąrašo.</p><p><a class="mygtukas" href="#/rezultatai">Į rezultatus</a></p></section>;
  const v = e.v; const itraukta = b.planas.includes(p.id);
  // Kai viskas tinka, sąlygų sąrašas – suskleistas: žmogui svarbiau, ką daryti.
  const visos = ['gali_dabar', 'ruoskis'].includes(v.verdiktas) && e.grupe !== 'nepatikrinta' && v.isvados.length > 0 && v.isvados.every((i) => i.rezultatas === 'TAIP') && !pirmaKarta(e);
  const rizikos = p.atmetimo_rizika ? [p.atmetimo_rizika].flat() : [];
  return (
    <article class="priemone">
      <header class="p-virsus">
        <p><a href="#/rezultatai">Visi rezultatai</a></p>
        <div class="p-pav"><h1 tabIndex={-1}>{pavadinimas(p)}</h1>{e.grupe === 'nepatikrinta' ? <span class="antspaudas didelis a-laukti">Nepatikrinta</span> : <Antspaudas v={v.verdiktas} e={e} didelis />}</div>
        <p class="zymos">{__BANDOMIEJI__ && p.demo && <DemoZyma />}<TipoZyma p={p} /><span>{terminoTekstas(p, v, siandien)}</span></p>
        <p>Skelbia: {p.skelbia}{p.suma.tekstas && `. ${didzioji(p.suma.tekstas)}`}</p>
        {e.grupe === 'nepatikrinta' && <p class="ispejimas">Neturime patikrinto oficialaus šaltinio, todėl nežinome, ar šis kvietimas tikrai vyksta. Prieš ką nors darydami paklauskite skelbėjo.</p>}
        {(nebespesTekstas(e) ?? pradekiteSiandien(e)) && <p class="ispejimas">{nebespesTekstas(e) ?? pradekiteSiandien(e)}</p>}
        {biudzetoTekstas(p) && <p class="biudzetas"><b>{biudzetoTekstas(p)}.</b></p>}
        {p.reikia_pirma && v.verdiktas !== 'netinka' && <p class="ispejimas">Tinka tik tiems, kas jau gavo kitą paramą: <a href={`#/priemone/${p.reikia_pirma}`}>{PRIEMONES.find((x) => x.id === p.reikia_pirma)?.pavadinimas ?? p.reikia_pirma}</a>. Jei jos neturite, pradėkite nuo jos.</p>}
        {p.tik_jei && v.verdiktas !== 'netinka' && <p class="ispejimas">Tinka tik jei {p.tik_jei}.</p>}
        {e.dalis.neduoda && v.verdiktas !== 'netinka' && <p class="ispejimas">{e.dalis.neduoda}</p>}
        {e.turejoPrasideti && v.verdiktas !== 'netinka' ? <Turejo e={e} /> : v.laikas && <p class="pastaba">{v.laikas}</p>}
        <p class="mygtukai"><button type="button" class="mygtukas" aria-pressed={itraukta} onClick={() => perjunk('planas', p.id)}>{itraukta ? 'Plane ✓' : 'Į mano planą'}</button>{duodaPinigu(p) && v.verdiktas !== 'netinka' && (formaPagal(p.id) ? <a class="mygtukas antras" href={`#/forma/${p.id}/jus`}>Pildyti tikrą formą</a> : <button type="button" class="mygtukas antras" onClick={() => sukurkJuodrasti(p.id)}>Rengti paraišką</button>)}{itraukta && <a href="#/planas">Atidaryti planą</a>}<a href={`#/santrauka/${p.id}`}>Santrauka buhalterei</a></p>
      </header>
      {v.verdiktas !== 'netinka' && <KasPirma e={e} siandien={siandien} />}
      <PirmaDiena e={e} />
      {duodaPinigu(p) && <section><h2>Pinigai: kiek duotų ir kada grįš</h2><Skaiciuokle p={p} atskiras={v.tikslasSutampa === false} /></section>}
      {visos ? <Nezinom p={p} /> : <section>
        <h2>{v.verdiktas === 'netinka' ? 'Kodėl netinka' : v.verdiktas === 'patikslink' ? 'Ką jau žinome ir ko trūksta' : e.grupe === 'nepatikrinta' ? 'Kurias sąlygas atitiktumėte' : 'Kodėl tinka'}</h2>
        <Salygos e={e} />
        <Nezinom p={p} />
      </section>}
      <div class="skleidiniai">
        {visos && <details><summary>{e.dalis.neduoda ? 'Kurias programos sąlygas atitinkate' : 'Kodėl tinka'} ({v.isvados.length})</summary><p>Atitinkate visas sąlygas, kurias galime patikrinti.</p><Salygos e={e} /></details>}
        {p.rankines_salygos.length > 0 && <details><summary>Pasitikrinkite patys ({p.rankines_salygos.length})</summary><p>Šių sąlygų pagal jūsų atsakymus patikrinti negalime.</p><ul>{p.rankines_salygos.map((r) => <li key={r}>{r}</li>)}</ul></details>}
        {rizikos.length > 0 && <details><summary>Dėl ko dažniausiai atmeta</summary>{rizikos.map((r) => <p key={r}>{r}</p>)}</details>}
        <Dokumentai e={e} />
        <TerminuPlanas e={e} siandien={siandien} />
        <Ivertis e={e} />
        {!!p.irodymai?.length && <details><summary>Taip parašyta oficialiame puslapyje</summary><Irodymai p={p} /></details>}
      </div>
      <section class="saltinio-dalis"><Saltinis p={p} siandien={siandien} /></section>
      <SukciuIspejimas trumpas />
    </article>
  );
}

function Salygos({ e }: { e: Eilute }) {
  const p0 = e.p;
  const b = useBukle(); const a = papildyk(b.atsakymai);
  if (!e.v.isvados.length) return <p>Šaltinyje nėra sąlygų, kurias galėtume patikrinti patys. Žiūrėkite sąrašą žemiau.</p>;
  const taip = e.v.isvados.filter((i) => i.salyga.jei_ne === 'netinka' && i.rezultatas === 'TAIP' && !(pirmaKarta(e) && PIRMA_KARTA.test(i.salyga.tekstas))); const kitos = e.v.isvados.filter((i) => i.rezultatas !== 'TAIP');
  const eilutes = (s: SalygosIsvada[]) => (
    <ul class="salygos">
      {s.map((i) => {
        const l: Laukas = i.salyga.laukas; const minksta = i.salyga.jei_ne === 'ispeja'; const kl = l === 'regionas' ? 'savivaldybe' : l;
        return (
          <li key={i.salyga.tekstas} class={`s-${i.rezultatas}${minksta ? ' minksta' : ''}`}>
            <b>{i.salyga.tekstas}{minksta && !(p0.tik_jei && l === 'sektorius') && <small> (gali būti išimčių: paklauskite skelbėjo)</small>}</b>
            <span>{klausimas(kl).trumpai}: {atsakymoTekstas(kl, a, b.nezinau)} <a href={kl === 'formos' ? '#/' : `#/anketa/${kl}`}>{i.rezultatas === 'NEZINOMA' ? 'Atsakyti' : 'Keisti'}</a></span>
            {i.pastaba && <small>{i.pastaba}</small>}
          </li>
        );
      })}
    </ul>
  );
  return (
    <>
      {pirmaKarta(e) && <p class="pastaba">Skirta tik pradedantiems pirmą kartą. Jau dirbate, todėl paklauskite skelbėjo, ar dar tinkate.</p>}
      {kitos.length > 0 && eilutes(kitos)}
      {taip.length > 0 && <><ul class="varneles">{taip.map((i) => <li key={i.salyga.tekstas}>{i.salyga.tekstas}{i.pastaba && <small>{i.pastaba}</small>}</li>)}</ul>
        <details><summary>Pagal kokius mano atsakymus</summary>{eilutes(taip)}</details></>}
    </>
  );
}

function DarboEilute({ r, children }: { r: string; children: ComponentChildren }) {
  const b = useBukle();
  return <li><label class="zymimas"><input type="checkbox" checked={b.atlikta.includes(r)} onChange={() => perjunk('atlikta', r)} /><span>{children}</span></label></li>;
}

/** Vienur pirkti anksčiau draudžiama, kitur pinigai grąžinami tik už jau nupirktą daiktą. Suklydus parama prarandama. */
function KasPirma({ e, siandien }: { e: Eilute; siandien: string }) {
  const { p } = e; const k = kasPirma(p); const [data, setData] = useState('');
  if (!k) return null;
  const a = /^20\d{2}-\d{2}-\d{2}$/.test(data) ? data > siandien ? null : pagalSaskaita(p, data, siandien) : undefined;
  return (
    <section class={`kas-pirma kp-${k.kas}`}>
      <h2>{k.antraste}</h2>
      <p>{k.tekstas}</p>
      {p.tvarka === 'pirma_pirkti' && p.saskaita?.men && (
        <div class="saskaitos-data">
          <div class="laukas"><label for="sask">Jau pirkote? Sąskaitos data</label><input id="sask" type="date" max={siandien} value={data} onInput={(x) => setData((x.target as HTMLInputElement).value)} /></div>
          <div role="status">
            {a === null && <p class="klaida">Ši data dar neatėjo.</p>}
            {a && <p class={a.tinka ? 'gerai' : 'klaida'}>{beTasko(a.tekstas)}.</p>}
            {a?.tinka && <p><button type="button" class="nuoroda" onClick={() => atsisiusti(ics([{ uid: `${p.id}-saskaita-${data}`, data: a.iki, pavadinimas: `Paskutinė diena prašyti pagal ${data} sąskaitą: ${p.pavadinimas}`, aprasymas: `Skelbia: ${p.skelbia}. Prieš teikdami pasitikrinkite terminą šaltinyje.`, url: p.saltiniai.find((s) => s.oficialus)?.url, priminimai: [30, 7, 1] }], new Date()), `${failoVardas(p.pavadinimas)}-saskaita.ics`, 'text/calendar;charset=utf-8')}>Įsidėti į kalendorių (.ics)</button></p>}
          </div>
        </div>
      )}
    </section>
  );
}

function PirmaDiena({ e }: { e: Eilute }) {
  const { p } = e;
  return (
    <section class="pirma-diena">
      <h2>Ką daryti pirmą dieną</h2>
      {p.kontaktai && <p class="kontaktai">Pasiteirauti: <Kontaktai t={p.kontaktai} /></p>}
      {p.pirma_diena.length ? <ol class="zymimi">{pirmaDiena(p).map((d) => <DarboEilute key={d} r={`${p.id}:d${p.pirma_diena.indexOf(d)}`}>{d}</DarboEilute>)}</ol> : <p>Žingsnių dar neturime. Pradėkite nuo kvietimo aprašo šaltinyje.</p>}
    </section>
  );
}

function TerminuPlanas({ e, siandien }: { e: Eilute; siandien: string }) {
  const { p } = e; const g = grafikas(p, siandien); const iv = priemonesIvykiai(p, siandien, !nebespesTekstas(e));
  if (!g.length && !iv.length) return null;
  return (
    <details>
      <summary>Planas iki termino</summary>
      {g.length > 0 && <><ol class="zymimi">{g.map((d) => <DarboEilute key={d.id} r={`${p.id}:${d.id}`}><b>{dataZodziais(d.data)}</b> {d.tekstas}{d.pastaba && <small>{d.pastaba}</small>}</DarboEilute>)}</ol><p>Datas parinkome mes, su kelių dienų atsarga.</p></>}
      {iv.length > 0 && <p><button type="button" class="mygtukas antras" onClick={() => atsisiusti(ics(iv, new Date()), `${failoVardas(p.pavadinimas)}.ics`, 'text/calendar;charset=utf-8')}>Įsidėti datas į kalendorių (.ics)</button></p>}
    </details>
  );
}

/** Jei šaltinis pats išvardija dokumentus, rodome juos; bendras sąrašas – tik kai tikslaus neturime. */
function Dokumentai({ e }: { e: Eilute }) {
  const b = useBukle(); const { p } = e;
  if (p.dokumentai?.length) return <details><summary>Dokumentai, kurių prašo skelbėjas ({p.dokumentai.length})</summary><ul class="zymimi">{p.dokumentai.map((d) => <DarboEilute key={d} r={`${p.id}:dok:${d}`}>{d}</DarboEilute>)}</ul></details>;
  const dok = dokumentai(p, papildyk(b.atsakymai)); const turi = dok.filter((d) => b.turimiDokumentai.includes(d.id)).length;
  if (!dok.length) return null;
  return (
    <details>
      <summary>Dokumentai: turite {turi} iš {dok.length}</summary>
      <p>Tai dažniausiai prašomi dokumentai. Tikslus sąrašas yra kvietimo apraše.</p>
      <ul class="zymimi">{dok.map((d) => <li key={d.id}><label class="zymimas"><input type="checkbox" checked={b.turimiDokumentai.includes(d.id)} onChange={() => perjunk('turimiDokumentai', d.id)} /><span><b>{d.pavadinimas}</b><small>{d.kur}</small></span></label></li>)}</ul>
    </details>
  );
}

function Ivertis({ e }: { e: Eilute }) {
  const b = useBukle(); const { sansai: t, valandos: w, p } = e;
  return (
    <details>
      <summary>Kiek darbo ir kas lemia šansus</summary>
      {konkurencija(p) && <p>Konkurencija pagal šaltinį: {konkurencija(p)}.</p>}
      <div class="laukas patirtis">
        <span class="etikete" id="pat">Ar esate teikę paraišką paramai?</span>
        <div class="segmentai" role="group" aria-labelledby="pat">
          {([['pirma', 'Ne, pirmas kartas'], ['teike', 'Taip, bet negavau'], ['gavo', 'Taip, gavau']] as const).map(([id, tx]) => (
            <button type="button" key={id} aria-pressed={b.patirtis === id} onClick={() => keisk(() => ({ patirtis: b.patirtis === id ? null : id }))}>{tx}</button>
          ))}
        </div>
      </div>
      <div class="iverciai">
        <div><h3>Realiai pasiruošite per {pasiruosimoTekstas(e.pasiruos)}</h3><p>Tai mūsų spėjimas, jei dirbsite po 3–4 valandas per darbo dieną. Iš viso darbo – {darboTrukme(w)}:</p><ul>{w.sudetis.map((x) => <li key={x.tekstas}>{x.tekstas}</li>)}</ul>{e.pasiruos.laukia && <p>Ilgiausiai lauksite: {mazoji(beTasko(e.pasiruos.laukia))}. Paprašykite pirmiausia.</p>}</div>
        {!!t?.didina.length && <div><h3>Kas padidina šansus</h3><ul class="varneles">{t.didina.map((x) => <li key={x}>{x}</li>)}</ul></div>}
        {!!t?.mazina.length && <div><h3>Kas mažina šansus</h3><ul class="saukteliai">{t.mazina.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      </div>
    </details>
  );
}
