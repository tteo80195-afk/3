import { useMemo, useState } from 'preact/hooks';
import { atsakyk, keisk, useBukle, useSiandien } from '../saugykla';
import { eilutes, pakopa, type Eilute } from '../duomenys';
import { juosta, menesiKada, menesioTrumpai, menesioVardas, pridekMenesiu, priemonesPlanas, tiltoKaina, type Juosta } from '../variklis/grynieji';
import { derinys } from '../variklis/deriniai';
import { dataZodziais, menesiu } from '../variklis/datos';
import { atsargiai, eurai } from '../variklis/formatai';
import { SrautoGrafikas } from '../ui/SrautoGrafikas';
import { IsmokosLaukas } from './Skaiciuokle';
import { pavadinimas, SkaiciausLaukas, Skelbia, sumosTekstas } from '../ui/bendri';

export function Grynieji() {
  const b = useBukle(); const siandien = useSiandien(); const eil = useMemo(() => eilutes(b, siandien), [b, siandien]);
  const duoda = (e: Eilute) => pakopa(e.p) === 0; const plane = b.planas.map((id) => eil.find((e) => e.p.id === id)).filter((e): e is Eilute => !!e && duoda(e));
  const kitos = eil.filter((e) => ['gali_dabar', 'ruoskis'].includes(e.grupe) && duoda(e) && !e.perDidele && (!e.p.tik_jei || e.tiketina) && !b.planas.includes(e.p.id)); 
  // Sąrašą įsimename atidarius: rikiuotė priklauso nuo kainos, tad rašant ją eilutė neturi dingti iš po rankų.
  const [ids] = useState<string[]>(() => (plane.length ? plane : kitos.slice(0, 5)).map((e) => e.p.id)); const galimos = ids.map((id) => eil.find((e) => e.p.id === id)).filter((e): e is Eilute => !!e);
  const [rinktos, setRinktos] = useState<string[]>(() => galimos.filter((e, i) => !i || b.skaiciuokles[e.p.id]?.projektas).map((e) => e.p.id));
  const mano = galimos.filter((e) => rinktos.includes(e.p.id)); const anketoje = atsargiai(b.atsakymai.nuosavos_lesos);
  // Skaičiuoklėje įrašyta suma tikslesnė už anketos rėžį; jei įrašytos kelios, imame mažiausią.
  const irasyta = mano.map((e) => b.skaiciuokles[e.p.id]?.savi).filter((n): n is number => n !== undefined); const turi = irasyta.length ? Math.min(...irasyta) : anketoje; const savi = turi ?? 0;
  const keiskSavus = (n: number | undefined) => { atsakyk('nuosavos_lesos', n); keisk((s) => ({ skaiciuokles: Object.fromEntries(Object.entries(s.skaiciuokles).map(([id, x]) => { const y = { ...x }; delete y.savi; return [id, y]; })) })); };
  const pirma = (e: Eilute) => e.p.tvarka === 'pirma_pirkti';
  const pl = (e: Eilute) => priemonesPlanas(e.p, siandien, b.skaiciuokles[e.p.id]);
  const j = juosta(mano.filter((e) => e.srautas).map((e) => ({ pav: e.p.pavadinimas, pradzia: pl(e).srautoPradzia, s: e.srautas! })), savi);
  const irasyk = (id: string, k: string, n: number | undefined) => keisk((s) => { const x = { ...s.skaiciuokles[id] }; if (n === undefined) delete x[k]; else x[k] = n; return { skaiciuokles: { ...s.skaiciuokles, [id]: x } }; });
  if (!galimos.length) return <section class="siauras"><h1 tabIndex={-1}>Kada išleisite, kada grįš</h1><p>Pirma pasirinkite, kokios paramos sieksite.</p><p><a class="mygtukas" href={b.eile.length ? '#/rezultatai' : '#/'}>{b.eile.length ? 'Mano rezultatai' : 'Pradėti patikrą'}</a></p></section>;
  return (
    <div class="grynieji">
      <h1 tabIndex={-1}>Kada išleisite, kada grįš</h1>
      <div class="par-dvi"><section>
        <h2>Ką skaičiuojame</h2>
        <SkaiciausLaukas etikete="Kiek savų pinigų turite" vienetas="€" reiksme={turi} keisti={keiskSavus} max={1e9} />
        <ul class="gr-dalys">{galimos.map((e) => { const yra = rinktos.includes(e.p.id); return (
          <li key={e.p.id}><label class="zymimas be-remo"><input type="checkbox" checked={yra} onChange={() => setRinktos((r) => (yra ? r.filter((x) => x !== e.p.id) : [...r, e.p.id]))} /><span>{pavadinimas(e.p)}<Skelbia p={e.p} /></span></label>
            {yra && <div class="laukai-dvi"><SkaiciausLaukas etikete="Kiek kainuos pirkinys" vienetas="€" reiksme={e.projektas ?? undefined} keisti={(n) => irasyk(e.p.id, 'projektas', n)} max={1e9} />
              <div class="laukas"><label for={`pr-${e.p.id}`}>{pirma(e) ? 'Kada pirksite' : 'Kada teiksite'}</label><select id={`pr-${e.p.id}`} value={pl(e).menuo} onChange={(x) => irasyk(e.p.id, 'pradzia', Number(x.currentTarget.value.replace('-', '')))}>{Array.from({ length: 24 }, (_, i) => pridekMenesiu(siandien.slice(0, 7), i)).map((m) => <option key={m} value={m}>{menesioVardas(m)}</option>)}</select></div></div>}
            {yra && !!e.projektas && e.p.fiksuota && <IsmokosLaukas p={e.p} />}
            {yra && !e.srautas && !(e.projektas && e.p.fiksuota) && <p class="pastaba">{e.reikiaProjekto ? `Reikia didesnio projekto: bent ${eurai(e.reikiaProjekto)}.` : e.projektas ? <>Šaltinyje neparašyta, kokią dalį dengia. <a href={`#/priemone/${e.p.id}`}>Įrašykite ją skaičiuoklėje</a>.</> : 'Įrašykite, kiek kainuos pirkinys.'}</p>}
            {yra && pl(e).pavelavo && <p class="ispejimas"><strong>Pavėluotumėte.</strong> {pirma(e) ? `Prašymą teiktumėte ${menesiKada(pl(e).teikimas)}, o priėmimas` : 'Priėmimas'} baigiasi {dataZodziais(e.p.terminas.iki!)}</p>}
            {yra && (e.p.statusas === 'uzdarytas' || e.p.statusas === 'sustabdytas') && <p class="pastaba">Dabar uždaryta. Mėnesį, kai vėl priims, įrašykite patys.</p>}
            {yra && !e.p.terminas.nuo && e.p.statusas === 'planuojamas' && <p class="pastaba">Priėmimo pradžia nepaskelbta. Mėnesį pakeiskite patys.</p>}</li>); })}</ul>
        {mano.length > 1 && <p class="pastaba-pilka">Skaičiuojame atskirus pirkinius. To paties pirkinio dviem paramoms neteikite. <a href="#/deriniai">Ką galima kartu</a></p>}
      </section><section>{j ? <Atsakymas j={j} savi={savi} mano={mano} eil={eil} /> : <p>Pažymėkite bent vieną paramą ir įrašykite pirkinio kainą.</p>}</section></div>
    </div>
  );
}

/** Skaičiai tie patys, kuriais skaičiuota: skirtingoms priemonėms jie skiriasi. */
export function laikoTekstas(mano: Pick<Eilute, 'laikas'>[]): string {
  const t = new Set(mano.flatMap(({ laikas: l }) => (l ? [`sprendimas – ${l.sprendimasMen}, pirkimas ir darbai – ${l.darbaiMen}, išmoka – ${l.ismokaMen} mėn.`] : [])));
  return `Laikas dažniausiai yra mūsų prielaida${t.size === 1 ? `: ${[...t][0]}` : '.'}`;
}

function Atsakymas({ j, savi, mano, eil }: { j: Juosta; savi: number; mano: Eilute[]; eil: Eilute[] }) {
  const m = (n: number) => pridekMenesiu(j.pirmas, n);
  return (
    <>
      <div role="status">{j.truksta > 0 ? <><h2>Labiausiai trūks <mark>{eurai(j.truksta)}</mark></h2><p>{j.kada === j.nuo ? `Tai bus ${menesiKada(m(j.kada!))}.` : `Pirmą kartą pritrūks ${menesiKada(m(j.nuo!))}, labiausiai – ${menesiKada(m(j.kada!))}.`}</p></> : <><h2>Savų pinigų užteks</h2><p>Mažiausiai liks {eurai(Math.min(...j.menesiai.map((x) => x.dugnas)))}.</p></>}</div>
      <SrautoGrafikas s={j} menesis={(n) => [menesioTrumpai(m(n)), menesioVardas(m(n))]} />
      <h3>Mėnuo po mėnesio</h3>
      <ol class="laiko-juosta">{j.menesiai.filter((x) => x.ivykiai.length || x.islaidos || x.iplaukos).map((x) => <li key={x.men}><b>{menesioVardas(m(x.men))}</b><div>{x.islaidos > 0 && <p class="lj-minus">Sumokate {eurai(x.islaidos)}</p>}{x.iplaukos > 0 && <p class="lj-plius">Gaunate {eurai(x.iplaukos)}</p>}{x.ivykiai.map((t) => <p key={t}>{t}</p>)}</div></li>)}</ol>
      <p>Iš viso sumokėsite {eurai(j.sumokesite)}, grįš {eurai(j.gausite)}.</p>
      {j.truksta > 0 && <Tiltas j={j} savi={savi} mano={mano} eil={eil} />}
      <p class="saltinis">{laikoTekstas(mano)} Pakeisti galite kiekvienos priemonės skaičiuoklėje. Jei paramos neskirtų, visą sumą sumokėtumėte patys.</p>
    </>
  );
}

/** Kaip išgyventi iki išmokos: tinkamos paskolos ir kiek jos kainuotų, bei keliai be paskolos. */
function Tiltas({ j, savi, mano, eil }: { j: Juosta; savi: number; mano: Eilute[]; eil: Eilute[] }) {
  const [proc, setProc] = useState<number | undefined>(); const men = j.tiltasMen;
  const paskolos = eil.filter((e) => e.p.tipas === 'paskola' && ['gali_dabar', 'patikslink'].includes(e.grupe) && !e.perDidele && (e.p.suma.max === null || e.p.suma.max >= j.truksta) && (e.p.suma.min ?? 0) <= j.truksta && !mano.some((x) => derinys(x.p, e.p).isvada === 'negalima'))
    .sort((a, b) => Number(b.p.tikslai.includes('apyvartines')) - Number(a.p.tikslai.includes('apyvartines')) || (a.p.suma.max ?? 1e9) - (b.p.suma.max ?? 1e9)).slice(0, 4);
  return (
    <section class="tiltas"><h2>Kaip pergyventi iki išmokos</h2>
      {j.pabaigoje < 0 && <p class="ispejimas"><strong>{eurai(-j.pabaigoje)} parama nepadengs.</strong> Pasiskolinę šią dalį grąžinsite iš savo pajamų.</p>}
      <ul><li>Paklauskite skelbėjo, ar duoda avansą.</li><li>Paklauskite pardavėjo, ar galima mokėti dalimis arba po išmokos.</li><li>Pirkite etapais, jei tai leidžia sutartis.</li></ul>
      <h3>Paskola {eurai(j.truksta)}, bent {menesiu(men).replace(/mėnuo$/, 'mėnesiui').replace(/mėnesiai$/, 'mėnesiams')}</h3>
      <SkaiciausLaukas etikete="Kokias metines palūkanas siūlo" vienetas="%" reiksme={proc} keisti={setProc} max={100} pagalba="Tikslias pasako tik skolintojas" />
      {proc !== undefined && <p role="status">Palūkanos kainuotų apie <b>{eurai(tiltoKaina(j.truksta, proc, men))}</b>. Mokesčių už sutartį neskaičiavome.</p>}
      {paskolos.length ? <><p>Jums gali tikti:</p><ul class="trumpos">{paskolos.map((e) => <li key={e.p.id}><a href={`#/priemone/${e.p.id}`}>{pavadinimas(e.p)}</a><Skelbia p={e.p} /><p>{sumosTekstas(e.p)}{e.grupe === 'patikslink' && '. Dar reikia patikslinti sąlygas'}</p></li>)}</ul></>
        : <p>Lengvatinės paskolos tokiai sumai mūsų sąraše neradome. Klauskite savo banko ar kredito unijos.</p>}
      <p>Prieš pasirašydami paklauskite paramos skelbėjo, ar ši paskola netrukdo. <a href="#/deriniai">Ką galima imti kartu</a></p>
    </section>
  );
}
