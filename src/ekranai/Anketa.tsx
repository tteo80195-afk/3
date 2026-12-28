import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { LaukoId } from '../tipai';
import { keisti, useBusena } from '../saugykla';
import { atsakymoTekstas, matomiKlausimai, type Klausimas } from '../variklis/klausimai';
import { visosEilutes, type Eilute } from '../duomenys';
import { eiti, SkaiciausLaukas } from '../ui/bendri';
import type { Verdiktas } from '../variklis/taisykles';

export function Anketa({ pradzia, klausimoId }: { pradzia: boolean; klausimoId?: string }) {
  const b = useBusena();
  const { atsakymai: a, nezinau } = b;
  const klausimai = matomiKlausimai(a);
  const atsakyta = (id: LaukoId) => a[id] !== undefined || nezinau[id];
  const nr = pradzia ? 0 : Math.max(0, klausimai.findIndex((k) => k.id === klausimoId));
  const k = klausimai[nr]!;
  const pirmasNeatsakytas = klausimai.find((x) => !atsakyta(x.id));

  // Pradžios puslapis yra pirmas klausimas; jei nurodytas nerodomas klausimas – grįžtam į galiojantį.
  useEffect(() => { if (!pradzia && !klausimai.some((x) => x.id === klausimoId)) eiti(`anketa/${(pirmasNeatsakytas ?? klausimai[0]!).id}`); }, [klausimoId]);

  const irasyti = (id: LaukoId, v: unknown) => keisti((s) => {
    const n = { ...s.nezinau }; delete n[id];
    const at = { ...s.atsakymai } as Record<string, unknown>;
    if (v === undefined) delete at[id]; else at[id] = v;
    return { atsakymai: at, nezinau: n };
  });
  const toliau = () => {
    const nauji = matomiKlausimai({ ...a, ...dabartiniai() });
    const i = nauji.findIndex((x) => x.id === k.id);
    const kitas = nauji[i + 1];
    eiti(kitas ? `anketa/${kitas.id}` : 'rezultatai');
  };
  // Po irasyti() komponentas dar neperpieštas, todėl naujausius atsakymus imame tiesiai.
  const eilutes = useMemo(() => visosEilutes(b), [b]);
  const naujausi = useRef(a); naujausi.current = a;
  const dabartiniai = () => naujausi.current;
  const pasirinkti = (id: LaukoId, v: unknown) => {
    irasyti(id, v);
    naujausi.current = { ...a, [id]: v } as typeof a;
    toliau();
  };
  const neZino = () => {
    keisti((s) => {
      const at = { ...s.atsakymai }; delete at[k.id];
      return { atsakymai: at, nezinau: { ...s.nezinau, [k.id]: true } };
    });
    toliau();
  };

  return (
    <div class="anketa">
      <section class="klausimas" key={k.id}>
        {pradzia ? (
          <>
            <h1 tabIndex={-1}>Kokią paramą <mark>realiai</mark> galite gauti?</h1>
            <p class="ivadas">Atsakykite į klausimus – užtruks apie 3 minutes. Prie kiekvienos paramos pasakysime, ar ji jums tinka ir kodėl, kiek teks įdėti savų pinigų ir nuo ko pradėti.</p>
            {klausimai.some((x) => atsakyta(x.id)) && (
              <p class="testi">
                {pirmasNeatsakytas
                  ? <a class="mygtukas" href={`#/anketa/${pirmasNeatsakytas.id}`}>Tęsti anketą</a>
                  : <a class="mygtukas" href="#/rezultatai">Mano rezultatai</a>}
                {pirmasNeatsakytas && <a href="#/rezultatai">Rodyti rezultatus dabar</a>}
              </p>
            )}
          </>
        ) : (
          <div class="eiga">
            <progress max={klausimai.length} value={nr} aria-label="Anketos eiga" />
            <span>{nr + 1} iš {klausimai.length}</span>
            <span class="tik-telefone">Dar gali tikti: <b>{dar(eilutes).lieka.length}</b> iš {dar(eilutes).visos.length}</span>
          </div>
        )}
        <KlausimoForma k={k} pradzia={pradzia} reiksme={a[k.id]} irasyti={(v) => irasyti(k.id, v)} pasirinkti={(v) => pasirinkti(k.id, v)} toliau={toliau} />
        <div class="zingsniai">
          {!pradzia && <button type="button" class="tylus" onClick={() => eiti(nr <= 1 ? '' : `anketa/${klausimai[nr - 1]!.id}`)}>Atgal</button>}
          {k.nezinau && <button type="button" class="tylus" onClick={neZino}>{k.nezinau}</button>}
        </div>
      </section>
      <Lapas klausimai={klausimai} dabar={k.id} eilutes={eilutes} />
    </div>
  );
}

function KlausimoForma({ k, pradzia, reiksme, irasyti, pasirinkti, toliau }: {
  k: Klausimas; pradzia: boolean; reiksme: unknown; irasyti: (v: unknown) => void; pasirinkti: (v: unknown) => void; toliau: () => void;
}) {
  const Antraste = pradzia ? 'h2' : 'h1';
  const kelis = (reiksme as string[] | undefined) ?? [];
  const [klaida, setKlaida] = useState('');
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (reiksme === undefined || (Array.isArray(reiksme) && !reiksme.length)) return setKlaida(k.tipas === 'keli' ? 'Pažymėkite bent vieną.' : 'Įrašykite arba pasirinkite atsakymą.');
      toliau();
    }}>
      <Antraste tabIndex={-1} id="kl">{k.klausimas}</Antraste>
      {!pradzia && <p class="kodel">{k.kodel}</p>}
      {k.tipas === 'vienas' && (
        <div class="variantai" role="group" aria-labelledby="kl">
          {k.variantai!.map((v) => (
            <button type="button" key={v.id} class="variantas" aria-pressed={reiksme === v.id} onClick={() => pasirinkti(v.id)}>
              <b>{v.tekstas}</b>{v.paaiskinimas && <small>{v.paaiskinimas}</small>}
            </button>
          ))}
        </div>
      )}
      {k.tipas === 'keli' && (
        <>
          <div class="variantai" role="group" aria-labelledby="kl">
            {k.variantai!.map((v) => (
              <label key={v.id} class="variantas">
                <input type="checkbox" checked={kelis.includes(v.id)} onChange={(e) => {
                  setKlaida('');
                  const n = e.currentTarget.checked ? [...kelis, v.id] : kelis.filter((x) => x !== v.id);
                  irasyti(n.length ? n : undefined);
                }} />
                <b>{v.tekstas}</b>
              </label>
            ))}
          </div>
          <button class="mygtukas">Toliau</button>
        </>
      )}
      {k.tipas === 'skaicius' && (
        <>
          <div class="greiti" role="group" aria-labelledby="kl">
            {k.greiti!.map((g) => (
              <button type="button" key={g.reiksme} class="variantas" aria-pressed={reiksme === g.reiksme} onClick={() => pasirinkti(g.reiksme)}>{g.tekstas}</button>
            ))}
          </div>
          <div class="tikslus">
            <SkaiciausLaukas etikete="Arba įrašykite tiksliai" vienetas={k.vienetas} max={k.max} reiksme={reiksme as number | undefined} keisti={(n) => { setKlaida(''); irasyti(n); }} />
            <button class="mygtukas">Toliau</button>
          </div>
        </>
      )}
      {k.tipas === 'sarasas' && (
        <div class="tikslus">
          <div class="laukas">
            <label for="sarasas">Savivaldybė</label>
            <select id="sarasas" value={(reiksme as string) ?? ''} onChange={(e) => { setKlaida(''); irasyti(e.currentTarget.value || undefined); }}>
              <option value="">Pasirinkite</option>
              {k.variantai!.map((v) => <option key={v.id} value={v.id}>{v.tekstas}</option>)}
            </select>
          </div>
          <button class="mygtukas">Toliau</button>
        </div>
      )}
      {klaida && <p class="klaida" role="alert">{klaida}</p>}
    </form>
  );
}

function dar(eilutes: Eilute[]) {
  const visos = eilutes.filter((e) => e.busena.busena === 'atvira' || e.busena.busena === 'planuojama');
  return { visos, lieka: visos.filter((e) => e.sprendimas.verdiktas === 'tinka' || e.sprendimas.verdiktas === 'truksta') };
}

/** Gyvas lapas: ką atsakėte ir kurios paramos dar lieka. */
function Lapas({ klausimai, dabar, eilutes }: { klausimai: Klausimas[]; dabar: LaukoId; eilutes: Eilute[] }) {
  const b = useBusena();
  const { visos: veikiancios, lieka } = dar(eilutes);
  const pagalPav = [...veikiancios].sort((x, y) => x.priemone.pavadinimas.localeCompare(y.priemone.pavadinimas, 'lt'));
  const zenklas: Record<Verdiktas, string> = { tinka: 'tinka', truksta: 'dar tikriname', kolkas: 'kol kas ne', netinka: 'netinka' };
  const atsakyti = klausimai.filter((k) => b.atsakymai[k.id] !== undefined || b.nezinau[k.id]);
  return (
    <aside class="lapas" aria-label="Kas lieka po jūsų atsakymų">
      <p class="lieka" aria-live="polite"><b>{lieka.length}</b><span>iš {veikiancios.length} paramų dar gali tikti</span></p>
      <ul class="radaras">
        {pagalPav.map((e) => (
          <li key={e.priemone.id} class={`r-${e.sprendimas.verdiktas}`}>
            <span>{e.priemone.pavadinimas}</span><em>{zenklas[e.sprendimas.verdiktas]}</em>
          </li>
        ))}
      </ul>
      {atsakyti.length > 0 && (
        <dl>
          {atsakyti.map((k) => (
            <div key={k.id} class={k.id === dabar ? 'dabar' : ''}>
              <dt>{k.trumpai}</dt>
              <dd><a href={`#/anketa/${k.id}`} title="Keisti">{atsakymoTekstas(k.id, b.atsakymai, b.nezinau)}</a></dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
