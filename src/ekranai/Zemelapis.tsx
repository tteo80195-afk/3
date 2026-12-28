import { useEffect, useMemo, useRef } from 'preact/hooks';
import ribos from '../../data/zemelapis.json';
import { atsakyk, useBukle, useSiandien } from '../saugykla';
import { eilute, PRIEMONES } from '../duomenys';
import { laikoVerdiktas, vertink } from '../variklis/vertink';
import { atsakyta } from '../variklis/klausimai';
import { SAVIVALDYBES } from '../variklis/savivaldybes';
import { dataZodziais } from '../variklis/datos';
import { ismoketaTekstas, KOTIS, type Programa } from '../variklis/savivaldybe';
import type { Priemone } from '../tipai';
import { Antspaudas, eiti, pavadinimas, Skelbia, sumosTekstas, terminoTekstas, TipoZyma } from '../ui/bendri';
import { SAVIVALDYBIU_ZINIOS, savSakinys } from './Savivaldybe';

const ZINIOS = new Map(SAVIVALDYBIU_ZINIOS.map((s) => [s.savivaldybe, s]));
/** Mažų miestų ribos telefone būtų 3–6 px dydžio, todėl juos pažymime apskritimu. */
const MAZA = 900;
export const LEGENDA: [Programa, string][] = [['yra', 'Programa verslui yra, sąlygas patikrinome'], ['yra_be_salygu', 'Programa yra, sąlygų dar nepatikrinome'], ['nerasta', 'Ieškojome, programos neradome'], ['netikrinta', 'Dar nepatikrinta']];

/** Priemonės, kurioms ši savivaldybė įrašyta tarp privalomų sąlygų. Visai Lietuvai skirtų čia nėra. */
export const vietines = (sav: string, visos = PRIEMONES): Priemone[] => visos.filter((p) => p.salygos.some((s) => s.laukas === 'savivaldybe' && s.jei_ne === 'netinka' && [s.reiksme].flat().includes(sav)));

export function Zemelapis({ sav: is }: { sav?: string }) {
  const b = useBukle();
  const sav = SAVIVALDYBES.includes(is ?? '') ? is! : b.atsakymai.savivaldybe ?? null;
  const atsakymas = useRef<HTMLElement>(null); const rinkosi = useRef(false);
  const rinktis = (s: string) => { if (!s) return; if (s === sav) return rodyk(atsakymas.current); rinkosi.current = true; location.replace(`#/zemelapis/${encodeURIComponent(s)}`); };
  // Telefone atsakymas yra po žemėlapiu, todėl pasirinkus nuslenkame prie jo. Kompiuteryje jis jau matomas šalia.
  useEffect(() => { if (rinkosi.current) { rinkosi.current = false; requestAnimationFrame(() => rodyk(atsakymas.current)); } }, [sav]);
  return (
    <div class="zemelapis">
      <h1 tabIndex={-1}>Kas yra jūsų savivaldybėje</h1>
      <p class="ivadas">Paspauskite savo rajoną. Kur nieko neturime, taip ir parašyta.</p>
      <div class="z-dvi">
        <div>
          <label class="z-sarasas">Arba pasirinkite iš sąrašo
            <select value={sav ?? ''} onChange={(e) => rinktis(e.currentTarget.value)}><option value="" disabled>Savivaldybė</option>{SAVIVALDYBES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <svg viewBox="-6 -6 946 724" aria-hidden="true">
            <defs><pattern id="z-bruksnys" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" class="z-fonas" /><rect width="5" height="12" class="z-linija" /></pattern></defs>
            {ribos.map((r) => <path key={r.savivaldybe} d={r.d} data-sav={r.savivaldybe} class={`z-${ZINIOS.get(r.savivaldybe)!.verslo_programa}`} onClick={() => rinktis(r.savivaldybe)}><title>{r.savivaldybe}</title></path>)}
            {ribos.filter((r) => r.plotas < MAZA).map((r) => <g key={r.savivaldybe} onClick={() => rinktis(r.savivaldybe)}><circle cx={r.x} cy={r.y} r="34" class="z-taikinys" /><circle cx={r.x} cy={r.y} r="13" class={`z-${ZINIOS.get(r.savivaldybe)!.verslo_programa} z-miestas`}><title>{r.savivaldybe}</title></circle></g>)}
            {ribos.filter((r) => r.savivaldybe === sav).map((r) => (r.plotas < MAZA ? <circle key="p" cx={r.x} cy={r.y} r="17" class="z-pasirinkta" /> : <path key="p" d={r.d} class="z-pasirinkta" />))}
          </svg>
        </div>
        <section class="z-rajonas" aria-live="polite" ref={atsakymas}>{sav ? <Rajonas key={sav} sav={sav} /> : <p>Pasirinkite savivaldybę.</p>}</section>
        <div class="z-apacia">
          <ul class="z-legenda">{LEGENDA.map(([k, t]) => <li key={k}><svg viewBox="0 0 22 16" aria-hidden="true"><rect x="1" y="1" width="20" height="14" class={`z-${k}`} /></svg>{t} <b>{SAVIVALDYBIU_ZINIOS.filter((s) => s.verslo_programa === k).length}</b></li>)}</ul>
          <p class="saltinis">Savivaldybių ribos: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer noopener">© OpenStreetMap</a> (ODbL), per geoBoundaries, supaprastintos.</p>
        </div>
      </div>
    </div>
  );
}

function rodyk(el: HTMLElement | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < 0 || r.top > innerHeight * 0.4) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function Rajonas({ sav }: { sav: string }) {
  const b = useBukle(); const siandien = useSiandien(); const s = ZINIOS.get(sav)!; const mano = b.atsakymai.savivaldybe === sav;
  const zinom = mano && b.eile.filter((l) => atsakyta(l, b.atsakymai, b.nezinau)).length >= 2;
  const p = useMemo(() => vietines(sav).map((x) => ({ x, e: zinom ? eilute(x, b, siandien) : null, laukti: laikoVerdiktas(x, siandien).verdiktas === 'laukti' })).sort((x, y) => Number(x.laukti) - Number(y.laukti) || Number(x.e?.v.verdiktas === 'netinka') - Number(y.e?.v.verdiktas === 'netinka')), [sav, b, siandien]);
  return (
    <>
      <h2>{sav} savivaldybė</h2>
      {s.verslo_programa !== 'yra' && <p class="sav-zinia">{savSakinys(s)}{s.zinia?.saltinis && <> <small>Šaltinis: <a href={s.zinia.saltinis.url} target="_blank" rel="noreferrer noopener">{s.zinia.saltinis.pavadinimas}</a>{!s.zinia.saltinis.oficialus && ' (neoficialus)'}</small></>}</p>}
      {s.zinia?.ismoketa && <p>{ismoketaTekstas(s.zinia.ismoketa)} <small>Suskaičiavome <a href={KOTIS} target="_blank" rel="noreferrer noopener">valstybės pagalbos registre KOTIS</a>, {dataZodziais(s.zinia.patikrinta)}</small></p>}
      {s.zinia?.puslapis && <p><a href={s.zinia.puslapis} target="_blank" rel="noreferrer noopener">Savivaldybės puslapis</a></p>}
      {p.length > 0 && <ul class="trumpos">{p.map(({ x, e, laukti }) => (
        <li key={x.id}>{e && <Antspaudas v={e.v.verdiktas} e={e} />}<a href={`#/priemone/${x.id}`}>{pavadinimas(x)}</a> <TipoZyma p={x} /><Skelbia p={x} /><p>{sumosTekstas(x)}. {laukti ? 'Dabar uždaryta. ' : ''}{terminoTekstas(x, e?.v ?? vertink({}, x, siandien), siandien)}</p></li>))}</ul>}
      {!p.length && s.verslo_programa !== 'yra' && <p>Kitų tik šiai savivaldybei skirtų priemonių sąraše taip pat nėra.</p>}
      <p>Čia tik vietinės priemonės. Dar yra skirtų visai Lietuvai.</p>
      <p class="mygtukai">{mano ? <a class="mygtukas" href="#/rezultatai">Visi mano rezultatai</a> : <button type="button" class="mygtukas" onClick={() => { atsakyk('savivaldybe', sav); eiti(b.eile.length ? 'rezultatai' : ''); }}>Dirbu čia – patikrinti, kas tinka</button>}{mano && s.verslo_programa !== 'yra' && <a href="#/savivaldybe">Laiškas savivaldybei</a>}</p>
    </>
  );
}
