import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Laukas, Profilis } from '../tipai';
import { atsakyk, gauk, useBukle, useSiandien } from '../saugykla';
import { anketosKlausimai, atsakymoTekstas, atsakyta, klausimas, KLAUSIMAI, type Klausimas } from '../variklis/klausimai';
import { kiek } from '../variklis/datos';
import type { Verdiktas } from '../variklis/vertink';
import type { Eilute } from '../duomenys';
import { DUOMENYS, Kraunama, tingusEkranas, useTingus } from '../ui/tingus';
import { eiti, SukciuIspejimas } from '../ui/bendri';
import { Atsakymas } from '../ui/Atsakymas';

const PokyciuJuosta = tingusEkranas(() => import('./Pokyciai').then((m) => m.PokyciuJuosta), true);

/** Pradžia matoma iškart, o priemonių sąrašas atkeliauja, kol žmogus skaito pirmą klausimą. */
export function Anketa(p: { pradzia: boolean; klausimoId?: string }) {
  const { x: d, klaida } = useTingus(DUOMENYS);
  return d || p.pradzia ? <Klausimynas {...p} d={d} /> : <Kraunama klaida={klaida} />;
}

function Klausimynas({ pradzia, klausimoId, d }: { pradzia: boolean; klausimoId?: string; d: typeof import('../duomenys') | null }) {
  const b = useBukle();
  const siandien = useSiandien();
  const { atsakymai: a, nezinau: n } = b;
  const klausimai = useMemo(() => {
    const s = anketosKlausimai(a, n, b.eile, d?.PRIEMONES ?? [], siandien);
    // Iš priemonės puslapio galima ateiti prie klausimo, kurio trumpoje anketoje nėra – jį vis tiek rodome.
    const papildomas = !pradzia && !s.some((x) => x.id === klausimoId) && KLAUSIMAI.find((x) => x.id === klausimoId);
    return papildomas ? [...s, papildomas] : s;
  }, [b, siandien, pradzia, klausimoId, d]);
  const eil = useMemo(() => d?.eilutes(b, siandien) ?? [], [b, siandien, d]);
  const rasta = klausimai.findIndex((k) => k.id === klausimoId);
  const nr = pradzia ? 0 : Math.max(0, rasta);
  const k = klausimai[nr]!;
  const [klaida, setKlaida] = useState('');
  const pirmasNeatsakytas = klausimai.find((x) => !atsakyta(x.id, a, n));
  const pradeta = !!d && klausimai.some((x) => atsakyta(x.id, a, n));

  useEffect(() => { setKlaida(''); if (!pradzia && rasta < 0) eiti(pirmasNeatsakytas ? `anketa/${pirmasNeatsakytas.id}` : 'rezultatai'); }, [klausimoId]);

  // Po atsakymo sąrašas gali pasikeisti, todėl kitą klausimą skaičiuojame iš ką tik įrašytos būklės.
  const toliau = async () => {
    const { PRIEMONES } = d ?? await DUOMENYS.krauk(); const g = gauk();
    const nauji = anketosKlausimai(g.atsakymai, g.nezinau, g.eile, PRIEMONES, siandien);
    const i = nauji.findIndex((x) => x.id === k.id);
    const kitas = nauji[i + 1] && i >= 0 ? nauji[i + 1] : nauji.find((x) => !atsakyta(x.id, g.atsakymai, g.nezinau));
    eiti(kitas ? `anketa/${kitas.id}` : 'rezultatai');
  };
  const { visos, lieka } = dar(eil);

  return (
    <div class="anketa">
      <section class="klausimas" key={k.id}>
        {pradzia ? (
          <>
            <h1 tabIndex={-1}>Kokią paramą <mark>realiai</mark> galite gauti?</h1>
            <p class="ivadas">Atsakykite į klausimus – užtruks iki 3 minučių. Pasakysime, kas jums tinka ir kodėl, kiek savų pinigų reikės ir ką daryti pirmą dieną.</p>
            {pradeta && <PokyciuJuosta eil={eil} />}
            {pradeta && (
              <p class="testi">
                {pirmasNeatsakytas ? <a class="mygtukas" href={`#/anketa/${pirmasNeatsakytas.id}`}>Tęsti anketą</a> : <a class="mygtukas" href="#/rezultatai">Mano rezultatai</a>}
                {pirmasNeatsakytas && <a href="#/rezultatai">Rodyti rezultatus dabar</a>}
              </p>
            )}
          </>
        ) : (
          <div class="eiga">
            <progress max={klausimai.length} value={nr} aria-label="Anketos eiga" />
            <span>{nr + 1} iš {klausimai.length}</span>
            <span class="tik-telefone">Dar gali tikti: <b>{lieka.length}</b> iš {visos.length}</span>
          </div>
        )}
        {pradzia ? <h2>{k.klausimas}</h2> : <><h1 tabIndex={-1}>{k.klausimas}</h1><p class="kodel">{k.kodel}</p></>}
        <Atsakymas k={k} reiksme={a[k.id]} etikete={k.klausimas} rinktis={(v) => { atsakyk(k.id, v); toliau(); }} zymeti={(v) => { setKlaida(''); atsakyk(k.id, v); }} />
        {k.tipas === 'keli' && <button type="button" class="mygtukas" onClick={() => (atsakyta(k.id, gauk().atsakymai, gauk().nezinau) ? toliau() : setKlaida('Pažymėkite bent vieną arba spauskite „Nežinau“.'))}>Toliau</button>}
        {klaida && <p class="klaida" role="alert">{klaida}</p>}
        <div class="zingsniai">
          {!pradzia && <button type="button" class="tylus" onClick={() => eiti(nr <= 1 ? '' : `anketa/${klausimai[nr - 1]!.id}`)}>Atgal</button>}
          <button type="button" class="tylus" aria-pressed={!!n[k.id]} onClick={() => { atsakyk(k.id, null); toliau(); }}>Nežinau</button>
          {k.id === 'formos' && <a class="tylus" href="#/formos">Turiu kelias formas</a>}
        </div>
        {pradzia && <SukciuIspejimas trumpas />}
      </section>
      {pradzia && !pradeta ? <aside class="tikriname"><p>{d ? <>Tikriname {kiek(visos.length, 'galimybę', 'galimybes', 'galimybių')}: dotacijos, paskolos, nemokama pagalba.</> : 'Tikriname dotacijas, paskolas ir nemokamą pagalbą.'}</p><p><a href="#/pavyzdys">Tvarkote kelių klientų apskaitą? Pažiūrėkite pavyzdį</a></p></aside> : d ? <Lapas klausimai={klausimai} dabar={k.id} eil={eil} a={a} /> : <aside class="lapas" />}
    </div>
  );
}

/** Retesnis atvejis: žmogus turi kelias veiklos formas (pvz., ūkis ir individuali veikla). */
export function KeliosFormos() {
  const b = useBukle();
  const [klaida, setKlaida] = useState(false);
  const k: Klausimas = { ...klausimas('formos'), tipas: 'keli' };
  return (
    <section class="siauras">
      <h1 tabIndex={-1}>Pažymėkite visas formas, kurias turite</h1>
      <p class="kodel">Priemonė tiks, jei tinka bent viena iš jų.</p>
      <Atsakymas k={k} reiksme={b.atsakymai.formos} etikete="Veiklos formos" rinktis={() => {}} zymeti={(v) => { setKlaida(false); atsakyk('formos', v); }} />
      {klaida && <p class="klaida" role="alert">Pažymėkite bent vieną.</p>}
      <button type="button" class="mygtukas" onClick={() => (b.atsakymai.formos?.length ? eiti('anketa/savivaldybe') : setKlaida(true))}>Toliau</button>
    </section>
  );
}

function dar(e: Eilute[]) {
  const visos = e.filter((x) => !x.nepatikrinta && !['uzdarytas', 'sustabdytas'].includes(x.p.statusas) && x.v.laikas !== 'Terminas pasibaigė.');
  return { visos, uzdarytos: e.length - visos.length, lieka: visos.filter((x) => !['netinka', 'kitam_tikslui', 'permaza'].includes(x.grupe)) };
}

/** Gyvas lapas: kurios galimybės dar lieka ir ką atsakėte. */
function Lapas({ klausimai, dabar, eil, a }: { klausimai: Klausimas[]; dabar: Laukas; eil: Eilute[]; a: Profilis }) {
  const b = useBukle();
  const { visos, lieka, uzdarytos } = dar(eil);
  const zenklas = (e: Eilute): [Verdiktas | 'kitam', string] => (e.grupe === 'netinka' ? ['netinka', 'netinka'] : e.grupe === 'kitam_tikslui' ? ['kitam', 'kitam tikslui'] : e.grupe === 'permaza' ? ['kitam', 'didesniam projektui']
    : e.v.verdiktas === 'patikslink' ? ['patikslink', 'dar tikriname'] : e.v.verdiktas === 'ruoskis' ? ['ruoskis', 'ruoškitės'] : ['gali_dabar', 'tinka']);
  // Kai priemonių daug, rodome pirmiausia dar galimas, kad lapas nevirstų sąrašu.
  const tvarka = [...visos].sort((x, y) => Number(lieka.includes(y)) - Number(lieka.includes(x)) || x.p.pavadinimas.localeCompare(y.p.pavadinimas, 'lt')).slice(0, 12);
  const atsakyti = klausimai.filter((k) => atsakyta(k.id, b.atsakymai, b.nezinau));
  return (
    <aside class="lapas" aria-label="Kas lieka po jūsų atsakymų">
      <p class="lieka" aria-live="polite"><b>{lieka.length}</b><span>iš {visos.length} galimybių dar gali tikti</span></p>
      {uzdarytos > 0 && <p class="uzdarytos">Dar {kiek(uzdarytos, 'priemonė uždaryta ir laukia', 'priemonės uždarytos ir laukia', 'priemonių uždaryta ir laukia')} kito kvietimo.</p>}
      <ul class="radaras">
        {tvarka.map((e) => { const [kl, t] = zenklas(e); return <li key={e.p.id} class={`r-${kl}`}><span>{e.p.pavadinimas}</span><em>{t}</em></li>; })}
        {visos.length > tvarka.length && <li><span>ir dar {visos.length - tvarka.length}</span></li>}
      </ul>
      {atsakyti.length > 0 && (
        <dl>
          {atsakyti.map((k) => (
            <div key={k.id} class={k.id === dabar ? 'dabar' : ''}><dt>{k.trumpai}</dt><dd><a href={`#/anketa/${k.id}`} title="Keisti">{atsakymoTekstas(k.id, a, b.nezinau)}</a></dd></div>
          ))}
        </dl>
      )}
    </aside>
  );
}
