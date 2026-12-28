import { useMemo } from 'preact/hooks';
import { useBukle, useSiandien } from '../saugykla';
import { eilute, PRIEMONES } from '../duomenys';
import { atsakymoTekstas, klausimas, papildyk } from '../variklis/klausimai';
import { dataZodziais, menesiu } from '../variklis/datos';
import { beTasko, eurai, euruTarpas } from '../variklis/formatai';
import { kasPirma } from '../variklis/eiga';
import { dokumentai } from '../variklis/dokumentai';
import { duodaPinigu, grazinama } from '../variklis/pinigai';
import { pavadinimas, sumosTekstas, terminoTekstas, TIPU_PAV } from '../ui/bendri';
import type { Laukas } from '../tipai';

/** Dokumentai, kuriuos paprastai paruošia ar patvirtina buhalterija. */
const BUHALTERIJOS = ['finansai', 'mokesciai', 'de_minimis', 'registracija', 'lesos'];
const APIE: Laukas[] = ['formos', 'savivaldybe', 'veiklos_men', 'darbuotojai', 'apyvarta', 'de_minimis_3m', 'skolos'];
const iki = (s: string[], n: number) => ({ rodomi: s.slice(0, n), liko: Math.max(0, s.length - n) });

/** Vienas A4 lapas apie vieną priemonę žmogui, kuris nieko apie ją nežino. */
export function Santrauka({ id }: { id: string }) {
  const b = useBukle(); const siandien = useSiandien();
  const p = PRIEMONES.find((x) => x.id === id);
  const e = useMemo(() => p && eilute(p, b, siandien), [b, p, siandien]);
  if (!p || !e) return <section class="siauras"><h1 tabIndex={-1}>Tokios galimybės nėra</h1><p><a class="mygtukas" href="#/rezultatai">Į rezultatus</a></p></section>;
  const a = papildyk(b.atsakymai); const { v, parama, srautas, maziausiai: m } = e; const pirma = kasPirma(p); const s = p.saltiniai.find((x) => x.oficialus);
  const dok = p.dokumentai?.length ? p.dokumentai.map((d) => ({ id: d, pavadinimas: d, turi: b.atlikta.includes(`${p.id}:dok:${d}`) }))
    : dokumentai(p, a).filter((d) => BUHALTERIJOS.includes(d.id)).map((d) => ({ ...d, turi: b.turimiDokumentai.includes(d.id) }));
  const tikrinti = iki([...v.neaisku.map((i) => i.salyga.tekstas), ...p.rankines_salygos], 6);
  const pagalba = !duodaPinigu(p); const paskola = grazinama(p);
  const klausimai = [
    'Ar duomenys apie mus teisingi? Pagal juos vertinta, ar tinkame.',
    ...(e.p.salygos.some((x) => x.laukas === 'skolos') || !pagalba ? ['Ar šiandien nėra skolų VMI ir „Sodrai“, ar pateiktos visos deklaracijos?'] : []),
    ...(!pagalba && !paskola ? ['Ar PVM bus tinkamos išlaidos, ar jį teks dengti patiems?', 'Kaip apskaitoje rodyti gautą paramą ir už ją pirktą turtą, kokie mokesčiai?', 'Kokios paramos (de minimis) jau gavome per 3 metus?'] : []),
    ...(paskola ? ['Ar įmonės pinigų srautas leis mokėti įmokas? Kokią didžiausią įmoką galime sau leisti?'] : []),
    ...(srautas && !paskola ? [`Iš ko laikinai sumokėsime ${eurai(srautas.isAnksto)}, kol parama bus išmokėta?`] : []),
  ];
  return (
    <article class="santrauka">
      <p class="mygtukai nespausdinti"><button type="button" class="mygtukas" onClick={() => window.print()}>Spausdinti arba išsaugoti PDF</button><a href={`#/priemone/${p.id}`}>Atgal į priemonę</a></p>
      <div class="lapas-a4">
        <header>
          <p>Santrauka buhalterijai, {dataZodziais(siandien)}</p>
          <h1 tabIndex={-1}>{pavadinimas(p)}</h1>
          <p>{TIPU_PAV[p.tipas]}. Skelbia {p.skelbia}{p.kontaktai && `, ${p.kontaktai}`}.</p>
          {v.verdiktas === 'netinka' && <p><strong>Pagal dabartinius atsakymus netinka:</strong> {v.netinkaDel.map((i) => i.salyga.tekstas).join('; ')}.</p>}
          {e.grupe === 'nepatikrinta' && <p><strong>Oficialus šaltinis nepatikrintas.</strong></p>}
        </header>
        <dl class="s-faktai">
          <div><dt>Suma</dt><dd>{sumosTekstas(p, e.dalis.riba, e.dalis.neduoda)}</dd></div>
          <div><dt>Terminas</dt><dd>{terminoTekstas(p, v, siandien)}</dd></div>
          {pirma && <div><dt>Kas pirma</dt><dd>{pirma.antraste}{p.saskaita?.men && <small>sąskaita ne senesnė kaip {p.saskaita.men} mėn.</small>}</dd></div>}
          {parama && <div><dt>Mūsų projektas</dt><dd>{eurai(e.projektas!)}</dd></div>}
          {parama && <div><dt>{paskola ? 'Skolintume iki' : 'Duotų iki'}</dt><dd>{euruTarpas((m ?? parama).parama, parama.parama)}</dd></div>}
          {parama && <div><dt>Savo dalis</dt><dd>{euruTarpas(parama.savi, (m ?? parama).savi)}</dd></div>}
          {srautas && !paskola && <div><dt>Sumokėti iš anksto</dt><dd>{eurai(srautas.isAnksto)}<small>pinigai grįžtų maždaug po {menesiu(srautas.grizimoMen).replace(/mėnesiai$/, 'mėnesių').replace(/mėnuo$/, 'mėnesio')}</small></dd></div>}
        </dl>
        <div class="s-stulpeliai">
          <section><h2>Mūsų duomenys</h2><dl class="s-apie">{APIE.map((l) => <div key={l}><dt>{klausimas(l).trumpai}</dt><dd>{atsakymoTekstas(l, a, b.nezinau)}</dd></div>)}</dl></section>
          <section><h2>Klausimai jums</h2><ol class="s-klausimai">{klausimai.map((k) => <li key={k}>{k}</li>)}</ol></section>
        </div>
        <div class="s-stulpeliai">
          {dok.length > 0 && <section><h2>{p.dokumentai?.length ? 'Kvietimas prašo' : 'Prašome paruošti'}</h2><ul class="s-dezutes">{dok.map((d) => <li key={d.id} class={d.turi ? 'turi' : ''}>{d.pavadinimas}</li>)}</ul></section>}
          {tikrinti.rodomi.length > 0 && <section><h2>Dar pasitikrinti</h2><ul>{tikrinti.rodomi.map((t) => <li key={t}>{t}</li>)}{tikrinti.liko > 0 && <li>Dar {tikrinti.liko} – kvietimo apraše.</li>}</ul></section>}
        </div>
        <section class="s-pastabos"><h2>Pastaboms</h2></section>
        <footer>
          {s && <p>Šaltinis: <a href={s.url} target="_blank" rel="noreferrer noopener">{s.url}</a>{p.patikrinta && `, tikrinta ${dataZodziais(p.patikrinta)}`}</p>}
          <p>{parama && 'Sumos paskaičiuotos programos „Paramų radaras“, tai ne pasiūlymas. '}Sprendimą priima tik skelbėjas, paramos niekas negarantuoja. {beTasko('Galioja kvietimo aprašas, ne ši santrauka')}.</p>
        </footer>
      </div>
    </article>
  );
}
