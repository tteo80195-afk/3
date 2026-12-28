import type { Priemone } from '../tipai';
import { eurai } from './formatai';
import { dataZodziais } from './datos';
import { skaidyk, skirtukas } from './klientai';

/** Savininko savaitinė patikra: ką jis pamatė šaltinyje. Failas data/savininko-pataisos.csv, atidaromas ir „Excel“. */
export const STULPELIAI = ['id', 'kas', 'reiksme', 'sakinys', 'nuoroda', 'data'] as const;
export const KAS = ['galioja', 'nuo', 'iki', 'suma', 'uzdaryta'] as const;
export interface SavininkoEilute { id: string; kas: (typeof KAS)[number]; reiksme: string; sakinys: string; nuoroda: string; data: string }
const DATA = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** „Excel“ gali pakeisti skirtuką, pridėti ženklą failo pradžioje ar datą parašyti taškais. */
export const skaitykCsv = (t: string): string[][] => { const s = t.replace(/^\ufeff/, ''); return skaidyk(s, skirtukas(s.split(/\r?\n/)[0] ?? '')).map((e) => e.map((x) => x.trim().replace(/^'/, '').replace(/^(20\d\d)[./ ](\d\d)[./ ](\d\d)\.?$/, '$1-$2-$3'))); };

/** Klaidos – žodžiais ir su eilutės numeriu: jas skaitys žmogus, kuris neprogramuoja. */
export function skaitykSavininko(eil: string[][], siandien: string): { eilutes: SavininkoEilute[]; klaidos: string[] } {
  const klaidos: string[] = []; const eilutes: SavininkoEilute[] = [];
  eil.forEach((x, nr) => {
    const [id = '', kas = '', reiksme = '', sakinys = '', nuoroda = '', data = ''] = x.map((y) => y.trim()); if (!id || id === 'id') return;
    const k = (t: string) => klaidos.push(`${nr + 1} eilutė (${id}): ${t}`); const pries = klaidos.length;
    if (!(KAS as readonly string[]).includes(kas)) k(`„${kas}“ nesuprantu. Rašykite: ${KAS.join(', ')}.`);
    if (!DATA.test(data) || data > siandien) k(`patikros data „${data}“ netinka. Rašykite, pvz., ${siandien}.`);
    if ((kas === 'nuo' || kas === 'iki') && !DATA.test(reiksme)) k(`data „${reiksme}“ netinka. Rašykite, pvz., 2027-03-31.`);
    if (kas === 'suma' && !(Number(reiksme.replace(/[\s€]/g, '').replace(',', '.')) > 0)) k(`suma „${reiksme}“ nėra skaičius. Rašykite, pvz., 5000.`);
    if (['nuo', 'iki', 'suma'].includes(kas) && !sakinys) k('trūksta sakinio iš šaltinio. Nukopijuokite tą, kuriame parašyta nauja data ar suma.');
    if (nuoroda && !/^https?:\/\//.test(nuoroda)) k(`nuoroda „${nuoroda}“ turi prasidėti https://`);
    if (klaidos.length === pries) eilutes.push({ id, kas: kas as SavininkoEilute['kas'], reiksme, sakinys, nuoroda, data });
  });
  return { eilutes, klaidos };
}

/** Tekstas prie termino – iš naujų datų, kad žodžiai ir skaičiai nesikirstų. */
const terminoTekstas = (nuo: string | null, iki: string | null) => (nuo && iki ? `${dataZodziais(nuo)} – ${dataZodziais(iki)}` : iki ? `iki ${dataZodziais(iki)}` : nuo ? `nuo ${dataZodziais(nuo)}` : 'terminas nepaskelbtas');

export function pritaikykSavininko(priemones: Priemone[], eilutes: SavininkoEilute[]): { priemones: Priemone[]; pritaikyta: string[]; klaidos: string[] } {
  const pritaikyta: string[] = []; const klaidos: string[] = []; const m = new Map(priemones.map((p) => [p.id, p]));
  for (const x of [...eilutes].sort((a, b) => a.data.localeCompare(b.data))) {
    const p = m.get(x.id); if (!p) { klaidos.push(`Priemonės „${x.id}“ sąraše nėra. Nukopijuokite id iš savaitės puslapio.`); continue; }
    if (x.data < (p.patikrinta ?? '')) continue; // įrašas po to patikrintas iš naujo: laimi naujesnis
    const url = x.nuoroda || p.saltiniai.find((s) => s.oficialus)?.url || p.saltiniai[0]?.url || ''; const y: Priemone = { ...p, patikrinta: x.data };
    const irodyk = (laukas: 'suma' | 'terminas') => { y.irodymai = [...(p.irodymai ?? []).filter((i) => i.laukas !== laukas), { laukas, citata: x.sakinys, url }]; };
    if (x.kas === 'suma') {
      if (p.pakopos || p.dalys || p.fiksuota) { klaidos.push(`${x.id}: šios priemonės suma priklauso nuo tikslo ar kliento, todėl vienu skaičiumi jos nepakeisite. Perduokite programuotojui.`); continue; }
      const n = Number(x.reiksme.replace(/[\s€]/g, '').replace(',', '.')); y.suma = { min: p.suma.min !== null && p.suma.min > n ? null : p.suma.min, max: n, tekstas: `iki ${eurai(n)}` }; irodyk('suma');
    }
    if (x.kas === 'nuo' || x.kas === 'iki') {
      const t = { ...p.terminas, [x.kas]: x.reiksme }; if (t.nuo && t.iki && t.nuo > t.iki) { if (x.kas === 'nuo') t.iki = null; else { klaidos.push(`${x.id}: pabaiga ${t.iki} ankstesnė už pradžią ${t.nuo}. Pirma pataisykite „nuo“.`); continue; } }
      t.tekstas = terminoTekstas(t.nuo, t.iki); y.terminas = t; irodyk('terminas'); y.statusas = t.nuo && t.nuo > x.data ? 'patvirtintas' : p.statusas === 'nuolatinis' ? 'nuolatinis' : 'atviras';
    }
    if (x.kas === 'uzdaryta') y.statusas = 'uzdarytas';
    m.set(x.id, y); pritaikyta.push(`${p.pavadinimas} (${p.skelbia}): ${{ galioja: 'peržiūrėta, galioja', nuo: `pradžia ${x.reiksme}`, iki: `pabaiga ${x.reiksme}`, suma: `didžiausia suma ${x.reiksme} €`, uzdaryta: 'uždaryta' }[x.kas]}`);
  }
  return { priemones: priemones.map((p) => m.get(p.id)!), pritaikyta, klaidos };
}

/** Ką šią savaitę peržiūrėti akimis ir kodėl: pirmiausia tai, kas gali suklaidinti klientą. Ne daugiau `kiek`, kad užtektų 20 minučių. */
export function savaitesEile(priemones: Priemone[], busena: (id: string) => 'sutampa' | 'pasikeite' | 'atverta' | 'neatverta' | undefined, siandien: string, kiek = 12): { p: Priemone; kodel: string }[] {
  const d = (x: string | null) => (x ? Math.round((Date.parse(x) - Date.parse(siandien)) / 864e5) : null);
  const r: { p: Priemone; kodel: string; svarba: number }[] = [];
  for (const p of priemones) {
    if (!p.patikrinta || p.statusas === 'uzdarytas') continue; const iki = d(p.terminas.iki); const nuo = d(p.terminas.nuo); const b = busena(p.id); const sena = -d(p.patikrinta)!;
    if (iki !== null && iki < 0) continue; // pasibaigusią programa pati pažymi
    if (sena === 0 && b !== 'pasikeite') continue; // šiandien jau žiūrėta
    if (b === 'pasikeite') r.push({ p, kodel: 'Šaltinis pasikeitė: mūsų sakinio jame neberadome.', svarba: 0 });
    else if (p.statusas === 'planuojamas' && nuo !== null && nuo <= 7) r.push({ p, kodel: nuo < 0 ? 'Turėjo prasidėti, bet patvirtinimo neturime.' : 'Turėtų prasidėti per savaitę.', svarba: 1 });
    else if (b !== 'sutampa' && iki !== null && iki <= 45) r.push({ p, kodel: `Baigiasi po ${iki} d., o kompiuteris puslapio neperskaito.`, svarba: 2 });
    else if (b !== 'sutampa') r.push({ p, kodel: 'Kompiuteris puslapio neperskaito, reikia akių.', svarba: 3 });
  }
  return r.sort((a, b) => a.svarba - b.svarba || (a.svarba === 3 ? a.p.patikrinta!.localeCompare(b.p.patikrinta!) : 0) || (a.p.terminas.iki ?? '9').localeCompare(b.p.terminas.iki ?? '9') || a.p.id.localeCompare(b.p.id)).slice(0, kiek).map(({ p, kodel }) => ({ p, kodel }));
}
