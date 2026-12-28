import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import lentele from '../../data/klientai-pavyzdys.csv?raw';
import { useSiandien } from '../saugykla';
import { csv, importuok } from '../variklis/klientai';
import { galiButi, kadaTekstas, kiekDuotu, laiskasKlientui, pasitikslinti, suTasku, visiKlientai, type KlientoSarasas } from '../variklis/pasiulymai';
import { ATSAKYMO, isViso, isVisoTekstas, kodelNieko, neitraukta, type KodelRusis } from '../variklis/kodel';
import { klientoEilute, PAVYZDINES_FORMOS, pavyzdziuLentele, STULPELIU_LAIPTAI, tikStulpeliai } from '../variklis/pavyzdys';
import { useKlientai } from '../klientuSaugykla';
import { kliudo, pradekiteSiandien } from '../duomenys';
import { reikalingi } from '../variklis/dokumentai';
import { papildyk } from '../variklis/klausimai';
import { pasiruosimoTekstas } from '../variklis/ivertis';
import { biudzetoTekstas } from '../variklis/pinigai';
import { FORMOS, formaPagal } from '../variklis/formos';
import { dataZodziais, kiek } from '../variklis/datos';
import { beTasko, didzioji } from '../variklis/formatai';
import { atsisiusti, pavadinimas } from '../ui/bendri';
import { FormosVaizdas } from '../ui/FormosVaizdas';
import { uzpildyta } from './Forma';

const nr = (s: KlientoSarasas) => /^Pvz\. (\d+)/.exec(s.k.vardas)?.[1] ?? '';
const siuloma = (x: KlientoSarasas) => !!x.siulyti[0] && !pasitikslinti(x.siulyti[0]);
/** Trumpa priežastis sąraše: turi būti aiški neatsidarius kliento. */
const PRIEZASTIS: Record<KodelRusis, string> = { truksta: 'Lentelėje trūksta duomenų', siaura: 'Yra parama siauram tikslui: paklauskite', nebespes: 'Kvietimas baigiasi, nebespės', tikslas: 'Yra parama kitam tikslui: paklauskite', veliau: 'Tinka, bet priims vėliau', uzdaryta: 'Paraiškų dabar nepriima', savivaldybe: 'Savivaldybės sąlygų dar nežinome', netinka: 'Neatitinka sąlygų' };
const LAIPTAI = STULPELIU_LAIPTAI.map((_, i) => STULPELIU_LAIPTAI.slice(0, i + 1).flat());
/** Klientai išgalvoti, o skaičiuoja tas pats variklis pagal tikrus skelbimus šiai dienai. Nieko neįrašome į buhalterės sąrašą. */
export function Pavyzdys() {
  const siandien = useSiandien(); const turi = useKlientai().klientai.length > 0; const lent = useMemo(() => pavyzdziuLentele(lentele), []);
  const s = useMemo(() => visiKlientai(importuok(lent, siandien).klientai, siandien), [siandien]);
  // Tie patys dešimt klientų su mažiau stulpelių: skaičiai suskaičiuoti, ne surašyti.
  // Lentelė toli apačioje, o skaičiavimas lėtame telefone trunka: po pirmo vaizdo, po vieną eilutę.
  const [laiptai, setLaiptai] = useState<number[]>([]);
  useEffect(() => { let t = 0; const kita = (i: number, turime: number[]) => { if (i === LAIPTAI.length) return; t = window.setTimeout(() => { const n = [...turime, visiKlientai(importuok(tikStulpeliai(lent, LAIPTAI[i]!), siandien).klientai, siandien).filter(siuloma).length]; setLaiptai(n); kita(i + 1, n); }, 250); }; kita(0, []); return () => clearTimeout(t); }, [siandien]);
  const yra = s.filter(siuloma); const kodel = new Map(s.map((x) => [x, kodelNieko(x, siandien)] as const)); const klausti = s.filter((x) => !yra.includes(x) && ATSAKYMO.has(kodel.get(x)?.rusis ?? 'netinka')); const nieko = s.filter((x) => !yra.includes(x) && !klausti.includes(x)); const v = isViso(s);
  const formos = (x: KlientoSarasas) => x.siulyti.map((p) => formaPagal(p.e.p.id)).find((f) => f && PAVYZDINES_FORMOS[f.priemone]?.klientas === nr(x)) ?? null;
  const suForma = s.find(formos); const [id, setId] = useState<string | null>(null); const x = s.find((y) => y.k.id === id) ?? suForma ?? yra[0] ?? s[0]!;
  const eile = [...yra, ...klausti, ...nieko]; const kitas = eile[(eile.indexOf(x) + 1) % eile.length]!;
  const sarasas = useRef<HTMLHeadingElement>(null); const pokalbis = useRef<HTMLHeadingElement>(null);
  const slink = (e: HTMLElement | null) => e?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const rinktis = (y: KlientoSarasas) => { setId(y.k.id); requestAnimationFrame(() => { const r = pokalbis.current?.getBoundingClientRect(); if (r && (r.top < 0 || r.top > innerHeight * 0.5)) slink(pokalbis.current); }); };
  const eilute = (y: KlientoSarasas) => { const p = y.siulyti[0]; const k = kodel.get(y); return (
    <li key={y.k.id}><button type="button" aria-pressed={y === x} onClick={() => rinktis(y)}><b>{y.k.vardas}</b>{yra.includes(y) && p ? <><span class="pvz-suma">{beTasko(kiekDuotu(p.e))}</span><span>{suTasku(kadaTekstas(p))}</span></> : <span class="pvz-kodel">{k ? PRIEZASTIS[k.rusis] : 'Nieko'}</span>}</button></li>); };
  const sablonas = () => atsisiusti(csv(lentele.trim().split(/\r?\n/).slice(0, 3).map((e) => e.split(';'))), 'klientu-sablonas.csv', 'text/csv;charset=utf-8');
  return (
    <div class="pavyzdys">
      <p class="pvz-juosta"><b>PAVYZDYS</b> Klientai išgalvoti, skelbimai tikri.</p>
      <h1 tabIndex={-1}>Šį mėnesį paramą siūlykite <mark>{yra.length}</mark> iš {s.length} klientų</h1>
      <p class="ivadas">Įkeliate klientų lentelę, programa ją sulygina su savivaldybių, valstybės ir ES paramos skelbimais. Štai atsakymas {s.length} išgalvotų klientų.</p>
      {v.suma > 0 && <p class="kl-viso"><b>{isVisoTekstas(v)}.</b> Tai didžiausios skelbimuose nurodytos sumos, ne laukiamos: sprendžia skelbėjas. Paskolų neskaičiuojame. {neitraukta(v)}</p>}
      <div class="pvz-dvi">
        <section><h2 ref={sarasas}>1. Kam siūlyti</h2><p>Paspauskite klientą: pamatysite, kas jam tinka, kodėl ir ką parašyti.</p>
          <ol class="pvz-klientai">{yra.map(eilute)}</ol>
          {klausti.length > 0 && <><h3>Pirma paklauskite</h3><ol class="pvz-klientai">{klausti.map(eilute)}</ol></>}
          {nieko.length > 0 && <><h3>Šį mėnesį nieko</h3><ol class="pvz-klientai">{nieko.map(eilute)}</ol></>}
        </section>
        <div>
          <section aria-live="polite"><h2 ref={pokalbis}>2. Ką parašyti: {x.k.vardas}</h2><p class="pvz-eilute"><b>Lentelėje buvo:</b> {klientoEilute(lent, x.k.vardas)}</p><Klientas key={x.k.id} s={x} siandien={siandien} siulyti={yra.includes(x)} />
            <p class="mygtukai"><button type="button" class="mygtukas antras" onClick={() => rinktis(kitas)}>Kitas: {kitas.k.vardas}</button><button type="button" class="nuoroda pvz-atgal" onClick={() => slink(sarasas.current)}>Į klientų sąrašą</button></p></section>
          <section><h2>3. Užpildyta savivaldybės forma</h2>{formos(x) ? <PavyzdineForma priemone={formos(x)!.priemone} siandien={siandien} />
            : <><p>{!yra.includes(x) ? 'Šiam klientui dar nėra ko teikti.' : x.siulyti.some((p) => !pasitikslinti(p) && formaPagal(p.e.p.id)) ? 'Šio kliento paraišką programa pildo, bet pavyzdžiui paruošėme kito kliento formą.' : 'Šio kliento paraiškos programa dar nepildo: ją užpildysite patys arba klientas.'}{yra.includes(x) && ` ${FORMU_SARASAS}`}</p>
              {suForma && <p><button type="button" class="mygtukas antras" onClick={() => rinktis(suForma)}>Rodyti klientą su užpildyta forma</button></p>}</>}</section>
        </div>
      </div>
      <section class="pvz-toliau"><h2>Dabar jūsų klientai</h2>
        <ol>
          <li><b>Pasiruoškite lentelę.</b> Tinka jūsų „Excel“ su stulpelių pavadinimais: suprantame ir „Teisinė forma“, ir „Miestas“. Jei lentelės neturite, imkite šabloną ir ištrinkite dvi pavyzdines eilutes. Pradėkite nuo 5–10 klientų. Vardų nereikia, užtenka kodų, pvz., „K-001“.
            <p><button type="button" class="mygtukas antras" onClick={sablonas}>Atsisiųsti šabloną</button></p></li>
          <li><b>Užpildykite, ką žinote.</b> Tuščias langelis – „nežinau“. Šių {s.length} klientų pavyzdys rodo, kiek ko reikia:
            <table class="pvz-laiptai"><thead><tr><th>Stulpeliai</th><th>Kam jau galima siūlyti</th></tr></thead><tbody>{STULPELIU_LAIPTAI.map((st, i) => <tr key={i}><td>{i > 0 && 'ir dar: '}{st.map((y) => `„${y}“`).join(', ')}</td><td><b>{laiptai[i] ?? '…'}</b> iš {s.length}</td></tr>)}</tbody></table>
            Prie kitų klientų parašyta, ko dar paklausti. „Ko reikia“ – ką klientas nori pirkti ar daryti: be to paramos parinkti negalime. Prie „Skolos“ ir „Kaime“ rašykite „taip“ arba „ne“.</li>
          <li><b>{turi ? 'Įkelkite savo sąraše.' : 'Įkelkite failą arba įklijuokite lentelę iš „Excel“ kartu su stulpelių pavadinimais.'}</b> Lentelė lieka jūsų naršyklėje. Mes jos negauname ir nematome.
            <p class="mygtukai"><a class="mygtukas" href="#/klientai">{turi ? 'Atidaryti savo sąrašą' : 'Įkelti savo lentelę'}</a></p></li>
        </ol>
      </section>
      <section class="pvz-abejones"><h2>Jei dar abejojate</h2>
        <details><summary>Iš kur žinote, kad klientui tinka?</summary><p>Lyginame lentelę su skelbimo sąlygomis: teisine forma, vieta, veiklos trukme, pajamomis, skolomis. Ko lentelėje nėra, to klausiame, o ne spėjame.</p></details>
        <details><summary>O jei suklysite?</summary><p>Gali nutikti: tikrindami šaltinius iš naujo klaidų radome ir ištaisėme, dalies puslapių atverti nepavyko. Todėl prie paramos matyti patikros data, o prieš siųsdami laišką atverkite skelbimą.</p></details>
        <details><summary>Ar tikrai niekur nesiunčiate klientų duomenų?</summary><p>Niekur. Programa veikia naršyklėje ir neturi serverio. Pasitikrinkite: atverkite šį puslapį, išjunkite internetą ir įkelkite lentelę – veiks. Atsarginę kopiją laikote patys.</p></details>
        <details><summary>Kas primins terminus?</summary><p>Jūsų kalendorius. Savo sąraše atsisiųsite datų failą: primins likus 30, 14 ir 5 dienoms, su klientų kodais. Laiškų ir žinučių programa nesiunčia.</p></details>
        <details><summary>O kas kitą mėnesį?</summary><p>Atsidarykite savo sąrašą toje pačioje naršyklėje: jis bus perskaičiuotas tos dienos terminams. Lentelės iš naujo kelti nereikia.</p></details>
      </section>
    </div>
  );
}
const savivaldybe = (f: (typeof FORMOS)[number]) => /(\p{Lu}\p{L}+) rajono/u.exec(f.pav)?.[1]?.concat(' r.') ?? f.pav;
const SAV = [...new Set(FORMOS.map(savivaldybe))];
const FORMU_SARASAS = `Kol kas pildome ${kiek(SAV.length, 'savivaldybės', 'savivaldybių', 'savivaldybių')} formas: ${beTasko(SAV.join(', '))}.`;
/** Vienintelis žodis skelbimuose, kurio buhalterė nežinotų: paaiškiname vietoje. */
const LEADER = 'LEADER – ES parama kaimo vietovėms. Ją skirsto ne savivaldybė, o vietos veiklos grupė – to krašto organizacija.';

function Klientas({ s, siandien, siulyti }: { s: KlientoSarasas; siandien: string; siulyti: boolean }) {
  const kodel = kodelNieko(s, siandien); const p = siulyti ? s.siulyti.filter((y) => !pasitikslinti(y)).slice(0, 3) : [];
  return (
    <>
      {kodel && !siulyti && <div class="kl-paaiskinimas"><p><b>{PRIEZASTIS[kodel.rusis]}.</b> {kodel.kodel}</p><p><b>Sužinokite:</b> {kodel.suzinok}</p></div>}
      {p.length > 0 && <><h3>Kas tinka ir kodėl</h3><ul class="trumpos">{p.map((y) => { const { e } = y; const o = e.p.saltiniai.find((z) => z.oficialus); const taip = e.v.isvados.filter((i) => i.rezultatas === 'TAIP' && i.salyga.jei_ne === 'netinka'); const dok = reikalingi(e.p, papildyk(s.k.atsakymai)); return (
        <li key={e.p.id}><b>{pavadinimas(e.p)}</b>, {beTasko(kiekDuotu(e)).toLowerCase()}{/LEADER/.test(e.p.pavadinimas) && <p>{LEADER}</p>}
          <p>{beTasko(kadaTekstas(y))}. {pradekiteSiandien(e) ?? `Pasiruošti užtrunka ${pasiruosimoTekstas(e.pasiruos)}.`}{biudzetoTekstas(e.p) && ` ${biudzetoTekstas(e.p)}.`}</p>
          {galiButi(e) && <p class="pastaba">{galiButi(e)}.</p>}{kliudo(e) && <p class="pastaba">Neatitinka: „{beTasko(kliudo(e)!)}“. Paklauskite skelbėjo.</p>}
          {taip.length > 0 && <><p>Skelbimo sąlygos, kurias klientas atitinka pagal lentelę:</p><ul class="varneles">{taip.slice(0, 3).map((i) => <li key={i.salyga.tekstas}>{didzioji(i.salyga.tekstas)}</li>)}</ul>{taip.length > 3 && <p>Atitinka dar {kiek(taip.length - 3, 'sąlygą', 'sąlygas', 'sąlygų')}.</p>}</>}
          {dok.length > 0 && <details><summary>Kokių dokumentų reikės ({dok.length})</summary><ul>{dok.map((d) => <li key={d.id}>{d.pavadinimas}</li>)}</ul>{!e.p.dokumentai?.length && <p>Tai dažniausiai prašomi dokumentai. Tikslus sąrašas – skelbime.</p>}</details>}
          {o && <p class="saltinis"><a href={o.url} target="_blank" rel="noreferrer noopener">Skelbimas: {e.p.skelbia}</a>{e.p.patikrinta && <>, tikrinome {dataZodziais(e.p.patikrinta)}</>}</p>}</li>); })}</ul></>}
      <h3>Laiškas klientui</h3>
      <figure class="pvz-laiskas"><figcaption>PAVYZDYS. Laišką parašė programa. Savo sąraše jį pataisysite, nukopijuosite ir išsiųsite patys.</figcaption>{laiskasKlientui(s, kodel?.klientui ?? null).split('\n\n').map((d) => <p key={d}>{d}</p>)}</figure>
    </>
  );
}

function PavyzdineForma({ priemone, siandien }: { priemone: string; siandien: string }) {
  const f = formaPagal(priemone)!; const { r, imone } = PAVYZDINES_FORMOS[priemone]!; const [klaida, setKlaida] = useState(false);
  const atsisiuntimas = async () => { try { atsisiusti(new Blob([(await uzpildyta(f, r, imone, siandien)) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), `PAVYZDYS-${f.failas}.docx`, ''); } catch { setKlaida(true); } };
  return (
    <>
      <p>Tai tikra {savivaldybe(f)} savivaldybės paraiška. Geltonai – ką įrašė programa: dalį iš lentelės, likusių dalykų paklausia paprastais klausimais. Pasirašo ir pateikia klientas. Lapą galima slinkti.</p>
      <FormosVaizdas f={f} r={r} imone={imone} siandien={siandien} zyma="PAVYZDYS. Duomenys išgalvoti, neteikti" />
      <p class="mygtukai"><button type="button" class="mygtukas" onClick={atsisiuntimas}>Atsisiųsti pavyzdį (.docx)</button><a href={f.puslapis} target="_blank" rel="noreferrer noopener">Tuščia forma savivaldybės puslapyje</a></p>
      {klaida && <p class="klaida" role="alert">Failo paruošti nepavyko.</p>}
      <p class="saltinis">{FORMU_SARASAS}</p>
    </>
  );
}
