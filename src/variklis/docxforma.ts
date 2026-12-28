import { rasykZip, zipFailai } from './zip';

/**
 * Pildo tikrą savivaldybės .docx formą: jos tekstas, lentelės ir išdėstymas lieka tokie, kokius paskelbė savivaldybė,
 * įrašome tik atsakymus. Vieta nurodoma eilės numeriais, o šalia – formos tekstas, kuris ten turi būti:
 * jei savivaldybė formą pakeis, pildymas sustos su klaida, o ne įrašys ne ten.
 */
export interface Vieta { /** Kelinta pastraipa ar lentelė dokumente. */ b: number; e?: number; l?: number; /** Kelinta pastraipa langelyje. */ p?: number }
export type Irasas = { v: Vieta; tekstas: string; /** Vietoj esamo teksto (pavyzdžio, brūkšnelių). */ vietoj?: boolean; /** Tuščio langelio šriftas formoje kitoks: rašome šio langelio šriftu. */ kaip?: Vieta } | { v: Vieta; pazymek: true };
export interface Zenklas { v: Vieta; yra: string }

interface Mazgas { z: string; a: number; va: number; vg: number; g: number; vaikai: Mazgas[] }
/** Paprastas XML medis su vietomis tekste – tiek, kiek reikia .docx pastraipoms ir lentelėms. */
export function medis(x: string): Mazgas {
  const saknis: Mazgas = { z: '', a: 0, va: 0, vg: x.length, g: x.length, vaikai: [] }; const kr = [saknis];
  for (const m of x.matchAll(/<(\/?)([\w:]+)((?:\s[^<>]*?)?)(\/?)>/g)) {
    const a = m.index!; const g = a + m[0].length;
    if (m[1]) { const y = kr.pop()!; if (y.z !== m[2]) throw new Error('netvarkingas XML'); y.vg = a; y.g = g; continue; }
    const y: Mazgas = { z: m[2]!, a, va: g, vg: g, g, vaikai: [] }; kr.at(-1)!.vaikai.push(y); if (!m[4]) kr.push(y);
  }
  if (kr.length !== 1) throw new Error('netvarkingas XML'); return saknis;
}
const vaikai = (m: Mazgas, z: string) => m.vaikai.filter((v) => v.z === z);
const visi = (m: Mazgas, z: string): Mazgas[] => m.vaikai.flatMap((v) => (v.z === z ? [v] : visi(v, z)));
const saugus = (t: string) => t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const atgal = (t: string) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
export const tekstasIs = (x: string, m: Mazgas) => visi(m, 'w:t').map((t) => atgal(x.slice(t.va, t.vg))).join('').replace(/\s+/g, ' ').trim();

function rask(kunas: Mazgas, v: Vieta): Mazgas {
  const blokai = kunas.vaikai.filter((y) => y.z === 'w:p' || y.z === 'w:tbl'); let m = blokai[v.b]; const nera = () => new Error(`formoje nėra vietos ${JSON.stringify(v)}`);
  if (!m) throw nera(); if (v.e === undefined) return m;
  m = vaikai(m, 'w:tr')[v.e]; if (!m) throw nera(); m = vaikai(m, 'w:tc')[v.l ?? 0]; if (!m) throw nera(); return m;
}
const pastraipa = (m: Mazgas, nr: number) => { const p = m.z === 'w:p' ? m : vaikai(m, 'w:p')[nr]; if (!p) throw new Error('langelyje nėra pastraipos'); return p; };

export function pildykXml(x: string, irasai: Irasas[], zenklai: Zenklas[]): string {
  const kunas = visi(medis(x), 'w:body')[0]; if (!kunas) throw new Error('ne .docx');
  for (const z of zenklai) { const t = tekstasIs(x, rask(kunas, z.v)); if (!t.includes(z.yra)) throw new Error(`forma pasikeitė: vietoj „${z.yra}“ rasta „${t.slice(0, 60)}“`); }
  const keitimai: { a: number; g: number; t: string }[] = [];
  for (const i of irasai) {
    const m = rask(kunas, i.v);
    if ('pazymek' in i) { const c = visi(m, 'w:checkBox')[0]; if (!c) throw new Error('nėra žymimojo langelio'); const d = visi(c, 'w:default')[0]; keitimai.push({ a: d ? d.g : c.vg, g: d ? d.g : c.vg, t: '<w:checked/>' }); continue; }
    const p = pastraipa(m, i.v.p ?? 0);
    // Tuščias atsakymas pavyzdžio vietoje: savivaldybės pavyzdį ištriname, kad neliktų žmogaus prašyme.
    if (!i.tekstas.trim()) { const pirmas = i.vietoj && p.vaikai.find((y) => y.z !== 'w:pPr'); if (pirmas) keitimai.push({ a: pirmas.a, g: p.vg, t: '' }); continue; }
    const ppr = vaikai(p, 'w:pPr')[0]; const r0 = vaikai(i.kaip ? pastraipa(rask(kunas, i.kaip), i.kaip.p ?? 0) : p, 'w:r').find((r) => vaikai(r, 'w:t').length); const rpr = (r0 && vaikai(r0, 'w:rPr')[0]) ?? (ppr && vaikai(ppr, 'w:rPr')[0]);
    // Šriftas ir dydis – formos; pavyzdžio kursyvo ir „(data)“ pakėlimo neperimame.
    const stilius = rpr ? x.slice(rpr.va, rpr.vg).replace(/<w:(vertAlign|i|iCs|ins|del|lang)\b[^>]*\/>/g, '') : '';
    const [r, ...kitos] = i.tekstas.trim().split(/\r?\n/).map((t) => `<w:r>${stilius ? `<w:rPr>${stilius}</w:rPr>` : ''}${t.split('\t').map((y) => (y ? `<w:t xml:space="preserve">${saugus(y)}</w:t>` : '')).join('<w:tab/>')}</w:r>`) as [string, ...string[]];
    // Kiekviena eilutė – atskira pastraipa: su <w:br/> abipus lygiuotas tekstas išsitempia per visą plotį.
    if (kitos.length) keitimai.push({ a: p.g, g: p.g, t: kitos.map((k) => `<w:p>${ppr ? x.slice(ppr.a, ppr.g) : ''}${k}</w:p>`).join('') });
    if (p.va === p.g) { keitimai.push({ a: p.a, g: p.g, t: `<w:p>${r}</w:p>` }); continue; } // <w:p/>
    if (i.vietoj) { const pirmas = p.vaikai.find((y) => y.z !== 'w:pPr'); keitimai.push({ a: pirmas?.a ?? p.vg, g: p.vg, t: r }); } else keitimai.push({ a: p.vg, g: p.vg, t: r });
  }
  return keitimai.sort((a, b) => b.a - a.a).reduce((t, k) => t.slice(0, k.a) + k.t + t.slice(k.g), x);
}

const KUNAS = 'word/document.xml';
export async function pildykDocx(b: Uint8Array, irasai: Irasas[], zenklai: Zenklas[]): Promise<Uint8Array> {
  const f = zipFailai(b); if (!f.has(KUNAS)) throw new Error('ne .docx'); const visi: [string, Uint8Array][] = [];
  for (const [v, gauk] of f) { const d = await gauk(); visi.push([v, v === KUNAS ? new TextEncoder().encode(pildykXml(new TextDecoder().decode(d), irasai, zenklai)) : d]); }
  return rasykZip(visi);
}
