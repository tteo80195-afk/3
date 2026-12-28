import type { Operatorius, Priemone } from '../tipai';
import { arData } from './datos';
import { DOKUMENTAI } from './dokumentai';
import { KLAUSIMAI } from './klausimai';

/** Griežtas priemonių failo tikrinimas: nežinomi laukai, blogi tipai ir nepagrįstos būsenos yra klaidos. */

const OP: Operatorius[] = ['lygu', 'nelygu', 'vienas_is', 'nera_tarp', 'turi_bent_viena', 'bent', 'daugiausia'];

type Obj = Record<string, unknown>;

export interface Patikra { klaidos: string[]; perspejimai: string[] }

/** Domenai, kuriuos laikome oficialiais. Kiti gauna perspėjimą, ne klaidą. */
const OFICIALUS = [
  'lrv.lt', 'lrs.lt', 'esinvesticijos.lt', 'nma.lt', 'inovacijuagentura.lt', 'uzt.lt', 'cpva.lt', 'apva.lt', 'ltkt.lt', 'invega.lt', 'iltebankas.lt', 'ilte.lt',
  'zudc.lt', 'zuikvc.lt', 'europa.eu', 'litfood.lt', 'smf.lt', 'vmi.lt', 'sodra.lt', 'registrucentras.lt', 'esf.lt',
];
export function arOficialus(url: string): boolean {
  let h: string;
  try { h = new URL(url).hostname.replace(/^www\./, ''); } catch { return false; }
  return OFICIALUS.some((d) => h === d || h.endsWith(`.${d}`));
}

export function patikrintiPriemones(duomenys: unknown): Patikra {
  const klaidos: string[] = [];
  const perspejimai: string[] = [];
  if (!Array.isArray(duomenys)) return { klaidos: ['Failas turi būti priemonių sąrašas.'], perspejimai };
  const id = new Set<string>();
  duomenys.forEach((p, i) => {
    const kas = p && typeof p === 'object' && typeof (p as Obj).id === 'string' ? (p as Obj).id as string : `įrašas nr. ${i + 1}`;
    const k = (t: string) => klaidos.push(`${kas}: ${t}`);
    tikrintiViena(p, k, (t) => perspejimai.push(`${kas}: ${t}`));
    if (id.has(kas)) k('toks id jau yra');
    id.add(kas);
  });
  return { klaidos, perspejimai };
}

function tikrintiViena(p: unknown, k: (t: string) => void, persp: (t: string) => void) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return k('turi būti objektas');
  const o = p as Obj;
  const BUTINI = ['id', 'demo', 'pavadinimas', 'skelbia', 'kamSkirta', 'santrauka', 'rusis', 'suma', 'intensyvumas', 'ismokejimas', 'terminas', 'atranka',
    'sekmesDalis', 'darboValandos', 'trukmes', 'salygos', 'dokumentai', 'finansuojama', 'nefinansuojama', 'nuoroda', 'patikrinta', 'busena'];
  laukai(o, BUTINI, ['intensyvumoIsimtys', 'demoBusena'], '', k);
  if (klaidingas(o, BUTINI)) return;

  for (const l of ['id', 'pavadinimas', 'skelbia', 'kamSkirta', 'santrauka']) tekstas(o[l], l, k);
  if (typeof o.id === 'string' && !/^[a-z0-9-]+$/.test(o.id)) k('id gali turėti tik mažąsias raides be lietuviškų ženklų, skaičius ir brūkšnelį');
  if (typeof o.demo !== 'boolean') k('demo turi būti true arba false');
  vienasIs(o.rusis, ['subsidija', 'lengvatine_paskola', 'garantija', 'kompensacija'], 'rusis', k);
  vienasIs(o.atranka, ['konkursas', 'eile', 'nezinoma'], 'atranka', k);
  vienasIs(o.busena, ['atvira', 'planuojama', 'uzdaryta', 'nepatikrinta'], 'busena', k);

  const suma = obj(o.suma, 'suma', ['nuo', 'iki'], ['pastaba'], k);
  if (suma) {
    skArNull(suma.nuo, 'suma.nuo', 0, Infinity, k);
    skArNull(suma.iki, 'suma.iki', 0, Infinity, k);
    if (typeof suma.nuo === 'number' && typeof suma.iki === 'number' && suma.nuo > suma.iki) k('suma.nuo didesnė už suma.iki');
  }
  skArNull(o.intensyvumas, 'intensyvumas', 0, 1, k);
  if (o.intensyvumoIsimtys !== undefined) {
    if (!Array.isArray(o.intensyvumoIsimtys)) k('intensyvumoIsimtys turi būti sąrašas');
    else o.intensyvumoIsimtys.forEach((x, i) => {
      const v = `intensyvumoIsimtys[${i}]`;
      const e = obj(x, v, ['kai', 'intensyvumas', 'tekstas'], [], k);
      if (!e) return;
      salyga(e.kai, `${v}.kai`, k);
      skArNull(e.intensyvumas, `${v}.intensyvumas`, 0, 1, k);
      tekstas(e.tekstas, `${v}.tekstas`, k);
    });
  }
  const ism = obj(o.ismokejimas, 'ismokejimas', ['budas'], ['avansas', 'pastaba'], k);
  if (ism) {
    vienasIs(ism.budas, ['po_islaidu', 'avansas', 'dalimis', 'nezinoma'], 'ismokejimas.budas', k);
    if (ism.budas === 'avansas') {
      if (typeof ism.avansas !== 'number' || ism.avansas <= 0 || ism.avansas > 1) k('kai būdas „avansas“, reikia ismokejimas.avansas (0–1)');
    }
  }
  const t = obj(o.terminas, 'terminas', ['tipas', 'pradzia', 'pabaiga'], [], k);
  if (t) {
    vienasIs(t.tipas, ['data', 'testinis', 'nezinomas'], 'terminas.tipas', k);
    for (const l of ['pradzia', 'pabaiga']) if (t[l] !== null && (typeof t[l] !== 'string' || !arData(t[l] as string))) k(`terminas.${l} turi būti tikra data (YYYY-MM-DD arba YYYY-MM-DDTHH:MM) arba null`);
    if (t.tipas === 'data' && t.pabaiga === null) k('kai terminas.tipas „data“, reikia pabaigos');
    if (typeof t.pradzia === 'string' && typeof t.pabaiga === 'string' && t.pradzia > t.pabaiga) k('terminas prasideda vėliau, nei baigiasi');
  }
  if (o.sekmesDalis !== null) {
    const s = obj(o.sekmesDalis, 'sekmesDalis', ['reiksme', 'saltinis'], [], k);
    if (s) { skArNull(s.reiksme, 'sekmesDalis.reiksme', 0, 1, k); nuoroda(s.saltinis, 'sekmesDalis.saltinis', k); }
  }
  const v = obj(o.darboValandos, 'darboValandos', ['nuo', 'iki'], [], k);
  if (v && !(typeof v.nuo === 'number' && typeof v.iki === 'number' && v.nuo > 0 && v.nuo <= v.iki)) k('darboValandos turi būti 0 < nuo ≤ iki');
  const tr = obj(o.trukmes, 'trukmes', ['vertinimasMen', 'ismokejimasMen'], [], k);
  if (tr) { skArNull(tr.vertinimasMen, 'trukmes.vertinimasMen', 0, 36, k); skArNull(tr.ismokejimasMen, 'trukmes.ismokejimasMen', 0, 36, k); }

  if (!Array.isArray(o.salygos)) k('salygos turi būti sąrašas');
  else {
    const ids = new Set<string>();
    o.salygos.forEach((s, i) => {
      const kur = `salygos[${i}]`;
      const e = obj(s, kur, ['id', 'rusis', 'arba', 'tekstas'], ['kaipIstaisyti', 'saltinis'], k);
      if (!e) return;
      tekstas(e.id, `${kur}.id`, k); tekstas(e.tekstas, `${kur}.tekstas`, k);
      if (ids.has(e.id as string)) k(`${kur}: sąlygos id kartojasi`);
      ids.add(e.id as string);
      vienasIs(e.rusis, ['butina', 'privalumas'], `${kur}.rusis`, k);
      if (e.kaipIstaisyti !== undefined) tekstas(e.kaipIstaisyti, `${kur}.kaipIstaisyti`, k);
      if (e.saltinis !== undefined) tekstas(e.saltinis, `${kur}.saltinis`, k);
      if (!Array.isArray(e.arba) || e.arba.length === 0) k(`${kur}.arba turi būti netuščias sąrašas`);
      else e.arba.forEach((x, j) => salyga(x, `${kur}.arba[${j}]`, k));
    });
  }
  for (const l of ['dokumentai', 'finansuojama', 'nefinansuojama']) {
    if (!Array.isArray(o[l]) || (o[l] as unknown[]).some((x) => typeof x !== 'string' || !x.trim())) k(`${l} turi būti tekstų sąrašas`);
  }
  if (Array.isArray(o.dokumentai)) for (const d of o.dokumentai) if (typeof d === 'string' && !(d in DOKUMENTAI)) k(`nežinomas dokumentas „${d}“`);

  // Šaltinio taisyklės – svarbiausia apsauga nuo išgalvotų faktų.
  if (o.nuoroda !== null) nuoroda(o.nuoroda, 'nuoroda', k);
  if (o.patikrinta !== null && (typeof o.patikrinta !== 'string' || !arData(o.patikrinta) || o.patikrinta.length !== 10)) k('patikrinta turi būti data YYYY-MM-DD arba null');
  if (o.busena !== 'nepatikrinta') {
    if (o.nuoroda === null) k(`būsena „${String(o.busena)}“ negalima be oficialios nuorodos – žymėkite „nepatikrinta“`);
    if (o.patikrinta === null) k(`būsena „${String(o.busena)}“ negalima be patikrinimo datos – žymėkite „nepatikrinta“`);
  }
  if (o.busena === 'atvira' && t?.tipas === 'nezinomas') k('atvira priemonė turi turėti aiškų terminą');
  if (o.busena === 'atvira' && Array.isArray(o.salygos) && o.salygos.length === 0) k('atvira priemonė turi turėti bent vieną sąlygą');
  if (typeof o.nuoroda === 'string' && !arOficialus(o.nuoroda)) persp(`nuoroda neatrodo oficiali: ${o.nuoroda}`);
  if (o.demo === true) {
    if (typeof o.pavadinimas === 'string' && !o.pavadinimas.startsWith('DEMO')) k('bandomojo įrašo pavadinimas turi prasidėti „DEMO“');
    if (o.busena !== 'nepatikrinta') k('bandomasis įrašas gali būti tik „nepatikrinta“');
    if (o.nuoroda !== null || o.patikrinta !== null) k('bandomasis įrašas negali turėti nuorodos ar patikrinimo datos');
    vienasIs(o.demoBusena, ['atvira', 'planuojama'], 'demoBusena', k);
  } else if (o.demoBusena !== undefined) k('demoBusena leidžiama tik bandomiesiems įrašams');
}

function salyga(x: unknown, kur: string, k: (t: string) => void) {
  const s = obj(x, kur, ['laukas', 'op', 'reiksme'], [], k);
  if (!s) return;
  const q = KLAUSIMAI.find((q) => q.id === s.laukas);
  if (!q) return k(`${kur}: nežinomas anketos laukas „${String(s.laukas)}“`);
  if (!OP.includes(s.op as Operatorius)) return k(`${kur}: nežinomas operatorius „${String(s.op)}“`);
  const op = s.op as Operatorius;
  const skaicius = q.tipas === 'skaicius';
  if ((op === 'bent' || op === 'daugiausia') && (!skaicius || typeof s.reiksme !== 'number')) return k(`${kur}: „${op}“ tinka tik skaičiams`);
  const sarasas = op === 'vienas_is' || op === 'nera_tarp' || op === 'turi_bent_viena';
  if (sarasas !== Array.isArray(s.reiksme)) return k(`${kur}: „${op}“ ${sarasas ? 'reikia sąrašo' : 'reikia vienos reikšmės'}`);
  if (Array.isArray(s.reiksme) && s.reiksme.length === 0) return k(`${kur}: tuščias reikšmių sąrašas`);
  if ((q.tipas === 'keli') !== (op === 'turi_bent_viena')) return k(`${kur}: laukui „${q.id}“ šis operatorius netinka`);
  if (skaicius) { if ([s.reiksme].flat().some((r) => typeof r !== 'number')) k(`${kur}: reikšmė turi būti skaičius`); return; }
  for (const r of [s.reiksme].flat()) if (!q.variantai!.some((v) => v.id === r)) k(`${kur}: „${String(r)}“ nėra tarp lauko „${q.id}“ variantų`);
}

const klaidingas = (o: Obj, b: string[]) => b.some((l) => !(l in o));
function laukai(o: Obj, butini: string[], galimi: string[], kur: string, k: (t: string) => void) {
  const pr = kur ? `${kur}.` : '';
  for (const l of butini) if (!(l in o)) k(`trūksta lauko „${pr}${l}“`);
  for (const l of Object.keys(o)) if (!butini.includes(l) && !galimi.includes(l)) k(`nežinomas laukas „${pr}${l}“`);
}
function obj(x: unknown, kur: string, butini: string[], galimi: string[], k: (t: string) => void): Obj | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) { k(`${kur} turi būti objektas`); return null; }
  laukai(x as Obj, butini, galimi, kur, k);
  return klaidingas(x as Obj, butini) ? null : x as Obj;
}
function tekstas(x: unknown, kur: string, k: (t: string) => void) { if (typeof x !== 'string' || !x.trim()) k(`${kur} turi būti netuščias tekstas`); }
function vienasIs(x: unknown, v: string[], kur: string, k: (t: string) => void) { if (!v.includes(x as string)) k(`${kur} turi būti vienas iš: ${v.join(', ')}`); }
function skArNull(x: unknown, kur: string, nuo: number, iki: number, k: (t: string) => void) {
  if (x !== null && (typeof x !== 'number' || !Number.isFinite(x) || x < nuo || x > iki)) k(`${kur} turi būti skaičius${iki === Infinity ? '' : ` nuo ${nuo} iki ${iki}`} arba null`);
}
function nuoroda(x: unknown, kur: string, k: (t: string) => void) {
  try { if (new URL(x as string).protocol !== 'https:') throw 0; } catch { k(`${kur} turi būti https nuoroda`); }
}

/** Įkelia ir patikrina; meta klaidą, jei bent vienas įrašas netinkamas. */
export function ikeltiPriemones(duomenys: unknown): Priemone[] {
  const { klaidos } = patikrintiPriemones(duomenys);
  if (klaidos.length) throw new Error(`Priemonių failas netinkamas:\n${klaidos.join('\n')}`);
  return duomenys as Priemone[];
}
