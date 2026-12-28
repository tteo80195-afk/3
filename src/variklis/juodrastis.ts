import type { Priemone, Profilis } from '../tipai';
import type { Blokas, Dokumentas0 } from './dokumentas';
import { atsargiai, euraiCentais, eurai, skaicius, skaiciausTekstas, skaiciusPradzioje } from './formatai';
import { atsakymoTekstas } from './klausimai';
import { fiksuotaParama, skaiciuokParama } from './pinigai';
import { kasPirma } from './eiga';
import { tustiZodziai, turiSkaiciu, tvarkyk } from './tekstas';

export interface Pirkinys { pav: string; kiekis: number; kaina: number; kam: string; pasiulymas: boolean }
export interface Rodiklis { pav: string; dabar: string; bus: string; kada: string }
export interface DarboEilute { pav: string; nuo: number; trukme: number }
export interface Rizika { rizika: string; atsakas: string }

export interface Juodrastis {
  id: string;
  priemone: string | null;
  pavadinimas: string;
  vardas: string;
  veikla: string;
  patirtis: string;
  problema: string;
  zala: string;
  sprendimas: string;
  kodel: string;
  pirkiniai: Pirkinys[];
  procentai: number | null;
  riba: number | null;
  /** Fiksuotai išmokai: kokios sumos prašoma (procento ji neturi). */
  prasoma: number | null;
  rodikliai: Rodiklis[];
  nauda: string;
  darbai: DarboEilute[];
  savoLesos: string;
  testinumas: string;
  rizikos: Rizika[];
  keista: string;
}

/** `dalis` – procentas ir riba būtent šio žmogaus tikslui; be jos imame visos programos. */
export const naujasJuodrastis = (id: string, p: Priemone | null, data: string, dalis?: { iki: number | null; riba: number | null }): Juodrastis => ({
  id, priemone: p?.id ?? null, pavadinimas: '', vardas: '', veikla: '', patirtis: '', problema: '', zala: '', sprendimas: '', kodel: '', pirkiniai: [],
  procentai: dalis ? dalis.iki : p?.pagrindas ? null : p?.intensyvumas.max ?? null, riba: dalis ? dalis.riba : p?.suma.max ?? null, prasoma: null, rodikliai: [], nauda: '', darbai: [], savoLesos: '', testinumas: '', rizikos: [], keista: data,
});

const tx = (x: unknown) => (typeof x === 'string' ? x : '');
const sk = (x: unknown, kitaip: number) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : kitaip);
const eil = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is Record<string, unknown> => !!y && typeof y === 'object') : []);
/** Iš saugyklos ar kopijos perskaitytas įrašas – su visais laukais ir teisingais tipais. */
export function suderinkJuodrasti(x: unknown): Juodrastis | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  if (typeof o.id !== 'string') return null;
  const j = naujasJuodrastis(o.id, null, tx(o.keista));
  for (const k of ['pavadinimas', 'vardas', 'veikla', 'patirtis', 'problema', 'zala', 'sprendimas', 'kodel', 'nauda', 'savoLesos', 'testinumas'] as const) j[k] = tx(o[k]);
  j.priemone = typeof o.priemone === 'string' ? o.priemone : null;
  j.procentai = typeof o.procentai === 'number' ? o.procentai : null; j.riba = typeof o.riba === 'number' ? o.riba : null; j.prasoma = typeof o.prasoma === 'number' && o.prasoma > 0 ? o.prasoma : null;
  j.pirkiniai = eil(o.pirkiniai).map((y) => ({ pav: tx(y.pav), kiekis: sk(y.kiekis, 1), kaina: sk(y.kaina, 0), kam: tx(y.kam), pasiulymas: y.pasiulymas === true }));
  j.rodikliai = eil(o.rodikliai).map((y) => ({ pav: tx(y.pav), dabar: tx(y.dabar), bus: tx(y.bus), kada: tx(y.kada) }));
  j.darbai = eil(o.darbai).map((y) => ({ pav: tx(y.pav), nuo: Math.max(1, sk(y.nuo, 1)), trukme: Math.max(1, sk(y.trukme, 1)) }));
  j.rizikos = eil(o.rizikos).map((y) => ({ rizika: tx(y.rizika), atsakas: tx(y.atsakas) }));
  return j;
}

/** Tik pirkiniai su pavadinimu: tie patys, kurie rodomi sąmatos lentelėje. */
export const suPavadinimu = (j: Juodrastis) => j.pirkiniai.filter((x) => x.pav.trim());
export const isViso = (j: Juodrastis) => Math.round(suPavadinimu(j).reduce((s, p) => s + p.kiekis * p.kaina, 0) * 100) / 100;
export const paramaIs = (j: Juodrastis) => (j.prasoma ? fiksuotaParama(isViso(j), j.prasoma, j.riba) : skaiciuokParama(isViso(j), j.procentai, j.riba));

export type Zingsnis = 'pareiskejas' | 'problema' | 'sprendimas' | 'islaidos' | 'rezultatai' | 'grafikas' | 'testinumas' | 'rizikos';
export const ZINGSNIAI: { id: Zingsnis; pav: string; skyrius: string }[] = [
  { id: 'pareiskejas', pav: 'Kas esate', skyrius: 'Pareiškėjas ir patirtis' },
  { id: 'problema', pav: 'Kas trukdo', skyrius: 'Poreikis ir problema' },
  { id: 'sprendimas', pav: 'Ką darysite', skyrius: 'Siūlomas sprendimas' },
  { id: 'islaidos', pav: 'Ką pirksite', skyrius: 'Išlaidos ir finansavimas' },
  { id: 'rezultatai', pav: 'Kas pasikeis', skyrius: 'Laukiami rezultatai' },
  { id: 'grafikas', pav: 'Kada', skyrius: 'Darbų grafikas' },
  { id: 'testinumas', pav: 'Kas po to', skyrius: 'Tęstinumas' },
  { id: 'rizikos', pav: 'Kas gali nepavykti', skyrius: 'Rizikos ir jų valdymas' },
];

const FORMA_VARD: Record<string, string> = {
  gyventojas: 'fizinis asmuo, planuojantis pradėti veiklą', individuali_veikla: 'individualią veiklą vykdantis asmuo', verslo_liudijimas: 'pagal verslo liudijimą dirbantis asmuo',
  mb: 'mažoji bendrija', uab: 'uždaroji akcinė bendrovė', ii: 'individuali įmonė', kooperatyvas: 'kooperatyvas', asociacija: 'asociacija', bendruomene: 'bendruomeninė organizacija', vsi: 'viešoji įstaiga', ukininkas: 'ūkininkas',
};
const menesiai = (d: DarboEilute) => (d.trukme === 1 ? `${d.nuo}` : `${d.nuo}–${d.nuo + d.trukme - 1}`);

/** Vieno skyriaus tekstas. Ko nėra – pažymima „papildyti“, o ne sugalvojama. */
export function skyrius(z: Zingsnis, j: Juodrastis, pr: Profilis, pp: Priemone | null = null): Blokas[] {
  const pirk = pp?.tvarka === 'pirma_pirkti';
  const b: Blokas[] = [];
  const p = (t: string, truksta: string) => { const s = tvarkyk(t); if (s) for (const e of s.split('\n')) b.push({ t: 'p', tekstas: e }); else b.push({ t: 'truksta', tekstas: truksta }); };
  switch (z) {
    case 'pareiskejas': {
      const formos = (pr.formos ?? []).map((f) => FORMA_VARD[f]).filter(Boolean).join(', ');
      const f: string[] = [];
      if (formos || j.vardas.trim()) f.push(`Pareiškėjas – ${[formos, j.vardas.trim() && `„${j.vardas.trim().replace(/^[„"“]|["“”]$/g, '')}“`].filter(Boolean).join(' ')}.`);
      if (pr.savivaldybe) f.push(`Veiklos vieta – ${pr.savivaldybe} savivaldybė${pr.kaimo_vietove ? ', kaimo vietovė' : ''}.`);
      const men = pr.veiklos_men; if (men != null && men !== 0) f.push(`Veiklos trukmė – ${skaiciausTekstas(men, 'mėn.').replace(/\.$/, '')}.`);
      if (pr.darbuotojai != null) f.push(`Samdomų darbuotojų: ${atsakymoTekstas('darbuotojai', pr).replace(/\u00a0žm\.$/, '')}.`);
      if (f.length) b.push({ t: 'p', tekstas: f.join(' ') });
      p(j.veikla, 'ką darote ir kam'); p(j.patirtis, 'ką jau esate nuveikę');
      break;
    }
    case 'problema': p(j.problema, 'kas šiandien trukdo dirbti'); p(j.zala, 'kiek ši bėda kainuoja laiko, pinigų ar klientų'); break;
    case 'sprendimas': p(j.sprendimas, 'ką konkrečiai padarysite'); p(j.kodel, 'kodėl pasirinkote būtent tai'); break;
    case 'islaidos': {
      const e = j.pirkiniai.filter((x) => x.pav.trim());
      if (!e.length) { b.push({ t: 'truksta', tekstas: 'pirkinių sąrašas su kainomis' }); break; }
      const suma = isViso(j);
      b.push({ t: 'lentele', antraste: ['Pirkinys', 'Kam reikia', 'Kiekis', 'Kaina', 'Suma'], eilutes: e.map((x) => [x.pav.trim(), tvarkyk(x.kam).replace(/\.$/, '') || '–', String(x.kiekis).replace('.', ','), euraiCentais(x.kaina), euraiCentais(x.kiekis * x.kaina)]), suma: ['Iš viso', '', '', '', euraiCentais(suma)], desineje: [2, 3, 4], plociai: [30, 28, 10, 16, 16] });
      const r = paramaIs(j);
      if (r) b.push({ t: 'p', tekstas: `Projekto vertė – ${euraiCentais(suma)}. Prašoma paramos – ${euraiCentais(r.parama)}, savo lėšomis bus padengta ${euraiCentais(r.savi)}.` });
      else b.push({ t: 'truksta', tekstas: 'kokios paramos sumos prašote' });
      p(j.savoLesos, 'iš kur paimsite savo dalį pinigų');
      break;
    }
    case 'rezultatai': {
      const e = j.rodikliai.filter((x) => x.pav.trim());
      if (e.length) b.push({ t: 'lentele', antraste: ['Rodiklis', 'Dabar', 'Po projekto', 'Pokytis', 'Iki kada'], eilutes: e.map((x) => [x.pav.trim(), x.dabar || '–', x.bus || '–', pokytis(x), x.kada || '–']), desineje: [1, 2, 3], plociai: [36, 14, 16, 14, 20] });
      else b.push({ t: 'truksta', tekstas: 'bent vienas skaičius: kiek yra dabar ir kiek bus' });
      p(j.nauda, 'kam iš to bus naudos');
      break;
    }
    case 'grafikas': {
      const e = j.darbai.filter((x) => x.pav.trim()).sort((x, y) => x.nuo - y.nuo);
      if (e.length) { b.push({ t: 'lentele', antraste: ['Darbas', pirk ? 'Mėnuo nuo pirkimo' : 'Mėnuo nuo sutarties'], eilutes: e.map((x) => [x.pav.trim(), menesiai(x)]), desineje: [1], plociai: [70, 30] }); b.push({ t: 'p', tekstas: `Visa trukmė – ${Math.max(...e.map((x) => x.nuo + x.trukme - 1))} mėn. nuo ${pirk ? 'pirkimo' : 'sutarties pasirašymo'}.` }); }
      else b.push({ t: 'truksta', tekstas: 'darbai ir jų trukmė' });
      break;
    }
    case 'testinumas': p(j.testinumas, 'iš ko veikla gyvuos pasibaigus paramai'); break;
    case 'rizikos': {
      const e = j.rizikos.filter((x) => x.rizika.trim());
      if (e.length) b.push({ t: 'lentele', antraste: ['Kas gali nepavykti', 'Ką darysime'], eilutes: e.map((x) => [tvarkyk(x.rizika).replace(/\.$/, ''), tvarkyk(x.atsakas).replace(/\.$/, '') || '–']), desineje: [], plociai: [42, 58] });
      else b.push({ t: 'truksta', tekstas: 'bent dvi rizikos ir ką darysite joms įvykus' });
    }
  }
  return b;
}

function pokytis(r: Rodiklis): string {
  const a = skaiciusPradzioje(r.dabar); const b = skaiciusPradzioje(r.bus);
  if (a === null || b === null) return '–';
  const d = b - a; const z = d > 0 ? '+' : d < 0 ? '−' : '';
  const s = (n: number) => n.toLocaleString('lt-LT', { maximumFractionDigits: 1 }).replace(/\s/g, '\u00a0');
  return `${z}${s(Math.abs(d))}${a > 0 ? ` (${z}${skaicius(Math.abs(d / a) * 100)}\u00a0%)` : ''}`;
}

export function santrauka(j: Juodrastis): string {
  const s: string[] = []; const pirkiniai = j.pirkiniai.filter((x) => x.pav.trim()); const r = paramaIs(j); const viso = isViso(j);
  const pirmas = (t: string) => tvarkyk(t).split(/(?<=[.!?])\s+(?=\p{Lu})/u)[0] ?? '';
  if (j.problema.trim()) s.push(pirmas(j.problema));
  if (j.sprendimas.trim()) s.push(pirmas(j.sprendimas));
  if (viso) s.push(`Projekto vertė – ${eurai(viso)}${r ? `, prašoma paramos – ${eurai(r.parama)}` : ''}${pirkiniai.length ? ` (${pirkiniai.length === 1 ? 'vienas pirkinys' : `pirkinių – ${pirkiniai.length}`})` : ''}.`);
  const pirmasR = j.rodikliai.find((x) => x.pav.trim() && x.dabar.trim() && x.bus.trim());
  if (pirmasR) s.push(`Pagrindinis rezultatas – ${pirmasR.pav.trim().charAt(0).toLowerCase()}${pirmasR.pav.trim().slice(1)}: dabar ${pirmasR.dabar.trim()}, po projekto ${pirmasR.bus.trim()}${pirmasR.kada.trim() ? ` (iki ${pirmasR.kada.trim()})` : ''}.`);
  return s.join(' ');
}

export function dokumentas(j: Juodrastis, pr: Profilis, p: Priemone | null, data: string): Dokumentas0 {
  const blokai: Blokas[] = [{ t: 'h', tekstas: 'Santrauka' }]; const s = santrauka(j);
  blokai.push(s ? { t: 'p', tekstas: s } : { t: 'truksta', tekstas: 'santrauka atsiras užpildžius kitus skyrius' });
  ZINGSNIAI.forEach((z) => { blokai.push({ t: 'h', tekstas: z.skyrius }, ...skyrius(z.id, j, pr, p)); });
  return {
    pavadinimas: j.pavadinimas.trim() || 'Projekto aprašymas', paantraste: [...(p ? [`${p.pavadinimas} (${p.skelbia})`] : []), `Juodraštis, ${data}`], blokai,
    porasta: 'Juodraštis parengtas pagal pareiškėjo atsakymus. Prieš teikdami palyginkite su kvietimo aprašu.',
  };
}

export interface Pastaba { z: Zingsnis; svarbi: boolean; tekstas: string }

/** Ko trūksta ir kas nesutampa. */
export function patikra(j: Juodrastis, pr: Profilis, p: Priemone | null): Pastaba[] {
  const r: Pastaba[] = []; const d = (z: Zingsnis, svarbi: boolean, tekstas: string) => r.push({ z, svarbi, tekstas });
  const laukas = (z: Zingsnis, t: string, tuscias: string, min = 60) => {
    if (!t.trim()) return d(z, true, tuscias);
    if (t.trim().length < min) d(z, false, `Per trumpa: „${t.trim().slice(0, 40)}“. Pridėkite bent vieną konkretų sakinį.`);
    const tu = tustiZodziai(t); if (tu.length && !turiSkaiciu(t)) d(z, false, `Žodžiai „${tu.slice(0, 3).join('“, „')}“ be skaičiaus nieko neįrodo. Parašykite, kiek.`);
  };
  laukas('pareiskejas', j.veikla, 'Parašykite, ką darote ir kam.'); laukas('pareiskejas', j.patirtis, 'Parašykite, ką jau esate nuveikę.', 30);
  laukas('problema', j.problema, 'Parašykite, kas šiandien trukdo.');
  if (!j.zala.trim()) d('problema', true, 'Parašykite, kiek ši bėda kainuoja.'); else if (!turiSkaiciu(j.zala)) d('problema', true, 'Prie žalos nėra nė vieno skaičiaus. Pridėkite valandas, eurus ar prarastus klientus.');
  laukas('sprendimas', j.sprendimas, 'Parašykite, ką konkrečiai padarysite.'); if (!j.kodel.trim()) d('sprendimas', false, 'Paaiškinkite, kodėl renkatės būtent tai, o ne pigesnį variantą.');

  const e = suPavadinimu(j); const viso = isViso(j); const par = paramaIs(j);
  if (!e.length) d('islaidos', true, 'Surašykite, ką pirksite.');
  if (j.pirkiniai.some((x) => !x.pav.trim() && x.kaina > 0)) d('islaidos', true, 'Yra pirkinys su kaina, bet be pavadinimo. Kol jo neįrašėte, į sumą jo neskaičiuojame.');
  for (const x of e) { if (!x.kaina) d('islaidos', true, `„${x.pav.trim()}“ neturi kainos.`); if (!x.kam.trim()) d('islaidos', false, `Parašykite, kam reikia „${x.pav.trim()}“.`); }
  const be = e.filter((x) => !x.pasiulymas && x.kaina > 0); if (be.length) d('islaidos', false, `Dar neturite tiekėjo pasiūlymo raštu: ${be.map((x) => x.pav.trim()).join(', ')}.`);
  if (viso > 0 && !par) d('islaidos', true, p?.fiksuota ? 'Įrašykite, kokios išmokos prašote.' : 'Nenurodyta, kokią dalį dengia parama.');
  if (par?.apribota) d('islaidos', false, `Prašoma suma apribota iki ${eurai(j.riba!)}. Visa, kas viršija, – jūsų pinigai.`);
  if (par && p?.suma.min && par.parama < p.suma.min) d('islaidos', true, `Paramos suma (${eurai(par.parama)}) mažesnė už mažiausią galimą – ${eurai(p.suma.min)}.`);
  const savi = atsargiai(pr.nuosavos_lesos); if (par && savi !== undefined && par.savi > savi) d('islaidos', false, `Jūsų dalis – ${eurai(par.savi)}, o anketoje nurodėte turintys ${atsakymoTekstas('nuosavos_lesos', pr)}. Parašykite, iš kur bus likusi suma.`);
  if (!j.savoLesos.trim()) d('islaidos', true, 'Parašykite, iš kur paimsite savo dalį.');

  const ro = j.rodikliai.filter((x) => x.pav.trim());
  if (!ro.length) d('rezultatai', true, 'Pridėkite bent vieną skaičių, kuris pasikeis.');
  for (const x of ro) {
    const a = skaiciusPradzioje(x.dabar); const b = skaiciusPradzioje(x.bus);
    if (a === null || b === null) d('rezultatai', true, `Rodikliui „${x.pav.trim()}“ reikia skaičių: kiek dabar ir kiek bus.`);
    else if (a === b) d('rezultatai', false, `Rodiklis „${x.pav.trim()}“ nesikeičia.`);
    else if (a > 0 && b / a > 3) d('rezultatai', false, `„${x.pav.trim()}“ išauga ${skaicius(b / a)} kartus. Būkite pasirengę paaiškinti, kaip tai pavyks.`);
    if (!x.kada.trim()) d('rezultatai', false, `Kada bus pasiektas rodiklis „${x.pav.trim()}“?`);
  }
  if (!j.nauda.trim()) d('rezultatai', false, 'Parašykite, kam iš to bus naudos.');
  if (!j.darbai.some((x) => x.pav.trim())) d('grafikas', true, 'Surašykite darbus ir jų trukmę.');
  laukas('testinumas', j.testinumas, 'Parašykite, iš ko veikla gyvuos pasibaigus paramai.', 40);
  const ri = j.rizikos.filter((x) => x.rizika.trim()); if (ri.length < 2) d('rizikos', !ri.length, 'Įvardykite bent dvi rizikas. Projektas be rizikų atrodo neapgalvotas.');
  for (const x of ri) if (!x.atsakas.trim()) d('rizikos', true, `Ką darysite, jei „${x.rizika.trim()}“?`);
  return r;
}

/** Ko iš juodraščio nematyti, bet dėl ko paraiškas grąžina. Pagal vadovo tyrimą DUOMENYS/ATMETIMO-PRIEZASTYS.md. */
export function priesSiunciant(pr: Profilis, p: Priemone | null): { id: string; tekstas: string }[] {
  const f = pr.formos ?? []; const nvo = f.some((x) => ['bendruomene', 'asociacija', 'vsi'].includes(x)); const verslas = !nvo && f.some((x) => x !== 'gyventojas');
  const r: { id: string; tekstas: string }[] = []; const pirma = p && !p.reikia_pirma ? kasPirma(p)?.kas : undefined;
  if (pirma === 'pirk') r.push({ id: 'pirkta', tekstas: 'Viskas nupirkta ir apmokėta, turiu sąskaitas ir banko išrašus' });
  if (pirma === 'teik') r.push({ id: 'nepirkta', tekstas: 'Nieko dar nepirkau, neužsakiau ir nesumokėjau avanso' });
  if (pirma === 'nezinoma') r.push({ id: 'paklausta', tekstas: 'Paklausiau skelbėjo, ar pirkti prieš paraišką, ar tik po jos' });
  r.push({ id: 'skolos', tekstas: 'Šiandien pasitikrinau: skolų VMI, „Sodrai“ ir savivaldybei nėra' });
  if (verslas) r.push({ id: 'susijusios', tekstas: 'Įskaičiavau ir kitas įmones, kurias valdau aš ar mano šeimos nariai' }, { id: 'deminimis', tekstas: 'Susumavau visą per 3 metus gautą paramą' });
  if (nvo) r.push({ id: 'nvo', tekstas: 'Registrų centre pasitikrinau, ar yra nevyriausybinės organizacijos žyma' });
  r.push({ id: 'sumos', tekstas: 'Sumos visuose dokumentuose tos pačios' }, { id: 'parasas', tekstas: 'Turiu veikiantį elektroninį parašą' }, { id: 'patikslinimai', tekstas: 'Išsiuntus kasdien tikrinsiu paštą: į prašymą patikslinti reikia atsakyti laiku' });
  return r;
}
