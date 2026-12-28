/**
 * Pirmo .xlsx lapo skaitymas naršyklėje, be išorinių bibliotekų: .xlsx yra ZIP su XML failais.
 * Skaitome tik reikšmes. Formulės nevykdomos – imame „Excel“ jau išsaugotą rezultatą.
 */
const DIDZIAUSIAS = 40e6;
export const arXlsx = (b: Uint8Array) => b[0] === 0x50 && b[1] === 0x4b && b[2] === 3 && b[3] === 4;
export const arSenasXls = (b: Uint8Array) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0;

async function isskleisk(d: Uint8Array, dydis: number): Promise<string> {
  const r = new Blob([d as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(); const dek = new TextDecoder(); let t = ''; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) return t + dek.decode(); n += value.length; if (n > DIDZIAUSIAS || n > dydis + 1024) { await r.cancel(); throw new Error('per didelis'); } t += dek.decode(value, { stream: true }); }
}
/** ZIP turinio sąrašas failo gale: vardas → kaip perskaityti. */
function failai(b: Uint8Array): Map<string, () => Promise<string>> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let g = b.length - 22; while (g >= 0 && g > b.length - 66_000 && v.getUint32(g, true) !== 0x06054b50) g--;
  if (g < 0 || v.getUint32(g, true) !== 0x06054b50) throw new Error('ne ZIP');
  const r = new Map<string, () => Promise<string>>(); let i = v.getUint32(g + 16, true);
  for (let k = v.getUint16(g + 10, true); k > 0 && v.getUint32(i, true) === 0x02014b50; k--) {
    const budas = v.getUint16(i + 10, true); const suspaustas = v.getUint32(i + 20, true); const dydis = v.getUint32(i + 24, true); const [nl, xl, cl] = [v.getUint16(i + 28, true), v.getUint16(i + 30, true), v.getUint16(i + 32, true)]; const vieta = v.getUint32(i + 42, true);
    r.set(new TextDecoder().decode(b.subarray(i + 46, i + 46 + nl)).replace(/^\//, ''), async () => {
      if (dydis > DIDZIAUSIAS) throw new Error('per didelis'); const p = vieta + 30 + v.getUint16(vieta + 26, true) + v.getUint16(vieta + 28, true); const d = b.subarray(p, p + suspaustas);
      if (budas === 0) return new TextDecoder().decode(d); if (budas !== 8) throw new Error('nežinomas glaudinimas'); return isskleisk(d, dydis);
    });
    i += 46 + nl + xl + cl;
  }
  return r;
}

const ZENKLAI: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const tekstas = (t: string) => t.replace(/_x000D_/g, '').replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, k: string) => (k[0] === '#' ? String.fromCodePoint(Math.min(0x10ffff, Number(k[1]!.toLowerCase() === 'x' ? `0${k.slice(1)}` : k.slice(1)) || 32)) : ZENKLAI[k] ?? m));
/** Visi `<t>` gabalai – vienas langelis gali būti sudėtas iš kelių skirtingai paryškintų. Fonetinių užrašų neimame. */
const gabalai = (x: string) => [...x.replace(/<(?:\w+:)?rPh[\s\S]*?<\/(?:\w+:)?rPh>/g, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map((m) => tekstas(m[1]!)).join('');
const zyma = (x: string, v: string) => [...x.matchAll(new RegExp(`<(?:\\w+:)?${v}(\\s[^>]*?)?(?:/>|>([\\s\\S]*?)</(?:\\w+:)?${v}>)`, 'g'))].map((m) => ({ a: m[1] ?? '', v: m[2] ?? '' }));
const savybe = (a: string, v: string) => new RegExp(`(?:^|\\s)${v}="([^"]*)"`).exec(a)?.[1];
const stulpelis = (r: string) => [...r.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

/** „Excel“ data – dienų skaičius nuo 1899-12-30 (arba 1904-01-01 senose „Mac“ knygose). */
const isDienu = (n: number, nuo1904: boolean) => new Date(Date.UTC(1899, 11, 30) + Math.floor(n + (nuo1904 ? 1462 : 0)) * 864e5).toISOString().slice(0, 10);
/** Kurie langelių stiliai rodo datą. */
function datuStiliai(x: string): Set<number> {
  const savi = new Map(zyma(x, 'numFmt').map((f) => [Number(savybe(f.a, 'numFmtId')), tekstas(savybe(f.a, 'formatCode') ?? '')]));
  const data = (id: number) => (id >= 14 && id <= 17) || id === 22 || /[ymd]/i.test((savi.get(id) ?? '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''));
  return new Set(zyma(zyma(x, 'cellXfs')[0]?.v ?? '', 'xf').flatMap((f, i) => (data(Number(savybe(f.a, 'numFmtId') ?? 0)) ? [i] : [])));
}

export async function skaitykXlsx(b: Uint8Array): Promise<string[][]> {
  const f = failai(b); const gauk = async (v: string) => (await f.get(v)?.()) ?? '';
  const knyga = await gauk('xl/workbook.xml'); const rysiai = await gauk('xl/_rels/workbook.xml.rels'); if (!knyga) throw new Error('ne knyga');
  // Pirmas matomas lapas.
  const lapas = zyma(knyga, 'sheet').find((s) => !/hidden/i.test(savybe(s.a, 'state') ?? '')); const id = lapas && /(?:^|\s)\w+:id="([^"]*)"/.exec(lapas.a)?.[1];
  const kelias = zyma(rysiai, 'Relationship').find((r) => savybe(r.a, 'Id') === id); const vieta = kelias && savybe(kelias.a, 'Target'); if (!vieta) throw new Error('nėra lapo');
  const x = await gauk(vieta.startsWith('/') ? vieta.slice(1) : `xl/${vieta}`); const bendri = zyma(await gauk('xl/sharedStrings.xml'), 'si').map((s) => gabalai(s.v)); const datos = datuStiliai(await gauk('xl/styles.xml')); const nuo1904 = /date1904="(1|true)"/.test(knyga);
  const eil: string[][] = [];
  for (const r of zyma(x, 'row')) {
    const e: string[] = [];
    for (const c of zyma(r.v, 'c')) {
      const s = stulpelis(savybe(c.a, 'r') ?? '') >= 0 ? stulpelis(savybe(c.a, 'r')!) : e.length; if (s > 200) continue; const t = savybe(c.a, 't'); const v = zyma(c.v, 'v')[0]?.v ?? '';
      const n = Number(v); e[s] = (t === 's' ? bendri[n] ?? '' : t === 'inlineStr' ? gabalai(c.v) : t === 'b' ? (v === '1' ? 'taip' : 'ne') : t === 'e' ? '' : t === 'str' ? tekstas(v) : v && datos.has(Number(savybe(c.a, 's') ?? -1)) && n > 0 && n < 2_958_466 ? isDienu(n, nuo1904) : v && Number.isFinite(n) ? String(Math.round(n * 1e6) / 1e6).replace('.', ',') : v).trim();
    }
    const nr = Number(savybe(r.a, 'r')) || eil.length + 1; if (nr > 5000) break; while (eil.length < nr - 1) eil.push([]); eil.push(Array.from(e, (y) => y ?? ''));
  }
  return eil;
}
