import { useMemo, useRef, useState } from 'preact/hooks';
import lentele from '../../data/klientai-pavyzdys.csv?raw';
import { useSiandien } from '../saugykla';
import { importuok } from '../variklis/klientai';
import { galiButi, kadaTekstas, kiekDuotu, laiskasKlientui, pasitikslinti, suTasku, visiKlientai, type KlientoSarasas } from '../variklis/pasiulymai';
import { isViso, isVisoTekstas, KODEL, kodelNieko, neitraukta } from '../variklis/kodel';
import { PAVYZDINES_FORMOS, pavyzdziuLentele } from '../variklis/pavyzdys';
import { FORMOS, formaPagal } from '../variklis/formos';
import { dataZodziais, kiek } from '../variklis/datos';
import { beTasko, didzioji } from '../variklis/formatai';
import { atsisiusti, pavadinimas } from '../ui/bendri';
import { FormosVaizdas } from '../ui/FormosVaizdas';
import { uzpildyta } from './Forma';

const nr = (s: KlientoSarasas) => /^Pvz\. (\d+)/.exec(s.k.vardas)?.[1] ?? '';
/** Klientai išgalvoti, o skaičiuoja tas pats variklis pagal tikras programas šiai dienai. Nieko neįrašome į buhalterės sąrašą. */
export function Pavyzdys() {
  const siandien = useSiandien(); const s = useMemo(() => visiKlientai(importuok(pavyzdziuLentele(lentele), siandien).klientai, siandien), [siandien]);
  const yra = s.filter((x) => x.siulyti[0] && !pasitikslinti(x.siulyti[0])); const nieko = s.filter((x) => !yra.includes(x)); const v = isViso(s);
  const formos = (x: KlientoSarasas) => x.siulyti.map((p) => formaPagal(p.e.p.id)).find((f) => f && PAVYZDINES_FORMOS[f.priemone]?.klientas === nr(x)) ?? null;
  const suForma = s.find(formos); const [id, setId] = useState<string | null>(null); const x = s.find((y) => y.k.id === id) ?? suForma ?? yra[0] ?? s[0]!;
  const pokalbis = useRef<HTMLHeadingElement>(null);
  const rinktis = (y: KlientoSarasas) => { setId(y.k.id); requestAnimationFrame(() => { const r = pokalbis.current?.getBoundingClientRect(); if (r && (r.top < 0 || r.top > innerHeight * 0.5)) pokalbis.current!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); };
  const eilute = (y: KlientoSarasas) => { const p = y.siulyti[0]; const k = kodelNieko(y, siandien); return (
    <li key={y.k.id}><button type="button" aria-pressed={y === x} onClick={() => rinktis(y)}><b>{y.k.vardas}</b>{yra.includes(y) && p ? <><span class="pvz-suma">{beTasko(kiekDuotu(p.e))}</span><span>{suTasku(kadaTekstas(p))}</span></> : <span class="pvz-kodel">{k ? KODEL[k.rusis] : 'Nieko'}</span>}</button></li>); };
  return (
    <div class="pavyzdys">
      <p class="pvz-juosta"><b>PAVYZDYS</b> Klientai išgalvoti, programos ir forma tikros.</p>
      <h1 tabIndex={-1}>Šį mėnesį siūlykite <mark>{yra.length}</mark> iš {s.length} klientų</h1>
      {v.suma > 0 && <p class="kl-viso"><b>{isVisoTekstas(v)}.</b> Tai didžiausios skelbimuose nurodytos sumos, ne laukiamos. {neitraukta(v)}</p>}
      <ul class="pvz-faktai">
        <li><b>Jūsų lentelė lieka pas jus.</b> Niekur jos nesiunčiame, o vietoj vardų užtenka kodų.</li>
        <li><b>Prie kiekvieno siūlymo – šaltinis.</b> Atversite skelbimą ir pasitikrinsite patys.</li>
        <li><b>Paramos nežadame.</b> Sprendžia savivaldybė ar kitas skelbėjas.</li>
      </ul>
      <div class="pvz-dvi">
        <section><h2>1. Kam ką siūlyti</h2><p>Paspauskite klientą.</p>
          <ol class="pvz-klientai">{yra.map(eilute)}</ol>
          {nieko.length > 0 && <><h3>Šį mėnesį nieko</h3><ol class="pvz-klientai">{nieko.map(eilute)}</ol></>}
        </section>
        <div>
          <section aria-live="polite"><h2 ref={pokalbis}>2. Laiškas: {x.k.vardas}</h2><Klientas key={x.k.id} s={x} siandien={siandien} siulyti={yra.includes(x)} /></section>
          <section><h2>3. Savivaldybės forma</h2>{formos(x) ? <PavyzdineForma priemone={formos(x)!.priemone} siandien={siandien} />
            : <><p>{yra.includes(x) ? 'Šio kliento programos formos dar nemokame pildyti.' : 'Šiam klientui dar nėra ko teikti.'}</p>
              {suForma && <p><button type="button" class="mygtukas antras" onClick={() => rinktis(suForma)}>Rodyti klientą su užpildyta forma</button></p>}</>}</section>
        </div>
      </div>
      <section class="pvz-abejones"><h2>Ko dar verta paklausti</h2>
        <details><summary>Kiek laiko užims mano lentelė?</summary><p>Reikia dviejų stulpelių: „Forma“ ir „Savivaldybė“. Tinka „Excel“ arba CSV. Jei yra veiklos pradžia, pajamos ir ko reikia, atsakymas tikslesnis. 30 pavyzdinių klientų nuskaitomi per sekundę.</p></details>
        <details><summary>Iš kur žinote, kad klientui tinka?</summary><p>Lyginame lentelės duomenis su skelbimo sąlygomis: teisine forma, vieta, veiklos trukme, pajamomis, skolomis. Prie kliento matyti, kurias sąlygas jis atitinka. Ko lentelėje nėra, to klausiame, o ne spėjame.</p></details>
        <details><summary>O jei suklysite?</summary><p>Gali nutikti: tikrindami šaltinius iš naujo klaidų radome ir ištaisėme, dalies puslapių atverti nepavyko. Todėl prie programos matyti patikros data, o prieš siųsdami laišką atverkite jos šaltinį.</p></details>
        <details><summary>Ar tikrai niekur nesiunčiate klientų duomenų?</summary><p>Taip. Programa veikia naršyklėje ir neturi serverio. Pasitikrinkite: atverkite šį puslapį, išjunkite internetą ir įkelkite lentelę – veiks. Atsarginę kopiją laikote patys.</p></details>
        <details><summary>Kodėl daliai klientų nieko nesiūlote?</summary><p>Priėmimas baigėsi, programa skirta kitam tikslui arba tos savivaldybės dar nepatikrinome. Priežastis parašyta prie kiekvieno kliento, kartu su tuo, ką verta sužinoti.</p></details>
      </section>
      <section class="pvz-toliau"><h2>Dabar jūsų klientai</h2><p>Pradėkite nuo 5–10, vietoj vardų rašykite kodus.</p><p class="mygtukai"><a class="mygtukas" href="#/klientai">Įkelti savo lentelę</a></p></section>
    </div>
  );
}
const savivaldybe = (f: (typeof FORMOS)[number]) => /(\p{Lu}\p{L}+) rajono/u.exec(f.pav)?.[1]?.concat(' r.') ?? f.pav;
const SAV = [...new Set(FORMOS.map(savivaldybe))];

function Klientas({ s, siandien, siulyti }: { s: KlientoSarasas; siandien: string; siulyti: boolean }) {
  const kodel = kodelNieko(s, siandien); const p = siulyti ? s.siulyti.filter((y) => !pasitikslinti(y)).slice(0, 3) : [];
  return (
    <>
      {kodel && !siulyti && <div class="kl-paaiskinimas"><p><b>{KODEL[kodel.rusis]}.</b> {kodel.kodel}</p><p><b>Sužinokite:</b> {kodel.suzinok}</p></div>}
      {p.length > 0 && <ul class="trumpos">{p.map(({ e }) => { const o = e.p.saltiniai.find((y) => y.oficialus); const taip = e.v.isvados.filter((i) => i.rezultatas === 'TAIP' && i.salyga.jei_ne === 'netinka').slice(0, 3); return (
        <li key={e.p.id}><b>{pavadinimas(e.p)}</b>, {beTasko(kiekDuotu(e)).toLowerCase()}{galiButi(e) && <p class="pastaba">{galiButi(e)}.</p>}{taip.length > 0 && <ul class="varneles">{taip.map((i) => <li key={i.salyga.tekstas}>{didzioji(i.salyga.tekstas)}</li>)}</ul>}
          {o && <p class="saltinis"><a href={o.url} target="_blank" rel="noreferrer noopener">Skelbimas: {e.p.skelbia}</a>{e.p.patikrinta && <>, tikrinta {dataZodziais(e.p.patikrinta)}</>}</p>}</li>); })}</ul>}
      <figure class="pvz-laiskas"><figcaption>Pavyzdys. Savo sąraše laišką pataisysite ir nukopijuosite.</figcaption>{laiskasKlientui(s, kodel?.klientui ?? null).split('\n\n').map((d) => <p key={d}>{d}</p>)}</figure>
    </>
  );
}

function PavyzdineForma({ priemone, siandien }: { priemone: string; siandien: string }) {
  const f = formaPagal(priemone)!; const { r, imone } = PAVYZDINES_FORMOS[priemone]!; const [klaida, setKlaida] = useState(false);
  const atsisiuntimas = async () => { try { atsisiusti(new Blob([(await uzpildyta(f, r, imone, siandien)) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), `PAVYZDYS-${f.failas}.docx`, ''); } catch { setKlaida(true); } };
  return (
    <>
      <p>Tai tikra {savivaldybe(f)} savivaldybės paraiška. Geltonai – ką įrašėme už jus. Tikram klientui dalis atsakymų ateina iš jūsų lentelės, likusių paklausiame paprastais klausimais.</p>
      <FormosVaizdas f={f} r={r} imone={imone} siandien={siandien} zyma="PAVYZDYS. Duomenys išgalvoti, neteikti" />
      <p class="mygtukai"><button type="button" class="mygtukas" onClick={atsisiuntimas}>Atsisiųsti pavyzdį (.docx)</button><a href={f.puslapis} target="_blank" rel="noreferrer noopener">Tuščia forma savivaldybės puslapyje</a></p>
      {klaida && <p class="klaida" role="alert">Failo paruošti nepavyko.</p>}
      <p class="saltinis">Kol kas tokias formas pildome {kiek(SAV.length, 'savivaldybei', 'savivaldybėms', 'savivaldybių')}: {beTasko(SAV.join(', '))}.</p>
    </>
  );
}
