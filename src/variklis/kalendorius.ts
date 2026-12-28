import type { Priemone } from '../tipai';
import { pridetiDienu } from './datos';
import { dienuSkirtumas } from './vertink';

/** Kai paraiškų nebepriima, terminas nebegalioja: nei darbų, nei priminimų nesiūlome. */
const nebepriima = (p: Priemone) => p.statusas === 'uzdarytas' || p.statusas === 'sustabdytas';

export interface Darbas { id: string; data: string; tekstas: string }

/** Atbulinis grafikas nuo termino iki šiandien. Pateikti siūlome anksčiau nei paskutinę dieną. */
export function grafikas(p: Priemone, siandien: string): Darbas[] {
  const iki = p.terminas.iki;
  if (!iki || iki < siandien || nebepriima(p)) return [];
  const pradzia = p.terminas.nuo && p.terminas.nuo > siandien ? p.terminas.nuo : siandien;
  const liko = dienuSkirtumas(siandien, iki);
  const atsarga = Math.min(5, Math.floor(liko / 5));
  const pateikti = pridetiDienu(iki, -atsarga);
  const d = (dalis: number) => pridetiDienu(siandien, Math.floor((liko - atsarga) * dalis));
  const darbai: Darbas[] = [
    { id: 'pasiulymai', data: d(0.35), tekstas: 'Turėti tiekėjų kainas ir dokumentus' },
    { id: 'juodrastis', data: d(0.6), tekstas: 'Baigti paraiškos juodraštį' },
    { id: 'perziura', data: d(0.85), tekstas: 'Duoti perskaityti kitam žmogui ir pataisyti' },
    { id: 'pateikti', data: pateikti < pradzia ? pradzia : pateikti, tekstas: 'Pateikti paraišką' },
  ];
  if (iki !== darbai[3]!.data) darbai.push({ id: 'terminas', data: iki, tekstas: 'Paskutinė diena pateikti' });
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
  const apie = [p.skelbia, p.terminas.tekstas, url ? `Šaltinis: ${url}` : null, p.patikrinta ? `Tikrinta ${p.patikrinta}. Prieš teikdami pasitikrinkite terminą šaltinyje.` : null].filter(Boolean).join('\n');
  const r: Ivykis[] = [];
  if (p.terminas.nuo && p.terminas.nuo > siandien) r.push({ uid: `${p.id}-nuo`, data: p.terminas.nuo, pavadinimas: `Pradedamos priimti paraiškos: ${p.pavadinimas}`, aprasymas: apie, url, priminimai: [7, 0] });
  if (p.terminas.iki && p.terminas.iki >= siandien) {
    if (suDarbais) for (const d of grafikas(p, siandien)) if (d.id !== 'terminas') r.push({ uid: `${p.id}-${d.id}`, data: d.data, pavadinimas: `${d.tekstas}: ${p.pavadinimas}`, url, priminimai: [0] });
    r.push({ uid: `${p.id}-iki`, data: p.terminas.iki, pavadinimas: `Terminas: ${p.pavadinimas}`, aprasymas: apie, url, priminimai: [14, 3, 1] });
  }
  return r;
}
