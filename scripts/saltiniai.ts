/**
 * Atveria kiekvieno įrašo oficialų puslapį ir patikrina, ar jame tebėra citata, kuria remiasi suma ir terminas.
 *   npm run saltiniai          – visi įrašai
 *   npm run saltiniai -- id…   – tik nurodyti
 * PDF failų skriptas neskaito – juos reikia atversti ranka.
 */
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import type { Priemone } from '../src/tipai';

const id = process.argv.slice(2);
const visi = (JSON.parse(readFileSync('data/priemones.json', 'utf8')) as Priemone[]).filter((p) => p.patikrinta && (!id.length || id.includes(p.id)));
const ESYBES: Record<string, string> = { nbsp: ' ', amp: '&', quot: '"', lt: '<', gt: '>', bdquo: '„', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', euro: '€', scaron: 'š', Scaron: 'Š', shy: '' };
const lygink = (t: string) => t.replace(/[\u200b\u00ad]/g, '').replace(/\s+/g, ' ').replace(/ ([.,;:])/g, '$1').trim().toLowerCase();
const tekstas = (h: string) => lygink(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/w:p>|<(br|\/p|\/li|\/div|\/td|\/h\d)\b[^>]*>/gi, '\n').replace(/<\/?(w:[^>]*|a|b|i|u|em|strong|span|sup|sub|font)\b[^>]*>/gi, '').replace(/<[^>]+>/g, ' ')
  .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(+n)).replace(/&(\w+);/g, (v, n: string) => ESYBES[n] ?? v));

/** .docx yra zip: randame word/document.xml pagal centrinį katalogą. */
function isDocx(b: Buffer): string {
  for (let i = b.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1')), n = b.readUInt32LE(i + 16); b.readUInt32LE(n) === 0x02014b50;) {
    const [dydis, vardas, papild, koment, vieta] = [b.readUInt32LE(n + 20), b.readUInt16LE(n + 28), b.readUInt16LE(n + 30), b.readUInt16LE(n + 32), b.readUInt32LE(n + 42)];
    if (b.toString('utf8', n + 46, n + 46 + vardas) === 'word/document.xml') {
      const p = vieta + 30 + b.readUInt16LE(vieta + 26) + b.readUInt16LE(vieta + 28);
      return inflateRawSync(b.subarray(p, p + dydis)).toString('utf8');
    }
    n += 46 + vardas + papild + koment;
  }
  return '';
}

const talpykla = new Map<string, Promise<string>>();
const gauk = (url: string) => {
  const u = url.split('#')[0]!;
  if (!talpykla.has(u)) talpykla.set(u, (async () => {
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (saltiniu patikra)' }, signal: AbortSignal.timeout(45_000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const b = Buffer.from(await r.arrayBuffer());
    if (b.subarray(0, 4).toString('latin1') === '%PDF') throw new Error('PDF – patikrinkite ranka');
    return tekstas(b.subarray(0, 2).toString('latin1') === 'PK' ? isDocx(b) : b.toString('utf8'));
  })());
  return talpykla.get(u)!;
};

let blogai = 0; let ranka = 0;
for (let i = 0; i < visi.length; i += 8) {
  await Promise.all(visi.slice(i, i + 8).flatMap((p) => (p.irodymai ?? []).map(async (x) => {
    const url = x.url ?? p.saltiniai[0]!.url;
    try {
      if ((await gauk(url)).includes(lygink(x.citata))) return console.log(`✓ ${p.id} ${x.laukas}: „${x.citata}“`);
      blogai++; console.log(`✗ ${p.id} ${x.laukas}: puslapyje neberasta „${x.citata}“\n  ${url}`);
    } catch (e) { const t = (e as Error).message; if (t.startsWith('PDF')) ranka++; else blogai++; console.log(`? ${p.id} ${x.laukas}: ${t}\n  ${url}`); }
  })));
}
console.log(`Įrašų: ${visi.length}. Nesutampa ar neatverta: ${blogai}. Ranka (PDF): ${ranka}.`);
process.exit(blogai ? 1 : 0);
