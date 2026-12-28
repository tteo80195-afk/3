/** Mažas ZIP skaitymas ir rašymas naršyklėje, be bibliotekų: .xlsx ir .docx yra ZIP su XML failais. */
const DIDZIAUSIAS = 40e6;
async function isskleisk(d: Uint8Array, dydis: number): Promise<Uint8Array> {
  const r = new Blob([d as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(); const g: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > DIDZIAUSIAS || n > dydis + 1024) { await r.cancel(); throw new Error('per didelis'); } g.push(value); }
  return sudek(g);
}
const sudek = (g: Uint8Array[]) => { const v = new Uint8Array(g.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of g) { v.set(x, i); i += x.length; } return v; };
/** ZIP turinio sąrašas failo gale: vardas → kaip perskaityti. */
export function zipFailai(b: Uint8Array): Map<string, () => Promise<Uint8Array>> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let g = b.length - 22; while (g >= 0 && g > b.length - 66_000 && v.getUint32(g, true) !== 0x06054b50) g--;
  if (g < 0 || v.getUint32(g, true) !== 0x06054b50) throw new Error('ne ZIP');
  const r = new Map<string, () => Promise<Uint8Array>>(); let i = v.getUint32(g + 16, true);
  for (let k = v.getUint16(g + 10, true); k > 0 && v.getUint32(i, true) === 0x02014b50; k--) {
    const budas = v.getUint16(i + 10, true); const suspaustas = v.getUint32(i + 20, true); const dydis = v.getUint32(i + 24, true); const [nl, xl, cl] = [v.getUint16(i + 28, true), v.getUint16(i + 30, true), v.getUint16(i + 32, true)]; const vieta = v.getUint32(i + 42, true);
    r.set(new TextDecoder().decode(b.subarray(i + 46, i + 46 + nl)).replace(/^\//, ''), async () => {
      if (dydis > DIDZIAUSIAS) throw new Error('per didelis'); const p = vieta + 30 + v.getUint16(vieta + 26, true) + v.getUint16(vieta + 28, true); const d = b.subarray(p, p + suspaustas);
      if (budas === 0) return d; if (budas !== 8) throw new Error('nežinomas glaudinimas'); return isskleisk(d, dydis);
    });
    i += 46 + nl + xl + cl;
  }
  return r;
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255]! ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
/** Rašome nesuspaudę: failai maži, o „Word“ ir „LibreOffice“ tokius skaito. */
export function rasykZip(failai: [string, Uint8Array][]): Uint8Array {
  const g: Uint8Array[] = []; const katalogas: Uint8Array[] = []; let vieta = 0; const DATA = 0x21; // 1980-01-01: tikros datos nerašome
  for (const [vardas, d] of failai) {
    const v = new TextEncoder().encode(vardas); const c = crc32(d); const bendra = (a: DataView, i: number) => { a.setUint16(i, 20, true); a.setUint16(i + 2, 0x800, true); a.setUint16(i + 4, 0, true); a.setUint16(i + 8, DATA, true); a.setUint32(i + 10, c, true); a.setUint32(i + 14, d.length, true); a.setUint32(i + 18, d.length, true); a.setUint16(i + 22, v.length, true); };
    const h = new Uint8Array(30); const hv = new DataView(h.buffer); hv.setUint32(0, 0x04034b50, true); bendra(hv, 4); g.push(h, v, d);
    const k = new Uint8Array(46); const kv = new DataView(k.buffer); kv.setUint32(0, 0x02014b50, true); kv.setUint16(4, 20, true); bendra(kv, 6); kv.setUint32(42, vieta, true); katalogas.push(k, v); vieta += 30 + v.length + d.length;
  }
  const kat = sudek(katalogas); const e = new Uint8Array(22); const ev = new DataView(e.buffer); ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, failai.length, true); ev.setUint16(10, failai.length, true); ev.setUint32(12, kat.length, true); ev.setUint32(16, vieta, true);
  return sudek([...g, kat, e]);
}
