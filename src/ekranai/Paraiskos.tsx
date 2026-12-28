import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { keisk, perjunk, useBukle, useSiandien } from '../saugykla';
import { eilute, eilutes, PRIEMONES } from '../duomenys';
import { dataZodziais, kiek, vilniausData } from '../variklis/datos';
import { beTasko, eurai, euraiCentais, mazoji } from '../variklis/formatai';
import { tekstu } from '../variklis/dokumentas';
import type { Priemone } from '../tipai';
import { papildyk } from '../variklis/klausimai';
import {
  dokumentas, isViso, priesSiunciant, naujasJuodrastis, paramaIs, patikra, skyrius, suderinkJuodrasti, ZINGSNIAI, type Juodrastis, type Pastaba, type Zingsnis,
} from '../variklis/juodrastis';
import { FORMOS } from '../variklis/formos';
import { eiti, SkaiciausLaukas, TekstoLaukas } from '../ui/bendri';
import { Blokai, DokumentoPerziura } from '../ui/DokumentoPerziura';
import { Atsisiuntimas } from '../ui/Atsisiuntimas';

const visi = (x: Record<string, unknown>) => Object.values(x).map(suderinkJuodrasti).filter((j): j is Juodrastis => !!j).sort((a, b) => b.keista.localeCompare(a.keista));

export function sukurkJuodrasti(priemonesId: string | null) {
  const id = `j${Date.now().toString(36)}`;
  const p = PRIEMONES.find((x) => x.id === priemonesId) ?? null;
  keisk((b) => ({ juodrasciai: { ...b.juodrasciai, [id]: naujasJuodrastis(id, p, new Date().toISOString(), p ? eilute(p, b, vilniausData(new Date())).dalis : undefined) } }));
  eiti(`paraiska/${id}/pareiskejas`);
}

export function Paraiskos() {
  const b = useBukle(); const siandien = useSiandien();
  const [trinti, setTrinti] = useState<string | null>(null);
  const j = visi(b.juodrasciai); const pr = papildyk(b.atsakymai);
  const siulomos = useMemo(() => eilutes(b, siandien).filter((e) => b.planas.includes(e.p.id) || e.grupe === 'gali_dabar' || e.grupe === 'ruoskis').slice(0, 6), [b, siandien]);
  return (
    <div class="siauras platesnis">
      <h1 tabIndex={-1}>Paraiškos juodraštis</h1>
      <p class="ivadas">Paklausime paprastai, surašysime tvarkingai. Tekstą galėsite atsisiųsti arba po skyrių nukopijuoti į paraiškos formą.</p>
      {j.length > 0 && (
        <section>
          <h2>Mano juodraščiai</h2>
          <ul class="trumpos">
            {j.map((x) => {
              const svarbiu = patikra(x, pr, PRIEMONES.find((p) => p.id === x.priemone) ?? null).filter((y) => y.svarbi).length;
              return (
                <li key={x.id} class="su-mygtuku">
                  <span><a href={`#/paraiska/${x.id}/pareiskejas`}>{x.pavadinimas.trim() || 'Juodraštis be pavadinimo'}</a><p>{PRIEMONES.find((p) => p.id === x.priemone)?.pavadinimas ?? 'Be konkrečios galimybės'}. {svarbiu ? `Dar trūksta: ${svarbiu}.` : 'Svarbiausia užpildyta.'}</p></span>
                  {trinti === x.id
                    ? <span class="mygtukai"><button type="button" class="mygtukas pavojus" onClick={() => { keisk((s) => { const n = { ...s.juodrasciai }; delete n[x.id]; return { juodrasciai: n }; }); setTrinti(null); }}>Ištrinti</button><button type="button" class="mygtukas antras" onClick={() => setTrinti(null)}>Palikti</button></span>
                    : <button type="button" class="tylus" aria-label={`Ištrinti juodraštį ${x.pavadinimas}`} onClick={() => setTrinti(x.id)}>Ištrinti</button>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section>
        <h2>Pildyti tikrą savivaldybės formą</h2>
        <p>Atsakote paprastai, o gaunate užpildytą pačios savivaldybės dokumentą.</p>
        <ul class="trumpos">{FORMOS.map((f) => { const p = PRIEMONES.find((x) => x.id === f.priemone); return p && <li key={f.priemone}><a href={`#/forma/${f.priemone}/jus`}>{p.skelbia}</a><p>{p.pavadinimas}{b.formos[f.priemone] ? '. Jau pradėjote pildyti' : ''}</p></li>; })}</ul>
      </section>
      <section>
        <h2>Pradėti juodraštį</h2>
        {siulomos.length > 0 && <div class="variantai">{siulomos.map((e) => <button type="button" key={e.p.id} class="variantas" onClick={() => sukurkJuodrasti(e.p.id)}><b>{e.p.pavadinimas}</b></button>)}</div>}
        <p><button type="button" class="mygtukas antras" onClick={() => sukurkJuodrasti(null)}>Juodraštis be konkrečios galimybės</button></p>
      </section>
    </div>
  );
}

type Rusis = 'verslas' | 'ukis' | 'bendruomene';
/** Pavyzdžiai išgalvoti – parodo, kiek konkretumo reikia. */
const PVZ: Record<Rusis, Record<string, string>> = {
  verslas: {
    veikla: 'Gaminu baldus pagal užsakymą gyventojams ir mažoms kavinėms. Daugiausia stalus, spintas ir virtuves.',
    patirtis: 'Dirbu 6 metus, per pernai atlikau 48 užsakymus. Pusė klientų grįžta arba atsiunčia pažįstamus.',
    problema: 'Plokštes pjaunu senomis staklėmis, po kiekvieno pjūvio kraštus šlifuoju rankomis. Didesnių užsakymų atsisakau, nes nespėju.',
    zala: 'Kiekvienam užsakymui sugaištu 6 valandas šlifavimui. Per pernai atsisakiau 14 užsakymų, tai apie 9000 eurų pajamų.',
    sprendimas: 'Nupirksiu formatines pjovimo stakles su dulkių ištraukimu ir pastatysiu jas dabartinėse dirbtuvėse.',
    kodel: 'Lyginau trijų tiekėjų stakles. Pigesnės netinka, nes nepjauna 3 metrų plokščių, o tokių reikia pusei užsakymų.',
    nauda: 'Klientai baldų lauks 3 savaites vietoj 6. Medžiagas perku iš dviejų rajono lentpjūvių, tad užsakymų padaugės ir joms.',
    savoLesos: 'Turiu 8000 eurų santaupų, likusią dalį iki išmokos padengsiu banko kredito linija.',
    testinumas: 'Staklės tarnaus bent 10 metų. Iš papildomų užsakymų jų priežiūrai kasmet atidėsiu 600 eurų.',
  },
  ukis: {
    veikla: 'Auginu daržoves 8 hektaruose ir parduodu jas ūkininkų turguje bei dviem mokykloms.',
    patirtis: 'Ūkininkauju 5 metus, pernai užauginau 40 tonų daržovių.',
    problema: 'Daržoves laistau rankiniu būdu iš tvenkinio. Sausomis savaitėmis nespėju aplaistyti viso ploto.',
    zala: 'Pernai dėl sausros praradau 9 tonas derliaus, tai apie 6500 eurų.',
    sprendimas: 'Įrengsiu lašelinę laistymo sistemą 4 hektaruose su siurbliu ir valdikliu.',
    kodel: 'Lašelinė sistema sunaudoja mažiau vandens nei purkštuvai, o mano tvenkinys vasarą nusenka.',
    nauda: 'Mokyklos visą sezoną gaus vietines daržoves be pertrūkių.',
    savoLesos: 'Turiu 7000 eurų, o įrangos tiekėjas sutinka palaukti 60 dienų.',
    testinumas: 'Išsaugotas derlius padengs sistemos priežiūrą, ji kainuos apie 400 eurų per metus.',
  },
  bendruomene: {
    veikla: 'Bendruomenė vienija 64 kaimo gyventojus. Rengiame šventes, mokymus ir vaikų vasaros stovyklą.',
    patirtis: 'Per pernai surengėme 11 renginių, juose dalyvavo apie 400 žmonių.',
    problema: 'Salėje nėra šildymo ir trūksta kėdžių, todėl nuo spalio iki balandžio renginių nerengiame.',
    zala: 'Pusę metų 64 nariai neturi kur susitikti. Pernai atšaukėme 5 renginius.',
    sprendimas: 'Nupirksime oro šilumos siurblį ir 40 kėdžių. Salę išdažysime patys.',
    kodel: 'Vertinome ir elektrinius radiatorius, bet jų elektra per žiemą kainuotų dvigubai brangiau.',
    nauda: 'Sale naudosis ir kaimo jaunimas, ir vyresni žmonės, kuriems sunku nuvykti į miestelį.',
    savoLesos: 'Prisidėsime 600 eurų iš nario mokesčių ir 120 savanoriško darbo valandų.',
    testinumas: 'Elektrą apmokėsime iš salės nuomos šventėms, planuojame 10 nuomų per metus.',
  },
};
const RODIKLIAI: Record<Rusis, string[]> = {
  verslas: ['Užsakymai per mėnesį', 'Vieno užsakymo trukmė, val.', 'Metų pajamos, €', 'Darbuotojai'],
  ukis: ['Derlius per metus, t', 'Dirbamas plotas, ha', 'Metų pajamos, €', 'Prarastas derlius, t'],
  bendruomene: ['Renginiai per metus', 'Dalyviai per metus', 'Savanoriai', 'Mėnesiai, kai veikia salė'],
};
const DARBAI: Record<Rusis, [string, number, number][]> = {
  verslas: [['Sutartis su tiekėju ir užsakymas', 1, 1], ['Pristatymas ir montavimas', 2, 2], ['Išbandymas ir darbo pradžia', 4, 1], ['Ataskaita ir mokėjimo prašymas', 5, 1]],
  ukis: [['Sutartis su tiekėju ir užsakymas', 1, 1], ['Įrengimas', 2, 2], ['Išbandymas lauke', 4, 1], ['Ataskaita ir mokėjimo prašymas', 5, 1]],
  bendruomene: [['Pirkiniai', 1, 1], ['Savanorių darbai', 2, 2], ['Pirmas renginys', 4, 1], ['Ataskaita', 5, 1]],
};
/** Kai pinigus grąžina už jau nupirktą daiktą, sutarties su skelbėju prieš pirkimą nebūna. */
export const PIRMA_PIRKTI: [string, number, number][] = [['Paklausti skelbėjo, ar pirkinys tinka, ir nupirkti', 1, 1], ['Apmokėti pavedimu, gauti sąskaitą', 1, 1], ['Pateikti prašymą su sąskaitomis', 2, 1], ['Sulaukti sprendimo ir išmokos', 3, 4]];
const RIZIKOS: [string, string][] = [
  ['Pabrangs įranga', 'Kainą fiksuosime pasiūlyme raštu, o skirtumą padengsime savo lėšomis.'],
  ['Vėluos pristatymas', 'Sutartyje nurodysime terminą ir delspinigius, grafike paliksime mėnesio atsargą.'],
  ['Parama bus išmokėta vėliau, nei tikimės', 'Iš anksto susitarsime dėl mokėjimo dalimis arba trumpalaikės paskolos.'],
  ['Užsakymų bus mažiau, nei planuojame', 'Dar prieš pirkdami susitarsime su esamais klientais ir pasiūlysime naują paslaugą.'],
];

export function Paraiska({ id, zingsnis }: { id: string; zingsnis?: string }) {
  const b = useBukle(); const siandien = useSiandien();
  const juosta = useRef<HTMLElement>(null);
  useLayoutEffect(() => { const n = juosta.current; const a = n?.querySelector<HTMLElement>('[aria-current]'); if (n && a) n.scrollLeft = a.offsetLeft - 16; }, [zingsnis]);
  const j = suderinkJuodrasti(b.juodrasciai[id]);
  if (!j) return <section class="siauras"><h1 tabIndex={-1}>Tokio juodraščio nėra</h1><p>Juodraščiai laikomi tik toje naršyklėje, kurioje sukurti.</p><p><a class="mygtukas" href="#/paraiskos">Visi juodraščiai</a></p></section>;
  const pr = papildyk(b.atsakymai); const p = PRIEMONES.find((x) => x.id === j.priemone) ?? null;
  const pastabos = patikra(j, pr, p);
  const perziura = zingsnis === 'perziura';
  const nr = Math.max(0, ZINGSNIAI.findIndex((z) => z.id === zingsnis)); const z = ZINGSNIAI[nr]!;
  const set = (x: Partial<Juodrastis>) => keisk((s) => ({ juodrasciai: { ...s.juodrasciai, [id]: { ...suderinkJuodrasti(s.juodrasciai[id])!, ...x, keista: new Date().toISOString() } } }));
  const kitas = ZINGSNIAI[nr + 1];
  return (
    <div class="paraiska">
      <p><a href="#/paraiskos">Visi juodraščiai</a></p>
      <nav class="zingsniu-juosta" ref={juosta} aria-label="Paraiškos skyriai">
        {ZINGSNIAI.map((x) => {
          const s = pastabos.filter((y) => y.z === x.id && y.svarbi).length;
          return <a key={x.id} href={`#/paraiska/${id}/${x.id}`} aria-current={!perziura && x.id === z.id ? 'step' : undefined} class={s ? '' : 'baigta'}>{x.pav}{!s && <span class="tik-skaitytuvui"> – užpildyta</span>}</a>;
        })}
        <a href={`#/paraiska/${id}/perziura`} aria-current={perziura ? 'step' : undefined}>Peržiūra</a>
      </nav>
      {perziura ? <Perziura j={j} p={p} pastabos={pastabos} d={() => dokumentas(j, pr, p, dataZodziais(siandien))} set={set} pr={pr} /> : (
        <div class="par-dvi">
          <section key={z.id}>
            <h1 tabIndex={-1}>{z.pav}</h1>
            <Forma z={z.id} j={j} p={p} set={set} />
            <p class="mygtukai">
              <a class="mygtukas" href={`#/paraiska/${id}/${kitas ? kitas.id : 'perziura'}`}>{kitas ? `Toliau: ${kitas.pav.toLowerCase()}` : 'Peržiūrėti visą'}</a>
              {nr > 0 && <a href={`#/paraiska/${id}/${ZINGSNIAI[nr - 1]!.id}`}>Atgal</a>}
            </p>
          </section>
          <aside>
            <h2>Taip atrodys paraiškoje</h2>
            <div class="popierius" aria-live="off"><h3>{z.skyrius}</h3><Blokai b={skyrius(z.id, j, pr, p)} /></div>
            <Kopijuoti tekstas={() => tekstu(skyrius(z.id, j, pr, p))} />
            <Pastabos p={pastabos.filter((x) => x.z === z.id)} id={id} />
          </aside>
        </div>
      )}
    </div>
  );
}

function Pastabos({ p, id, suSkyrium }: { p: Pastaba[]; id: string; suSkyrium?: boolean }) {
  if (!p.length) return <p class="gerai">{suSkyrium ? 'Pagal mūsų patikrą nieko netrūksta. Dabar palyginkite su kvietimo aprašu.' : 'Šis skyrius užpildytas.'}</p>;
  return (
    <ul class="pastabos">
      {[...p].sort((a, b) => Number(b.svarbi) - Number(a.svarbi)).map((x) => <li key={x.z + x.tekstas} class={x.svarbi ? 'svarbi' : ''}><b>{x.svarbi ? 'Trūksta' : 'Patarimas'}</b> {x.tekstas}{suSkyrium && <> <a href={`#/paraiska/${id}/${x.z}`}>Taisyti</a></>}</li>)}
    </ul>
  );
}

/** „263 ženklai“, „1 041 ženklas“. */
export const zenklu = (n: number) => kiek(n, 'ženklas', 'ženklai', 'ženklų').replace(/^\d+/, n.toLocaleString('lt-LT'));

function Kopijuoti({ tekstas, etikete = 'Kopijuoti šį skyrių' }: { tekstas: () => string; etikete?: string }) {
  const [z, setZ] = useState('');
  const t = tekstas();
  return (
    <p class="kopijuoti">
      <button type="button" class="tylus" onClick={async () => { try { await navigator.clipboard.writeText(t); setZ('Nukopijuota.'); } catch { setZ('Naršyklė neleido kopijuoti. Pažymėkite tekstą ranka.'); } }}>{etikete}</button>
      <span>{zenklu(t.length)}</span> <span role="status">{z}</span>
    </p>
  );
}

function PriesSiunciant({ j, pr }: { j: Juodrastis; pr: Parameters<typeof skyrius>[2] }) {
  const b = useBukle(); const s = priesSiunciant(pr, PRIEMONES.find((p) => p.id === j.priemone) ?? null); const r = (id: string) => `${j.id}:siusti:${id}`; const n = s.filter((x) => b.atlikta.includes(r(x.id))).length;
  return (
    <>
      <h2>Prieš išsiųsdami</h2>
      <p>Šių dalykų iš juodraščio nematome, bet dėl jų paraiškas grąžina. <span role="status">Pažymėta {n} iš {s.length}.</span></p>
      <ul class="zymimi">{s.map((x) => <li key={x.id}><label class="zymimas"><input type="checkbox" checked={b.atlikta.includes(r(x.id))} onChange={() => perjunk('atlikta', r(x.id))} /><span>{x.tekstas}</span></label></li>)}</ul>
      <p class="saltinis">Sudaryta pagal priemonių sąlygas ir konsultantų patarimus: <a href="https://probaltic.lt/lt/kaip-parengti-paraiska-inovaciju-agenturai/" target="_blank" rel="noreferrer noopener">probaltic.lt</a>, <a href="https://lobistai.lt/straipsnis/valstybes-pagalba-verslui-2026-galimybes-reikalavimai" target="_blank" rel="noreferrer noopener">lobistai.lt</a> (neoficialūs).</p>
    </>
  );
}

function Perziura({ j, p, pastabos, d, set, pr }: { j: Juodrastis; p: Priemone | null; pastabos: Pastaba[]; d: () => ReturnType<typeof dokumentas>; set: (x: Partial<Juodrastis>) => void; pr: Parameters<typeof skyrius>[2] }) {
  return (
    <div class="par-dvi perziura">
      <section>
        <h1 tabIndex={-1}>Peržiūra</h1>
        <TekstoLaukas etikete="Projekto pavadinimas" reiksme={j.pavadinimas} keisti={(pavadinimas) => set({ pavadinimas })} vietoj="pvz., Naujos staklės baldų dirbtuvėms" pagalba="Trumpai: ką įsigysite ir kam." />
        <Atsisiuntimas d={d} />
        {!!p?.dokumentai?.length && <p class="pastaba">Skelbėjas prašo savo dokumentų, pirmiausia: {mazoji(beTasko(p.dokumentai[0]!))}. Šis tekstas padės juos užpildyti, bet jų nepakeis.</p>}
        <h2>Ką dar pataisyti</h2>
        <Pastabos p={pastabos} id={j.id} suSkyrium />
        <PriesSiunciant j={j} pr={pr} />
        <h2>Kopijuoti po skyrių</h2>
        <p>Jei paraiška pildoma internetu, kopijuokite kiekvieną skyrių atskirai.</p>
        {ZINGSNIAI.map((z) => <Kopijuoti key={z.id} etikete={z.skyrius} tekstas={() => tekstu(skyrius(z.id, j, pr, p))} />)}
      </section>
      <aside><DokumentoPerziura d={d()} /></aside>
    </div>
  );
}

function Forma({ z, j, p, set }: { z: Zingsnis; j: Juodrastis; p: Priemone | null; set: (x: Partial<Juodrastis>) => void }) {
  const b = useBukle(); const f = b.atsakymai.formos ?? [];
  const rusis: Rusis = f.includes('ukininkas') ? 'ukis' : f.some((x) => ['bendruomene', 'asociacija', 'vsi'].includes(x)) ? 'bendruomene' : 'verslas';
  type T = 'veikla' | 'patirtis' | 'problema' | 'zala' | 'sprendimas' | 'kodel' | 'nauda' | 'savoLesos' | 'testinumas';
  const Q = (k: T, etikete: string, pagalba?: string) => <Klausimelis key={k} etikete={etikete} pagalba={pagalba} pvz={PVZ[rusis][k]!} reiksme={j[k]} keisti={(t) => set({ [k]: t })} />;
  const eil = <K extends 'pirkiniai' | 'rodikliai' | 'darbai' | 'rizikos'>(k: K, i: number, x: Partial<Juodrastis[K][number]>) => set({ [k]: (j[k] as object[]).map((y, n) => (n === i ? { ...y, ...x } : y)) });
  const imti = (k: 'pirkiniai' | 'rodikliai' | 'darbai' | 'rizikos', i: number) => set({ [k]: (j[k] as object[]).filter((_, n) => n !== i) });

  const pirk = p?.tvarka === 'pirma_pirkti'; const darbai = pirk ? PIRMA_PIRKTI : DARBAI[rusis];
  switch (z) {
    case 'pareiskejas': return <>
      {!f.length && <p class="ispejimas">Dar neatsakėte į anketą, todėl formos ir vietos paraiškoje nėra. <a href="#/">Atsakyti</a></p>}
      <TekstoLaukas etikete="Kaip vadinasi jūsų veikla ar organizacija?" reiksme={j.vardas} keisti={(vardas) => set({ vardas })} pagalba="Nebūtina. Lieka tik jūsų įrenginyje." />
      {Q('veikla', 'Ką darote ir kam?')}{Q('patirtis', 'Ką jau esate nuveikę?', 'Skaičiai veikia geriau nei būdvardžiai.')}
    </>;
    case 'problema': return <>{Q('problema', 'Kas šiandien trukdo dirbti?', 'Rašykite taip, kaip pasakotumėte draugui.')}{Q('zala', 'Kiek tai kainuoja?', 'Valandos, eurai, prarasti klientai – bent vienas skaičius.')}</>;
    case 'sprendimas': return <>{Q('sprendimas', 'Ką konkrečiai padarysite?')}{Q('kodel', 'Kodėl būtent tai, o ne pigesnį variantą?')}</>;
    case 'islaidos': {
      const r = paramaIs(j);
      return <>
        {j.pirkiniai.map((x, i) => (
          <Eilute key={i} pav={`Pirkinys ${i + 1}`} imti={() => imti('pirkiniai', i)}>
            <TekstoLaukas etikete="Ką pirksite?" reiksme={x.pav} keisti={(pav) => eil('pirkiniai', i, { pav })} />
            <div class="dvi"><SkaiciausLaukas etikete="Kiekis" max={1e6} reiksme={x.kiekis} keisti={(n) => eil('pirkiniai', i, { kiekis: n ?? 0 })} /><SkaiciausLaukas etikete="Vieneto kaina" vienetas="€" max={1e8} reiksme={x.kaina || undefined} keisti={(n) => eil('pirkiniai', i, { kaina: n ?? 0 })} /></div>
            <TekstoLaukas etikete="Kam to reikia?" reiksme={x.kam} keisti={(kam) => eil('pirkiniai', i, { kam })} />
            <label class="zymimas be-remo"><input type="checkbox" checked={x.pasiulymas} onChange={(e) => eil('pirkiniai', i, { pasiulymas: e.currentTarget.checked })} /><span>Turiu tiekėjo kainos pasiūlymą raštu</span></label>
          </Eilute>
        ))}
        <p><button type="button" class="mygtukas antras" onClick={() => set({ pirkiniai: [...j.pirkiniai, { pav: '', kiekis: 1, kaina: 0, kam: '', pasiulymas: false }] })}>Pridėti pirkinį</button></p>
        <p>Iš viso: <b>{euraiCentais(isViso(j))}</b>{r && <>. Paramos prašote <b>{eurai(r.parama)}</b>, jūsų dalis <b>{eurai(r.savi)}</b></>}</p>
        {p?.fiksuota ? <SkaiciausLaukas etikete="Kokios išmokos prašote" vienetas="€" max={j.riba ?? 1e9} reiksme={j.prasoma ?? undefined} keisti={(n) => set({ prasoma: n || null })} pagalba={`Išmoka fiksuota, ne dalis nuo kainos${j.riba ? `. Daugiausia ${eurai(j.riba)}` : ''}.`} /> : <div class="dvi">
          <SkaiciausLaukas etikete="Kokią dalį dengia parama" vienetas="%" max={100} reiksme={j.procentai ?? undefined} keisti={(n) => set({ procentai: n ?? null })} pagalba={j.procentai === null ? 'Raskite kvietimo apraše.' : undefined} />
          <SkaiciausLaukas etikete="Didžiausia paramos suma" vienetas="€" max={1e9} reiksme={j.riba ?? undefined} keisti={(n) => set({ riba: n ?? null })} />
        </div>}
        {Q('savoLesos', 'Iš kur paimsite savo dalį pinigų?', 'Ir iš ko sumokėsite, kol parama dar neišmokėta.')}
      </>;
    }
    case 'rezultatai': return <>
      <Pasiulymai t="Pridėkite skaičių, kuris pasikeis" s={RODIKLIAI[rusis].filter((x) => !j.rodikliai.some((y) => y.pav === x))} d={(pav) => set({ rodikliai: [...j.rodikliai, { pav, dabar: '', bus: '', kada: '' }] })} />
      {j.rodikliai.map((x, i) => (
        <Eilute key={i} pav={`Rodiklis ${i + 1}`} imti={() => imti('rodikliai', i)}>
          <TekstoLaukas etikete="Kas pasikeis?" reiksme={x.pav} keisti={(pav) => eil('rodikliai', i, { pav })} />
          <div class="dvi"><TekstoLaukas etikete="Kiek yra dabar" reiksme={x.dabar} keisti={(dabar) => eil('rodikliai', i, { dabar })} /><TekstoLaukas etikete="Kiek bus" reiksme={x.bus} keisti={(bus) => eil('rodikliai', i, { bus })} /></div>
          <TekstoLaukas etikete="Iki kada?" reiksme={x.kada} keisti={(kada) => eil('rodikliai', i, { kada })} vietoj="pvz., 2028 m. birželio" />
        </Eilute>
      ))}
      <p><button type="button" class="mygtukas antras" onClick={() => set({ rodikliai: [...j.rodikliai, { pav: '', dabar: '', bus: '', kada: '' }] })}>Pridėti savo rodiklį</button></p>
      {Q('nauda', 'Kam dar iš to bus naudos?')}
    </>;
    case 'grafikas': return <>
      {!j.darbai.length && <p><button type="button" class="mygtukas" onClick={() => set({ darbai: darbai.map(([pav, nuo, trukme]) => ({ pav, nuo, trukme })) })}>Pasiūlyti įprastą grafiką</button></p>}
      {j.darbai.map((x, i) => (
        <Eilute key={i} pav={`Darbas ${i + 1}`} imti={() => imti('darbai', i)}>
          <TekstoLaukas etikete="Ką darysite?" reiksme={x.pav} keisti={(pav) => eil('darbai', i, { pav })} />
          <div class="dvi"><SkaiciausLaukas etikete={pirk ? 'Pradžia (mėnuo nuo pirkimo)' : 'Pradžia (mėnuo nuo sutarties)'} max={60} reiksme={x.nuo} keisti={(n) => eil('darbai', i, { nuo: Math.max(1, Math.round(n ?? 1)) })} /><SkaiciausLaukas etikete="Trukmė" vienetas="mėn." max={60} reiksme={x.trukme} keisti={(n) => eil('darbai', i, { trukme: Math.max(1, Math.round(n ?? 1)) })} /></div>
        </Eilute>
      ))}
      <p><button type="button" class="mygtukas antras" onClick={() => set({ darbai: [...j.darbai, { pav: '', nuo: Math.max(1, ...j.darbai.map((d) => d.nuo + d.trukme)), trukme: 1 }] })}>Pridėti darbą</button></p>
      <p class="kodel">{pirk ? 'Mėnesius skaičiuokite nuo pirkimo. Prašymą teikite tik viską nupirkę ir apmokėję.' : 'Mėnesius skaičiuokite nuo sutarties, ne nuo šiandien. Pirkti anksčiau dažnai negalima.'}</p>
    </>;
    case 'testinumas': return Q('testinumas', 'Iš ko veikla gyvuos, kai parama baigsis?', 'Kas mokės už priežiūrą, elektrą, žmones?');
    case 'rizikos': return <>
      <Pasiulymai t="Dažnos rizikos – pridėkite ir pataisykite pagal save" s={RIZIKOS.map((x) => x[0]).filter((x) => !j.rizikos.some((y) => y.rizika === x))} d={(r) => set({ rizikos: [...j.rizikos, { rizika: r, atsakas: RIZIKOS.find((x) => x[0] === r)![1] }] })} />
      {j.rizikos.map((x, i) => (
        <Eilute key={i} pav={`Rizika ${i + 1}`} imti={() => imti('rizikos', i)}>
          <TekstoLaukas etikete="Kas gali nepavykti?" reiksme={x.rizika} keisti={(rizika) => eil('rizikos', i, { rizika })} />
          <TekstoLaukas etikete="Ką tada darysite?" eilutes={2} reiksme={x.atsakas} keisti={(atsakas) => eil('rizikos', i, { atsakas })} />
        </Eilute>
      ))}
      <p><button type="button" class="mygtukas antras" onClick={() => set({ rizikos: [...j.rizikos, { rizika: '', atsakas: '' }] })}>Pridėti savo riziką</button></p>
    </>;
  }
}

function Klausimelis({ etikete, pagalba, pvz, reiksme, keisti }: { etikete: string; pagalba?: string; pvz: string; reiksme: string; keisti: (t: string) => void }) {
  return (
    <div class="klausimelis">
      <TekstoLaukas etikete={etikete} pagalba={pagalba} reiksme={reiksme} keisti={keisti} eilutes={4} />
      <details><summary>Pavyzdys</summary><p>{pvz}</p></details>
    </div>
  );
}
function Eilute({ pav, imti, children }: { pav: string; imti: () => void; children: ComponentChildren }) {
  return <fieldset class="eilute"><legend>{pav}</legend>{children}<button type="button" class="tylus" onClick={imti} aria-label={`Pašalinti: ${pav}`}>Pašalinti</button></fieldset>;
}
function Pasiulymai({ t, s, d }: { t: string; s: string[]; d: (x: string) => void }) {
  if (!s.length) return null;
  return <div class="laukas"><span class="etikete">{t}</span><div class="segmentai">{s.map((x) => <button type="button" key={x} onClick={() => d(x)}>+ {x}</button>)}</div></div>;
}
