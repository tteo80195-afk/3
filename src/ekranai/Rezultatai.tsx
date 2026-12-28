import { useMemo, useState } from 'preact/hooks';
import { atsakyk, keisk, perjunk, useBukle, useSiandien } from '../saugykla';
import { DEMO, eilutes, type Eilute, type Grupe } from '../duomenys';
import { atsakyta, atsakymoTekstas, klausimas, papildyk } from '../variklis/klausimai';
import { beTasko, eurai, sujungti } from '../variklis/formatai';
import { kiek, valandu } from '../variklis/datos';
import { duodaPinigu, grazinama } from '../variklis/pinigai';
import { Antspaudas, DemoZyma, Saltinis, SkaiciausLaukas, SukciuIspejimas, sumosTekstas, terminoTekstas, TipoZyma } from '../ui/bendri';
import { Atsakymas } from '../ui/Atsakymas';
import type { Laukas } from '../tipai';

export function Rezultatai() {
  const b = useBukle();
  const siandien = useSiandien();
  const eil = useMemo(() => eilutes(b, siandien), [b, siandien]);
  const yra = b.eile.some((l) => atsakyta(l, b.atsakymai, b.nezinau));
  if (!yra) {
    return (
      <section class="siauras">
        <h1 tabIndex={-1}>Pirma atsakykite į kelis klausimus</h1>
        <p>Be jų negalime pasakyti, kas jums tinka.</p>
        <p><a class="mygtukas" href="#/">Pradėti</a></p>
      </section>
    );
  }
  const g = (x: Grupe) => eil.filter((e) => e.grupe === x);
  const dabar = g('gali_dabar'); const ruoskis = g('ruoskis'); const patikslink = g('patikslink');
  const realiausia = dabar[0] ?? ruoskis[0];

  return (
    <div class="rezultatai">
      <header class="rez-virsus">
        <h1 tabIndex={-1}>{dabar.length ? `Dabar jums tinka ${kiek(dabar.length, 'galimybė', 'galimybės', 'galimybių')}` : ruoskis.length ? 'Dabar nieko, bet verta ruoštis' : patikslink.length ? 'Reikia dar kelių atsakymų' : 'Dabar tinkamų galimybių neradome'}</h1>
        {realiausia && <p class="ivadas">Realiausia – <a href={`#/priemone/${realiausia.p.id}`}>{realiausia.p.pavadinimas}</a>: {kodelRealiausia(realiausia)}.</p>}
        {!dabar.length && !ruoskis.length && !patikslink.length && <TusciasPatarimas eil={eil} />}
        {DEMO && <p class="demo-juosta">Čia rodomi bandomieji įrašai, pažymėti DEMO. Tokių paramų nėra – jie tik parodo, kaip veikia patikra.</p>}
        <div class="projektas">
          <SkaiciausLaukas etikete="Kiek iš viso kainuotų tai, ką planuojate?" vienetas="€" max={1e9} vietoj="pvz., 10 000" reiksme={b.projektoSuma ?? undefined} keisti={(n) => keisk(() => ({ projektoSuma: n && n > 0 ? n : null }))}
            pagalba="Įrašius parodysime, kiek duotų parama, kiek reikės savų ir kiek teks sumokėti iš anksto." />
        </div>
      </header>

      <Skyrius pav="Gali dabar" eil={dabar} />
      <Skyrius pav="Ruoškitės" paaiskinimas="Sąlygas atitinkate, bet paraiškų dar nepriima." eil={ruoskis} />
      <Skyrius pav="Trūksta atsakymo" paaiskinimas="Atsakykite čia pat – rezultatas pasikeis iškart." eil={patikslink} />
      <Suskleista pav="Tinka jums, bet kitam tikslui" eil={g('kitam_tikslui')} />
      <Suskleista pav="Laukti – dabar uždaryta" eil={g('laukti')} paaiskinimas="Dalis kvietimų kartojasi. Verta žinoti, kam ruoštis." />
      <Suskleista pav="Nepatikrinta" eil={g('nepatikrinta')} paaiskinimas="Neturime patikrinto oficialaus šaltinio, todėl šių galimybių nerodome kaip atvirų." />
      <Suskleista pav="Netinka" eil={g('netinka')} atverta={!dabar.length && !ruoskis.length && !patikslink.length} />
      <SukciuIspejimas trumpas />
    </div>
  );
}

function kodelRealiausia(e: Eilute): string {
  const r: string[] = [];
  if (e.v.verdiktas === 'ruoskis') r.push('visas patikrinamas sąlygas atitinkate, liko sulaukti pradžios');
  else r.push('atitinkate visas patikrinamas sąlygas');
  if (!e.v.ispejimai.length && e.v.isvados.some((i) => i.salyga.jei_ne === 'ispeja')) r.push('nėra įspėjimų');
  if (duodaPinigu(e.p) && !grazinama(e.p)) r.push('pinigų grąžinti nereikia');
  r.push(`darbo – apie ${e.valandos.nuo}–${valandu(e.valandos.iki)}`);
  return sujungti(r);
}

function TusciasPatarimas({ eil }: { eil: Eilute[] }) {
  // Kuri viena sąlyga dažniausiai sustabdo – ją ir pasiūlome persvarstyti.
  const del = new Map<Laukas, number>();
  for (const e of eil) if (e.grupe === 'netinka' && e.v.netinkaDel.length === 1) { const l = e.v.netinkaDel[0]!.salyga.laukas; del.set(l, (del.get(l) ?? 0) + 1); }
  const top = [...del.entries()].filter(([l]) => l !== 'regionas').sort((x, y) => y[1] - x[1])[0];
  const kitam = eil.filter((e) => e.grupe === 'kitam_tikslui').length;
  return (
    <>
      <p>Ką galite padaryti dabar:</p>
      <ul>
        {kitam > 0 && <li>Yra {kiek(kitam, 'galimybė', 'galimybės', 'galimybių')} kitam tikslui. <a href="#/anketa/tikslai">Pakeisti, kam reikia pinigų</a></li>}
        {top && <li>{kiek(top[1], 'galimybė netinka', 'galimybės netinka', 'galimybių netinka')} tik dėl vieno atsakymo – „{klausimas(top[0]).trumpai}“. <a href={`#/anketa/${top[0]}`}>Pasitikrinti atsakymą</a></li>}
        <li>Peržiūrėkite uždarytas ir netinkamas žemiau: prie kiekvienos parašyta kodėl.</li>
        <li><a href="#/terminai">Įsidėkite būsimų kvietimų datas į kalendorių.</a></li>
      </ul>
    </>
  );
}

function Skyrius({ pav, paaiskinimas, eil }: { pav: string; paaiskinimas?: string; eil: Eilute[] }) {
  if (!eil.length) return null;
  return <section class="grupe"><h2>{pav} <span class="kiekis">{eil.length}</span></h2>{paaiskinimas && <p>{paaiskinimas}</p>}{eil.map((e) => <Kortele key={e.p.id} e={e} />)}</section>;
}
function Suskleista({ pav, paaiskinimas, eil, atverta }: { pav: string; paaiskinimas?: string; eil: Eilute[]; atverta?: boolean }) {
  if (!eil.length) return null;
  return (
    <details class="kitos" open={atverta}>
      <summary>{pav} ({eil.length})</summary>
      {paaiskinimas && <p>{paaiskinimas}</p>}
      <ul class="trumpos">{eil.map((e) => <Trumpa key={e.p.id} e={e} />)}</ul>
    </details>
  );
}

function Trumpa({ e }: { e: Eilute }) {
  const b = useBukle(); const siandien = useSiandien(); const a = papildyk(b.atsakymai);
  return (
    <li>
      <a href={`#/priemone/${e.p.id}`}>{e.p.pavadinimas}</a> <TipoZyma p={e.p} />
      {e.grupe === 'netinka'
        ? <ul class="kodel-ne">{e.v.netinkaDel.map((i) => <li key={i.salyga.tekstas}>Netinka, nes reikia: „{beTasko(i.salyga.tekstas)}“. Jūsų atsakymas: {atsakymoTekstas(i.salyga.laukas, a, b.nezinau)}.</li>)}</ul>
        : <p>{beTasko(terminoTekstas(e.p, e.v, siandien))}. {e.grupe === 'laukti' && e.v.neaisku.length === 0 && 'Sąlygas atitinkate.'}{e.grupe === 'kitam_tikslui' && (e.v.neaisku.length ? 'Kelių atsakymų dar trūksta.' : 'Sąlygas atitinkate.')}</p>}
    </li>
  );
}

function Kortele({ e }: { e: Eilute }) {
  const b = useBukle(); const siandien = useSiandien();
  const { p, v } = e;
  const tenkina = v.isvados.filter((i) => i.rezultatas === 'TAIP');
  const itraukta = b.planas.includes(p.id);
  return (
    <article class="kortele" data-id={p.id} data-verdiktas={v.verdiktas}>
      <div class="k-antspaudas"><Antspaudas v={v.verdiktas} /></div>
      <div class="k-turinys">
        <h3><a href={`#/priemone/${p.id}`}>{p.pavadinimas}</a></h3>
        <p class="zymos">{p.demo && <DemoZyma />}<TipoZyma p={p} /><span>{terminoTekstas(p, v, siandien)}</span></p>
        {v.laikas && <p class="pastaba">{v.laikas}</p>}
        {v.neaisku.length > 0 && <Patikslinimas e={e} />}
        <Skaiciai e={e} />
        <div class="k-dvi"><div>
        <Dalinai p={p} />
        {tenkina.length > 0 && <ul class="varneles" aria-label="Kodėl tinka">{tenkina.map((i) => <li key={i.salyga.tekstas}>{i.salyga.tekstas}</li>)}</ul>}
        {v.ispejimai.length > 0 && <ul class="saukteliai" aria-label="Įspėjimai">{v.ispejimai.map((i) => <li key={i.salyga.tekstas}>Neatitinkate pageidavimo: {i.salyga.tekstas}</li>)}</ul>}
        </div><div>
        {p.pirma_diena[0] && <p class="pirmas"><b>Pirmas žingsnis.</b> {p.pirma_diena[0]}</p>}
        {(p.rankines_salygos.length > 0 || p.pirma_diena.length > 1) && (
          <details>
            <summary>Ko pasitikrinti pačiam ir visa pirma diena</summary>
            {p.rankines_salygos.length > 0 && <><h4>Pasitikrinkite patys</h4><ul>{p.rankines_salygos.map((r) => <li key={r}>{r}</li>)}</ul></>}
            <h4>Pirma diena</h4><ol>{p.pirma_diena.map((r) => <li key={r}>{r}</li>)}</ol>
          </details>
        )}
        </div></div>
        <Saltinis p={p} siandien={siandien} />
        <p class="mygtukai"><a class="mygtukas" href={`#/priemone/${p.id}`}>Skaičiuoti ir planuoti</a>
          <button type="button" class="mygtukas antras" aria-pressed={itraukta} onClick={() => perjunk('planas', p.id)}>{itraukta ? 'Plane ✓' : 'Į mano planą'}</button></p>
      </div>
    </article>
  );
}

export function Dalinai({ p }: { p: Eilute['p'] }) {
  if (p.patikimumas !== 'dalinai' && !p.ko_nezinom.length) return null;
  return <div class="dalinai"><b>Patikrinta tik iš dalies.</b>{p.ko_nezinom.length > 0 && <> Ko nežinome:<ul>{p.ko_nezinom.map((x) => <li key={x}>{x}</li>)}</ul></>}</div>;
}

export function Skaiciai({ e }: { e: Eilute }) {
  const { p, parama, srautas, tikimybe: t, valandos } = e; const b = useBukle();
  const paskola = p.tipas === 'paskola';
  const permaza = parama && p.suma.min !== null && parama.parama < p.suma.min;
  return (
    <>
      <dl class="skaiciai">
        {parama ? <>
          <div><dt>{paskola ? 'Paskola iki' : 'Duotų iki'}</dt><dd><mark>{eurai(parama.parama)}</mark></dd></div>
          <div><dt>Jūsų dalis</dt><dd>{eurai(parama.savi)}</dd></div>
          <div><dt>Sumokėti iš anksto</dt><dd class={e.aplinkybes.trukstaPinigu ? 'blogai' : ''}>{eurai(srautas!.isAnksto)}</dd></div>
        </> : <>
          <div><dt>Suma</dt><dd>{duodaPinigu(p) || p.suma.max !== null ? sumosTekstas(p) : 'pinigų neduoda'}</dd></div>
          {duodaPinigu(p) && <div><dt>{paskola ? 'Dengia' : 'Paramos dalis'}</dt><dd>{p.intensyvumas.max !== null ? `iki ${p.intensyvumas.max} %` : 'šaltinyje nenurodyta'}</dd></div>}
        </>}
        <div><dt>Darbas (mūsų įvertis)</dt><dd>{valandos.nuo}–{valandu(valandos.iki)}</dd></div>
        {t && <div><dt>Tikimybė (mūsų įvertis)</dt><dd>{t.lygis}, {t.nuo}–{t.iki} %</dd></div>}
      </dl>
      {b.projektoSuma && !parama && duodaPinigu(p) && <p class="pastaba">Kiek duotų jūsų projektui, pasakyti negalime: paramos dalis šaltinyje nenurodyta.</p>}
      {permaza && <p class="pastaba">Mažiausia galima suma – {eurai(p.suma.min!)}. Jūsų projektas šiai galimybei per mažas.</p>}
      {e.aplinkybes.trukstaPinigu && <p class="klaida">Savų pinigų neužteks: laukiant išmokos trūks apie {eurai(srautas!.truksta)}.</p>}
    </>
  );
}

function Patikslinimas({ e }: { e: Eilute }) {
  const b = useBukle();
  const [nezino, setNezino] = useState(false);
  const l = e.v.trukstaLauku[0]!;
  const k = klausimas(l); const reiksme = b.atsakymai[l];
  const kitos = e.v.trukstaLauku.length - 1;
  const intervalas = reiksme !== undefined && reiksme !== null;
  const reikia = e.v.neaisku.find((i) => (i.salyga.laukas === 'regionas' ? 'savivaldybe' : i.salyga.laukas) === l)!.salyga.tekstas;
  return (
    <div class="patikslinimas">
      <h4>{k.klausimas}</h4>
      <p>Reikalavimas: {reikia}.{intervalas && ` Jūsų atsakymas (${atsakymoTekstas(l, b.atsakymai)}) apima ribą, todėl reikia tikslesnio.`}{kitos > 0 && ` Po šio liks ${kiek(kitos, 'klausimas', 'klausimai', 'klausimų')}.`}</p>
      <Atsakymas key={l} k={k} reiksme={reiksme} etikete={k.klausimas} tikTiksliai={intervalas} rinktis={(v) => atsakyk(l, v)} zymeti={(v) => atsakyk(l, v)} />
      {!intervalas && <button type="button" class="nuoroda" onClick={() => { atsakyk(l, null); setNezino(true); }}>Nežinau</button>}
      {nezino && <p role="status">Gerai. Kol nežinote, šios galimybės nežymime kaip tinkamos. {k.kodel}</p>}
    </div>
  );
}
