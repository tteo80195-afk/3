import type { Priemone } from '../tipai';

const adresas = (u: string) => { try { const x = new URL(u); return `${x.hostname.replace(/^www\./, '')}${decodeURI(x.pathname).replace(/\/+$/, '')}${x.search}${x.hash}`.toLowerCase(); } catch { return u; } };
const oficialus = (p: Priemone) => p.saltiniai.filter((s) => s.oficialus).map((s) => adresas(s.url));
/** Vardinis darbuotojo paštas (vardas.pavarde@…) – asmens duomenys, jų programoje nerodome. */
const beVardiniuPastu = (t: string) => t.split(/,\s*/).filter((x) => !/^[a-z-]+\.[a-z-]+@/i.test(x)).join(', ');

/** Vadovo schemoje „atviras“ apima ir kvietimus su būsima pradžia. Kad statusas ir datos nesikirstų, tokius pavadiname „patvirtintas“. */
export const suderinkStatusa = (p: Priemone): Priemone =>
  (p.statusas === 'atviras' || p.statusas === 'nuolatinis') && p.patikrinta && p.terminas.nuo && p.terminas.nuo > p.patikrinta ? { ...p, statusas: 'patvirtintas' } : p;

export interface Suliejimas {
  priemones: Priemone[];
  pakeisti: { mano: string; vadovo: string; del: 'tas pats id' | 'ta pati nuoroda' }[];
  /** Tas pats id, bet surinkta suma ar terminas skiriasi nuo vadovo – reikia žmogaus akies. */
  skiriasi: { id: string; laukas: 'suma' | 'terminas'; vadovo: string; surinkta: string }[];
  /** Keli surinkti įrašai iš vieno puslapio: automatiškai spręsti negalima. */
  panasus: { mano: string; vadovo: string }[];
}

/**
 * Vadovo patikrinti įrašai laimi: jų sumos, terminai ir sąlygos nekeičiami.
 * Kai sutampa id, iš surinkto įrašo prijungiama tik tai, ko vadovo įraše nėra: šaltinio citatos (jei suma ar terminas
 * sutampa), oficiali nuoroda ir papildomi oficialaus puslapio reikalavimai – kaip „pasitikrinkite patys“.
 */
export function suliek(vadovo: Priemone[], mano: Priemone[]): Suliejimas {
  const r: Suliejimas = { priemones: [], pakeisti: [], skiriasi: [], panasus: [] };
  const manoPagalId = new Map(mano.map((p) => [p.id, p])); const vadovoId = new Set(vadovo.map((p) => p.id));
  for (const v0 of vadovo) {
    const v: Priemone = { ...v0, ...(v0.kontaktai ? { kontaktai: beVardiniuPastu(v0.kontaktai) } : {}) };
    const m = manoPagalId.get(v.id);
    if (m) { r.pakeisti.push({ mano: m.id, vadovo: v.id, del: 'tas pats id' }); r.priemones.push(papildyk(v, m, r)); } else r.priemones.push(v);
  }
  const kartojasi = (u: string) => mano.filter((p) => oficialus(p)[0] === u).length > 1;
  for (const m of mano) {
    if (vadovoId.has(m.id)) continue;
    const u = oficialus(m)[0];
    const v = u ? vadovo.find((x) => oficialus(x).includes(u)) : undefined;
    if (v && !kartojasi(u!)) { r.pakeisti.push({ mano: m.id, vadovo: v.id, del: 'ta pati nuoroda' }); continue; }
    if (v) r.panasus.push({ mano: m.id, vadovo: v.id });
    r.priemones.push(m);
  }
  return r;
}

function papildyk(v: Priemone, m: Priemone, r: Suliejimas): Priemone {
  if (!m.patikrinta) return v;
  const sutampa = { suma: v.suma.max === m.suma.max, terminas: v.terminas.iki === m.terminas.iki };
  if (!sutampa.suma) r.skiriasi.push({ id: v.id, laukas: 'suma', vadovo: String(v.suma.max), surinkta: String(m.suma.max) });
  if (!sutampa.terminas) r.skiriasi.push({ id: v.id, laukas: 'terminas', vadovo: String(v.terminas.iki), surinkta: String(m.terminas.iki) });
  const irodymai = v.irodymai ?? (m.irodymai ?? []).filter((x) => sutampa[x.laukas]).map((x) => ({ ...x, url: x.url ?? m.saltiniai[0]!.url }));
  const turi = new Set(v.saltiniai.map((s) => adresas(s.url)));
  const laukai = new Set(v.salygos.map((s) => s.laukas));
  const papildomos = m.salygos.filter((s) => s.jei_ne === 'netinka' && !laukai.has(s.laukas)).map((s) => `Oficialiame puslapyje dar reikalaujama: ${s.tekstas}.`);
  return {
    ...v, ...(irodymai.length ? { irodymai } : {}),
    saltiniai: [...v.saltiniai, ...m.saltiniai.filter((s) => s.oficialus && !turi.has(adresas(s.url)))],
    rankines_salygos: [...v.rankines_salygos, ...papildomos],
  };
}
