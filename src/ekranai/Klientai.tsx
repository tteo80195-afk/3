import { useMemo, useState } from 'preact/hooks';
import pavyzdys from '../../data/klientai-pavyzdys.csv?raw';
import { useSiandien } from '../saugykla';
import { istrinkKlientus, keiskKlientus, useKlientai } from '../klientuSaugykla';
import { ics } from '../variklis/kalendorius';
import { csv, importuok, importuokEilutes, isBaitu, STULPELIAI, sujunkKlientus, turiAntraste, type Bedos, type Importas } from '../variklis/klientai';
import { arSenasXls, arXlsx, skaitykXlsx } from '../variklis/excel';
import { BAIGIASI_PER, galiButi, galSvetima, kadaTekstas, kiekDuotu, klientuIvykiai, laiskasKlientui, nebespeja, PRASIDEDA_PER, pasitikslinti, skolosPastaba, suTasku, visiKlientai, type KlientoSarasas, type Pasiulymas } from '../variklis/pasiulymai';
import { ATSAKYMO, isViso, isVisoTekstas, KODEL, kodelNieko, neitraukta, type Kodel } from '../variklis/kodel';
import { kliudo, pradekiteSiandien } from '../duomenys';
import { pasiruosimoTekstas } from '../variklis/ivertis';
import { biudzetoTekstas } from '../variklis/pinigai';
import { klientuLentele } from '../variklis/klientuLentele';
import { atsakymoTekstas, atsakyta, KLAUSIMAI, klausimas } from '../variklis/klausimai';
import { dataZodziais, kiek } from '../variklis/datos';
import { beTasko, didzioji, eurai, sujungti } from '../variklis/formatai';
import { formaPagal } from '../variklis/formos';
import { atsisiusti, pavadinimas, Skelbia, TekstoLaukas, TipoZyma } from '../ui/bendri';

const klientu = (n: number) => kiek(n, 'klientas', 'klientai', 'klientų');
const raktas = (k: string, p: string) => `${k}|${p}`;

export function Klientai({ id }: { id?: string }) {
  const b = useKlientai(); const siandien = useSiandien();
  const s = useMemo(() => visiKlientai(b.klientai, siandien), [b.klientai, siandien]);
  if (!b.klientai.length) return <Pradzia />;
  if (id) { const k = s.find((x) => x.k.id === id); return k ? <Klientas key={id} s={k} siandien={siandien} /> : <section class="siauras"><h1 tabIndex={-1}>Tokio kliento nėra</h1><p><a class="mygtukas" href="#/klientai">Visi klientai</a></p></section>; }
  return <Sarasas s={s} siandien={siandien} />;
}

function Pradzia() {
  return (
    <div class="siauras platesnis">
      <h1 tabIndex={-1}>Kam iš klientų šį mėnesį siūlyti paramą</h1>
      <p class="ivadas">Buhalteriams ir konsultantams. Įkelkite klientų lentelę – pamatysite, kam ką siūlyti, iki kada ir ko dar paklausti.</p>
      <p class="mygtukai"><a class="mygtukas" href="#/pavyzdys">Pažiūrėkite su 10 pavyzdinių klientų</a></p>
      <h2>Jūsų klientai</h2>
      <Ikelimas />
      <h2>Kaip atrodo lentelė</h2>
      <p>Būtini stulpeliai – „Forma“ ir „Savivaldybė“, bet be „Ko reikia“ gausite tik klausimus. „Ko reikia“ – ką klientas nori pirkti ar daryti. Kuo daugiau užpildyta, tuo daugiau pasiūlymų. „Registruotas UžT“ – ar žmogus registruotas Užimtumo tarnyboje. Tuščią langelį laikome „nežinau“.</p>
      <ul class="stulpeliu-sarasas">{STULPELIAI.map((x) => <li key={x.id}>{x.pav}</li>)}</ul>
      <p class="mygtukai"><button type="button" class="mygtukas antras" onClick={() => atsisiusti(csv([STULPELIAI.filter((x) => x.id !== 'veiklos_men').map((x) => x.pav), ...pavyzdys.trim().split('\n').slice(1, 3).map((e) => { const v = e.split(';'); return STULPELIAI.filter((x) => x.id !== 'veiklos_men').map((x) => v[ANTRASTE.indexOf(x.pav)] ?? ''); })]), 'klientu-sablonas.csv', 'text/csv;charset=utf-8')}>Atsisiųsti šabloną</button></p>
    </div>
  );
}
const ANTRASTE = pavyzdys.split('\n', 1)[0]!.trim().split(';');

/** Failas arba įklijuota lentelė – tas pats kelias. */
function Ikelimas({ baigta }: { baigta?: () => void }) {
  const b = useKlientai(); const [t, setT] = useState(''); const [klaida, setKlaida] = useState(''); const [r, setR1] = useState<Importas | null>(null); const [tikrai, setTikrai] = useState(false); const setR = (x: Importas | null) => { setTikrai(false); setR1(x); };
  const imk = (lentele: string | string[][]) => { const x = typeof lentele === 'string' ? importuok(lentele) : importuokEilutes(lentele); setKlaida(x.klaida ?? ''); if (x.klaida) { setR(null); return; } if (x.bedos.length || x.nepanaudoti.length || x.praleistos.length || b.klientai.length) setR(x); else irasyk(x, false); };
  const irasyk = (x: Importas, prideti: boolean) => {
    // Bevardžio id yra eilutės numeris: naujame sąraše tuo numeriu gali būti kitas žmogus.
    const nauji = new Set(x.klientai.filter((k) => !k.bevardis).map((k) => k.id));
    const like = <T,>(o: Record<string, T>): Record<string, T> => (prideti ? o : Object.fromEntries(Object.entries(o).filter(([k]) => nauji.has(k.slice(0, k.lastIndexOf('|'))))));
    const ok = keiskKlientus((s) => ({ klientai: prideti ? sujunkKlientus(s.klientai, x.klientai) : x.klientai, pasiulyta: like(s.pasiulyta), formos: like(s.formos), laiskai: like(s.laiskai) }));
    setR(null); setT(''); if (!ok) { setKlaida('Naršyklė neleido išsaugoti sąrašo. Uždarius puslapį jis dings.'); return; } baigta?.();
  };
  /** Ko nebeliktų pakeitus visą sąrašą: klientų, kurių naujame faile nėra, ir jiems pradėtų formų. */
  const dings = (x: Importas) => {
    const nauji = new Set(x.klientai.filter((k) => !k.bevardis).map((k) => k.id)); const be = (o: Record<string, unknown>) => Object.keys(o).filter((k) => !nauji.has(k.slice(0, k.lastIndexOf('|')))).length; const kl = b.klientai.filter((k) => !nauji.has(k.id)).length; const f = be(b.formos); const z = be(b.pasiulyta); const l = be(b.laiskai);
    return sujungti([kl && klientu(kl), f && kiek(f, 'pradėta forma', 'pradėtos formos', 'pradėtų formų'), z && kiek(z, 'žyma „Pasiūlyta“', 'žymos „Pasiūlyta“', 'žymų „Pasiūlyta“'), l && kiek(l, 'pataisytas laiškas', 'pataisyti laiškai', 'pataisytų laiškų')].filter((y): y is string => !!y));
  };
  return (
    <div class="ikelimas">
      <p class="mygtukai">
        <label class="mygtukas antras">Įkelti „Excel“ arba CSV failą<input class="tik-skaitytuvui" type="file" accept=".xlsx,.xls,.csv,.txt,.tsv,text/csv,text/plain" onChange={async (e) => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (!f) return; if (f.size > 5e6) { setKlaida('Failas per didelis. Daugiausia – 5 MB.'); return; } const d = new Uint8Array(await f.arrayBuffer());
          if (arSenasXls(d)) { setR(null); setKlaida('Tai senas „Excel“ formatas (.xls) arba slaptažodžiu apsaugotas failas. Įrašykite jį kaip .xlsx be slaptažodžio arba nukopijuokite lentelę ir įklijuokite.'); return; }
          if (!arXlsx(d)) { imk(isBaitu(d)); return; } try { imk(await skaitykXlsx(d, turiAntraste)); } catch { setR(null); setKlaida('Šio „Excel“ failo perskaityti nepavyko. Nukopijuokite lentelę ir įklijuokite.'); } }} /></label>
      </p>
      <details><summary>Arba nukopijuokite lentelę iš „Excel“ ir įklijuokite</summary>
        <TekstoLaukas etikete="Lentelė su antrašte" reiksme={t} keisti={setT} eilutes={6} />
        <p><button type="button" class="mygtukas antras" disabled={!t.trim()} onClick={() => imk(t)}>Skaityti lentelę</button></p>
      </details>
      <p class="pastaba-pilka">Vardų nebūtina: užtenka savo kodo, pvz., „K-014“. Sąrašas lieka tik šioje naršyklėje, mes jo nematome. El. pašto, telefono ir kitų nežinomų stulpelių neįrašome.</p>
      {klaida && <p class="klaida" role="alert">{klaida}</p>}
      {r && (
        <section class="ispejimas" role="status">
          <h3>Perskaityta: {klientu(r.klientai.length)}</h3>
          {r.bedos.length > 0 && <><p>{kiek(r.bedos.length, 'eilutėje', 'eilutėse', 'eilučių')} yra ko nesupratome. Tie langeliai liks tušti:</p><BeduSarasas bedos={r.bedos} /></>}
          {r.praleistos.length > 0 && <p>Praleidome sumos eilutę „Iš viso“ ({r.praleistos.join(', ')} eilutė): tai ne klientas.</p>}
          {r.nepanaudoti.length > 0 && <p>Neįrašome stulpelių: {r.nepanaudoti.join(', ')}.</p>}
          {tikrai ? <div role="alert"><p><b>Dings {dings(r)}.</b> Atkurti nepavyks.</p><p class="mygtukai"><button type="button" class="mygtukas pavojus" onClick={() => irasyk(r, false)}>Taip, pakeisti</button><button type="button" class="mygtukas antras" onClick={() => setTikrai(false)}>Atšaukti</button></p></div>
          : <p class="mygtukai">{b.klientai.length > 0 && <button type="button" class="mygtukas" onClick={() => irasyk(r, true)}>Pridėti ir atnaujinti esamus</button>}
            <button type="button" class={`mygtukas${b.klientai.length ? ' antras' : ''}`} onClick={() => (dings(r) ? setTikrai(true) : irasyk(r, false))}>{b.klientai.length ? 'Pakeisti visą sąrašą' : 'Tęsti'}</button>
            <button type="button" class="mygtukas antras" onClick={() => setR(null)}>Taisyti failą</button></p>}
        </section>
      )}
    </div>
  );
}
/** Kai eilučių daug, grupuojame pagal priežastį: dažniausiai ta pati bėda kartojasi visame stulpelyje. */
function BeduSarasas({ bedos }: { bedos: Bedos[] }) {
  if (bedos.length <= 12) return <ul>{bedos.map((x) => <li key={x.eilute}>{x.eilute} eilutė, {x.vardas}: {x.tekstas}</li>)}</ul>;
  const m = new Map<string, { x: Bedos; radome: string }[]>(); for (const x of bedos) for (const y of x.sarasas) m.set(y.kas, [...(m.get(y.kas) ?? []), { x, radome: y.radome }]);
  return <div class="bedu-grupes">{[...m].sort((a, b) => b[1].length - a[1].length).map(([kas, e]) => <details key={kas}><summary>{didzioji(beTasko(kas.replace(/([,.] radome|:)$/i, '')))} – {kiek(e.length, 'eilutė', 'eilutės', 'eilučių')}</summary><ul>{e.map(({ x, radome }) => <li key={x.eilute}>{x.eilute} eilutė, {x.vardas}{radome && `: ${radome}`}</li>)}</ul></details>)}</div>;
}

const truksta = (p: Pasiulymas) => sujungti(p.truksta.map((l) => klausimas(l).trumpai.toLowerCase()));
function Zyma({ k, p, kas }: { k: string; p: string; kas: string }) {
  const b = useKlientai(); const siandien = useSiandien(); const r = raktas(k, p); const d = b.pasiulyta[r];
  return <label class="zymimas pasiulyta"><input type="checkbox" checked={!!d} aria-label={`Pasiūlyta: ${kas}`} onChange={() => keiskKlientus((s) => { const x = { ...s.pasiulyta }; if (x[r]) delete x[r]; else x[r] = siandien; return { pasiulyta: x }; })} /><span>{d ? `Pasiūlyta ${dataZodziais(d, false)}` : 'Pasiūlyta'}</span></label>;
}

function Sarasas({ s, siandien }: { s: KlientoSarasas[]; siandien: string }) {
  const b = useKlientai(); const [pagal, setPagal] = useState<'klientas' | 'priemone'>('klientas'); const [ikelti, setIkelti] = useState(false); const [trinti, setTrinti] = useState(false);
  const yra = s.filter((x) => x.siulyti[0] && !pasitikslinti(x.siulyti[0])); const like = s.filter((x) => !yra.includes(x)); const visi = s.filter((x) => x.siulyti.length); const pasiulyta = visi.filter((x) => x.siulyti.some((p) => b.pasiulyta[raktas(x.k.id, p.e.p.id)])).length;
  const priemones = useMemo(() => {
    const m = new Map<string, { p: Pasiulymas; k: { s: KlientoSarasas; p: Pasiulymas }[] }>();
    for (const x of visi) for (const p of x.siulyti) { const e = m.get(p.e.p.id) ?? { p, k: [] }; e.k.push({ s: x, p }); m.set(p.e.p.id, e); }
    const eile = { baigiasi: 0, prasideda: 1, atvira: 2 }; return [...m.values()].sort((x, y) => eile[x.p.kada] - eile[y.p.kada] || (x.p.data ?? '9').localeCompare(y.p.data ?? '9') || y.k.length - x.k.length);
  }, [s]);
  const v = useMemo(() => isViso(s), [s]); const kodel = useMemo(() => new Map(like.map((x) => [x.k.id, kodelNieko(x, siandien)] as const)), [s, siandien]);
  const galbut = like.filter((x) => ATSAKYMO.has(kodel.get(x.k.id)?.rusis ?? 'netinka')); const nera = like.filter((x) => !galbut.includes(x));
  const iv = useMemo(() => klientuIvykiai(s, siandien), [s, siandien]);
  const lentele = () => atsisiusti(csv(klientuLentele(s, siandien, b.pasiulyta)), `kam-siulyti-${siandien.slice(0, 7)}.csv`, 'text/csv;charset=utf-8');
  return (
    <div class="klientai">
      <h1 tabIndex={-1}>{yra.length ? <>Šį mėnesį siūlykite <mark>{yra.length}</mark> iš {klientu(s.length).replace(/klientas$/, 'kliento').replace(/klientai$/, 'klientų')}</> : galbut.length ? <>Pirma pasitikslinkite: {klientu(galbut.length)}</> : 'Šį mėnesį siūlyti nėra ko'}</h1>
      {v.suma > 0 && <p class="kl-viso"><b>{isVisoTekstas(v)}.</b> Tai didžiausios skelbimuose nurodytos sumos, ne laukiamos: sprendžia skelbėjas, dalį išlaidų klientas dengia pats. {neitraukta(v)}</p>}
      <p class="ivadas">Baigiasi per {BAIGIASI_PER} dieną, prasideda per {PRASIDEDA_PER} dienas arba atvira dabar. Tik pinigai, kurių grąžinti nereikia. Viršuje – didesnės sumos ir artimesni terminai.{pasiulyta > 0 && ` Jau pasiūlyta: ${pasiulyta}.`}</p>
      <div class="mygtukai nespausdinti">
        <button type="button" class="mygtukas" onClick={lentele} >Atsisiųsti lentelę (.csv)</button>
        {iv.length > 0 && <button type="button" class="mygtukas antras" onClick={() => atsisiusti(ics(iv, new Date()), 'klientu-terminai.ics', 'text/calendar;charset=utf-8')}>Datos kalendoriui (.ics)</button>}
        <button type="button" class="mygtukas antras" onClick={() => window.print()}>Spausdinti</button>
        <button type="button" class="mygtukas antras" aria-expanded={ikelti} onClick={() => setIkelti(!ikelti)}>Keisti klientus</button>
      </div>
      {iv.length > 0 && <p class="pastaba-pilka nespausdinti">Kalendorius primins likus 30, 14 ir 5 dienoms iki kiekvieno termino.</p>}
      {ikelti && <section class="nespausdinti"><Ikelimas baigta={() => setIkelti(false)} />
        {trinti ? <div class="ispejimas"><p>Bus ištrinti visi klientai ir pažymėjimai. Atkurti nepavyks.</p><p class="mygtukai"><button type="button" class="mygtukas pavojus" onClick={istrinkKlientus}>Ištrinti klientus</button><button type="button" class="mygtukas antras" onClick={() => setTrinti(false)}>Palikti</button></p></div>
          : <p><button type="button" class="nuoroda" onClick={() => setTrinti(true)}>Ištrinti klientų sąrašą…</button></p>}</section>}
      {visi.length > 0 && <div class="perjungti nespausdinti" role="group" aria-label="Rodyti pagal"><button type="button" aria-pressed={pagal === 'klientas'} onClick={() => setPagal('klientas')}>Pagal klientą</button><button type="button" aria-pressed={pagal === 'priemone'} onClick={() => setPagal('priemone')}>Pagal priemonę</button></div>}
      {pagal === 'klientas' ? <>{yra.length > 0 && <ol class="kl-eilutes">{yra.map((x) => <Eilute key={x.k.id} s={x} />)}</ol>}
        {galbut.length > 0 && <><h2>Pirma pasitikslinkite <span class="kiekis">{galbut.length}</span></h2><p>Vienas kliento atsakymas gali tai pakeisti.</p><KodelSarasas s={galbut} kodel={kodel} /></>}</>
        : priemones.map((x) => (
          <section key={x.p.e.p.id} class="kl-priemone"><h2><a href={`#/priemone/${x.p.e.p.id}`}>{pavadinimas(x.p.e.p)}</a></h2><Skelbia p={x.p.e.p} />
            <p>{beTasko(kadaTekstas(x.p))}. {x.p.e.p.tik_jei && `Tinka tik jei ${x.p.e.p.tik_jei}.`}</p>
            <ul class="trumpos">{x.k.map((y) => <li key={y.s.k.id} class="su-mygtuku"><span><a href={`#/klientai/${y.s.k.id}`}>{y.s.k.vardas}</a><p>{didzioji(kiekDuotu(y.p.e))}{y.p.truksta.length > 0 && `. Paklauskite: ${truksta(y.p)}`}</p></span><Zyma k={y.s.k.id} p={x.p.e.p.id} kas={`${y.s.k.vardas}, ${x.p.e.p.pavadinimas}`} /></li>)}</ul></section>))}
      {nera.length > 0 && <section><h2>Šį mėnesį nieko <span class="kiekis">{nera.length}</span></h2><p>Priėmimas dar neprasidėjo, jau baigėsi arba savivaldybės dar nepatikrinome.</p><KodelSarasas s={nera} kodel={kodel} /></section>}
      <p class="saltinis">Sprendimą priima tik skelbėjas. Prieš siūlydami atverkite priemonės šaltinį.</p>
    </div>
  );
}

function KodelSarasas({ s, kodel }: { s: KlientoSarasas[]; kodel: Map<string, Kodel | null> }) {
  return <ol class="kl-eilutes kl-kodel">{s.map((x) => { const y = kodel.get(x.k.id); return <li key={x.k.id}><h2><a href={`#/klientai/${x.k.id}`}>{x.k.vardas}</a></h2>{y && <><p><b class="kl-zyma">{KODEL[y.rusis]}.</b> {y.kodel}</p><p class="kl-suzinok"><b>Sužinokite:</b> {y.suzinok}</p></>}</li>; })}</ol>;
}

function Eilute({ s }: { s: KlientoSarasas }) {
  const p = s.siulyti[0]!; const dar = s.siulyti.length - 1;
  return (
    <li class={`kl-${p.truksta.length ? 'klausti' : p.kada}`}>
      <p class="kl-kada">{suTasku(kadaTekstas(p))}</p>
      <div><h2><a href={`#/klientai/${s.k.id}`}>{s.k.vardas}</a></h2><p><a href={`#/priemone/${p.e.p.id}`}>{pavadinimas(p.e.p)}</a>, {kiekDuotu(p.e).replace(/^\p{Lu}/u, (c) => c.toLowerCase())}</p><Skelbia p={p.e.p} />
        {p.e.p.tik_jei && <p class="pastaba">Tinka tik jei {p.e.p.tik_jei}</p>}{p.truksta.length > 0 && <p class="pastaba">Paklauskite: {truksta(p)}</p>}{skolosPastaba(s.k) && <p class="pastaba"><b>{skolosPastaba(s.k)}</b></p>}{dar > 0 && <p><a href={`#/klientai/${s.k.id}`}>Dar {kiek(dar, 'galimybė', 'galimybės', 'galimybių')}</a></p>}</div>
      <Zyma k={s.k.id} p={p.e.p.id} kas={`${s.k.vardas}, ${p.e.p.pavadinimas}`} />
    </li>
  );
}

function Klientas({ s, siandien }: { s: KlientoSarasas; siandien: string }) {
  const kodel = useMemo(() => kodelNieko(s, siandien), [s, siandien]); const laiskas = laiskasKlientui(s, kodel?.klientui ?? null);
  const b = useKlientai(); const [z, setZ] = useState(''); const r = `${s.k.id}|`; const savas = b.laiskai[r]; const t = savas ?? laiskas;
  // Pataisytas laiškas lieka prie kliento; kol nepataisytas – visada pagal šios dienos sąrašą.
  const setT = (y: string | null) => keiskKlientus((x) => { const l = { ...x.laiskai }; if (y === null || y === laiskas) delete l[r]; else l[r] = y; return { laiskai: l }; });
  const at = KLAUSIMAI.filter((k) => atsakyta(k.id, s.k.atsakymai, {}));
  const rodomi = s.siulyti.filter((p) => !galSvetima(p)); // nežinant savivaldybės, svetimų rajonų programos tik klaidintų
  return (
    <div class="klientas">
      <p><a href="#/klientai">Visi klientai</a></p>
      <h1 tabIndex={-1}>{s.k.vardas}</h1>
      <div class="par-dvi"><div>
        {kodel && <div class="kl-paaiskinimas"><p><b>{KODEL[kodel.rusis]}.</b> {kodel.kodel}{kodel.atsirastu && <> <a href={`#/priemone/${kodel.atsirastu.p.id}`}>Žiūrėti priemonę</a></>}</p><p><b>Sužinokite:</b> {kodel.suzinok}</p></div>}
        {skolosPastaba(s.k) && <p class="ispejimas">{skolosPastaba(s.k)}</p>}
        {rodomi.length ? <ul class="trumpos">{rodomi.map((p) => <li key={p.e.p.id}><h2><a href={`#/priemone/${p.e.p.id}`}>{pavadinimas(p.e.p)}</a></h2><TipoZyma p={p.e.p} /><Skelbia p={p.e.p} />
          <p><b>{beTasko(kadaTekstas(p))}.</b> {didzioji(beTasko(kiekDuotu(p.e)))}. Pasiruošti reikia: {pasiruosimoTekstas(p.e.pasiruos)}.</p>{biudzetoTekstas(p.e.p) && <p>{biudzetoTekstas(p.e.p)}.</p>}{pradekiteSiandien(p.e) && <p class="pastaba">{pradekiteSiandien(p.e)}</p>}{galiButi(p.e) && <p class="pastaba">{galiButi(p.e)}.</p>}{formaPagal(p.e.p.id) && <p><a class="mygtukas antras" href={`#/forma/${p.e.p.id}/jus/${encodeURIComponent(s.k.id)}`}>Pildyti savivaldybės formą</a></p>}{p.e.p.tik_jei && <p class="pastaba">Tinka tik jei {p.e.p.tik_jei}.</p>}{p.truksta.length > 0 && <p class="pastaba">Kad žinotume tikrai, paklauskite: {truksta(p)}.</p>}
          {p.e.v.isvados.some((i) => i.rezultatas === 'TAIP' && i.salyga.jei_ne === 'netinka') && <ul class="varneles">{p.e.v.isvados.filter((i) => i.rezultatas === 'TAIP' && i.salyga.jei_ne === 'netinka').map((i) => <li key={i.salyga.tekstas}>{i.salyga.tekstas}</li>)}</ul>}{kliudo(p.e) && <p class="pastaba">Neatitinka: „{beTasko(kliudo(p.e)!)}“. Paklauskite skelbėjo.</p>}<Zyma k={s.k.id} p={p.e.p.id} kas={`${s.k.vardas}, ${p.e.p.pavadinimas}`} /></li>)}</ul>
          : <p class="ivadas">Šį mėnesį negrąžinamos paramos neradome.{s.paskolu > 0 && ` Tinka paskolų: ${s.paskolu}.`}</p>}
        {kodel?.rusis !== 'nebespes' && nebespeja(s).length > 0 && <><h2>Greičiausiai nebespės</h2><ul class="trumpos">{nebespeja(s).map((e) => <li key={e.p.id}><a href={`#/priemone/${e.p.id}`}>{pavadinimas(e.p)}</a><Skelbia p={e.p} /><p>Baigiasi {dataZodziais(e.p.terminas.iki!)}</p></li>)}</ul></>}
        {s.veliau.length > 0 && <><h2>Vėliau</h2><ul class="trumpos">{s.veliau.map((e) => <li key={e.p.id}><a href={`#/priemone/${e.p.id}`}>{pavadinimas(e.p)}</a><Skelbia p={e.p} /><p>{e.p.terminas.nuo ? `Prasideda ${dataZodziais(e.p.terminas.nuo)}` : 'Data dar nepaskelbta'}</p></li>)}</ul></>}
      </div><aside>
        <h2>Laiškas klientui</h2><TekstoLaukas etikete="Galite pataisyti" reiksme={t} keisti={setT} eilutes={16} />
        <p class="mygtukai"><button type="button" class="mygtukas" onClick={async () => { try { await navigator.clipboard.writeText(t); setZ('Nukopijuota.'); } catch { setZ('Naršyklė neleido kopijuoti. Pažymėkite tekstą ranka.'); } }}>Kopijuoti laišką</button>{savas !== undefined && <button type="button" class="tylus" onClick={() => setT(null)}>Grąžinti pradinį tekstą</button>}<span role="status">{z}</span></p>
        <h2>Ką žinome</h2>{at.length ? <dl class="suvestine">{at.map((k) => <div key={k.id}><dt>{k.trumpai}</dt><dd>{atsakymoTekstas(k.id, s.k.atsakymai)}</dd></div>)}{s.k.projektoSuma !== null && <div><dt>Projekto suma</dt><dd>{eurai(s.k.projektoSuma)}</dd></div>}</dl> : <p>Nieko. Užpildykite lentelę ir įkelkite iš naujo.</p>}
      </aside></div>
    </div>
  );
}
