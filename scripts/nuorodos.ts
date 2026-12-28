/**
 * „Patikrink visas nuorodas“ – savininkui kartą per savaitę.
 *   npm run nuorodos          – visi įrašai
 *   npm run nuorodos -- id…   – tik nurodyti
 * Atveria kiekvieną šaltinį, patikrina, ar puslapyje tebėra citata, kuria remiasi suma ir terminas, ir ar nepasikeitė pildomos formos.
 * Rezultatą įrašo į data/patikra.json – jį skaito programa: pasikeitusį ar pasenusį šaltinį pati pažymi žmogui.
 * Puslapių, kurie skriptų neįleidžia (403), neapeiname: jie lieka sąraše „atverkite ranka“.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Priemone } from '../src/tipai';
import { FORMOS } from '../src/variklis/formos';
import { vilniausData } from '../src/variklis/datos';
import { zipFailai } from '../src/variklis/zip';
import { skaitykXlsx } from '../src/variklis/excel';
import { kitaBusena, type Patikra, type PatikrosBusena } from '../src/variklis/patikra';

const id = process.argv.slice(2);
const visi = (JSON.parse(readFileSync('data/priemones.json', 'utf8')) as Priemone[]).filter((p) => p.patikrinta && (!id.length || id.includes(p.id)));
const ESYBES: Record<string, string> = { nbsp: ' ', amp: '&', quot: '"', lt: '<', gt: '>', bdquo: '„', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', euro: '€', scaron: 'š', Scaron: 'Š', shy: '' };
const lygink = (t: string) => t.replace(/[\u200b\u00ad]/g, '').replace(/\s+/g, ' ').replace(/ ([.,;:])/g, '$1').trim().toLowerCase();
const tekstas = (h: string) => lygink(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/w:p>|<(br|\/p|\/li|\/div|\/td|\/h\d)\b[^>]*>/gi, '\n').replace(/<\/?(w:[^>]*|a|b|i|u|em|strong|span|sup|sub|font)\b[^>]*>/gi, '').replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(+n)).replace(/&(\w+);/g, (v, n: string) => ESYBES[n] ?? v));

const VIETA = 'data/patikra.json'; const siandien = vilniausData(new Date());
const talpykla = new Map<string, Promise<Buffer>>();
/** „Google“ peržiūros puslapyje dokumento teksto nėra; tas pats viešas failas atsisiunčiamas šiais adresais. */
const failas = (u: string) => u.replace(/^https:\/\/docs\.google\.com\/document\/d\/([\w-]+).*$/, 'https://docs.google.com/document/d/$1/export?format=txt').replace(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+).*$/, 'https://docs.google.com/spreadsheets/d/$1/export?format=csv')
  .replace(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+).*$/, 'https://drive.google.com/uc?export=download&id=$1');
/** Lentelėse „nuo“ ir „iki“ būna atskiruose langeliuose, todėl datas lyginame po vieną: 2027-01-04, 2027 01 04, 2027.01.04. */
const datos = (t: string) => [...t.matchAll(/(20\d\d)\s?[-–. ]\s?\.?(\d\d)\s?[-–. ]\s?(\d\d)(?!\d)/g)].map((m) => `${m[1]}${m[2]}${m[3]}`);
const yraCitata = (t: string, citata: string) => {
  const c = lygink(citata); if (t.includes(c) || t.replace(/\s/g, '').includes(c.replace(/\s/g, ''))) return true;
  const d = datos(c); const puslapyje = new Set(datos(t)); return d.length >= 2 && d.every((x) => puslapyje.has(x));
};
const gaukBaitus = (url: string) => {
  const u = failas(url.split('#')[0]!);
  if (!talpykla.has(u)) talpykla.set(u, (async () => {
    const bandyk = () => fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (saltiniu patikra)' }, signal: AbortSignal.timeout(45_000) });
    const r = await bandyk().catch(async () => { await new Promise((k) => setTimeout(k, 2000)); return bandyk(); });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
  })());
  return talpykla.get(u)!;
};
async function gaukTeksta(url: string): Promise<string> {
  const b = await gaukBaitus(url); const pradzia = b.subarray(0, 4).toString('latin1');
  if (pradzia === '%PDF') {
    try { return lygink(execFileSync('pdftotext', ['-layout', '-', '-'], { input: b, encoding: 'utf8', maxBuffer: 64e6, stdio: ['pipe', 'pipe', 'ignore'] })); } catch { throw new Error('PDF neperskaitytas (reikia programos pdftotext)'); }
  }
  if (/^(\x89PNG|\xff\xd8\xff|GIF8|\xd0\xcf\x11)/.test(pradzia)) throw new Error('paveikslėlis arba senas .doc: perskaitykite akimis');
  if (pradzia.startsWith('PK') && !zipFailai(new Uint8Array(b)).has('word/document.xml')) return lygink((await skaitykXlsx(new Uint8Array(b))).map((e) => e.join(' ')).join(' '));
  if (pradzia.startsWith('PK')) return tekstas(new TextDecoder().decode(await zipFailai(new Uint8Array(b)).get('word/document.xml')?.() ?? new Uint8Array()));
  if (failas(url).endsWith('format=csv')) return lygink(b.toString('utf8').replace(/"?,"|","?|"/g, ' '));
  return tekstas(b.toString('utf8'));
}

const sena = existsSync(VIETA) ? JSON.parse(readFileSync(VIETA, 'utf8')) as Patikra : { kada: siandien, priemones: {} };
const nauja: Patikra = { kada: siandien, priemones: id.length ? { ...sena.priemones } : {} };
const suv: Record<PatikrosBusena, string[]> = { sutampa: [], pasikeite: [], atverta: [], neatverta: [] };
for (let i = 0; i < visi.length; i += 8) {
  await Promise.all(visi.slice(i, i + 8).map(async (p) => {
    const eil: string[] = []; let sutapo = 0; let nesutapo = 0; let neatverta = 0; let gyva = 0;
    const neveikia = async (u: string, kas: string) => { try { await gaukBaitus(u); gyva++; } catch (e) { const t = (e as Error).message; eil.push(`  ? ${kas}: ${t}\n    ${u}`); if (/HTTP (404|410)/.test(t)) nesutapo++; else neatverta++; } };
    for (const x of p.irodymai ?? []) {
      const url = x.url ?? p.saltiniai[0]!.url;
      // Be tarpų: PDF ir lentelėse tarpai tarp žodžių ir skaičių būna kitokie.
      try { const t = await gaukTeksta(url); if (yraCitata(t, x.citata)) sutapo++; else { nesutapo++; eil.push(`  ✗ ${x.laukas}: neberasta „${x.citata}“\n    ${url}`); } }
      catch (e) { const t = (e as Error).message; if (/HTTP (404|410)/.test(t)) nesutapo++; else neatverta++; eil.push(`  ? ${x.laukas}: ${t}\n    ${url}`); }
    }
    for (const x of p.saltiniai) await neveikia(x.url, x.pavadinimas);
    const f = FORMOS.find((y) => y.priemone === p.id);
    if (f) try { if (createHash('sha256').update(await gaukBaitus(f.failoUrl)).digest('hex') !== f.failoSha256) { nesutapo++; eil.push(`  ✗ savivaldybė pakeitė prašymo formą: peržiūrėkite src/variklis/formos.ts\n    ${f.failoUrl}`); } } catch (e) { neatverta++; eil.push(`  ? prašymo forma: ${(e as Error).message}\n    ${f.failoUrl}`); }
    const b: PatikrosBusena = nesutapo ? 'pasikeite' : sutapo ? 'sutampa' : gyva ? 'atverta' : 'neatverta';
    const irasas = kitaBusena(sena.priemones[p.id], b, siandien, p.patikrinta ?? null); suv[irasas.b].push(p.id); nauja.priemones[p.id] = irasas;
    if (eil.length || b === 'pasikeite') console.log(`${b === 'pasikeite' ? '✗' : '?'} ${p.id}\n${eil.join('\n')}`);
  }));
}
nauja.priemones = Object.fromEntries(Object.entries(nauja.priemones).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(VIETA, `${JSON.stringify(nauja, null, 1)}\n`);
const eile = (t: string, x: string[]) => { if (x.length) console.log(`\n${t} (${x.length}): ${x.sort().join(', ')}`); };
eile('SUTAMPA – citata vis dar puslapyje', suv.sutampa);
eile('PASIKEITĖ – perskaitykite šaltinį ir pataisykite įrašą', suv.pasikeite);
eile('ATSIVERIA, bet citatos neturime – sumą ir terminą palyginkite akimis', suv.atverta);
eile('NEATSIVERIA skriptui – atverkite ranka naršyklėje', suv.neatverta);
console.log(`\nĮrašų: ${visi.length}. Įrašyta į ${VIETA}. Kad programa tai parodytų: npm run build.`);
process.exit(suv.pasikeite.length ? 1 : 0);
