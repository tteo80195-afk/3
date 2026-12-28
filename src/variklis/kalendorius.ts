import type { Priemone } from '../tipai';
import { pridetiDienu } from './datos';
import { PERKAMA } from './eiga';
import { dienuSkirtumas } from './vertink';

/** Kai paraiškų nebepriima, terminas nebegalioja: nei darbų, nei priminimų nesiūlome. */
const nebepriima = (p: Priemone) => p.statusas === 'uzdarytas' || p.statusas === 'sustabdytas';

export interface Darbas { id: string; data: string; tekstas: string; /** Ką žinoti prieš darant. */ pastaba?: string }
export const NEGARANTUOTA = 'Pirkite tik tai, ką pirktumėte ir be paramos: grąžinimas negarantuotas.';

/** Šventės, kai įstaigos nedirba (Velykų antrosios dienos – trejiems metams į priekį). */
const SVENTES = ['01-01', '02-16', '03-11', '05-01', '06-24', '07-06', '08-15', '11-01', '11-02', '12-24', '12-25', '12-26'];
const VELYKOS = ['2027-03-29', '2028-04-17', '2029-04-02'];
const poilsis = (d: string) => [0, 6].includes(new Date(`${d}T00:00:00Z`).getUTCDay()) || SVENTES.includes(d.slice(5)) || VELYKOS.includes(d);
export function darboDiena(d: string): string { let x = d; while (poilsis(x)) x = pridetiDienu(x, 1); return x; }
export function darboDienaPries(d: string): string { let x = d; while (poilsis(x)) x = pridetiDienu(x, -1); return x; }
/** Darbo diena, einanti `n`-oji po (arba prieš, jei n < 0) nurodytos. Pati nurodyta diena neskaičiuojama. */
export function darboDienos(d: string, n: number): string {
  let x = d; const z = n < 0 ? -1 : 1;
  for (let i = Math.abs(n); i > 0;) { x = pridetiDienu(x, z); if (!poilsis(x)) i--; }
  return x;
}

/** Trumpesnis langas – dažniausiai konkursas su balais: ten svarbiau kokybė, ne pirma diena. */
const TRUMPAS_LANGAS = 60;
/** Jau atvirai priemonei pateikti siūlome per tris savaites: pinigai dažnai baigiasi anksčiau nei terminas. */
const PER_DIENU = 21;

/** Kada pateikti: pirmą priėmimo dieną, o ne paskutinę savaitę. Pasiruošimo darbai – atgal nuo jos. */
export function grafikas(p: Priemone, siandien: string): Darbas[] {
  const { nuo, iki } = p.terminas; const dar = !!nuo && nuo > siandien;
  if ((iki && iki < siandien) || nebepriima(p) || p.tipas === 'paslauga') return [];
  if (!iki && !dar && p.statusas === 'planuojamas') return []; // nežinome nei pradžios, nei pabaigos
  const konkursas = p.tipas === 'dotacija' && !!nuo && !!iki && dienuSkirtumas(nuo, iki) < TRUMPAS_LANGAS;
  const nuoGalo = iki ? pridetiDienu(iki, -Math.min(5, Math.floor(dienuSkirtumas(siandien, iki) / 5))) : null;
  let pateikti: string;
  if (konkursas) pateikti = nuoGalo! < (dar ? nuo : siandien) ? (dar ? nuo : siandien) : nuoGalo!;
  else if (dar) pateikti = darboDiena(nuo);
  else { const greitai = darboDiena(pridetiDienu(siandien, PER_DIENU)); pateikti = nuoGalo && nuoGalo < greitai ? nuoGalo : greitai; }
  if (iki && pateikti > iki) pateikti = iki;
  // Darbai – darbo dienomis: iš savaitgalio į pirmadienį, o jei nebetelpa – atgal į penktadienį.
  const darbo = (x: string, ne: string) => { let r = darboDiena(x); if (r > ne) { r = ne; while (poilsis(r) && r > siandien) r = pridetiDienu(r, -1); if (poilsis(r)) r = ne; } return r; };
  if (iki) pateikti = darbo(pateikti, iki);
  if (dar && pateikti < nuo) pateikti = nuo;
  const pirk = p.tvarka === 'pirma_pirkti' && p.tikslai.some((t) => PERKAMA.includes(t));
  // Jei šaltinis neleidžia senesnių sąskaitų, perkama tik tais metais, kuriais prašoma.
  const pirktiNuo = pirk && dar && !p.saskaita?.men && nuo.slice(0, 4) > siandien.slice(0, 4) ? `${nuo.slice(0, 4)}-01-01` : siandien;
  if (pirk) { // Nespėjus iki pirmos priėmimo dienos teikiama iškart sumokėjus.
    const spes = darboDienos(pirktiNuo, 8); if (pateikti < spes) pateikti = iki && iki < spes ? darbo(iki, iki) : spes;
  }
  const liko = dienuSkirtumas(siandien, pateikti); const d = (dalis: number) => darbo(pridetiDienu(siandien, Math.floor(liko * dalis)), pateikti);
  let darbai: Darbas[];
  if (pirk) {
    const ne = (x: string, y: string) => (x > y ? x : y); const pirkti = darbo(ne(d(0.45), darboDiena(pirktiNuo)), pateikti); const po = dienuSkirtumas(pirkti, pateikti); const t = (dalis: number) => darbo(pridetiDienu(pirkti, Math.ceil(po * dalis)), pateikti);
    const kainos = d(0.2);
    darbai = [
      { id: 'kainos', data: kainos > pirkti ? pirkti : kainos, tekstas: 'Gauti kainas ir paklausti skelbėjo, ar pirkinys tinka' },
      { id: 'pirkti', data: pirkti, tekstas: 'Nusipirkti ir apmokėti banko pavedimu', pastaba: NEGARANTUOTA },
      { id: 'israsas', data: t(0.4), tekstas: 'Turėti sąskaitą ir banko išrašą' },
      { id: 'juodrastis', data: t(0.7), tekstas: 'Baigti prašymą' },
      { id: 'pateikti', data: pateikti, tekstas: dar && !konkursas && pateikti === darboDiena(nuo) ? 'Pateikti prašymą – pirmą priėmimo dieną' : 'Pateikti prašymą' },
    ];
  } else darbai = [
    { id: 'pasiulymai', data: d(0.35), tekstas: p.tvarka === 'pirma_pirkti' ? 'Turėti apmokėtą sąskaitą ir banko išrašą' : p.tikslai.some((t) => PERKAMA.includes(t)) ? 'Turėti tiekėjų kainas ir dokumentus' : 'Turėti visus dokumentus' },
    { id: 'juodrastis', data: d(0.6), tekstas: 'Baigti paraiškos juodraštį' },
    { id: 'perziura', data: d(0.85), tekstas: 'Duoti perskaityti kitam žmogui ir pataisyti' },
    { id: 'pateikti', data: pateikti, tekstas: dar && !konkursas ? 'Pateikti paraišką – pirmą priėmimo dieną' : 'Pateikti paraišką' },
  ];
  if (iki && iki !== pateikti) darbai.push({ id: 'terminas', data: iki, tekstas: 'Paskutinė diena – vėliau nebepriims' });
  return darbai;
}

export interface Ivykis { uid: string; data: string; pavadinimas: string; aprasymas?: string; url?: string; priminimai?: number[] }

const ekranuok = (t: string) => t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/** RFC 5545: eilutė ne ilgesnė kaip 75 baitai, tęsinys pradedamas tarpu. */
function lauzyk(eilute: string): string {
  const k = new TextEncoder(); const dalys: string[] = []; let d = ''; let b = 0;
  for (const z of eilute) {
    const n = k.encode(z).length;
    if (b + n > (dalys.length ? 74 : 75)) { dalys.push(d); d = ''; b = 0; }
    d += z; b += n;
  }
  dalys.push(d);
  return dalys.join('\r\n ');
}
const icsData = (d: string) => d.replaceAll('-', '');

/** Visos dienos įvykiai su priminimais. `sukurta` – dabartinis momentas (perduodamas, kad funkcija būtų gryna). */
export function ics(ivykiai: Ivykis[], sukurta: Date): string {
  const stampas = sukurta.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const e: string[] = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Paramu radaras//LT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Paramų terminai'];
  for (const i of ivykiai) {
    e.push('BEGIN:VEVENT', `UID:${i.uid}@paramu-radaras`, `DTSTAMP:${stampas}`, `DTSTART;VALUE=DATE:${icsData(i.data)}`, `DTEND;VALUE=DATE:${icsData(pridetiDienu(i.data, 1))}`,
      `SUMMARY:${ekranuok(i.pavadinimas)}`);
    if (i.aprasymas) e.push(`DESCRIPTION:${ekranuok(i.aprasymas)}`);
    if (i.url) e.push(`URL:${i.url}`);
    e.push('TRANSP:TRANSPARENT');
    // Priminimas 9 val. ryto: visos dienos įvykis prasideda vidurnaktį.
    for (const p of i.priminimai ?? []) e.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ekranuok(i.pavadinimas)}`, p === 0 ? 'TRIGGER:PT9H' : `TRIGGER:-P${p - 1}DT15H`, 'END:VALARM');
    e.push('END:VEVENT');
  }
  e.push('END:VCALENDAR');
  return e.map(lauzyk).join('\r\n') + '\r\n';
}

export function priemonesIvykiai(p: Priemone, siandien: string, suDarbais: boolean): Ivykis[] {
  if (nebepriima(p)) return [];
  const url = p.saltiniai.find((s) => s.oficialus)?.url;
  const apie = [p.skelbia, p.terminas.tekstas, p.terminas_is ? `Datos iš neoficialaus puslapio: ${p.terminas_is}` : null, url ? `Šaltinis: ${url}` : null, p.patikrinta ? `Tikrinta ${p.patikrinta}. Prieš teikdami pasitikrinkite terminą šaltinyje.` : null].filter(Boolean).join('\n');
  const r: Ivykis[] = [];
  if (p.terminas.nuo && p.terminas.nuo > siandien) r.push({ uid: `${p.id}-nuo`, data: p.terminas.nuo, pavadinimas: `Pradedamos priimti paraiškos: ${p.pavadinimas} – ${p.skelbia}`, aprasymas: apie, url, priminimai: [7, 0] });
  if (suDarbais) for (const d of grafikas(p, siandien)) if (d.id !== 'terminas') r.push({ uid: `${p.id}-${d.id}`, data: d.data, pavadinimas: `${d.tekstas}: ${p.pavadinimas} – ${p.skelbia}`, aprasymas: d.pastaba, url, priminimai: [0] });
  if (p.terminas.iki && p.terminas.iki >= siandien) {
    r.push({ uid: `${p.id}-iki`, data: p.terminas.iki, pavadinimas: `Terminas: ${p.pavadinimas} – ${p.skelbia}`, aprasymas: apie, url, priminimai: [14, 3, 1] });
  }
  return r;
}
