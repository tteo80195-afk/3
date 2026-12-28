import type { Laukas, Profilis } from '../tipai';
import { arData, vilniausData } from './datos';
import { skaitytiSkaiciu } from './formatai';
import { SAVIVALDYBES } from './savivaldybes';
import { menesiuSkirtumas } from './vertink';

/** Buhalterės ar konsultanto klientas. Kitų stulpelių (el. pašto, telefono, kodų) neimame ir nesaugome. */
export interface Klientas { id: string; vardas: string; atsakymai: Profilis; projektoSuma: number | null; /** Lentelėje vardo nebuvo – pavadinome patys. */ bevardis?: true; /** Ko lentelėje nesupratome: laukas → tekstas, kaip parašyta. */ nesuprasta?: Nesuprasta }
export type Nesuprasta = Partial<Record<Laukas | 'projektas', string>>;
/** `sarasas` – tos pačios bėdos po vieną: `kas` vienodas visose eilutėse, todėl pagal jį galima grupuoti. */
export interface Bedos { eilute: number; vardas: string; tekstas: string; sarasas: { kas: string; radome: string }[] }
export interface Importas { klientai: Klientas[]; bedos: Bedos[]; nepanaudoti: string[]; /** Eilutės „Iš viso“: ne klientai. */ praleistos: number[]; klaida: string | null }
export const DAUGIAUSIA_KLIENTU = 2000;

export const paprastai = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/* ---------- CSV ---------- */

/** „Excel“ lietuviškame „Windows“ CSV dažnai įrašo ne UTF-8, o senąja baltų koduote. */
export function isBaitu(b: ArrayBuffer | Uint8Array): string {
  // „Excel“ įrašius kaip „Unicode tekstą“ – UTF-16 su ženklu pradžioje.
  const [x, y] = b instanceof Uint8Array ? b : new Uint8Array(b, 0, Math.min(2, b.byteLength)); if (x === 0xff && y === 0xfe) return new TextDecoder('utf-16le').decode(b); if (x === 0xfe && y === 0xff) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1257').decode(b); }
}
const SKIRTUKAI = [';', '\t', ',', '|'];
export const skirtukas = (eilute: string) => SKIRTUKAI.map((s) => ({ s, n: eilute.split(s).length })).sort((a, b) => b.n - a.n)[0]!.s;
/** Kabutės, jose esantys skirtukai ir naujos eilutės. `suTusciomis` – kad eilučių numeriai liktų tokie, kokie faile. */
export function skaidyk(t: string, s: string, suTusciomis = false): string[][] {
  const eil: string[][] = []; let e: string[] = []; let l = ''; let kab = false;
  const baik = () => { e.push(l.trim()); l = ''; };
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (kab) { if (c === '"' && t[i + 1] === '"') { l += '"'; i++; } else if (c === '"') kab = false; else l += c; } else if (c === '"' && !l.trim()) { kab = true; l = ''; } else if (c === s) baik();
    else if (c === '\n') { baik(); eil.push(e); e = []; } else if (c !== '\r') l += c;
  }
  if (l || e.length) { baik(); eil.push(e); }
  return suTusciomis ? eil : eil.filter((x) => x.some(Boolean));
}

/* ---------- Stulpeliai ---------- */

type Stulpelis = Exclude<Laukas, 'regionas'> | 'vardas' | 'projektas' | 'veikla_nuo';
/** Šablono antraštės. Kiti pavadinimai taip pat suprantami. */
export const STULPELIAI: { id: Stulpelis; pav: string; kiti: string[] }[] = [
  { id: 'vardas', pav: 'Klientas', kiti: ['kliento kodas', 'kliento pavadinimas', 'pavadinimas', 'imone', 'imones pavadinimas', 'kliento vardas', 'bendrove', 'vardas', 'name', 'kodas'] },
  { id: 'formos', pav: 'Forma', kiti: ['teisine forma', 'juridine forma', 'veiklos forma', 'imones forma', 'teisinis statusas', 'imones tipas', 'tipas'] },
  { id: 'savivaldybe', pav: 'Savivaldybė', kiti: ['rajonas', 'miestas rajonas', 'rajonas miestas', 'miestas', 'veiklos vieta', 'vieta', 'sav', 'buveine', 'buveines adresas', 'registracijos adresas', 'adresas'] },
  { id: 'sektorius', pav: 'Sritis', kiti: ['veikla', 'sektorius', 'veiklos sritis', 'pagrindine veikla', 'evrk', 'evrk kodas', 'evrk veikla', 'veikla evrk', 'veiklos rusis'] },
  { id: 'veikla_nuo', pav: 'Veikia nuo', kiti: ['iregistruota', 'iregistravimo data', 'registracijos data', 'registravimo data', 'isteigta', 'isteigimo data', 'steigimo data', 'ikurta', 'ikurimo data', 'veiklos pradzia', 'veiklos pradzios data', 'nuo'] },
  { id: 'veiklos_men', pav: 'Veikia mėn.', kiti: ['menesiai', 'veiklos menesiai', 'veikia menesiu'] },
  { id: 'darbuotojai', pav: 'Darbuotojai', kiti: ['darbuotoju skaicius', 'darbuotoju sk', 'darb skaicius', 'darb sk', 'darbuotoju', 'vidutinis darbuotoju skaicius', 'etatai', 'etatu skaicius', 'zmones'] },
  { id: 'apyvarta', pav: 'Metų pajamos', kiti: ['apyvarta', 'pajamos', 'metine apyvarta', 'metu apyvarta', 'metines pajamos', 'pardavimo pajamos', 'pardavimu pajamos', 'metines pardavimo pajamos'] },
  { id: 'amzius', pav: 'Savininko amžius', kiti: ['amzius', 'vadovo amzius', 'metai', ...['', 'vadovo ', 'savininko ', 'direktoriaus '].flatMap((k) => ['gimimo metai', 'gim metai', 'gimimo data', 'gim data'].map((g) => k + g))] },
  { id: 'tikslai', pav: 'Ko reikia', kiti: ['tikslas', 'tikslai', 'poreikis', 'poreikiai', 'planuoja', 'ka planuoja', 'ka planuoja pirkti', 'planuoja pirkti', 'planuojami pirkiniai', 'pirkinys', 'pirkiniai', 'kam reikia pinigu'] },
  { id: 'projektas', pav: 'Projekto suma', kiti: ['projekto kaina', 'projekto verte', 'suma', 'investicija', 'investicijos suma', 'investiciju suma', 'planuojama suma', 'planuojamos investicijos suma'] },
  { id: 'nuosavos_lesos', pav: 'Savi pinigai', kiti: ['nuosavos lesos', 'savos lesos', 'savo lesos', 'turimos lesos', 'turi savo lesu'] },
  { id: 'skolos', pav: 'Skolos', kiti: ['skola', 'skolos vmi', 'skola vmi', 'skolos sodrai', 'skola sodrai', 'skolos vmi sodrai', 'skola vmi sodrai', 'isiskolinimas', 'isiskolinimai', 'mokestine nepriemoka', 'nepriemoka'] },
  { id: 'de_minimis_3m', pav: 'Gauta parama per 3 m.', kiti: ['de minimis', 'gauta parama', 'gauta parama per 3 metus', 'de minimis per 3 metus', 'de minimis per 3 m', 'gauta de minimis', 'valstybes pagalba', 'gauta valstybes pagalba', 'valstybes pagalba per 3 metus'] },
  { id: 'kaimo_vietove', pav: 'Kaime', kiti: ['kaimas', 'kaimo vietove', 'ar kaimo vietove'] },
  { id: 'uzt_registruotas', pav: 'Registruotas UžT', kiti: ['uzt', 'uzimtumo tarnyba', 'bedarbis'] },
];
/** Kuo mažesnis `eil`, tuo tikslesnis pavadinimas: šablono antraštė nugali „Miestas“ ar „Adresas“. */
const PAGAL_ANTRASTE = new Map(STULPELIAI.flatMap((s) => [s.pav, ...s.kiti].map((x, eil) => [paprastai(x), { id: s.id, eil }] as const)));
/** Po šiuo žodžiu rašomas ir pirkinys, ir suma – sprendžiame pagal tai, kas stulpelyje. */
const INVESTICIJOS = new Set(['investicijos', 'planuojamos investicijos', 'numatomos investicijos', 'planuojama investicija']);
interface Antraste { id: Stulpelis; eil: number; /** „tūkst.“ antraštėje. */ kart: number; /** Stulpelyje gimimo metai ar data, ne amžius. */ gimimas: boolean }
/** „Apyvarta 2025 m., tūkst. Eur“ → pajamos, kart 1000. Valiuta, metai ir paaiškinimas skliaustuose pavadinimo nekeičia. */
function antraste(x: string, duomenys: string[] = []): Antraste | undefined {
  const visa = paprastai(x); const kart = /\btukst/.test(visa) ? 1e3 : /\b(mln|milijon\w*)\b/.test(visa) ? 1e6 : 1;
  const be = (p: string) => p.replace(/\b(eur\w*|tukst\w*|mln|milijon\w*|be pvm|su pvm)\b/g, ' ').replace(/\b(uz )?(19|20)\d\d( (m|metu|metais|metai|metus))?\b/g, ' ').replace(/\s+/g, ' ').trim();
  for (const p of [visa, be(visa), be(paprastai(x.replace(/\([^)]*\)/g, ' ')))]) {
    const r = PAGAL_ANTRASTE.get(p); if (r) return { ...r, kart, gimimas: /\bgim/.test(p) };
    if (INVESTICIJOS.has(p)) { const d = duomenys.filter((y) => y.trim() && !NEZINOMA.test(y.trim())); const sk = d.filter((y) => /^\W*\d/.test(y)).length; if (d.length && (sk === 0 || sk === d.length)) return { id: sk ? 'projektas' : 'tikslai', eil: 9, kart, gimimas: false }; }
  }
  return undefined;
}
/** Virš antraštės buhalterės dažnai turi pavadinimą ar datą: ieškome eilutės, kurioje yra forma arba savivaldybė ir daugiausia žinomų stulpelių. */
function antrastesEilute(visos: string[][]): { h: number; zinomi: number } {
  let r = { h: -1, zinomi: 0 };
  visos.slice(0, 20).forEach((e, h) => { const id = Array.from(e, (x) => antraste(x ?? '')?.id).filter(Boolean); if (id.some((x) => x === 'formos' || x === 'savivaldybe') && id.length > r.zinomi) r = { h, zinomi: id.length }; });
  return r;
}
export const turiAntraste = (visos: string[][]) => antrastesEilute(visos).h >= 0;

/* ---------- Reikšmės ---------- */

const FORMU: [RegExp, string][] = [
  [/\b(mb|mazoji bendrija)\b/, 'mb'], [/\b(uab|ab|uzdaroji ak\w*|akcine bendrove)\b/, 'uab'], [/\b(vsi|viesoji istaiga)\b/, 'vsi'], [/liudijim|\bvl\b/, 'verslo_liudijimas'], [/\bind\w* imon|\bii\b/, 'ii'],
  [/individual|\bind\w* veikl|\biv\b|pazyma/, 'individuali_veikla'], [/ukinink|\bukis\b/, 'ukininkas'], [/kooperat|\bkb\b|\bzuk\b/, 'kooperatyvas'], [/bendruomen/, 'bendruomene'], [/asociacij/, 'asociacija'], [/gyventoj|neturi veiklos|planuoja|neisteig|neiregistr/, 'gyventojas'],
];
/** „I.V.“, „U.A.B.“ – raidės su taškais. */
const beTasku = (t: string) => paprastai(t).replace(/\b(\w) (?=\w\b)/g, '$1');
/** Tikros formos, kurių programa neturi: nespėjame artimiausios. */
const KITOS_FORMOS = /\b(tub|kub|zub|zemes ukio bendr\w*|\w* ?ukine bendrija|valstybes imon\w*|biudzetin\w*|labdar\w*|politin\w*|filial\w*)\b/;
const SRICIU: [RegExp, string][] = [
  [/prekyb|prekiau|parduotuv/, 'prekyba'], [/autoservis|reklam|rinkodar|socialin\w* tinkl|(automobil|transporto priemon|kompiuter|telefon|technik|batu|avalyn|drabuz)\w* (remont|taisy)|(remont|taisy)\w* .*(automobil|kompiuter|telefon)/, 'paslaugos'],
  [/statyb|remont|elektrik|elektros|santechn|apdail|sildymo|vedinim|kondicion|stogdeng|dazym/, 'statyba'], [/zemes uk|augalinink|gyvulinink|zemdirb|\bukis\b|grudinink|pienininkyst|bitinink|avinink|sodinink|darzinink|uoginink|paukstinink|galvijinink/, 'zemes_ukis'], [/gynyb/, 'gynyba'],
  [/maist|kavin|restoran|kepykl|kepim|konditer|maitinim|(pieno|mesos|zuvies) perdirb/, 'maistas'], [/gamyb|baldai|baldu|medzio|medien|metalo|siuvim|siuvykl|spaustuv/, 'gamyba'],
  [/turizm|nakvyn|apgyvendin|sodyb|viesbut/, 'turizmas'], [/transport|vezej|vezim|logistik|kurjer/, 'transportas'], [/\bit\b|program|informacin/, 'it'], [/kultur|amat|tautodail|menas/, 'kultura'], [/socialin|svietim|mokym|darzel/, 'socialine'], [/sveikat|odontolog|medicin/, 'sveikata'],
  [/paslaug|kirp|grozi|buhalter|valym|konsultav|servis|skalbykl|projektavim|vertim/, 'paslaugos'], [/^kita|nekilnojam/, 'kita'],
];
/** EVRK skyrius (pirmi du skaitmenys) → sritis. */
const EVRK: [number, number, string][] = [[1, 3, 'zemes_ukis'], [5, 9, 'kita'], [10, 11, 'maistas'], [12, 33, 'gamyba'], [35, 39, 'kita'], [41, 43, 'statyba'], [45, 47, 'prekyba'], [49, 53, 'transportas'], [55, 55, 'turizmas'], [56, 56, 'maistas'], [58, 60, 'kultura'], [61, 63, 'it'], [64, 68, 'kita'], [69, 78, 'paslaugos'], [79, 79, 'turizmas'], [80, 82, 'paslaugos'], [84, 84, 'kita'], [85, 85, 'socialine'], [86, 86, 'sveikata'], [87, 88, 'socialine'], [90, 91, 'kultura'], [92, 92, 'kita'], [93, 93, 'paslaugos'], [94, 94, 'kita'], [95, 96, 'paslaugos'], [97, 99, 'kita']];
/** „62.01“, „561000“, „43.21 Elektros įrengimas“. „Excel“ nuo „01.11“ nukerpa nulį, tad „1,11“ – tas pats; vien „111“ gali reikšti du dalykus. */
function pagalEvrk(t: string): string | undefined {
  const m = /^(?:evrk\D{0,8})?(?:(\d{1,2})[.,](\d{1,2})(?:[.,]?\d{1,2})?(?!\d)|(\d{2}(?![\d/])|\d{4,6}(?!\d)))/i.exec(t.trim()); if (!m) return undefined;
  const k = m[1] ? m[1].padStart(2, '0') + m[2] : m[3]!.length === 5 ? `0${m[3]}` : m[3]!;
  if (/^452/.test(k)) return 'paslaugos'; if (/^(254|304)/.test(k)) return 'gynyba'; if (/^582/.test(k)) return 'it';
  return EVRK.find(([nuo, iki]) => Number(k.slice(0, 2)) >= nuo && Number(k.slice(0, 2)) <= iki)?.[2];
}
/** Vienam pirkiniui gali tikti du tikslai: aviliai – ir įranga, ir ūkio technika. */
const TIKSLU: [RegExp, string][] = [
  [/steig|prade(ti|da)\b.*(veikl|versl)|pradzi|naujas verslas/, 'steigimas'], [/ukio (technik|modern)|traktor|kombain/, 'ukio_modernizavimas'], [/sejam|melzim|avili|aptvar|ganykl/, 'ukio_modernizavimas iranga'], [/mokym|mokyti|kursai|kvalifik/, 'mokymai'], [/skaitmen|svetain|(\be|el|elektronin\w*|internetin\w*) parduotuv|program|automatiz|\b(crm|erp)\b/, 'skaitmeninimas'],
  [/silumos siurbl|siltinim/, 'energetika'], [/irang|iranki|stakl|(?<!auto)masin|technik|gamybos linij|krosn|keltuv|robot|aparat|baldai|baldu|\bked(e|es|ziu)\b|plautuv|kompiuter|server|ekskavator|krautuv|saldytuv|prietais|kompresor|generator/, 'iranga'],
  [/patalp|statyb|remont|renovac|sandel|pirti|angar|garaz|pastat/, 'patalpos'], [/energ|saul/, 'energetika'], [/transport|automobil|automasin|autobus|elektromobil|vilkik|furgon|sunkvezim|priekab/, 'transportas'],
  [/idarbin|darbuotoj|samdy|darbo viet/, 'idarbinimas'], [/apyvartin|zaliav/, 'apyvartines'], [/dirbtinis|\bdi\b/, 'di'], [/reklam|rinkodar/, 'rinkodara'], [/eksport|parod|uzsien/, 'eksportas'],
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
/** Skolos: „Nėra skolų“, „0,00 €“ – ne; „1 200 €“, „yra 1 200 €“ – taip. Kai parašyta ir „nėra“, ir suma ar permoka, – nespėjame. */
function skola(t: string): boolean | undefined {
  const b = taipNe(t); if (b !== undefined) return b; const n = pinigai(t); if (n !== null) return n > 0;
  const p = paprastai(t); if (/permok|padeng|sumok|apmok/.test(p)) return undefined;
  const ne = /\b(ne|nera|neturi|neskoling\w*|be skol\w*)\b/.test(p); const taip = /\b(taip|yra|turi|skoling\w*)\b|^skol\w* .*[1-9]/.test(p);
  return ne && !taip && !/[1-9]/.test(p) ? false : taip && !ne ? true : undefined;
}
const beZenklu = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
/** „12 tūkst.“, „1,2 mln. €“, „25 000“, „3 žm.“. Jei lieka ko nors nesuprasto („5000–10000“) – null, o ne dalis skaičiaus. */
function pinigai(t: string): number | null {
  const m = /^([\d .,'’]+?) ?(tukst\w*|mln|milijon\w*|k)?\.?$/.exec(beZenklu(t).replace(/^(€|eur\b) ?/, '').replace(/ ?(€|\beur\w*\.?|zm\w*\.?|darbuotoj\w*|etat\w*|metai|metu|m\.)$/, '').trim()); if (!m) return null;
  const s = m[1]!.replace(/['’]/g, ''); const n = skaitytiSkaiciu(!m[2] && /^\d{1,3}(,\d{3})+$/.test(s) ? s.replaceAll(',', '') : s);
  return n === null ? null : n * (/^m/.test(m[2] ?? '') ? 1e6 : m[2] ? 1e3 : 1);
}
/** „18“, „18 mėn.“, „3 metai“, „2 m. 3 mėn.“ → mėnesiai. */
function menesiai(t: string): number | null {
  const m = /^(?:(\d+(?:[.,]\d+)?) ?(?:m\.?|met\w*\.?))?(?: ?(?:ir )?(\d+) ?(?:men\w*\.?)?)?$/.exec(beZenklu(t)); if (!m || (!m[1] && !m[2])) return null;
  return Math.round(Number((m[1] ?? '0').replace(',', '.')) * 12) + Number(m[2] ?? 0);
}
const MENESIU_SAKNYS = ['saus', 'vasar', 'kov', 'baland', 'geguz', 'birzel', 'liep', 'rugpj', 'rugsej', 'spal', 'lapkr', 'gruod'];
/** „2024-05-17“, „2024 05 17“, „2024.05“, „2024 m.“, „17.05.2024“, „2015 m. kovo 12 d.“ → data. */
function data(t0: string, siandien: string): string | null {
  const z = /^(\d{4}) (?:m )?([a-z]{3,})(?: men\w*)?(?: (\d{1,2}))?(?: d\w*)?$/.exec(paprastai(t0)); const men = z ? MENESIU_SAKNYS.findIndex((x) => z[2]!.startsWith(x)) + 1 : 0;
  const t = z && men ? `${z[1]}-${men}-${z[3] ?? 1}` : t0.trim().replace(/^(\d{4}) ?m\. ?(?=\d)/, '$1-').replace(/^(\d{4}-\d{1,2}) ?mėn\. ?(?=\d)/i, '$1-');
  const d = t.match(/^(\d{4})[-./ ]+(\d{1,2})(?:[-./ ]+(\d{1,2}))?(?!\d)/); const e = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/); const m = t.match(/^(\d{4})\s*(m\.?)?$/);
  const s = d ? `${d[1]}-${d[2]!.padStart(2, '0')}-${(d[3] ?? '1').padStart(2, '0')}` : e ? `${e[3]}-${e[2]!.padStart(2, '0')}-${e[1]!.padStart(2, '0')}` : m ? `${m[1]}-07-01` : '';
  // Šių metų įmonei vien metų nepakanka: nuo to, kiek mėnesių ji veikia, priklauso atsakymas.
  return arData(s) && !(m && m[1]! >= siandien.slice(0, 4)) ? s : null;
}

const NEZINOMA = /^(-|–|—|\?|n\/?[ad]|ne[zž]inau|ne[zž]inoma|nėra duomenų)$/i;

const PINIGAI = new Set<Stulpelis>(['apyvarta', 'projektas', 'nuosavos_lesos', 'de_minimis_3m']);
/** Kur „nėra“ ar „nebuvo“ reiškia nulį. */
const NULIS = new Set<Stulpelis>(['nuosavos_lesos', 'de_minimis_3m', 'darbuotojai']); const NIEKO = /^(ne|nera|neturi|nebuvo|negavo|negauta|nieko)$/;
/** Apatinė „Iš viso“ eilutė: pirmas žodis joje – ne vardas, formos ir savivaldybės nėra. */
const arIsViso = (e: string[], st: { s: Stulpelis; i: number }[]) => { const z = e.findIndex((x) => /\p{L}/u.test(x ?? '')); return /^(is viso|viso|suma|bendra suma|total|(is )?viso klientu)$/.test(paprastai((e[z] ?? '').replace(/[\d.,:]+/g, ' '))) && !st.some((x) => (x.s === 'formos' || x.s === 'savivaldybe') && x.i !== z && e[x.i]?.trim()); };

/** Viena lentelės eilutė → klientas. Ko nesupratome, paliekame neatsakyta ir pasakome, kas negerai. */
function klientas(e: string[], st: { s: Stulpelis; i: number; a: Antraste }[], nr: number, siandien: string): { k: Klientas; bedos: Bedos['sarasas'] } {
  const a: Record<string, unknown> = {}; const bedosPagal = new Map<Stulpelis, { kas: string; radome: string }>(); const nesuprasta: Nesuprasta = {}; const rasta = new Set<Stulpelis>(); let vardas = ''; let projektoSuma: number | null = null;
  for (const { s, i, a: antr } of st) {
    // Skolų stulpeliai gali būti du (VMI ir „Sodra“): užtenka skolos viename.
    const t = (e[i] ?? '').trim(); if (!t || (rasta.has(s) && s !== 'skolos')) continue;
    if (s === 'vardas') { if (/^\d{11}$/.test(t)) { bedosPagal.set(s, { kas: 'vietoj vardo – asmens kodas, jo neįrašome', radome: '' }); continue; } vardas = t.slice(0, 80); rasta.add(s); bedosPagal.delete(s); continue; }
    if (NEZINOMA.test(t)) continue;
    const pav = STULPELIAI.find((x) => x.id === s)!.pav; let blogai = false; const nesupratau = (kas = 'nesupratome', ko = t) => {
      blogai = true; if (!bedosPagal.has(s)) bedosPagal.set(s, { kas: `„${pav}“: ${kas}`, radome: `„${ko.slice(0, 40)}“` });
      if (!/\d{11}/.test(ko.replace(/\s/g, ''))) nesuprasta[s === 'veikla_nuo' ? 'veiklos_men' : s] ??= ko.slice(0, 80);
    };
    switch (s) {
      case 'formos': { const v = [...new Set(t.split(/[,/+;]| ir /).map((x) => rask(beTasku(x), FORMU)).filter((x) => x !== undefined))]; if (KITOS_FORMOS.test(beTasku(t))) nesupratau('tokios formos programoje nėra:'); else if (v.length) a.formos = v; else nesupratau(); break; }
      case 'sektorius': { const v = pagalEvrk(t) ?? rask(t, SRICIU); if (v) a.sektorius = v; else nesupratau(); break; }
      case 'savivaldybe': { const v = rastiSavivaldybe(t); if (v.sav) a.savivaldybe = v.sav; else nesupratau(v.galimos.length ? `parašykite, ${v.galimos.join(' ar ')}:` : undefined); break; }
      case 'tikslai': { const d = t.split(/[,/+;]| ir /).map((x) => x.trim()).filter(Boolean); const v = [...new Set(d.flatMap((x) => rask(x, TIKSLU)?.split(' ') ?? []))]; const ne = d.filter((x) => !rask(x, TIKSLU)); if (v.length) a.tikslai = v; if (ne.length) nesupratau(v.length ? 'iš kelių dalykų nesupratome' : undefined, ne.join(', ')); break; }
      case 'veikla_nuo': { const d = data(t, siandien); if (!d) nesupratau(/^\d{4}\s*(m\.?|metai|metais)?$/.test(t) ? 'parašykite ir mėnesį, radome' : undefined); else a.veiklos_men = d > siandien ? 0 : menesiuSkirtumas(d, siandien); break; }
      case 'skolos': case 'kaimo_vietove': case 'uzt_registruotas': { const v = s === 'skolos' ? skola(t) : taipNe(t); if (v === undefined) nesupratau('laukėme „taip“ arba „ne“, radome'); else a[s] = v || (s === 'skolos' && a.skolos === true); break; }
      case 'amzius': {
        // Vien iš gimimo metų amžius aiškus tik metų tikslumu: gimtadienis galėjo dar nebūti.
        const m = /^(\d{4})( ?m\.?)?$/.exec(t)?.[1]; const d = data(t, '9999'); const n = pinigai(t); const metai = m ? Number(siandien.slice(0, 4)) - Number(m) : null; const gime = metai !== null ? metai > 0 && metai <= 120 : !!d && d < siandien && menesiuSkirtumas(d, siandien) <= 1440;
        if (antr.gimimas && gime) a.amzius = metai !== null ? { nuo: metai - 1, iki: metai } : Math.floor(menesiuSkirtumas(d!, siandien) / 12);
        else if (!antr.gimimas && n !== null && n <= 120) a.amzius = Math.round(n); else nesupratau(gime ? 'laukėme amžiaus. Jei tai gimimo data, stulpelį pavadinkite „Gimimo metai“. Radome' : undefined); break;
      }
      default: {
        // „tūkst.“ antraštėje galioja plikam skaičiui; kai prie jo parašyti eurai, neaišku, kuriuo tikėti.
        const savas = /tukst|mln|milijon|\dk\b/.test(beZenklu(t)); const kart = PINIGAI.has(s) && !savas ? antr.kart : 1;
        if (kart > 1 && /€|eur/i.test(t) && pinigai(t)) { nesupratau(`antraštėje „${kart === 1e3 ? 'tūkst.' : 'mln.'}“, o langelyje – eurai:`); break; }
        const sk = s === 'veiklos_men' ? menesiai(t) : NULIS.has(s) && NIEKO.test(paprastai(t)) ? 0 : pinigai(t); const v = sk === null ? null : sk * kart; const riba = { veiklos_men: 1200, darbuotojai: 1e5 }[s as string] ?? 1e10;
        if (v === null || v > riba) nesupratau(); else if (s === 'projektas') projektoSuma = v > 0 ? v : null; else a[s] = s === 'darbuotojai' || s === 'veiklos_men' ? Math.round(v) : v;
      }
    }
    if (!blogai) { rasta.add(s); if (s !== 'skolos') bedosPagal.delete(s); } else if (s === 'tikslai' && a.tikslai) rasta.add(s);
  }
  // Viename skolų stulpelyje „ne“, kitame neaišku – neaišku ir bendrai.
  if (bedosPagal.has('skolos') && a.skolos === false) delete a.skolos;
  const bedos = [...bedosPagal.values()]; const truksta = (kas: string) => bedos.push({ kas, radome: '' });
  // „UAB Pavyzdys“ – formą sako pats pavadinimas.
  if (!a.formos) { const f = FORMU.slice(0, 3).find(([r]) => r.test(paprastai(vardas)))?.[1]; if (f) a.formos = [f]; }
  if (!a.formos) truksta('trūksta formos'); if (!a.savivaldybe && !bedosPagal.has('savivaldybe')) truksta('trūksta savivaldybės');
  // Ką suprato kitas stulpelis ar pavadinimas, to neberašome; iš kelių tikslų lieka nesuprasti.
  for (const l of Object.keys(nesuprasta) as (keyof Nesuprasta)[]) if (l === 'projektas' ? projektoSuma !== null : l !== 'tikslai' && l in a) delete nesuprasta[l];
  return { k: { id: '', vardas: vardas || `Klientas ${nr}`, atsakymai: a as Profilis, projektoSuma, ...(vardas ? {} : { bevardis: true as const }), ...(Object.keys(nesuprasta).length ? { nesuprasta } : {}) }, bedos };
}

export function importuok(tekstas: string, siandien = vilniausData(new Date())): Importas {
  const t = tekstas.replace(/^\ufeff/, '').replace(/^sep=.\r?\n/i, '');
  const pirma = t.trimStart().split(/\r?\n/, 1)[0] ?? ''; if (!pirma.trim()) return tuscias('Failas tuščias.');
  // Pavadinimo eilutėje virš lentelės gali būti kitokių skirtukų: imame tą, su kuriuo randame antraštę.
  const s = [skirtukas(pirma), ...SKIRTUKAI].map((x) => ({ x, n: antrastesEilute(skaidyk(t.slice(0, 50_000), x, true)).zinomi })).reduce((a, b) => (b.n > a.n ? b : a)).x;
  return importuokEilutes(skaidyk(t, s, true), siandien);
}
const tuscias = (klaida: string): Importas => ({ klientai: [], bedos: [], nepanaudoti: [], praleistos: [], klaida });

/** Lentelė jau suskaidyta langeliais: iš CSV, įklijuota arba iš „Excel“. */
export function importuokEilutes(visos: string[][], siandien = vilniausData(new Date())): Importas {
  const { h } = antrastesEilute(visos); const eil = visos.slice(Math.max(0, h)); if (!eil.length) return tuscias('Failas tuščias.');
  const rasti = eil[0]!.map((x, i) => antraste(x, eil.slice(1).map((e) => e[i] ?? '')));
  // Keli stulpeliai tam pačiam laukui: pirma tikslesnis pavadinimas, kiti – atsargai, jei langelis tuščias ar nesuprastas.
  const st = rasti.flatMap((r, i) => (r ? [{ s: r.id, eil: r.eil, i, a: r }] : [])).sort((a, b) => a.eil - b.eil || a.i - b.i);
  if (!st.some((x) => x.s === 'savivaldybe' || x.s === 'formos')) return tuscias('Neradome stulpelių „Forma“ ir „Savivaldybė“. Pasiimkite šabloną ir pasižiūrėkite, kaip pavadinti stulpelius.');
  const yra = eil.slice(1).filter((e) => e.some((x) => x.trim())).length;
  if (!yra) return tuscias('Yra tik antraštė, klientų nėra.');
  if (yra > DAUGIAUSIA_KLIENTU) return tuscias(`Per daug eilučių. Vienu metu – iki ${DAUGIAUSIA_KLIENTU} klientų.`);
  const naudoti = new Set<string>(); const bedos: Bedos[] = []; const klientai: Klientas[] = []; const praleistos: number[] = []; const nuo = 2 + Math.max(0, h);
  eil.slice(1).forEach((e, i) => {
    if (!e.some((x) => x.trim())) return; if (arIsViso(e, st)) { praleistos.push(i + nuo); return; }
    const { k, bedos: b } = klientas(e, st, i + 1, siandien); const pagr = paprastai(k.vardas).replace(/ /g, '-') || `klientas-${i + 1}`; let n = 1; while (naudoti.has(n > 1 ? `${pagr}-${n}` : pagr)) n++;
    if (n > 1) { k.vardas = `${k.vardas} (${n})`; b.push({ kas: 'toks klientas faile jau yra, pridėjome numerį', radome: '' }); }
    k.id = n > 1 ? `${pagr}-${n}` : pagr; naudoti.add(k.id); klientai.push(k); if (b.length) bedos.push({ eilute: i + nuo, vardas: k.vardas, tekstas: b.map((x) => `${x.kas} ${x.radome}`.trim()).join('; '), sarasas: b });
  });
  if (!klientai.length) return tuscias('Yra tik antraštė, klientų nėra.');
  return { klientai, bedos, nepanaudoti: eil[0]!.filter((x, i) => x && !rasti[i]), praleistos, klaida: null };
}

function papildykKlienta(s: Klientas, k: Klientas): Klientas {
  const { nesuprasta: seni, ...be } = s; const atsakymai = { ...s.atsakymai, ...k.atsakymai }; const projektoSuma = k.projektoSuma ?? s.projektoSuma;
  // Naujoje lentelėje suprasta reikšmė panaikina seną nesuprastą tekstą; nauja nesuprasta svarbi tik ten, kur atsakymo vis dar nėra.
  const l = Object.entries({ ...Object.fromEntries(Object.entries(seni ?? {}).filter(([x]) => !(x in k.atsakymai))), ...k.nesuprasta }).filter(([x]) => (x === 'projektas' ? projektoSuma === null : x === 'tikslai' || !(x in atsakymai)));
  return { ...be, vardas: k.vardas, atsakymai, projektoSuma, ...(l.length ? { nesuprasta: Object.fromEntries(l) as Nesuprasta } : {}) };
}
/** Antra lentelė papildo pirmą: keičiasi tik tai, kas joje įrašyta. Bevardžiai visada nauji – jų su niekuo negalime sutapatinti. */
export function sujunkKlientus(esami: Klientas[], nauji: Klientas[]): Klientas[] {
  const m = new Map(esami.map((k) => [k.id, k])); let nr = 1;
  for (const k of nauji) {
    if (k.bevardis) { while (m.has(`klientas-${nr}`)) nr++; m.set(`klientas-${nr}`, { ...k, id: `klientas-${nr}`, vardas: `Klientas ${nr}` }); continue; }
    const s = m.get(k.id); m.set(k.id, s ? papildykKlienta(s, k) : k);
  }
  return [...m.values()];
}

/** CSV langelis: kabutės, kai reikia, ir apsauga nuo formulių, kurias „Excel“ vykdytų atidaręs. */
export const langelis = (t: string | number) => { const s = typeof t === 'number' ? String(t).replace('.', ',') : /^[=+\-@\t]/.test(t) ? `'${t}` : t; return /[;"\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
export const csv = (eil: (string | number)[][]) => `\ufeff${eil.map((e) => e.map(langelis).join(';')).join('\r\n')}\r\n`;
