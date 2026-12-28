import { useState } from 'preact/hooks';
import { keisk, useBukle, useSiandien } from '../saugykla';
import { dataZodziais } from '../variklis/datos';
import { atsargiai, eurai, euraiCentais } from '../variklis/formatai';
import { ics } from '../variklis/kalendorius';
import {
  arVerta, klaustiIki, PATIKRA, PIRKIMU_SALTINIAI, pasiulymoDokumentas, pasiulymoIvykis, skaiciuokKaina, suderinkPasiulyma, valandosIkainis, VERTOS_KLAUSIMAI, type Atsakymas, type Kaina, type Pasiulymas, type VertosVerdiktas,
} from '../variklis/pirkimai';
import { atsisiusti, SkaiciausLaukas, TekstoLaukas } from '../ui/bendri';
import { DokumentoPerziura } from '../ui/DokumentoPerziura';
import { Atsisiuntimas } from '../ui/Atsisiuntimas';

const ZINGSNIAI = [['pirkimas', 'Pirkimas'], ['kaina', 'Kaina'], ['dokumentas', 'Pasiūlymas']] as const;
const VERDIKTAI: Record<VertosVerdiktas, [string, string, string]> = {
  verta: ['Verta', 'gali_dabar', 'Pagal jūsų atsakymus kliūčių nėra. Ar laimėsite, priklauso nuo kitų pasiūlymų.'],
  atsargiai: ['Atsargiai', 'ruoskis', 'Teikti galima, bet pirma išspręskite, kas pažymėta šauktuku.'],
  neverta: ['Neverta', 'netinka', 'Pažymėta raudonai: su tuo pasiūlymas nelaimės arba atneš nuostolį.'],
  patikslink: ['Reikia atsakymo', 'patikslink', 'Dar trūksta atsakymų, todėl nespėjame.'],
};

export function PasiulymoVedlys({ id, zingsnis }: { id: string; zingsnis?: string }) {
  const b = useBukle(); const siandien = useSiandien();
  const p = suderinkPasiulyma(b.pirkimai[id]);
  if (!p) return <section class="siauras"><h1 tabIndex={-1}>Tokio pasiūlymo nėra</h1><p>Pasiūlymai laikomi tik toje naršyklėje, kurioje sukurti.</p><p><a class="mygtukas" href="#/pirkimai/pasiulymai">Visi pasiūlymai</a></p></section>;
  const nr = Math.max(0, ZINGSNIAI.findIndex((z) => z[0] === zingsnis)); const z = ZINGSNIAI[nr]!; const kitas = ZINGSNIAI[nr + 1];
  const set = (x: Partial<Pasiulymas>) => keisk((s) => ({ pirkimai: { ...s.pirkimai, [id]: { ...suderinkPasiulyma(s.pirkimai[id])!, ...x, keista: new Date().toISOString() } } }));
  const setK = (x: Partial<Kaina>) => keisk((s) => { const d = suderinkPasiulyma(s.pirkimai[id])!; return { pirkimai: { ...s.pirkimai, [id]: { ...d, kaina: { ...d.kaina, ...x }, keista: new Date().toISOString() } } }; });
  return (
    <div class="paraiska">
      <p><a href="#/pirkimai/pasiulymai">Visi pasiūlymai</a></p>
      <nav class="zingsniu-juosta" aria-label="Pasiūlymo žingsniai">{ZINGSNIAI.map(([k, t]) => <a key={k} href={`#/pasiulymas/${id}/${k}`} aria-current={k === z[0] ? 'step' : undefined}>{t}</a>)}</nav>
      <div class="par-dvi">
        <section key={z[0]}>
          <h1 tabIndex={-1}>{z[0] === 'pirkimas' ? 'Ką radote pirkime' : z[0] === 'kaina' ? 'Kiek prašyti' : 'Pasiūlymas pirkėjui'}</h1>
          {z[0] === 'pirkimas' ? <Pirkimas p={p} set={set} setK={setK} siandien={siandien} /> : z[0] === 'kaina' ? <KainosForma p={p} setK={setK} /> : <Rekvizitai p={p} set={set} siandien={siandien} />}
          <p class="mygtukai">{kitas && <a class="mygtukas" href={`#/pasiulymas/${id}/${kitas[0]}`}>Toliau: {kitas[1].toLowerCase()}</a>}{nr > 0 && <a href={`#/pasiulymas/${id}/${ZINGSNIAI[nr - 1]![0]}`}>Atgal</a>}</p>
        </section>
        <aside>
          {z[0] === 'kaina' && <KainosLapas p={p} />}
          {z[0] === 'dokumentas' ? <DokumentoPerziura d={pasiulymoDokumentas(p, dataZodziais(siandien))} /> : <Verta p={p} siandien={siandien} savi={atsargiai(b.atsakymai.nuosavos_lesos)} />}
        </aside>
      </div>
    </div>
  );
}

function Verta({ p, siandien, savi }: { p: Pasiulymas; siandien: string; savi?: number }) {
  const v = arVerta(p, siandien, savi); const [pav, kl, tekstas] = VERDIKTAI[v.verdiktas];
  return (
    <section class="verta">
      <h2>Ar verta teikti?</h2>
      <p role="status"><span class={`antspaudas didelis a-${kl}`}>{pav}</span></p>
      <p>{tekstas}</p>
      <ul class="salygos">{v.priezastys.map((x) => <li key={x.tekstas} class={`s-${x.r}${x.minksta ? ' minksta' : ''}`}><span>{x.tekstas}</span></li>)}</ul>
    </section>
  );
}

const ATSAKYMAI: [Atsakymas, string][] = [['taip', 'Taip'], ['ne', 'Ne'], ['nezinau', 'Dar nežinau']];
function Pirkimas({ p, set, setK, siandien }: { p: Pasiulymas; set: (x: Partial<Pasiulymas>) => void; setK: (x: Partial<Kaina>) => void; siandien: string }) {
  return (
    <>
      <TekstoLaukas etikete="Pirkimo pavadinimas" reiksme={p.pavadinimas} keisti={(pavadinimas) => set({ pavadinimas })} vietoj="pvz., Mokyklos koridoriaus apšvietimo keitimas" />
      <TekstoLaukas etikete="Kas perka" reiksme={p.pirkejas} keisti={(pirkejas) => set({ pirkejas })} />
      <div class="dvi">
        <TekstoLaukas etikete="Pirkimo ID" reiksme={p.nr} keisti={(nr) => set({ nr })} />
        <TekstoLaukas etikete="Teikti iki" data reiksme={p.terminas} keisti={(terminas) => set({ terminas })} />
      </div>
      {p.terminas && p.terminas >= siandien && klaustiIki(p.terminas) >= siandien && <p>Neaišku? Mažos vertės pirkime pirkėjo klauskite iki <b>{dataZodziais(klaustiIki(p.terminas))}</b> Kituose pirkimuose datą rasite dokumentuose.</p>}
      {p.terminas && p.terminas >= siandien && <p><button type="button" class="tylus" onClick={() => atsisiusti(ics([pasiulymoIvykis(p)], new Date()), 'pasiulymo-terminas.ics', 'text/calendar;charset=utf-8')}>Įsidėti terminą į kalendorių (.ics)</button></p>}
      <SkaiciausLaukas etikete="Numatoma vertė" vienetas="€" max={1e8} reiksme={p.kaina.biudzetas ?? undefined} keisti={(n) => setK({ biudzetas: n && n > 0 ? n : null })} pagalba="Jei skelbime jos nėra, palikite tuščią. Pasitikrinkite, ar ji be PVM: lyginame su jūsų kaina be PVM." />
      {VERTOS_KLAUSIMAI.map((q) => (
        <fieldset class="klausimas3" key={q.id}>
          <legend>{q.tekstas}</legend><small>{q.pagalba}</small>
          <div class="segmentai">{ATSAKYMAI.map(([v, t]) => <button type="button" key={v} aria-pressed={p.atsakymai[q.id] === v} onClick={() => set({ atsakymai: { ...p.atsakymai, [q.id]: v } })}>{t}</button>)}</div>
        </fieldset>
      ))}
    </>
  );
}

function KainosForma({ p, setK }: { p: Pasiulymas; setK: (x: Partial<Kaina>) => void }) {
  const k = p.kaina; const [noriu, setN] = useState<number>(); const [isl, setI] = useState<number>(); const [val, setV] = useState<number>();
  const siulo = valandosIkainis(noriu ?? 0, isl ?? 0, val ?? 0);
  const F = (id: 'medziagos' | 'valandos' | 'ikainis' | 'km' | 'kmKaina' | 'kita' | 'rengimoVal' | 'atsarga' | 'pelnas' | 'pvm', etikete: string, vienetas: string, max: number, pagalba?: string) =>
    <SkaiciausLaukas key={id} etikete={etikete} vienetas={vienetas} max={max} reiksme={k[id] || undefined} vietoj="0" keisti={(n) => setK({ [id]: n ?? 0 })} pagalba={pagalba} />;
  return (
    <>
      {F('medziagos', 'Medžiagos ir detalės', '€', 1e8, k.pvmMoketojas ? 'Be PVM.' : 'Tiek, kiek mokėsite parduotuvėje, su PVM.')}
      <div class="dvi">{F('valandos', 'Darbo valandos', 'val.', 1e6, 'Visų žmonių kartu.')}{F('ikainis', 'Valandos kaina', '€', 1e4, 'Su mokesčiais.')}</div>
      <details class="paaiskinta">
        <summary>Nežinau savo valandos kainos</summary>
        <SkaiciausLaukas etikete="Kiek per mėnesį norite gauti prieš mokesčius" vienetas="€" max={1e6} reiksme={noriu} keisti={setN} />
        <SkaiciausLaukas etikete="Mėnesio išlaidos, kurios yra ir be darbo" vienetas="€" max={1e6} reiksme={isl} keisti={setI} pagalba="Automobilis, draudimas, telefonas, įrankiai, buhalterija." />
        <SkaiciausLaukas etikete="Klientams parduotos valandos per mėnesį" vienetas="val." max={400} reiksme={val} keisti={setV} pagalba="Tik apmokamos. Kelionės, sąmatos ir pirkiniai čia nesiskaito." />
        {siulo !== null && <p class="mygtukai"><span>Reikia bent <b>{euraiCentais(siulo)}</b> už valandą.</span><button type="button" class="mygtukas antras" onClick={() => setK({ ikainis: siulo })}>Naudoti</button></p>}
      </details>
      <div class="dvi">{F('km', 'Kilometrai iš viso', 'km', 1e6, 'Pirmyn ir atgal, visos dienos.')}{F('kmKaina', 'Kilometro kaina', '€', 100, 'Degalai ir dėvėjimasis.')}</div>
      {F('kita', 'Nuoma, subrangovai, atliekų išvežimas', '€', 1e8)}
      {F('rengimoVal', 'Pasiūlymo ir dokumentų pildymas', 'val.', 1000, 'Šias valandas dažnai pamirštama įskaičiuoti.')}
      <div class="dvi">{F('atsarga', 'Atsarga netikėtumams', '%', 100)}{F('pelnas', 'Pelnas', '%', 500)}</div>
      <label class="zymimas be-remo"><input type="checkbox" checked={k.pvmMoketojas} onChange={(e) => setK({ pvmMoketojas: e.currentTarget.checked })} /><span>Esu PVM mokėtojas</span></label>
      {k.pvmMoketojas && F('pvm', 'PVM tarifas', '%', 100)}
      <p class="kodel">Kilometro kaina, 4 pildymo valandos, 10 % atsarga ir pelnas – mūsų pradiniai spėjimai. Pakeiskite pagal save.</p>
    </>
  );
}

function KainosLapas({ p }: { p: Pasiulymas }) {
  const k = p.kaina; const r = skaiciuokKaina(k);
  if (!r) return <section class="popierius"><h2>Jūsų kaina</h2><p>Įrašykite medžiagas arba darbo valandas ir jų kainą.</p></section>;
  const eil: [string, number][] = ([['Medžiagos', k.medziagos], ['Darbas', r.darbas], ['Kelionės', r.kelione], ['Nuoma ir subrangovai', k.kita], ['Dokumentų pildymas', r.rengimas]] as [string, number][]).filter((x) => x[1] > 0);
  return (
    <section class="popierius kainos-lapas">
      <h2>Jūsų kaina</h2>
      <p class="kaina-didele"><mark>{euraiCentais(r.suPvm)}</mark> {k.pvmMoketojas ? 'su PVM' : 'PVM neskaičiuojamas'}</p>
      <table>
        <tbody>
          {eil.map(([t, n]) => <tr key={t}><td>{t}</td><td>{euraiCentais(n)}</td></tr>)}
          <tr class="tarpine"><td>Savikaina. Pigiau dirbsite nuostolingai</td><td>{euraiCentais(r.savikaina)}</td></tr>
          <tr><td>Atsarga {k.atsarga.toLocaleString('lt-LT')} %</td><td>{euraiCentais(r.atsarga)}</td></tr>
          <tr><td>Pelnas {k.pelnas.toLocaleString('lt-LT')} %</td><td>{euraiCentais(r.pelnas)}</td></tr>
          <tr class="tarpine"><td>Kaina{k.pvmMoketojas ? ' be PVM' : ''}</td><td>{euraiCentais(r.kaina)}</td></tr>
          {k.pvmMoketojas && <tr><td>PVM {k.pvm.toLocaleString('lt-LT')} %</td><td>{euraiCentais(r.pvm)}</td></tr>}
        </tbody>
      </table>
      {r.isKisenes > 0 && <p>Kol pirkėjas sumokės, iš savų pinigų reikės maždaug <b>{eurai(r.isKisenes)}</b>. Paprastai apmokama per 30 dienų nuo sąskaitos; tikslų laiką rasite sutarties projekte.</p>}
    </section>
  );
}

function Rekvizitai({ p, set, siandien }: { p: Pasiulymas; set: (x: Partial<Pasiulymas>) => void; siandien: string }) {
  return (
    <>
      <aside class="ispejimas"><strong>Pirkėjas pridėjo savo formą?</strong> Pildykite ją: kitokį pasiūlymą gali atmesti. Iš čia persirašykite kainą ir aprašymą.</aside>
      <TekstoLaukas etikete="Jūsų vardas, pavardė arba įmonė" reiksme={p.vardas} keisti={(vardas) => set({ vardas })} />
      <TekstoLaukas etikete="Įmonės kodas arba veiklos pažymos numeris" reiksme={p.veiklosNr} keisti={(veiklosNr) => set({ veiklosNr })} pagalba="Asmens kodo nerašykite." />
      <TekstoLaukas etikete="Telefonas, el. paštas" reiksme={p.kontaktai} keisti={(kontaktai) => set({ kontaktai })} pagalba="Lieka tik jūsų įrenginyje." />
      <TekstoLaukas etikete="Ką tiksliai padarysite?" eilutes={4} reiksme={p.darbai} keisti={(darbai) => set({ darbai })} vietoj="pvz., Nuimsiu 24 senus šviestuvus, sumontuosiu naujus LED šviestuvus, patikrinsiu instaliaciją ir išvešiu atliekas." />
      <TekstoLaukas etikete="Per kiek laiko atliksite?" reiksme={p.atlikimas} keisti={(atlikimas) => set({ atlikimas })} vietoj="pvz., per 20 darbo dienų nuo sutarties pasirašymo" />
      <TekstoLaukas etikete="Garantija (nebūtina)" reiksme={p.garantija} keisti={(garantija) => set({ garantija })} />
      <SkaiciausLaukas etikete="Pasiūlymas galioja" vienetas="d." max={365} reiksme={p.galiojaDienu} keisti={(n) => set({ galiojaDienu: Math.max(1, Math.round(n ?? 1)) })} pagalba="Įrašykite tiek, kiek prašo pirkėjas." />
      {p.kaina.medziagos > 0 && <label class="zymimas be-remo"><input type="checkbox" checked={p.atskirai} onChange={(e) => set({ atskirai: e.currentTarget.checked })} /><span>Medžiagas ir darbus rodyti atskirai</span></label>}
      <Atsisiuntimas d={() => pasiulymoDokumentas(p, dataZodziais(siandien))} />
      <h2 id="patikra">Prieš pateikdami pasitikrinkite</h2>
      <p role="status">{p.patikrinta.length === PATIKRA.length ? 'Viskas pažymėta. Teikite.' : `Pažymėta ${p.patikrinta.length} iš ${PATIKRA.length}.`}</p>
      <ul class="zymimi">{PATIKRA.map((x) => <li key={x.id}><label class="zymimas"><input type="checkbox" checked={p.patikrinta.includes(x.id)} onChange={() => set({ patikrinta: p.patikrinta.includes(x.id) ? p.patikrinta.filter((y) => y !== x.id) : [...p.patikrinta, x.id] })} /><span>{x.tekstas}</span></label></li>)}</ul>
      <p class="saltinis">Sąrašas sudarytas mūsų, pagal <a href={PIRKIMU_SALTINIAI.atmetimas.url} target="_blank" rel="noreferrer noopener">{PIRKIMU_SALTINIAI.atmetimas.pav}</a> (neoficialus). Tikrinta {dataZodziais(PIRKIMU_SALTINIAI.tikrinta)}</p>
    </>
  );
}
