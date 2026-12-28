import { FORMOS, OP, REGIONAI, SEKTORIAI, STATUSAI, TIKSLAI, TIPAI, type Op, type Priemone } from '../tipai';
import { arData } from './datos';
import { SAVIVALDYBES } from './savivaldybes';
import { beSav } from './vertink';

/** Griežtas priemonių failo tikrinimas pagal DUOMENYS/SCHEMA.md. */
export interface Patikra { klaidos: string[]; perspejimai: string[] }
type Obj = Record<string, unknown>;
type K = (t: string) => void;

const LAUKAI: Record<string, 'tekstai' | 'skaicius' | 'tekstas' | 'tiesa'> = {
  formos: 'tekstai', tikslai: 'tekstai', savivaldybe: 'tekstas', regionas: 'tekstas', sektorius: 'tekstas',
  veiklos_men: 'skaicius', darbuotojai: 'skaicius', apyvarta: 'skaicius', amzius: 'skaicius', de_minimis_3m: 'skaicius', nuosavos_lesos: 'skaicius',
  kaimo_vietove: 'tiesa', uzt_registruotas: 'tiesa', skolos: 'tiesa',
};
const GALIMOS: Record<string, readonly string[]> = { formos: FORMOS, tikslai: TIKSLAI, regionas: REGIONAI, sektorius: SEKTORIAI, savivaldybe: SAVIVALDYBES };

const BUTINI = ['id', 'pavadinimas', 'skelbia', 'tipas', 'statusas', 'suma', 'intensyvumas', 'terminas', 'tikslai', 'salygos', 'rankines_salygos',
  'pirma_diena', 'atmetimo_rizika', 'saltiniai', 'patikrinta', 'patikimumas', 'ko_nezinom'];

/** Bandomieji įrašai leidžiami tik testams (`DEMO=1`, vitest). Duomenų scenarijus paleidžiamas be „Vite“, todėl kintamojo gali ir nebūti. */
const BANDOMIEJI = typeof __BANDOMIEJI__ !== 'undefined' && __BANDOMIEJI__;
/** Laukai, kurių gali nebūti. `demo` – tik bandomiesiems įrašams. */
const NEBUTINI = [...(BANDOMIEJI ? ['demo'] : []), 'irodymai', 'dokumentai', 'kontaktai', 'avansas', 'trukmes', 'reikia_pirma', 'konkurencija', 'biudzetas', 'tik_jei', 'tvarka', 'saskaita', 'dalys', 'pakopos', 'fiksuota', 'terminas_is', 'tiketina', 'dalis_is', 'pagrindas'];

/** Failas gali būti sąrašas arba objektas su lauku `priemones`. */
export function sarasas(duomenys: unknown): unknown {
  return duomenys && typeof duomenys === 'object' && !Array.isArray(duomenys) && 'priemones' in duomenys ? (duomenys as Obj).priemones : duomenys;
}

export function tikrinkPriemones(failas: unknown): Patikra {
  const klaidos: string[] = []; const perspejimai: string[] = [];
  const s = sarasas(failas);
  if (!Array.isArray(s)) return { klaidos: ['Failas turi būti priemonių sąrašas.'], perspejimai };
  const matyti = new Set<string>();
  s.forEach((p, i) => {
    const id = p && typeof (p as Obj).id === 'string' && (p as Obj).id ? String((p as Obj).id) : `įrašas nr. ${i + 1}`;
    if (matyti.has(id)) klaidos.push(`${id}: toks id jau yra`);
    matyti.add(id);
    viena(p, (t) => klaidos.push(`${id}: ${t}`), (t) => perspejimai.push(`${id}: ${t}`));
  });
  return { klaidos, perspejimai };
}

function viena(p: unknown, k: K, persp: K) {
  if (!arObj(p)) return k('turi būti objektas');
  const truksta = BUTINI.filter((l) => !(l in p));
  truksta.forEach((l) => k(`trūksta lauko „${l}“`));
  Object.keys(p).filter((l) => !BUTINI.includes(l) && !NEBUTINI.includes(l)).forEach((l) => persp(`laukas „${l}“ schemoje neaprašytas, programa jo nerodo`));
  if (truksta.length) return;

  for (const l of ['id', 'pavadinimas', 'skelbia']) if (!tekstas(p[l])) k(`${l} turi būti netuščias tekstas`);
  vienas(p.tipas, TIPAI, 'tipas', k); vienas(p.statusas, STATUSAI, 'statusas', k); vienas(p.patikimumas, ['patvirtinta', 'dalinai'], 'patikimumas', k);
  const suma = objSu(p.suma, 'suma', ['min', 'max', 'tekstas'], k);
  if (suma) {
    skArNull(suma.min, 'suma.min', Infinity, k); skArNull(suma.max, 'suma.max', Infinity, k); tekArNull(suma.tekstas, 'suma.tekstas', k);
    if (typeof suma.min === 'number' && typeof suma.max === 'number' && suma.min > suma.max) k('suma.min didesnė už suma.max');
  }
  if (p.pagrindas !== undefined && p.pagrindas !== 'atlyginimas') k('pagrindas gali būti tik „atlyginimas“');
  const int = objSu(p.intensyvumas, 'intensyvumas', ['max', 'tekstas'], k);
  if (int) {
    skArNull(int.max, 'intensyvumas.max', 100, k); tekArNull(int.tekstas, 'intensyvumas.tekstas', k);
    if (typeof int.max === 'number' && int.max > 0 && int.max <= 1) persp(`intensyvumas.max = ${int.max}: ar tikrai procentai, o ne dalis?`);
  }
  const t = objSu(p.terminas, 'terminas', ['nuo', 'iki', 'tekstas'], k);
  if (t) {
    for (const l of ['nuo', 'iki']) if (t[l] !== null && !data(t[l])) k(`terminas.${l} turi būti tikra data YYYY-MM-DD arba null`);
    if (data(t.nuo) && data(t.iki) && (t.nuo as string) > (t.iki as string)) k('terminas prasideda vėliau, nei baigiasi');
    tekArNull(t.tekstas, 'terminas.tekstas', k);
    if (p.statusas === 'atviras' && t.iki === null && !t.tekstas) persp('atviras kvietimas be termino ir be paaiškinimo');
  }
  if (!Array.isArray(p.tikslai) || !p.tikslai.length) k('tikslai turi būti netuščias sąrašas');
  else p.tikslai.forEach((x) => vienas(x, TIKSLAI, 'tikslai', k));
  if (!Array.isArray(p.salygos)) k('salygos turi būti sąrašas'); else p.salygos.forEach((s, i) => salyga(s, `salygos[${i}]`, k));
  for (const l of ['rankines_salygos', 'pirma_diena', 'ko_nezinom']) if (!Array.isArray(p[l]) || !(p[l] as unknown[]).every(tekstas)) k(`${l} turi būti tekstų sąrašas`);
  if (Array.isArray(p.pirma_diena) && (p.pirma_diena.length < 1 || p.pirma_diena.length > 5)) persp(`pirma_diena turi ${p.pirma_diena.length} žingsn. (reikia 1–5)`);
  const r = p.atmetimo_rizika;
  if (!(r === null || tekstas(r) || (Array.isArray(r) && r.every(tekstas)))) k('atmetimo_rizika turi būti tekstas, tekstų sąrašas arba null');
  if (!Array.isArray(p.saltiniai)) k('saltiniai turi būti sąrašas');
  else p.saltiniai.forEach((s, i) => {
    const o = objSu(s, `saltiniai[${i}]`, ['pavadinimas', 'url', 'oficialus'], k);
    if (!o) return;
    if (!tekstas(o.pavadinimas)) k(`saltiniai[${i}].pavadinimas turi būti tekstas`);
    if (typeof o.oficialus !== 'boolean') k(`saltiniai[${i}].oficialus turi būti true arba false`);
    if (!arNuoroda(o.url)) k(`saltiniai[${i}].url nėra nuoroda`);
  });
  if (p.tik_jei !== undefined && !tekstas(p.tik_jei)) k('tik_jei turi būti tekstas');
  if (p.terminas_is !== undefined && !(Array.isArray(p.saltiniai) && p.saltiniai.some((s) => s.url === p.terminas_is && s.oficialus === false))) k('terminas_is turi būti vienas iš neoficialių šaltinių');
  const tikrinta = p.patikrinta as string | null; const nuo = (t as { nuo?: string | null } | null)?.nuo;
  if (data(tikrinta) && data(nuo)) {
    if ((p.statusas === 'atviras' || p.statusas === 'nuolatinis') && nuo! > tikrinta!) k(`statusas „${p.statusas}“, bet tikrinant priėmimas dar nebuvo prasidėjęs – turi būti „patvirtintas“`);
    if (p.statusas === 'patvirtintas' && nuo! <= tikrinta!) k('statusas „patvirtintas“, bet tikrinant priėmimas jau buvo prasidėjęs – turi būti „atviras“');
  }
  if (p.statusas === 'patvirtintas' && !data(nuo)) k('statusui „patvirtintas“ būtina terminas.nuo');
  if (p.tvarka !== undefined && p.tvarka !== 'pirma_pirkti' && p.tvarka !== 'pirma_teikti') k('tvarka turi būti pirma_pirkti arba pirma_teikti');
  if (p.saskaita !== undefined) {
    const e = p.saskaita as Record<string, unknown> | null;
    if (!e || typeof e !== 'object' || (e.men === undefined && e.pastaba === undefined) || (e.men !== undefined && !(Number.isInteger(e.men) && (e.men as number) > 0)) || (e.pastaba !== undefined && !tekstas(e.pastaba))) k('saskaita turi būti { men?, pastaba? }');
  }
  if (p.dalys !== undefined) {
    const proc = (x: unknown) => typeof x === 'number' && x > 0 && x <= 100;
    for (const [t, d] of Object.entries((p.dalys ?? {}) as Record<string, Record<string, unknown>>)) {
      if (!(p.tikslai as string[]).includes(t) || !(d.iki === null || proc(d.iki)) || (d.nuo !== undefined && !(proc(d.nuo) && proc(d.iki) && (d.nuo as number) < (d.iki as number))) || (d.riba !== undefined && !(typeof d.riba === 'number' && d.riba > 0))) k(`dalys.${t}: bloga dalis arba tokio tikslo nėra`);
    }
  }
  if (p.pakopos !== undefined) {
    if (!Array.isArray(p.pakopos) || !p.pakopos.length) k('pakopos turi būti netuščias sąrašas');
    else p.pakopos.forEach((x: Obj, i: number) => {
      const sk = (y: unknown, iki: number) => y === null || (typeof y === 'number' && y > 0 && y <= iki);
      if (!arObj(x) || !Array.isArray(x.tikslai) || !x.tikslai.length || !x.tikslai.every((t) => (p.tikslai as unknown[]).includes(t)) || !sk(x.procentai, 100) || !sk(x.riba, Infinity) || !tekstas(x.tekstas) || (x.vienetas_nuo !== undefined && !(typeof x.vienetas_nuo === 'number' && x.vienetas_nuo > 0))) return k(`pakopos[${i}]: bloga dalis, riba arba tokio tikslo nėra`);
      if (x.salygos !== undefined) { if (Array.isArray(x.salygos)) x.salygos.forEach((s, j) => salyga(s, `pakopos[${i}].salygos[${j}]`, k)); else k(`pakopos[${i}].salygos turi būti sąrašas`); }
    });
    if (p.dalys !== undefined) k('turi būti arba pakopos, arba dalys');
  }
  if (p.pagrindas !== undefined && p.pagrindas !== 'atlyginimas') k('pagrindas gali būti tik „atlyginimas“');
  if (p.biudzetas !== undefined) {
    const x = p.biudzetas as { suma?: unknown; projektu?: unknown; metai?: unknown };
    if (!x || typeof x !== 'object' || typeof x.suma !== 'number' || !(x.suma > 0)) k('biudzetas.suma turi būti teigiamas skaičius');
    else { if (x.projektu !== undefined && !(Number.isInteger(x.projektu) && (x.projektu as number) > 0)) k('biudzetas.projektu turi būti sveikas skaičius'); if (x.metai !== undefined && !Number.isInteger(x.metai)) k('biudzetas.metai turi būti metai'); }
  }
  if (p.konkurencija !== undefined && !tekstas(p.konkurencija)) k('konkurencija turi būti tekstas');
  if (p.reikia_pirma !== undefined && !tekstas(p.reikia_pirma)) k('reikia_pirma turi būti priemonės id');
  if (p.tiketina !== undefined && !(tekstas(p.tik_jei) && Array.isArray(p.tiketina) && p.tiketina.every((x) => (SEKTORIAI as readonly unknown[]).includes(x)))) k('tiketina – sričių sąrašas, prasmingas tik su tik_jei');
  if (p.dalis_is !== undefined && !tekstas(p.dalis_is)) k('dalis_is turi būti priemonės id');
  if (p.dokumentai !== undefined && !(Array.isArray(p.dokumentai) && p.dokumentai.every(tekstas))) k('dokumentai turi būti tekstų sąrašas');
  if (p.kontaktai !== undefined && typeof p.kontaktai !== 'string') k('kontaktai turi būti tekstas');
  if (p.avansas !== undefined) skArNull(p.avansas, 'avansas', 100, k);
  if (p.trukmes !== undefined) { const o = objSu(p.trukmes, 'trukmes', ['sprendimas_men', 'ismokejimas_men'], k); if (o) for (const l of ['sprendimas_men', 'ismokejimas_men']) skArNull(o[l], `trukmes.${l}`, 60, k); }
  if (p.irodymai !== undefined) {
    if (!Array.isArray(p.irodymai)) k('irodymai turi būti sąrašas');
    else p.irodymai.forEach((x, i) => {
      const o = objSu(x, `irodymai[${i}]`, ['laukas', 'citata'], k);
      if (!o) return;
      vienas(o.laukas, ['suma', 'terminas'], `irodymai[${i}].laukas`, k);
      if (!tekstas(o.citata)) k(`irodymai[${i}].citata turi būti tekstas`);
      else if (String(o.citata).trim().split(/\s+/).length > CITATA_ZODZIU) k(`irodymai[${i}].citata ilgesnė nei ${CITATA_ZODZIU} žodžių`);
      if (o.url !== undefined && !arNuoroda(o.url)) k(`irodymai[${i}].url nėra nuoroda`);
    });
  }
  if (p.patikrinta !== null && !data(p.patikrinta)) k('patikrinta turi būti data YYYY-MM-DD arba null');

  if (BANDOMIEJI && p.demo !== undefined) {
    if (p.demo !== true) k('demo gali būti tik true');
    if (!String(p.pavadinimas).startsWith('DEMO')) k('bandomojo įrašo pavadinimas turi prasidėti „DEMO“');
    if ((Array.isArray(p.saltiniai) && p.saltiniai.length) || p.patikrinta !== null) k('bandomasis įrašas negali turėti šaltinių ar patikrinimo datos');
  } else if (nepatikrinta(p as unknown as Priemone)) persp('nėra oficialaus šaltinio arba patikrinimo datos – programa rodys kaip „nepatikrinta“');
}

/** Be oficialaus šaltinio ir patikrinimo datos įrašas nerodomas kaip atviras. */
export const nepatikrinta = (p: Priemone): boolean => !(BANDOMIEJI && p.demo) && (!p.patikrinta || !Array.isArray(p.saltiniai) || !p.saltiniai.some((s) => s?.oficialus === true));

function salyga(x: unknown, kur: string, k: K) {
  const s = objSu(x, kur, ['laukas', 'op', 'reiksme', 'jei_ne', 'tekstas'], k);
  if (!s) return;
  vienas(s.jei_ne, ['netinka', 'ispeja'], `${kur}.jei_ne`, k);
  if (!tekstas(s.tekstas)) k(`${kur}.tekstas turi būti netuščias tekstas`);
  const rusis = LAUKAI[s.laukas as string];
  if (!rusis) return k(`${kur}: nežinomas laukas „${String(s.laukas)}“`);
  if (!OP.includes(s.op as Op)) return k(`${kur}: nežinomas op „${String(s.op)}“`);
  const op = s.op as Op;
  if (op === 'ne_maziau' || op === 'ne_daugiau') {
    if (rusis !== 'skaicius' || typeof s.reiksme !== 'number') k(`${kur}: „${op}“ tinka tik skaičiams`);
    return;
  }
  if ((op === 'bent_viena' || op === 'yra') && (!Array.isArray(s.reiksme) || !s.reiksme.length)) return k(`${kur}: „${op}“ reikia netuščio sąrašo`);
  if (op === 'lygu' && Array.isArray(s.reiksme)) return k(`${kur}: „lygu“ reikia vienos reikšmės`);
  const reikia = rusis === 'skaicius' ? 'number' : rusis === 'tiesa' ? 'boolean' : 'string';
  for (const r of [s.reiksme].flat()) {
    if (typeof r !== reikia) { k(`${kur}: reikšmė „${String(r)}“ netinka laukui „${String(s.laukas)}“`); continue; }
    const g = GALIMOS[s.laukas as string];
    if (g && !g.includes(s.laukas === 'savivaldybe' ? beSav(r as string) : r as string)) k(`${kur}: „${String(r)}“ nėra tarp lauko „${String(s.laukas)}“ reikšmių`);
  }
}

const CITATA_ZODZIU = 15;
const arNuoroda = (u: unknown): boolean => { try { return /^https?:$/.test(new URL(u as string).protocol); } catch { return false; } };
const arObj = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x);
const tekstas = (x: unknown): boolean => typeof x === 'string' && !!x.trim();
const data = (x: unknown): boolean => typeof x === 'string' && x.length === 10 && arData(x);
function objSu(x: unknown, kur: string, l: string[], k: K): Obj | null {
  if (!arObj(x)) { k(`${kur} turi būti objektas`); return null; }
  const t = l.filter((y) => !(y in x)); t.forEach((y) => k(`trūksta lauko „${kur}.${y}“`));
  return t.length ? null : x;
}
function vienas(x: unknown, v: readonly string[], kur: string, k: K) { if (!v.includes(x as string)) k(`${kur}: „${String(x)}“ nėra tarp galimų (${v.join(', ')})`); }
function skArNull(x: unknown, kur: string, max: number, k: K) { if (x !== null && !(typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max)) k(`${kur} turi būti neneigiamas skaičius${max === Infinity ? '' : ` iki ${max}`} arba null`); }
function tekArNull(x: unknown, kur: string, k: K) { if (x !== null && typeof x !== 'string') k(`${kur} turi būti tekstas arba null`); }

export function ikelk(failas: unknown): Priemone[] {
  const { klaidos } = tikrinkPriemones(failas);
  if (klaidos.length) throw new Error(`Priemonių failas netinkamas:\n${klaidos.join('\n')}`);
  return sarasas(failas) as Priemone[];
}
