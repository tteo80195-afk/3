import { useMemo, useState } from 'preact/hooks';
import { atsakyk, keisk, useBukle, useSiandien } from '../saugykla';
import { eilutes, type Eilute } from '../duomenys';
import { arDeMinimis, atsilaisvina, DERINIAI_TIKRINTA, kadaTelpa, paskolosEkvivalentas, poros, RIBOS, skaitiklis, type Isvada, type Pora } from '../variklis/deriniai';
import { dataZodziais, kiek } from '../variklis/datos';
import { beTasko, eurai, virsutine } from '../variklis/formatai';
import { atsakymoTekstas } from '../variklis/klausimai';
import { pavadinimas, SkaiciausLaukas, Skelbia, TekstoLaukas } from '../ui/bendri';

const ISVADA: Record<Isvada, string> = { galima: 'Galima kartu', eile: 'Viena po kitos', skirtingoms: 'Tik skirtingoms išlaidoms', negalima: 'Kartu negalima', klauskite: 'Šaltinis nepasako' };

export function Deriniai() {
  const b = useBukle(); const siandien = useSiandien(); const eil = useMemo(() => eilutes(b, siandien), [b, siandien]);
  const plane = b.planas.map((id) => eil.find((e) => e.p.id === id)).filter((e): e is Eilute => !!e && e.p.tipas !== 'paslauga');
  const kitos = eil.filter((e) => ['gali_dabar', 'ruoskis', 'patikslink', 'pirma_kita'].includes(e.grupe) && e.p.tipas !== 'paslauga' && !b.planas.includes(e.p.id)).slice(0, 12);
  const galimos = [...plane, ...kitos];
  const [rinktos, setRinktos] = useState<string[]>(() => (plane.length > 1 ? plane : galimos.slice(0, 2)).map((e) => e.p.id));
  const mano = galimos.filter((e) => rinktos.includes(e.p.id)); const pr = poros(mano.map((e) => e.p));
  return (
    <div class="deriniai">
      <h1 tabIndex={-1}>Ką galima imti kartu</h1>
      <p class="ivadas">Pažymėkite kelias galimybes. Parodysime, kurios sutaria, kurios ne ir kur šaltinis nieko nesako.</p>
      <div class="par-dvi"><section>
        <h2>Galimybės</h2>
        {galimos.length ? <ul class="zymimi">{galimos.map((e) => <li key={e.p.id}><label class="zymimas be-remo"><input type="checkbox" checked={rinktos.includes(e.p.id)} onChange={() => setRinktos((r) => (r.includes(e.p.id) ? r.filter((x) => x !== e.p.id) : [...r, e.p.id]))} /><span>{pavadinimas(e.p)}<Skelbia p={e.p} /></span></label></li>)}</ul>
          : <p>Pirma atsakykite į klausimus. <a href="#/">Pradėti patikrą</a></p>}
      </section><section aria-live="polite">
        <h2>Išvados</h2>
        {pr.length ? <ul class="poros">{pr.map((x) => <PorosEilute key={x.t.tekstas} p={x} />)}</ul> : <p>Pažymėkite bent dvi.</p>}
        {pr.length > 0 && <p class="saltinis">Taisyklės tikrintos {dataZodziais(DERINIAI_TIKRINTA)} Galutinai atsako skelbėjas.</p>}
      </section></div>
      <DeMinimis mano={mano} siandien={siandien} />
    </div>
  );
}

function PorosEilute({ p: { t, p } }: { p: Pora }) {
  return (
    <li class={`pora-${t.isvada}`}><p class="pora-isvada">{ISVADA[t.isvada]}</p>{p.map(([x, y]) => <h3 key={x.id + y.id}><a href={`#/priemone/${x.id}`}>{pavadinimas(x)}</a> ir <a href={`#/priemone/${y.id}`}>{pavadinimas(y)}</a></h3>)}<p>{t.tekstas}</p>
      {t.url && <p class="saltinis">{t.citata && <><q>{t.citata}</q> </>}<a href={t.url} target="_blank" rel="noreferrer noopener">{t.saltinis}</a></p>}</li>
  );
}

function DeMinimis({ mano, siandien }: { mano: Eilute[]; siandien: string }) {
  const b = useBukle(); const s = skaitiklis(b.gauta, siandien); const R = RIBOS.bendra.suma; const ukis = b.gauta.some((g) => g.ukiui) || !!b.atsakymai.formos?.includes('ukininkas');
  const dm = mano.filter((e) => arDeMinimis(e.p)); const planuojama = dm.filter((e) => e.p.tipas !== 'paskola').reduce((n, e) => n + (e.parama?.parama ?? e.p.suma.max ?? 0), 0); const telpa = planuojama ? kadaTelpa(b.gauta, planuojama, siandien) : siandien;
  const atsakyta = b.atsakymai.de_minimis_3m; const dalis = (n: number) => `${Math.min(100, (n / R) * 100)}%`;
  return (
    <section class="skaitiklis">
      <h2>Kiek smulkios pagalbos dar galite gauti</h2>
      <p>Daug paramų verslui yra „smulki“, arba de minimis, pagalba. Jos per trejus metus galima gauti iki {eurai(R)}. Jei nauja pagalba ribą viršytų, neduotų visos, ne tik perviršio.</p>
      <p class="sk-liko">Liko <b>{eurai(s.liko)}</b> {s.viso > 0 ? `iš ${eurai(R)}` : 'jei per trejus metus nieko negavote'}</p>
      {!b.gauta.length && (virsutine(atsakyta) ?? 0) > 0 && <p class="ispejimas"><strong>Anketoje nurodėte: {atsakymoTekstas('de_minimis_3m', b.atsakymai)}.</strong> Laisvos vietos yra mažiau, nei čia rodome. Įrašykite, kada ir kiek gavote, ir suskaičiuosime tiksliai.</p>}
      <div class="juosta" aria-hidden="true"><i class="j-gauta" style={{ width: dalis(s.viso) }} /><i class="j-planas" style={{ width: dalis(Math.min(planuojama, s.liko)) }} /></div>
      <p class="legenda-juostos"><span><i class="j-gauta" /> Gauta {eurai(s.viso)}</span>{planuojama > 0 && <span><i class="j-planas" /> Planuojate {eurai(planuojama)}</span>}</p>
      {ukis && <p>Žemės ūkio gamybai riba atskira – {eurai(RIBOS.zemes_ukis.suma)}. Jos liko {eurai(s.likoUkiui)}.</p>}
      {planuojama > s.liko && <p class="ispejimas"><strong>Planuojamos sumos netelpa.</strong> {telpa ? `Vietos pakaks nuo ${dataZodziais(telpa)}` : 'Kartu jos viršija visą ribą – teks rinktis.'}</p>}
      {s.laisveja.length > 0 && <><h3>Kada atsilaisvins</h3><ul class="laisveja">{s.laisveja.map((x) => <li key={x.data}><b>{dataZodziais(x.data)}</b> +{eurai(x.suma)}, tada laisva {eurai(x.liks)}</li>)}</ul></>}
      <GautaForma siandien={siandien} ukis={ukis} />
      {b.gauta.length > 0 && <><h3>Ką gavote</h3><ul class="trumpos">{[...b.gauta].sort((x, y) => y.data.localeCompare(x.data)).map((g) => <li key={g.id} class="su-mygtuku"><span>{g.kas || 'Parama'}, {eurai(g.suma)}<p>{dataZodziais(g.data)}{atsilaisvina(g) <= siandien ? ' Nebeskaičiuojama.' : ''}{g.ukiui && ' Žemės ūkio gamybai.'}</p></span><button type="button" class="nuoroda" aria-label={`Ištrinti: ${g.kas || 'Parama'}, ${eurai(g.suma)}`} onClick={() => keisk((y) => ({ gauta: y.gauta.filter((z) => z.id !== g.id) }))}>Ištrinti</button></li>)}</ul>
        {atsakyta !== s.viso && <p><button type="button" class="mygtukas antras" onClick={() => atsakyk('de_minimis_3m', s.viso)}>Įrašyti {eurai(s.viso)} į mano atsakymus</button></p>}</>}
      {dm.length > 0 && <p>Iš pažymėtų aprašyme „de minimis“ minima: {dm.map((e) => pavadinimas(e.p)).join(', ')}. {dm.length < mano.length && 'Apie kitas paklauskite skelbėjo.'}</p>}
      <details><summary>Kaip skaičiuojama</summary>
        <ul>
          <li>Skaičiuojama nuo dienos, kai paramą jums skyrė, ne nuo dienos, kai gavote pinigus.</li>
          <li>Treji metai slenka: kiekvieną kartą žiūrima atgal nuo naujos paramos dienos.</li>
          <li>Susijusios įmonės skaičiuojamos kaip viena, pavyzdžiui, kai viena turi daugumą kitos balsų.</li>
          <li>Paskolos skaičiuojama ne visa suma, o tik nauda, kurią gavote dėl geresnių sąlygų. Ją parašo skolintojas.</li>
          <li>Ne kiekviena parama yra de minimis. Tai parašyta sutartyje arba sprendime.</li>
        </ul>
        <PaskolosNauda />
        <p>Savo sumą pasitikrinkite oficialiame registre: <a href={RIBOS.registras.url} target="_blank" rel="noreferrer noopener">KOTIS pažyma</a> (reikia prisijungti per VIISP).</p>
        <p class="saltinis"><q>{RIBOS.bendra.citata}</q> <a href={RIBOS.bendra.url} target="_blank" rel="noreferrer noopener">{RIBOS.bendra.saltinis}</a>. Žemės ūkiui: <a href={RIBOS.zemes_ukis.url} target="_blank" rel="noreferrer noopener">{RIBOS.zemes_ukis.saltinis}</a>. Tikrinta {beTasko(dataZodziais(DERINIAI_TIKRINTA))}.</p>
      </details>
    </section>
  );
}

function PaskolosNauda() {
  const [suma, setSuma] = useState<number | undefined>(); const [metai, setMetai] = useState<number | undefined>(); const n = suma && metai ? paskolosEkvivalentas(suma, metai) : undefined;
  return (
    <div class="nauda"><p><b>Apytiksliai, kiek „kainuoja“ paskola</b>, jei užstatas – bent pusė jos:</p>
      <div class="laukai-dvi"><SkaiciausLaukas etikete="Paskolos suma" vienetas="€" reiksme={suma} keisti={setSuma} /><SkaiciausLaukas etikete="Keliems metams" vienetas="m." reiksme={metai} keisti={setMetai} max={30} /></div>
      <p role="status">{n === null ? 'Tokiai didelei ar ilgai paskolai šis būdas netinka. Klauskite skolintojo.' : n !== undefined ? <>Įskaitytų apie <b>{eurai(n)}</b>. Skolintojas gali skaičiuoti kitaip.</> : ''}</p></div>
  );
}

function GautaForma({ siandien, ukis }: { siandien: string; ukis: boolean }) {
  const kiekis = useBukle().gauta.length; const [kas, setKas] = useState(''); const [data, setData] = useState(''); const [suma, setSuma] = useState<number | undefined>(); const [u, setU] = useState(false); const [klaida, setKlaida] = useState(''); const [nr, setNr] = useState(0);
  const prideti = (e: Event) => {
    e.preventDefault(); if (!data || data > siandien || data < '2000-01-01') { setKlaida('Nurodykite dieną, kai paramą skyrė. Ji negali būti ateityje.'); return; } if (!suma || suma >= 1e8) { setKlaida('Įrašykite sumą.'); return; }
    keisk((b) => ({ gauta: [...b.gauta, { id: `${Date.now()}-${b.gauta.length}`, data, suma, kas: kas.trim().slice(0, 80), ...(u ? { ukiui: true } : {}) }] })); setKas(''); setData(''); setSuma(undefined); setU(false); setKlaida(''); setNr(nr + 1);
  };
  return (
    <form class="gauta-forma" onSubmit={prideti} key={nr}><h3>{kiekis ? 'Pridėti dar vieną' : 'Įrašykite, ką jau gavote'}</h3>
      <div class="laukai-trys"><TekstoLaukas etikete="Kada skyrė" reiksme={data} keisti={setData} data /><SkaiciausLaukas etikete="Kiek" vienetas="€" reiksme={suma} keisti={setSuma} /><TekstoLaukas etikete="Kas tai (nebūtina)" reiksme={kas} keisti={setKas} /></div>
      {ukis && <label class="zymimas be-remo"><input type="checkbox" checked={u} onChange={() => setU(!u)} /><span>Skirta žemės ūkio gamybai</span></label>}
      {klaida && <p class="klaida" role="alert">{klaida}</p>}
      <p><button class="mygtukas antras">Pridėti</button>{kiekis > 0 && <span class="pastaba-pilka"> Įrašyta: {kiek(kiekis, 'parama', 'paramos', 'paramų')}</span>}</p></form>
  );
}
