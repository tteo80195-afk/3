import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { keiskKlientus, useKlientai } from '../klientuSaugykla';
import type { Klientas } from '../variklis/klientai';
import { keisk, useBukle, useSiandien } from '../saugykla';
import { beTasko, eurai, euraiCentais } from '../variklis/formatai';
import { dataZodziais, kiek } from '../variklis/datos';
import { papildyk } from '../variklis/klausimai';
import { suderinkJuodrasti, type Juodrastis } from '../variklis/juodrastis';
import { arImone, daugiausia, formaPagal, formosIrasai, klausimaiKam, patikraForma, pradinesReiksmes, prasomaDalis, reikiaPriedo, rusiuSuma, suderinkReiksmes, ZINGSNIAI, type Forma, type Klausimas, type Reiksmes, type Truksta } from '../variklis/formos';
import { FormosVaizdas } from '../ui/FormosVaizdas';
import { atsisiusti, failoVardas, SkaiciausLaukas, SukciuIspejimas, TekstoLaukas } from '../ui/bendri';

/** Formos failai įdėti į programą: naršyklė jų iš niekur nesisiunčia, veikia ir be interneto. */
const FAILAI: Record<string, () => Promise<{ default: string }>> = { 'vilniaus-r': () => import('../../data/formos/vilniaus-r.docx?inline'), 'pasvalio-r': () => import('../../data/formos/pasvalio-r.docx?inline'), 'kaisiadoriu-r': () => import('../../data/formos/kaisiadoriu-r.docx?inline'), 'kauno-r': () => import('../../data/formos/kauno-r.docx?inline'), 'kaisiadoriu-ideja': () => import('../../data/formos/kaisiadoriu-ideja.docx?inline') };
export async function uzpildyta(f: Forma, r: Reiksmes, imone: boolean, siandien: string): Promise<Uint8Array> {
  const url = (await FAILAI[f.failas]!()).default; const { pildykDocx } = await import('../variklis/docxforma');
  return pildykDocx(Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)), formosIrasai(f, r, imone, siandien), f.zenklai);
}
/** Ta pati užpildyta forma ekranui, mūsų įrašai pažymėti. */
export async function formosVaizdas(f: Forma, r: Reiksmes, imone: boolean, siandien: string) {
  const url = (await FAILAI[f.failas]!()).default; const { pildykXml } = await import('../variklis/docxforma'); const { zipFailai } = await import('../variklis/zip'); const { docxVaizdas, NUO, IKI } = await import('../variklis/docxvaizdas');
  const xml = new TextDecoder().decode(await zipFailai(Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0))).get('word/document.xml')!());
  const zymeti = (t: string) => t.trim().split(/\r?\n/).map((x) => (x.trim() ? NUO + x + IKI : x)).join('\n');
  return docxVaizdas(pildykXml(xml, formosIrasai(f, r, imone, siandien).map((i) => ('tekstas' in i && i.tekstas.trim() ? { ...i, tekstas: zymeti(i.tekstas) } : i)), f.zenklai));
}
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** `klientas` – buhalterė pildo už klientą: duomenys iš jos lentelės, atsakymai laikomi prie to kliento. */
export function FormosVedlys({ id, zingsnis, klientas }: { id: string; zingsnis?: string; klientas?: string }) {
  const f = formaPagal(id); const kl = useKlientai().klientai.find((x) => x.id === klientas);
  if (klientas && !kl) return <section class="siauras"><h1 tabIndex={-1}>Tokio kliento nėra</h1><p><a class="mygtukas" href="#/klientai">Visi klientai</a></p></section>;
  if (!f) return <section class="siauras"><h1 tabIndex={-1}>Šios formos dar nemokame pildyti</h1><p>Paruoškite tekstą juodraštyje ir nukopijuokite į formą patys.</p><p><a class="mygtukas" href="#/paraiskos">Paraiškos juodraštis</a></p></section>;
  return <Vedlys key={`${klientas ?? ''}|${id}`} f={f} zingsnis={zingsnis} kl={kl} />;
}

function Vedlys({ f, zingsnis, kl }: { f: Forma; zingsnis?: string; kl?: Klientas }) {
  const b = useBukle(); const kb = useKlientai(); const siandien = useSiandien(); const pr = papildyk(kl ? kl.atsakymai : b.atsakymai); const raktas = kl ? `${kl.id}|${f.priemone}` : f.priemone; const adresas = (z: string) => `#/forma/${f.priemone}/${z}${kl ? `/${encodeURIComponent(kl.id)}` : ''}`; const juosta = useRef<HTMLElement>(null);
  const [imoneRanka, setImone] = useState<boolean | null>(null); const [jautrus, setJautrus] = useState<Record<string, string>>({});
  const forma = pr.formos?.length ? arImone(pr) : null; 
  useLayoutEffect(() => { const n = juosta.current; const a = n?.querySelector<HTMLElement>('[aria-current]'); if (n && a) n.scrollLeft = a.offsetLeft - 16; }, [zingsnis]);
  const isSaugyklos = suderinkReiksmes(f, (kl ? kb : b).formos[raktas]);
  // Pradinis užpildymas – vieną kartą; vėliau galioja tik tai, ką žmogus čia pataisė.
  const [pradines] = useState(() => { if (kl) return pradinesReiksmes(f, pr, kl.projektoSuma, null, kl.vardas); const j = Object.values(b.juodrasciai).map(suderinkJuodrasti).filter((x): x is Juodrastis => x?.priemone === f.priemone).sort((x, y) => y.keista.localeCompare(x.keista))[0]; return pradinesReiksmes(f, pr, b.projektoSuma, j ?? null); });
  const issaugota = isSaugyklos ?? pradines; const r: Reiksmes = { ...issaugota, t: { ...issaugota.t, ...jautrus } };
  // Pasirinkimo „Įmonė“ nesaugome: po perkrovimo jį atspėjame iš atsakymų, kuriuos turi tik įmonė.
  const imone = imoneRanka ?? forma ?? !!(r.t.kodas || r.t.vadovas);
  const set = (x: (s: Reiksmes) => Partial<Reiksmes>) => { const nauja = (s: { formos: Record<string, unknown> }) => { const d = suderinkReiksmes(f, s.formos[raktas]) ?? pradines; return { formos: { ...s.formos, [raktas]: { ...d, ...x(d) } } }; }; if (kl) keiskKlientus(nauja); else keisk(nauja); };
  const nr = Math.max(0, ZINGSNIAI.findIndex((z) => z.id === zingsnis)); const z = ZINGSNIAI[nr]!; const kitas = ZINGSNIAI[nr + 1];
  const truksta = patikraForma(f, r, imone); const klausimai = klausimaiKam(f, imone, r).filter((k) => k.z === z.id);
  return (
    <div class="paraiska">
      <p>{kl ? <>Pildote klientui <b>{kl.vardas}</b>. <a href={`#/klientai/${encodeURIComponent(kl.id)}`}>Atgal į klientą</a></> : <a href={`#/priemone/${f.priemone}`}>Apie šią paramą</a>}</p>
      <nav class="zingsniu-juosta" ref={juosta} aria-label="Formos dalys">
        {ZINGSNIAI.map((x) => { const gerai = !truksta.some((t) => t.z === x.id && t.svarbu); return <a key={x.id} href={adresas(x.id)} aria-current={x.id === z.id ? 'step' : undefined} class={gerai ? 'baigta' : ''}>{x.pav}{gerai && <span class="tik-skaitytuvui"> – užpildyta</span>}</a>; })}
      </nav>
      <div class="par-dvi">
        <section key={z.id}>
          <h1 tabIndex={-1}>{z.pav}</h1>
          {nr === 0 && <p class="ivadas">Atsakykite į klausimus, o mes įrašysime atsakymus į tikrą savivaldybės formą. Pasirašysite ir išsiųsite patys.</p>}
          {nr === 0 && forma === null && <div class="laukas"><span class="etikete">Kas prašo paramos?</span><div class="segmentai"><button type="button" aria-pressed={!imone} onClick={() => setImone(false)}>Žmogus</button><button type="button" aria-pressed={imone} onClick={() => setImone(true)}>Įmonė</button></div></div>}
          {z.id === 'parama' && <Rusys f={f} r={r} set={set} />}
          {klausimai.map((k) => <Laukas key={k.id} k={k} r={r} set={set} jautru={(t) => setJautrus((s) => ({ ...s, [k.id]: t }))} />)}
          {z.id !== 'failas' && truksta.filter((x) => x.klaida && x.z === z.id).map((x) => <p key={x.tekstas} class="klaida" role="status">{x.tekstas}</p>)}
          {z.id === 'failas' && <Priedai f={f} r={r} set={set} imone={imone} />}
          {z.id === 'failas' && <Failas f={f} r={r} imone={imone} siandien={siandien} truksta={truksta} adresas={adresas} kam={kl ? failoVardas(kl.vardas) : ''} />}
          <p class="mygtukai">{kitas && <a class="mygtukas" href={adresas(kitas.id)}>Toliau: {kitas.pav.toLowerCase()}</a>}{nr > 0 && <a href={adresas(ZINGSNIAI[nr - 1]!.id)}>Atgal</a>}</p>
        </section>
        <aside>
          <h2>Taip bus įrašyta formoje</h2>
          <Formoje f={f} r={r} imone={imone} z={z.id} siandien={siandien} />
          <p class="saltinis">Forma ir ribos iš <a href={f.puslapis} target="_blank" rel="noreferrer noopener">savivaldybės puslapio</a>, tikrinta {dataZodziais(f.tikrinta)} <a href={f.failoUrl} target="_blank" rel="noreferrer noopener">Tuščia forma</a></p>
        </aside>
      </div>
    </div>
  );
}

type Set = (x: (s: Reiksmes) => Partial<Reiksmes>) => void;
function Laukas({ k, r, set, jautru }: { k: Klausimas; r: Reiksmes; set: Set; jautru: (t: string) => void }) {
  const kl = k.klausimas; const pagalba = [k.pagalba, k.rusis !== 'ilgas' ? k.pvz : undefined].filter(Boolean).join(' ') || undefined;
  if (k.rusis === 'skaicius') return <SkaiciausLaukas etikete={kl} vienetas={k.vienetas} max={1e10} reiksme={r.n[k.id]} keisti={(n) => set((s) => { const m = { ...s.n }; if (n == null) delete m[k.id]; else m[k.id] = n; return { n: m }; })} pagalba={pagalba} />;
  if (k.rusis === 'taipne') return (
    <div class="laukas" role="group" aria-label={kl}><span class="etikete">{kl}</span>{pagalba && <small>{pagalba}</small>}<div class="segmentai">{[true, false].map((x) => <button type="button" key={String(x)} aria-pressed={r.b[k.id] === x} onClick={() => set((s) => ({ b: { ...s.b, [k.id]: x } }))}>{x ? 'Taip' : 'Ne'}</button>)}</div></div>
  );
  if (k.rusis === 'patvirtinu') return <label class="zymimas be-remo"><input type="checkbox" checked={!!r.b[k.id]} onChange={(e) => { const x = e.currentTarget.checked; set((s) => ({ b: { ...s.b, [k.id]: x } })); }} /><span>{kl}</span></label>;
  if (k.rusis === 'data') return <div class="laukas"><label for={`f-${k.id}`}>{kl}</label><input id={`f-${k.id}`} type="date" value={r.t[k.id] ?? ''} onInput={(e) => { const x = (e.target as HTMLInputElement).value; set((s) => ({ t: { ...s.t, [k.id]: x } })); }} /></div>;
  return (
    <div class="klausimelis">
      <TekstoLaukas etikete={kl} pagalba={pagalba} eilutes={k.rusis === 'ilgas' ? 5 : undefined} reiksme={r.t[k.id] ?? ''} keisti={(t) => (k.jautrus ? jautru(t) : set((s) => ({ t: { ...s.t, [k.id]: t } })))} />
      {k.rusis === 'ilgas' && k.pvz && <details><summary>Pavyzdys</summary><p>{k.pvz}</p></details>}
    </div>
  );
}

function Rusys({ f, r, set }: { f: Forma; r: Reiksmes; set: Set }) {
  const viso = f.samatosEiluciu ? r.samata.reduce((n, x) => n + (x.suma || 0), 0) : rusiuSuma(r); const riba = daugiausia(f, r); const zymeta = Object.keys(r.rusys).length;
  return (
    <>
      <p>{f.daugiausiaRusiu?.tekstas} {f.ribosTekstas ?? `Iš viso iki ${eurai(f.didziausia)} ${f.ribaPer}.`}</p>
      <ul class="zymimi formos-rusys">{f.rusys.map((x) => (
        <li key={x.id}>
          <label class="zymimas be-remo"><input type="checkbox" checked={x.id in r.rusys} onChange={(e) => { const yra = e.currentTarget.checked; set((s) => { const m = { ...s.rusys }; if (yra) m[x.id] = 0; else delete m[x.id]; return { rusys: m }; }); }} /><span>{x.pav}<small>{x.procentai ? `${x.procentai} % išlaidų, ` : ''}iki {eurai(x.riba)}. {x.pastaba}</small></span></label>
          {x.id in r.rusys && !f.samatosEiluciu && <SkaiciausLaukas etikete={`${f.kiekEtikete ?? 'Kiek sumokėjote'}: ${x.pav.toLowerCase()}`} vienetas="€" max={1e8} reiksme={r.rusys[x.id] || undefined} keisti={(n) => set((s) => ({ rusys: { ...s.rusys, [x.id]: n ?? 0 } }))} />}
        </li>))}</ul>
      {f.samatosEiluciu > 0 && <>
        <h2>Išlaidos</h2><p>Sumos be PVM.</p>
        {r.samata.map((x, i) => { const eil = (y: Partial<typeof x>) => set((s) => ({ samata: s.samata.map((q, n) => (n === i ? { ...q, ...y } : q)) })); return (
          <fieldset class="eilute" key={i}><legend>Išlaida {i + 1}</legend><TekstoLaukas etikete="Ką pirkote ar pirksite?" reiksme={x.pav} keisti={(pav) => eil({ pav })} /><SkaiciausLaukas etikete="Suma" vienetas="€" max={1e8} reiksme={x.suma || undefined} keisti={(n) => eil({ suma: n ?? 0 })} />
            <button type="button" class="tylus" aria-label={`Pašalinti: Išlaida ${i + 1}`} onClick={() => set((s) => ({ samata: s.samata.filter((_, n) => n !== i) }))}>Pašalinti</button></fieldset>); })}
        {r.samata.length < f.samatosEiluciu ? <p><button type="button" class="mygtukas antras" onClick={() => set((s) => ({ samata: [...s.samata, { pav: '', suma: 0 }] }))}>Pridėti išlaidą</button></p> : <p>Formoje telpa {f.samatosEiluciu} eilutės. Panašias išlaidas sujunkite.</p>}
      </>}
      {zymeta > 0 && viso > 0 && riba > 0 && <p class="gerai" role="status">{f.kiekEtikete ? <>Formoje įrašysime <b>{euraiCentais(riba)}</b>.</> : <>Išlaidų {euraiCentais(viso)}. Pagal ribas galima prašyti iki <b>{riba % 1 ? euraiCentais(riba) : eurai(riba)}</b>.</>}</p>}
    </>
  );
}

function Priedai({ f, r, set, imone }: { f: Forma; r: Reiksmes; set: Set; imone: boolean }) {
  const reikia = f.priedai.filter((p) => reikiaPriedo(p, r, imone)); const kiti = f.priedai.filter((p) => !reikia.includes(p));
  const eil = (p: (typeof f.priedai)[number]) => {
    const keisti = (n: number) => set((s) => { const m = { ...s.priedai }; if (n > 0) m[p.id] = n; else delete m[p.id]; return { priedai: m }; });
    return f.priedoLapai ? <li key={p.id}><SkaiciausLaukas etikete={p.pav} vienetas="lap." max={999} reiksme={r.priedai[p.id]} keisti={(n) => keisti(Math.round(n ?? 0))} /></li>
      : <li key={p.id}><label class="zymimas be-remo"><input type="checkbox" checked={!!r.priedai[p.id]} onChange={(e) => keisti(e.currentTarget.checked ? 1 : 0)} /><span>{p.pav}</span></label></li>;
  };
  return <><h2>Ką pridedate</h2>{reikia.length > 0 ? <><p>{f.priedoLapai ? 'Įrašykite, kiek lapų. Ko nepridedate, palikite tuščią.' : 'Pažymėkite tik tai, ką tikrai pridėsite.'}</p><ul class={`priedai${f.priedoLapai ? ' lapai' : ''}`}>{reikia.map(eil)}</ul></> : <p>Su šiomis formomis kitų dokumentų pridėti neprašo.</p>}{kiti.length > 0 && <details open={kiti.some((p) => r.priedai[p.id])}><summary>Kiti dokumentai, jei tinka</summary><ul class={`priedai${f.priedoLapai ? ' lapai' : ''}`}>{kiti.map(eil)}</ul></details>}</>;
}

function Failas({ f, r, imone, siandien, truksta, adresas, kam }: { f: Forma; r: Reiksmes; imone: boolean; siandien: string; truksta: Truksta[]; adresas: (z: string) => string; kam: string }) {
  const [b, setB] = useState<'' | 'dirba' | 'gerai' | 'klaida'>(''); const svarbu = truksta.filter((x) => x.svarbu); const kita = truksta.filter((x) => !x.svarbu);
  const raktas = JSON.stringify(r); useEffect(() => setB(''), [raktas]);
  const gauti = async (x: Forma) => { setB('dirba'); try { atsisiusti(new Blob([await uzpildyta(x, r, imone, siandien) as BlobPart], { type: DOCX }), `paraiska-${x.failas}${kam && `-${kam}`}.docx`); setB('gerai'); } catch { setB('klaida'); } };
  const eil = (x: Truksta) => <li key={x.z + x.tekstas} class={x.svarbu ? 'svarbi' : ''}><b>{x.svarbu ? 'Trūksta' : 'Žinokite'}</b> {x.tekstas}{x.z !== 'failas' && <> <a href={adresas(x.z)}>Taisyti</a></>}</li>;
  return (
    <>
      <h2>Užpildyta forma</h2>
      {truksta.length > 0 && <ul class="pastabos">{[...svarbu, ...kita].map(eil)}</ul>}
      {f.kartu && <p>Savivaldybė prašo dviejų formų. Užpildėme abi iš tų pačių atsakymų.</p>}
      <p class="mygtukai">{(f.kartu ? [f.kartu, f] : [f]).map((x) => <button key={x.failas} type="button" class="mygtukas" disabled={b === 'dirba'} onClick={() => gauti(x)}>{svarbu.length ? 'Atsisiųsti nebaigtą formą' : 'Atsisiųsti užpildytą formą'}{f.kartu && `: ${x.trumpai}`} (.docx)</button>)}</p>
      <p role="status">{b === 'gerai' && 'Atsisiųsta. Atverkite, perskaitykite ir tik tada pasirašykite.'}{b === 'klaida' && 'Nepavyko užpildyti. Atsisiųskite tuščią formą iš savivaldybės ir perrašykite tekstus iš šio puslapio.'}</p>
      {(f.kartu ? [f.kartu, f] : [f]).map((x) => <Perskaityti key={x.failas} f={x} r={r} imone={imone} siandien={siandien} />)}
      <h2>Tada</h2>
      <ol><li>Pasirašykite. Parašo vietą palikome tuščią.</li><li>{f.kurSiusti}</li>{f.zinotina.map((x) => <li key={x}>{x}</li>)}</ol>
      <SukciuIspejimas trumpas />
    </>
  );
}

/** Visa forma ekrane: telefone .docx dažnai nėra kuo atverti. */
function Perskaityti(p: { f: Forma; r: Reiksmes; imone: boolean; siandien: string }) {
  const [atverta, setAtverta] = useState(false);
  return <details onToggle={(e) => setAtverta(e.currentTarget.open)}><summary>Perskaityti visą formą čia{p.f.trumpai && `: ${p.f.trumpai}`}</summary>{atverta && <FormosVaizdas {...p} />}</details>;
}

function Formoje({ f, r, imone, z, siandien }: { f: Forma; r: Reiksmes; imone: boolean; z: string; siandien: string }) {
  const reiksme = (k: Klausimas): ComponentChildren => k.rusis === 'skaicius' ? r.n[k.id]?.toLocaleString('lt-LT') : k.rusis === 'taipne' ? (r.b[k.id] === undefined ? '' : r.b[k.id] ? 'Taip' : 'Ne') : k.rusis === 'patvirtinu' ? (r.b[k.id] ? 'Pažymėta' : '') : r.t[k.id]?.trim();
  const e: [string, ComponentChildren][] = klausimaiKam(f, imone, r).filter((k) => k.z === z).map((k) => [beTasko(k.formoje), reiksme(k)]);
  if (z === 'parama') { const s: [string, ComponentChildren][] = f.rusys.filter((x) => x.id in r.rusys).map((x) => [x.pav, f.samatosEiluciu ? 'Pažymėta' : r.rusys[x.id] ? euraiCentais(f.prasoma ? prasomaDalis(f, x, r.rusys[x.id]!) : r.rusys[x.id]!) : '']); e.unshift(...s, ...r.samata.filter((x) => x.pav.trim()).map((x): [string, ComponentChildren] => [x.pav, x.suma ? euraiCentais(x.suma) : ''])); }
  if (z === 'failas') e.unshift(...f.priedai.filter((p) => p.v && r.priedai[p.id]).map((p): [string, ComponentChildren] => [p.pav, f.priedoLapai ? kiek(r.priedai[p.id]!, 'lapas', 'lapai', 'lapų') : 'Pažymėta']), ['Data', siandien]);
  // Tas pats langelis gali turėti du klausimus (bankas ir sąskaita).
  const sujungta = [...e.reduce((m, [k, v]) => m.set(k, [...(m.get(k) ?? []), v]), new Map<string, ComponentChildren[]>())].map(([k, v]) => [k, v.filter(Boolean)] as const);
  return <div class="popierius" aria-live="off"><h3>{f.pav}</h3>{sujungta.length ? <dl class="formoje">{sujungta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.length ? v.map((x, i) => <>{i > 0 && ', '}{x}</>) : <span class="tuscia">tuščia</span>}</dd></div>)}</dl> : <p class="tuscia">Dar nieko nepažymėta.</p>}</div>;
}
