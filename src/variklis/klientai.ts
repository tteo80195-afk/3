import type { Laukas, Profilis } from '../tipai';
import { arData, vilniausData } from './datos';
import { skaitytiSkaiciu } from './formatai';
import { SAVIVALDYBES } from './savivaldybes';
import { menesiuSkirtumas } from './vertink';

/** Buhalterės ar konsultanto klientas. Kitų stulpelių (el. pašto, telefono, kodų) neimame ir nesaugome. */
export interface Klientas { id: string; vardas: string; atsakymai: Profilis; projektoSuma: number | null; /** Lentelėje vardo nebuvo – pavadinome patys. */ bevardis?: true }
export interface Bedos { eilute: number; vardas: string; tekstas: string }
export interface Importas { klientai: Klientas[]; bedos: Bedos[]; nepanaudoti: string[]; klaida: string | null }
export const DAUGIAUSIA_KLIENTU = 2000;

export const paprastai = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/* ---------- CSV ---------- */

/** „Excel“ lietuviškame „Windows“ CSV dažnai įrašo ne UTF-8, o senąja baltų koduote. */
export function isBaitu(b: ArrayBuffer | Uint8Array): string {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1257').decode(b); }
}
export const skirtukas = (antraste: string) => [';', '\t', ',', '|'].map((s) => ({ s, n: antraste.split(s).length })).sort((a, b) => b.n - a.n)[0]!.s;
/** Kabutės, jose esantys skirtukai ir naujos eilutės. */
export function skaidyk(t: string, s: string): string[][] {
  const eil: string[][] = []; let e: string[] = []; let l = ''; let kab = false;
  const baik = () => { e.push(l.trim()); l = ''; };
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (kab) { if (c === '"' && t[i + 1] === '"') { l += '"'; i++; } else if (c === '"') kab = false; else l += c; } else if (c === '"' && !l.trim()) { kab = true; l = ''; } else if (c === s) baik();
    else if (c === '\n') { baik(); eil.push(e); e = []; } else if (c !== '\r') l += c;
  }
  if (l || e.length) { baik(); eil.push(e); }
  return eil.filter((x) => x.some(Boolean));
}

/* ---------- Stulpeliai ---------- */

type Stulpelis = Exclude<Laukas, 'regionas'> | 'vardas' | 'projektas' | 'veikla_nuo';
/** Šablono antraštės. Kiti pavadinimai taip pat suprantami. */
export const STULPELIAI: { id: Stulpelis; pav: string; kiti: string[] }[] = [
  { id: 'vardas', pav: 'Klientas', kiti: ['kliento kodas', 'kliento pavadinimas', 'pavadinimas', 'imone', 'imones pavadinimas', 'vardas', 'name', 'kodas'] },
  { id: 'formos', pav: 'Forma', kiti: ['teisine forma', 'veiklos forma', 'imones forma', 'tipas'] },
  { id: 'savivaldybe', pav: 'Savivaldybė', kiti: ['rajonas', 'miestas', 'vieta', 'sav', 'adresas'] },
  { id: 'sektorius', pav: 'Sritis', kiti: ['veikla', 'sektorius', 'veiklos sritis', 'evrk'] },
  { id: 'veikla_nuo', pav: 'Veikia nuo', kiti: ['iregistruota', 'registracijos data', 'isteigta', 'steigimo data', 'veiklos pradzia', 'nuo'] },
  { id: 'veiklos_men', pav: 'Veikia mėn.', kiti: ['menesiai', 'veiklos menesiai', 'veikia menesiu'] },
  { id: 'darbuotojai', pav: 'Darbuotojai', kiti: ['darbuotoju skaicius', 'darbuotoju', 'etatai', 'zmones'] },
  { id: 'apyvarta', pav: 'Metų pajamos', kiti: ['apyvarta', 'pajamos', 'metine apyvarta', 'metines pajamos'] },
  { id: 'amzius', pav: 'Savininko amžius', kiti: ['amzius', 'vadovo amzius', 'metai'] },
  { id: 'tikslai', pav: 'Ko reikia', kiti: ['tikslas', 'tikslai', 'poreikis', 'planuoja', 'kam reikia pinigu'] },
  { id: 'projektas', pav: 'Projekto suma', kiti: ['projekto kaina', 'suma', 'investicija', 'planuojama suma'] },
  { id: 'nuosavos_lesos', pav: 'Savi pinigai', kiti: ['nuosavos lesos', 'savos lesos'] },
  { id: 'skolos', pav: 'Skolos', kiti: ['skola', 'skolos vmi', 'skolos vmi sodrai', 'skola vmi sodrai'] },
  { id: 'de_minimis_3m', pav: 'Gauta parama per 3 m.', kiti: ['de minimis', 'gauta parama', 'gauta parama per 3 metus'] },
  { id: 'kaimo_vietove', pav: 'Kaime', kiti: ['kaimas', 'kaimo vietove'] },
  { id: 'uzt_registruotas', pav: 'Registruotas UžT', kiti: ['uzt', 'uzimtumo tarnyba', 'bedarbis'] },
];
/** Kuo mažesnis `eil`, tuo tikslesnis pavadinimas: šablono antraštė nugali „Miestas“ ar „Adresas“. */
const PAGAL_ANTRASTE = new Map(STULPELIAI.flatMap((s) => [s.pav, ...s.kiti].map((x, eil) => [paprastai(x), { id: s.id, eil }] as const)));

/* ---------- Reikšmės ---------- */

const FORMU: [RegExp, string][] = [
  [/\b(mb|mazoji bendrija)\b/, 'mb'], [/\b(uab|ab|uzdaroji akcine)\b/, 'uab'], [/\b(vsi|viesoji istaiga)\b/, 'vsi'], [/liudijim|\bvl\b/, 'verslo_liudijimas'], [/individual\w* imon|\bii\b/, 'ii'],
  [/individual|\biv\b|pazyma/, 'individuali_veikla'], [/ukinink|\bukis\b/, 'ukininkas'], [/kooperatyv|\bkb\b|\bzuk\b/, 'kooperatyvas'], [/bendruomen/, 'bendruomene'], [/asociacij/, 'asociacija'], [/gyventoj|neturi veiklos|planuoja/, 'gyventojas'],
];
const SRICIU: [RegExp, string][] = [
  [/prekyb|prekiau|parduotuv/, 'prekyba'], [/autoservis|reklam|rinkodar|socialin\w* tinkl|(automobil|transporto priemon|kompiuter|telefon|technik|batu|avalyn|drabuz)\w* (remont|taisy)|(remont|taisy)\w* .*(automobil|kompiuter|telefon)/, 'paslaugos'],
  [/statyb|remont|elektrik|elektros|santechn|apdail/, 'statyba'], [/zemes uk|augalinink|gyvulinink|zemdirb|\bukis\b/, 'zemes_ukis'], [/gynyb/, 'gynyba'], [/maist|kavin|restoran|kepykl|konditer|maitinim/, 'maistas'], [/gamyb|baldai|baldu|medzio|metalo|siuvim/, 'gamyba'],
  [/turizm|nakvyn|sodyb|viesbut/, 'turizmas'], [/transport|vezej|pervezim|logistik/, 'transportas'], [/\bit\b|program|informacin/, 'it'], [/kultur|amat|tautodail|menas/, 'kultura'], [/socialin|svietim|mokym/, 'socialine'], [/sveikat|odontolog|medicin/, 'sveikata'],
  [/paslaug|kirp|grozi|buhalter|valym|konsultav|servis/, 'paslaugos'], [/^kita/, 'kita'],
];
const TIKSLU: [RegExp, string][] = [
  [/steig|pradeti veikl|pradzi/, 'steigimas'], [/ukio (technik|modern)|traktor/, 'ukio_modernizavimas'], [/mokym|kursai/, 'mokymai'], [/skaitmen|svetain|el parduotuv|program|automatiz/, 'skaitmeninimas'], [/irang|iranki|stakl|masin|technik/, 'iranga'], [/patalp|statyb|remont/, 'patalpos'], [/energ|saul/, 'energetika'], [/transport|automobil/, 'transportas'],
  [/idarbin|darbuotoj/, 'idarbinimas'], [/apyvartin/, 'apyvartines'], [/dirbtinis|\bdi\b/, 'di'], [/reklam|rinkodar/, 'rinkodara'], [/eksport|parod|uzsien/, 'eksportas'],
  [/bendruomen|rengin/, 'bendruomenes_veikla'], [/tyrim|mtep|naujo gamin/, 'mtep'], [/patent|zenkl|dizain/, 'intelektine_nuosavybe'],
];
const rask = (t: string, l: [RegExp, string][]) => l.find(([r]) => r.test(paprastai(t)))?.[1];

const VARDININKAI: Record<string, string> = Object.fromEntries('akmene alytus anyksciai birstonas birzai druskininkai elektrenai ignalina jonava joniskis jurbarkas kaisiadorys kalvarija kaunas kazlu_ruda kelme kedainiai klaipeda kretinga kupiskis lazdijai marijampole mazeikiai moletai neringa pagegiai pakruojis palanga panevezys pasvalys plunge prienai radviliskis raseiniai rietavas rokiskis skuodas sakiai salcininkai siauliai silale silute sirvintos svencionys taurage telsiai trakai ukmerge utena varena vilkaviskis vilnius visaginas zarasai'.split(' ').map((v) => [v.replace('_', ' '), v.replace('_', ' ')]));
/** Šaknis be galūnės – kad „Kaunas“, „Kauno“ ir „Kaune“ sutaptų. */
const saknis = (t: string) => t.replace(/(ius|iai|ys|is|as|us|os|es|ai|ia|io|iu|e|a|o|u|i)$/, '');
const SAKNYS = SAVIVALDYBES.map((s) => { const [v, r] = [paprastai(s).replace(/ [mr]$/, ''), / ([mr])\.$/.exec(s)?.[1]]; return { s, v, sk: v.split(' ').map(saknis).join(' '), r }; });
/** „Šiaulių raj. sav.“, „Vilnius“, „Kauno rajonas“ → mūsų pavadinimas; kai neaišku, miestas ar rajonas, – null ir du variantai. */
export function rastiSavivaldybe(t: string): { sav: string | null; galimos: string[] } {
  // Adresas „Kauno r. sav., Garliava, Vytauto g. 1“: pirma dalis, kurioje parašyta savivaldybė, tada nuo galo.
  const d = t.split(',').map((x) => x.replace(/\b(LT[-\s]?)?\d{5}\b/i, ' ').trim()).filter((x) => x && !/\b(g|pr|al|pl|k|mstl)\.|\d/.test(x)); const r = [...d.filter((x) => /\b(sav|raj|r)\b/i.test(x)), ...[...d].reverse()].map(vienaVieta);
  return r.find((x) => x.sav) ?? r.find((x) => x.galimos.length) ?? { sav: null, galimos: [] };
}
function vienaVieta(t: string): { sav: string | null; galimos: string[] } {
  const p = paprastai(t); const r = /\b(r|raj|rajon\w*)\b/.test(p) ? 'r' : /\b(m|miest\w*)\b/.test(p) ? 'm' : undefined;
  const zodis = p.replace(/\b(sav|savivaldyb\w*|r|raj|rajon\w*|m|miest\w*|g)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!zodis) return { sav: null, galimos: [] };
  const sk = zodis.split(' ').map(saknis).join(' ');
  const g = SAKNYS.filter((x) => x.v === zodis || x.sk === sk || (sk.length > 3 && x.sk.startsWith(sk) && x.sk.length - sk.length < 3));
  const tiksliai = r && g.length > 1 ? g.filter((x) => x.r === r) : g;
  if (tiksliai.length === 1) return { sav: tiksliai[0]!.s, galimos: [] };
  // Miesto vardas vardininku („Vilnius“) reiškia miestą; „Vilniaus“ be „m.“ ar „r.“ – neaišku.
  if (tiksliai.length === 2 && zodis in VARDININKAI) { const m = tiksliai.find((x) => x.r === 'm'); if (m) return { sav: m.s, galimos: [] }; }
  return { sav: null, galimos: tiksliai.map((x) => x.s) };
}

const taipNe = (t: string): boolean | undefined => { const p = paprastai(t); return /^(taip|t|yra|turi|1|true|x|yes)$/.test(p) ? true : /^(ne|n|nera|neturi|0|false|no)$/.test(p) ? false : undefined; };
const beZenklu = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
/** „12 tūkst.“, „1,2 mln. €“, „25 000“, „3 žm.“. Jei lieka ko nors nesuprasto („5000–10000“) – null, o ne dalis skaičiaus. */
function pinigai(t: string): number | null {
  const m = /^([\d .,'’]+?) ?(tukst\w*|mln|milijon\w*|k)?\.?$/.exec(beZenklu(t).replace(/ ?(€|\beur\w*\.?|zm\w*\.?|darbuotoj\w*|etat\w*|metai|metu|m\.)$/, '').trim()); if (!m) return null;
  const s = m[1]!.replace(/['’]/g, ''); const n = skaitytiSkaiciu(!m[2] && /^\d{1,3}(,\d{3})+$/.test(s) ? s.replaceAll(',', '') : s);
  return n === null ? null : n * (/^m/.test(m[2] ?? '') ? 1e6 : m[2] ? 1e3 : 1);
}
/** „18“, „18 mėn.“, „3 metai“, „2 m. 3 mėn.“ → mėnesiai. */
function menesiai(t: string): number | null {
  const m = /^(?:(\d+(?:[.,]\d+)?) ?(?:m\.?|met\w*\.?))?(?: ?(?:ir )?(\d+) ?(?:men\w*\.?)?)?$/.exec(beZenklu(t)); if (!m || (!m[1] && !m[2])) return null;
  return Math.round(Number((m[1] ?? '0').replace(',', '.')) * 12) + Number(m[2] ?? 0);
}
/** „2024-05-17“, „2024.05“, „2024 m.“, „17.05.2024“ → data. */
function data(t: string, siandien: string): string | null {
  const d = t.match(/^(\d{4})[-./](\d{1,2})(?:[-./](\d{1,2}))?/); const e = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/); const m = t.match(/^(\d{4})\s*(m\.?)?$/);
  const s = d ? `${d[1]}-${d[2]!.padStart(2, '0')}-${(d[3] ?? '1').padStart(2, '0')}` : e ? `${e[3]}-${e[2]!.padStart(2, '0')}-${e[1]!.padStart(2, '0')}` : m ? `${m[1]}-07-01` : '';
  // Šių metų įmonei vien metų nepakanka: nuo to, kiek mėnesių ji veikia, priklauso atsakymas.
  return arData(s) && !(m && m[1]! >= siandien.slice(0, 4)) ? s : null;
}

const NEZINOMA = /^(-|–|—|\?|n\/?a|nezinau|nezinoma|nėra duomenų)$/i;

/** Viena lentelės eilutė → klientas. Ko nesupratome, paliekame neatsakyta ir pasakome, kas negerai. */
function klientas(e: string[], st: { s: Stulpelis; i: number }[], nr: number, siandien: string): { k: Klientas; bedos: string[] } {
  const a: Record<string, unknown> = {}; const bedosPagal = new Map<Stulpelis, string>(); const bedos: string[] = []; const rasta = new Set<Stulpelis>(); let vardas = ''; let projektoSuma: number | null = null;
  for (const { s, i } of st) {
    const t = (e[i] ?? '').trim(); if (!t || rasta.has(s)) continue;
    if (s === 'vardas') { if (/^\d{11}$/.test(t)) { bedosPagal.set(s, 'vietoj vardo – asmens kodas, jo neįrašome'); continue; } vardas = t.slice(0, 80); rasta.add(s); bedosPagal.delete(s); continue; }
    if (NEZINOMA.test(t)) continue;
    const pav = STULPELIAI.find((x) => x.id === s)!.pav; let blogai = false; const nesupratau = (kas = 'nesupratome') => { blogai = true; if (!bedosPagal.has(s)) bedosPagal.set(s, `„${pav}“: ${kas} „${t.slice(0, 40)}“`); };
    switch (s) {
      case 'formos': { const v = [...new Set(t.split(/[,/+;]| ir /).map((x) => rask(x, FORMU)).filter(Boolean))]; if (v.length) a.formos = v; else nesupratau(); break; }
      case 'sektorius': { const v = rask(t, SRICIU); if (v) a.sektorius = v; else nesupratau(); break; }
      case 'savivaldybe': { const v = rastiSavivaldybe(t); if (v.sav) a.savivaldybe = v.sav; else nesupratau(v.galimos.length ? `parašykite, ${v.galimos.join(' ar ')}:` : undefined); break; }
      case 'tikslai': { const d = t.split(/[,/+;]| ir /).map((x) => x.trim()).filter(Boolean); const v = [...new Set(d.map((x) => rask(x, TIKSLU)).filter(Boolean))]; if (v.length) a.tikslai = v; if (d.some((x) => !rask(x, TIKSLU))) nesupratau(v.length ? 'supratome tik dalį iš' : undefined); break; }
      case 'veikla_nuo': { const d = data(t, siandien); if (!d) nesupratau(/^\d{4}/.test(t) ? 'parašykite ir mėnesį, radome' : undefined); else a.veiklos_men = d > siandien ? 0 : menesiuSkirtumas(d, siandien); break; }
      case 'skolos': case 'kaimo_vietove': case 'uzt_registruotas': { const v = taipNe(t); if (v === undefined) nesupratau('laukėme „taip“ arba „ne“, radome'); else a[s] = v; break; }
      default: {
        const v = s === 'veiklos_men' ? menesiai(t) : pinigai(t); const riba = { amzius: 120, veiklos_men: 1200, darbuotojai: 1e5 }[s as string] ?? 1e10;
        if (v === null || v > riba) nesupratau(); else if (s === 'projektas') projektoSuma = v > 0 ? v : null; else a[s] = s === 'darbuotojai' || s === 'amzius' || s === 'veiklos_men' ? Math.round(v) : v;
      }
    }
    if (!blogai) { rasta.add(s); bedosPagal.delete(s); } else if (s === 'tikslai' && a.tikslai) rasta.add(s);
  }
  bedos.push(...bedosPagal.values());
  // „UAB Pavyzdys“ – formą sako pats pavadinimas.
  if (!a.formos) { const f = FORMU.slice(0, 3).find(([r]) => r.test(paprastai(vardas)))?.[1]; if (f) a.formos = [f]; }
  if (!a.formos) bedos.push('trūksta formos'); if (!a.savivaldybe && !bedos.some((b) => b.startsWith('„Savivaldybė“'))) bedos.push('trūksta savivaldybės');
  return { k: { id: '', vardas: vardas || `Klientas ${nr}`, atsakymai: a as Profilis, projektoSuma, ...(vardas ? {} : { bevardis: true as const }) }, bedos };
}

export function importuok(tekstas: string, siandien = vilniausData(new Date())): Importas {
  const t = tekstas.replace(/^\ufeff/, '').replace(/^sep=.\r?\n/i, '');
  const pirma = t.trimStart().split(/\r?\n/, 1)[0] ?? ''; if (!pirma.trim()) return tuscias('Failas tuščias.');
  return importuokEilutes(skaidyk(t, skirtukas(pirma)), siandien);
}
const tuscias = (klaida: string): Importas => ({ klientai: [], bedos: [], nepanaudoti: [], klaida });

/** Lentelė jau suskaidyta langeliais: iš CSV, įklijuota arba iš „Excel“. */
export function importuokEilutes(visos: string[][], siandien = vilniausData(new Date())): Importas {
  // Virš antraštės buhalterės dažnai turi pavadinimą ar datą – ieškome pirmos eilutės, kurioje yra žinomi stulpeliai.
  const h = visos.slice(0, 10).findIndex((e) => e.some((x) => ['formos', 'savivaldybe'].includes(PAGAL_ANTRASTE.get(paprastai(x))?.id ?? ''))); const eil = visos.slice(Math.max(0, h)); if (!eil.length) return tuscias('Failas tuščias.');
  const rasti = eil[0]!.map((x) => PAGAL_ANTRASTE.get(paprastai(x)));
  // Keli stulpeliai tam pačiam laukui: pirma tikslesnis pavadinimas, kiti – atsargai, jei langelis tuščias ar nesuprastas.
  const st = rasti.flatMap((r, i) => (r ? [{ s: r.id, eil: r.eil, i }] : [])).sort((a, b) => a.eil - b.eil || a.i - b.i);
  if (!st.some((x) => x.s === 'savivaldybe' || x.s === 'formos')) return tuscias('Neradome stulpelių „Forma“ ir „Savivaldybė“. Pasiimkite šabloną ir pasižiūrėkite, kaip pavadinti stulpelius.');
  const yra = eil.slice(1).filter((e) => e.some((x) => x.trim())).length;
  if (!yra) return tuscias('Yra tik antraštė, klientų nėra.');
  if (yra > DAUGIAUSIA_KLIENTU) return tuscias(`Per daug eilučių. Vienu metu – iki ${DAUGIAUSIA_KLIENTU} klientų.`);
  const naudoti = new Set<string>(); const bedos: Bedos[] = []; const klientai: Klientas[] = [];
  eil.slice(1).forEach((e, i) => {
    if (!e.some((x) => x.trim())) return;
    const { k, bedos: b } = klientas(e, st, i + 1, siandien); const pagr = paprastai(k.vardas).replace(/ /g, '-') || `klientas-${i + 1}`; let n = 1; while (naudoti.has(n > 1 ? `${pagr}-${n}` : pagr)) n++;
    if (n > 1) { k.vardas = `${k.vardas} (${n})`; b.push('toks klientas faile jau yra, pridėjome numerį'); }
    k.id = n > 1 ? `${pagr}-${n}` : pagr; naudoti.add(k.id); klientai.push(k); if (b.length) bedos.push({ eilute: i + 2 + Math.max(0, h), vardas: k.vardas, tekstas: b.join('; ') });
  });
  return { klientai, bedos, nepanaudoti: eil[0]!.filter((x, i) => x && !rasti[i]), klaida: null };
}

/** Antra lentelė papildo pirmą: keičiasi tik tai, kas joje įrašyta. Bevardžiai visada nauji – jų su niekuo negalime sutapatinti. */
export function sujunkKlientus(esami: Klientas[], nauji: Klientas[]): Klientas[] {
  const m = new Map(esami.map((k) => [k.id, k])); let nr = 1;
  for (const k of nauji) {
    if (k.bevardis) { while (m.has(`klientas-${nr}`)) nr++; m.set(`klientas-${nr}`, { ...k, id: `klientas-${nr}`, vardas: `Klientas ${nr}` }); continue; }
    const s = m.get(k.id); m.set(k.id, s ? { ...s, vardas: k.vardas, atsakymai: { ...s.atsakymai, ...k.atsakymai }, projektoSuma: k.projektoSuma ?? s.projektoSuma } : k);
  }
  return [...m.values()];
}

/** CSV langelis: kabutės, kai reikia, ir apsauga nuo formulių, kurias „Excel“ vykdytų atidaręs. */
export const langelis = (t: string | number) => { const s = typeof t === 'number' ? String(t).replace('.', ',') : /^[=+\-@\t]/.test(t) ? `'${t}` : t; return /[;"\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
export const csv = (eil: (string | number)[][]) => `\ufeff${eil.map((e) => e.map(langelis).join(';')).join('\r\n')}\r\n`;
