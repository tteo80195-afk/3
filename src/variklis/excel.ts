/**
 * .xlsx lapo skaitymas naršyklėje, be išorinių bibliotekų: .xlsx yra ZIP su XML failais.
 * Skaitome tik reikšmes. Formulės nevykdomos – imame „Excel“ jau išsaugotą rezultatą.
 */
import { zipFailai } from './zip';

export const arXlsx = (b: Uint8Array) => b[0] === 0x50 && b[1] === 0x4b && b[2] === 3 && b[3] === 4;
export const arSenasXls = (b: Uint8Array) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0;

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

/** Pirmas matomas lapas, kuriame `tinka` randa lentelę; jei tokio nėra – tiesiog pirmas matomas. */
export async function skaitykXlsx(b: Uint8Array, tinka: (eil: string[][]) => boolean = () => true): Promise<string[][]> {
  const f = zipFailai(b); const gauk = async (v: string) => new TextDecoder().decode(await f.get(v)?.());
  const knyga = await gauk('xl/workbook.xml'); const rysiai = await gauk('xl/_rels/workbook.xml.rels'); if (!knyga) throw new Error('ne knyga');
  const bendri = zyma(await gauk('xl/sharedStrings.xml'), 'si').map((s) => gabalai(s.v)); const datos = datuStiliai(await gauk('xl/styles.xml')); const nuo1904 = /date1904="(1|true)"/.test(knyga);
  let pirmas: string[][] | null = null;
  for (const lapas of zyma(knyga, 'sheet').filter((s) => !/hidden/i.test(savybe(s.a, 'state') ?? ''))) {
    const id = /(?:^|\s)\w+:id="([^"]*)"/.exec(lapas.a)?.[1]; const kelias = zyma(rysiai, 'Relationship').find((r) => savybe(r.a, 'Id') === id); const vieta = kelias && savybe(kelias.a, 'Target'); if (!vieta || /chartsheets/.test(vieta)) continue;
    const eil = lapoEilutes(await gauk(vieta.startsWith('/') ? vieta.slice(1) : `xl/${vieta}`), bendri, datos, nuo1904); if (tinka(eil)) return eil; pirmas ??= eil;
  }
  if (!pirmas) throw new Error('nėra lapo'); return pirmas;
}
function lapoEilutes(x: string, bendri: string[], datos: Set<number>, nuo1904: boolean): string[][] {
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
