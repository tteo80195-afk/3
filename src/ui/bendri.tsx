import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import type { Verdiktas, Vertinimas } from '../variklis/vertink';
import type { Priemone, Tipas } from '../tipai';
import { dataZodziais, dienu } from '../variklis/datos';
import { didzioji, eurai, skaicius, skaitytiSkaiciu } from '../variklis/formatai';
import { duodaPinigu, grazinama, NEDUODA, perMenesi, type Dalis } from '../variklis/pinigai';
import type { Eilute } from '../duomenys';
import { PATIKRA } from '../patikros-duomenys';
import { patvirtinta, senatis } from '../variklis/patikra';
import { useBukle, useSiandien } from '../saugykla';

/** Nukirpta ar sugadinta nuoroda („abc%“) neturi sustabdyti programos. */
const iskoduokDali = (t: string) => { try { return decodeURIComponent(t); } catch { return t; } };
export function useKelias(): string[] {
  const imti = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(iskoduokDali);
  const [k, set] = useState(imti);
  useEffect(() => {
    const f = () => { set(imti()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    set(imti()); // adresas galėjo pasikeisti dar prieš pradedant klausytis
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return k;
}
export const eiti = (k: string) => { location.hash = `#/${k}`; };

export const VERDIKTAI: Record<Verdiktas, string> = { gali_dabar: 'Tinka', ruoskis: 'Ruoškitės', patikslink: 'Reikia atsakymo', laukti: 'Laukti', netinka: 'Netinka' };
export const TIPU_PAV: Record<Tipas, string> = {
  dotacija: 'Dotacija', subsidija: 'Subsidija', paskola: 'Paskola – reikės grąžinti', garantija: 'Paskolos garantija – pinigų neduoda',
  investicija: 'Investicija – mainais už įmonės dalį', ismoka: 'Išmoka', paslauga: 'Paslauga – pinigų neduoda',
};

/** Su skola „Tinka“ rašome tik ten, kur šaltinis ją leidžia; turėjusiam prasidėti kvietimui „Ruoškitės“ meluotų. */
export function Antspaudas({ v, e, didelis }: { v: Verdiktas; e?: Eilute; didelis?: boolean }) {
  const b = useBukle(); const beSkolos = b.atsakymai.skolos === true && v === 'gali_dabar' && !!e && duodaPinigu(e.p) && !e.v.isvados.some((i) => i.salyga.laukas === 'skolos' && i.rezultatas === 'TAIP');
  if (e?.dalis.neduoda && (v === 'gali_dabar' || v === 'ruoskis')) return <span class={`antspaudas a-laukti${didelis ? ' didelis' : ''}`}>Ne šiam tikslui</span>;
  const tikJei = !!e?.p.tik_jei && !e.tiketina && v === 'gali_dabar' && !beSkolos; const maza = !!e?.reikiaProjekto && e.grupe === 'permaza';
  return <span class={`antspaudas a-${beSkolos || tikJei || maza ? 'ruoskis' : v}${didelis ? ' didelis' : ''}`}>{maza ? 'Per mažas projektas' : tikJei ? 'Tik jei' : beSkolos ? 'Tiktų be skolos' : v === 'ruoskis' && e?.turejoPrasideti ? 'Pasitikrinkite' : VERDIKTAI[v]}</span>;
}
export const DemoZyma = () => <span class="bandomasis">DEMO – tokios paramos nėra</span>;
export const TipoZyma = ({ p }: { p: Priemone }) => <span class={`tipas${grazinama(p) ? ' grazinama' : ''}`}>{TIPU_PAV[p.tipas]}</span>;

/** Kai data paimta ne iš skelbėjo, tai parašome prie pačios datos, o ne puslapio apačioje. */
export const terminoIs = (p: Priemone) => (p.terminas_is ? ` (data iš ${new URL(p.terminas_is).hostname.replace(/^www\./, '')}, neoficialu)` : '');
export function terminoTekstas(p: Priemone, v: Vertinimas, siandien: string): string {
  const t = terminas(p, v, siandien); return p.terminas_is && !/^(Priėmimas|Uždaryta|Baigėsi)/.test(t) ? `${t}${terminoIs(p)}` : t;
}
function terminas(p: Priemone, v: Vertinimas, siandien: string): string {
  const { nuo, iki, tekstas } = p.terminas;
  if (p.statusas === 'sustabdytas') return 'Priėmimas sustabdytas';
  if (iki && iki < siandien) return `Baigėsi ${dataZodziais(iki)}`;
  if (p.statusas === 'uzdarytas') return 'Uždaryta';
  if (nuo && nuo > siandien) return `Nuo ${dataZodziais(nuo)}${iki ? ` iki ${dataZodziais(iki, nuo.slice(0, 4) !== iki.slice(0, 4))}` : ''}`;
  if (iki) return `Iki ${dataZodziais(iki)} – ${v.likoDienu === 0 ? 'šiandien paskutinė diena' : `${liko(v.likoDienu!)}`}`;
  return (tekstas && didzioji(tekstas)) ?? (p.statusas === 'nuolatinis' ? 'Priimama nuolat' : 'Terminas šaltinyje nenurodytas');
}
const liko = (n: number) => `liko ${dienu(n)}`;

/** `d` – kiek daugiausia šiam žmogaus tikslui; be jos rodome visos programos ribą. */
export function sumosTekstas(p: Priemone, d?: Dalis): string {
  if (d?.neduoda) return NEDUODA;
  if (p.pagrindas) return p.suma.tekstas ? didzioji(p.suma.tekstas) : 'dalis darbuotojo atlyginimo';
  if (d?.riba === null && d.gali) return `gali būti iki ${eurai(d.gali.suma)}`;
  const { min, tekstas: t } = p.suma; const max = d?.riba ?? (d && p.pakopos ? null : p.suma.max); const tekstas = t && didzioji(t);
  if (max !== null) return `${min && min < max ? `${skaicius(min)}–` : min === max ? '' : 'iki '}${eurai(max)}${perMenesi(p)}`;
  return tekstas ?? 'šaltinyje nenurodyta';
}

export function Saltinis({ p, siandien }: { p: Priemone; siandien: string }) {
  if (__BANDOMIEJI__ && p.demo) return <p class="saltinis">Šaltinio nėra: tai bandomasis įrašas.</p>;
  const d = patvirtinta(p, PATIKRA); const sena = senatis(p, PATIKRA, siandien);
  return (
    <p class="saltinis">
      {p.saltiniai.length ? <>Šaltinis: {p.saltiniai.map((s, i) => <>{i > 0 && ', '}<a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener">{s.pavadinimas}{p.saltiniai.findIndex((x) => x.pavadinimas === s.pavadinimas) < i && ` (${p.saltiniai.slice(0, i + 1).filter((x) => x.pavadinimas === s.pavadinimas).length})`}</a>{!s.oficialus && ' (neoficialus)'}</>)}. </> : 'Šaltinio nėra. '}
      {d ? `Tikrinta ${dataZodziais(d)}` : 'Netikrinta.'}
      {sena && <strong class="pastaba"> {sena}</strong>}
    </p>
  );
}

/** Tikslūs šaltinio žodžiai prie sumos ir termino – kad kiekvienas galėtų pasitikrinti pats. */
export function Irodymai({ p }: { p: Priemone }) {
  if (!p.irodymai?.length) return null;
  const bendras = p.saltiniai[0]?.url;
  return (
    <dl class="irodymai">
      {p.irodymai.map((x) => <div key={x.laukas + x.citata}>
        <dt>{x.laukas === 'suma' ? 'Suma' : 'Terminas'}</dt>
        <dd><q>{x.citata}</q> <a href={x.url ?? bendras} target="_blank" rel="noreferrer noopener" aria-label={`Atverti šaltinį: ${x.citata}`}>atverti</a></dd>
      </div>)}
    </dl>
  );
}

export const rasytiSkaiciu = (n: number) => n.toLocaleString('lt-LT', { maximumFractionDigits: 2 });

export function SkaiciausLaukas(props: {
  etikete: ComponentChildren; reiksme: number | undefined; keisti: (n: number | undefined) => void;
  vienetas?: string; max?: number; pagalba?: ComponentChildren; slepti?: boolean; vietoj?: string; autoFocus?: boolean; /** Nulis – klaida. */ teigiamas?: boolean;
}) {
  const id = useId();
  const [t, setT] = useState(props.reiksme === undefined ? '' : rasytiSkaiciu(props.reiksme));
  const [aktyvus, setAktyvus] = useState(false);
  const sk = skaitytiSkaiciu(t);
  const klaida = t.trim() && sk === null ? 'Įrašykite skaičių, pvz., 2500' : sk === 0 && props.teigiamas ? 'Įrašykite daugiau nei 0' : sk !== null && props.max !== undefined && sk > props.max ? `Daugiausia ${rasytiSkaiciu(props.max)}` : '';
  // Išėjus iš lauko klaidingas tekstas lieka su paaiškinimu; perrašome tik kai reikšmę pakeitė kas nors kitas.
  const sena = useRef(props.reiksme);
  useEffect(() => { const pasikeite = sena.current !== props.reiksme; sena.current = props.reiksme; if (!aktyvus && (pasikeite || !klaida)) setT(props.reiksme === undefined ? '' : rasytiSkaiciu(props.reiksme)); }, [props.reiksme, aktyvus]);
  return (
    <div class="laukas">
      <label for={id} class={props.slepti ? 'tik-skaitytuvui' : ''}>{props.etikete}</label>
      <div class="su-vienetu">
        <input
          id={id} type="text" inputMode="decimal" autocomplete="off" value={t} placeholder={props.vietoj}
          aria-invalid={!!klaida} aria-describedby={klaida || props.pagalba ? `${id}-p` : undefined}
          onFocus={() => setAktyvus(true)}
          onBlur={() => setAktyvus(false)}
          onInput={(e) => {
            const v = e.currentTarget.value; setT(v);
            const n = skaitytiSkaiciu(v);
            if (!v.trim()) props.keisti(undefined);
            // Klaidingo skaičiaus nepaliekame „beveik teisingo“: iš „5000-60000“ formoje atsirastų 5 000.
            else props.keisti(n !== null && (props.max === undefined || n <= props.max) ? n : undefined);
          }}
        />
        {props.vienetas && <span aria-hidden="true">{props.vienetas}</span>}
      </div>
      {(klaida || props.pagalba) && <small id={`${id}-p`} class={klaida ? 'klaida' : ''}>{klaida || props.pagalba}</small>}
    </div>
  );
}

export function TekstoLaukas(props: {
  etikete: ComponentChildren; reiksme: string; keisti: (t: string) => void; pagalba?: ComponentChildren; eilutes?: number; vietoj?: string; data?: boolean;
}) {
  const id = useId();
  const bendra = {
    id, value: props.reiksme, placeholder: props.vietoj, 'aria-describedby': props.pagalba ? `${id}-p` : undefined,
    onInput: (e: { currentTarget: { value: string } }) => props.keisti(e.currentTarget.value),
  };
  return (
    <div class="laukas">
      <label for={id}>{props.etikete}</label>
      {props.eilutes ? <textarea rows={props.eilutes} {...bendra} /> : <input type={(props.data ? 'date' : 'text') as 'text'} {...bendra} />}
      {props.pagalba && <small id={`${id}-p`}>{props.pagalba}</small>}
    </div>
  );
}

export function SukciuIspejimas({ trumpas }: { trumpas?: boolean }) {
  return (
    <aside class="ispejimas">
      <strong>Niekas negali garantuoti paramos.</strong>{' '}
      {trumpas
        ? <>Jei kas nors ją žada arba prašo pinigų už „vietą eilėje“, tai apgavystė. <a href="#/apsauga">Kaip atpažinti</a></>
        : <>Sprendimą priima tik skelbėjas. Šis puslapis padeda pasirengti, bet nieko nepažada.</>}
    </aside>
  );
}

export function atsisiusti(turinys: Blob | string, vardas: string, tipas = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(typeof turinys === 'string' ? new Blob([turinys], { type: tipas }) : turinys);
  const a = document.createElement('a');
  a.href = url; a.download = vardas;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
/** Failo vardas be lietuviškų raidžių ir tarpų. */
export const failoVardas = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'failas';

/** Savivaldybių programos vadinasi beveik vienodai, todėl šalia rašome, kurios jos. */
export function pavadinimas(p: Priemone): string {
  const s = p.salygos.find((x) => x.laukas === 'savivaldybe' && x.jei_ne === 'netinka'); const v = s ? [s.reiksme].flat().map(String) : [];
  return v.length && !p.pavadinimas.includes(v[0]!.slice(0, 5)) ? `${p.pavadinimas} (${v.map((x) => x.replace(' ', '\u00a0')).join(', ')})` : p.pavadinimas;
}

/** Kieno programa: dešimtys savivaldybių programų vadinasi beveik vienodai. */
/** Sąrašuose: kas skelbia, o jei šaltinis senokai tikrintas – iškart ir įspėjimas. */
export function Skelbia({ p }: { p: Priemone }) { const s = senatis(p, PATIKRA, useSiandien()); return <span class="skelbia">{p.skelbia}{s && <strong class="pastaba">. {s}</strong>}</span>; }

/** Telefonas ir el. paštas – paspaudžiami. */
export function Kontaktai({ t }: { t: string }) {
  return <>{t.split(/((?:\+370|8|\(?0)[\d\s()]{6,}\d|[\w.-]+@[\w-]+(?:\.[\w-]+)+)/).map((d, i) => (i % 2 === 0 ? d
    : d.includes('@') ? <a key={d} href={`mailto:${d}`}>{d}</a> : <a key={d} class="tel" href={`tel:${telefonas(d)}`}>{d.trim()}</a>))}</>;
}
export const telefonas = (t: string) => { const n = t.replace(/[^\d+]/g, ''); return n.startsWith('+') ? n : `+370${n.replace(/^[08]/, '')}`; };
