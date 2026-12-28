import { medis } from './docxforma';

/**
 * Formos vaizdas ekrane iš paties .docx: tos pačios pastraipos ir lentelės, tik be puslapių. Skirtas pasižiūrėti prieš atsisiunčiant.
 * Mūsų įrašyti atsakymai apgaubti ženklais iš privačios srities, kad ekrane juos paryškintume; į patį failą šie ženklai nepatenka.
 */
export const NUO = '\ue000'; export const IKI = '\ue001';
type Mazgas = ReturnType<typeof medis>;
export interface Dalis { t: string; musu: boolean }
export interface Pastraipa { rusis: 'p'; dalys: Dalis[]; centre: boolean; stora: boolean }
export interface Lentele { rusis: 'l'; eilutes: { plotis: number; blokai: Blokas[] }[][] }
export type Blokas = Pastraipa | Lentele;

const vaikas = (m: Mazgas, ...z: string[]): Mazgas | undefined => z.reduce<Mazgas | undefined>((y, v) => y?.vaikai.find((q) => q.z === v), m);
const atgal = (t: string) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const zyme = (x: string, m: Mazgas | undefined) => (m ? x.slice(m.a, m.va) : '');

function tekstas(x: string, m: Mazgas): string {
  if (m.z === 'w:t') return atgal(x.slice(m.va, m.vg)); if (m.z === 'w:tab') return ' '; if (m.z === 'w:br') return '\n';
  if (m.z === 'w:checkBox') return m.vaikai.some((v) => v.z === 'w:checked' && !/w:val="(0|false)"/.test(zyme(x, v))) ? `${NUO}☒${IKI} ` : '☐ ';
  // Piešiniai, brauktinės pataisos ir laukų kodai žmogui nerodomi.
  if (['w:pPr', 'w:rPr', 'w:instrText', 'w:drawing', 'w:pict', 'w:object', 'w:del', 'mc:AlternateContent'].includes(m.z)) return '';
  return m.vaikai.map((v) => tekstas(x, v)).join('');
}
function pastraipa(x: string, m: Mazgas): Pastraipa {
  const t = tekstas(x, m).replace(/_{12,}/g, '____________'); const runai = m.vaikai.filter((v) => v.z === 'w:r' && tekstas(x, v).trim());
  const dalys = t.split(NUO).flatMap((d, i): Dalis[] => { if (!i) return [{ t: d, musu: false }]; const [musu, ...kita] = d.split(IKI); return [{ t: musu!, musu: true }, { t: kita.join(''), musu: false }]; }).filter((d) => d.t);
  return { rusis: 'p', dalys, centre: /"center"/.test(zyme(x, vaikas(m, 'w:pPr', 'w:jc'))), stora: runai.length > 0 && runai.every((r) => { const b = vaikas(r, 'w:rPr', 'w:b'); return !!b && !/"(0|false)"/.test(zyme(x, b)); }) };
}
function blokai(x: string, m: Mazgas): Blokas[] {
  return m.vaikai.flatMap((v): Blokas[] => {
    if (v.z === 'w:p') { const p = pastraipa(x, v); return p.dalys.some((d) => d.t.trim()) ? [p] : []; }
    if (v.z === 'w:tbl') return [{ rusis: 'l', eilutes: v.vaikai.filter((e) => e.z === 'w:tr').map((e) => e.vaikai.filter((l) => l.z === 'w:tc').map((l) => ({ plotis: Number(/w:val="(\d+)"/.exec(zyme(x, vaikas(l, 'w:tcPr', 'w:gridSpan')))?.[1] ?? 1), blokai: blokai(x, l) }))) }];
    return v.z === 'w:sdt' ? blokai(x, vaikas(v, 'w:sdtContent') ?? v) : [];
  });
}
export function docxVaizdas(xml: string): Blokas[] { const k = vaikas(medis(xml), 'w:document', 'w:body'); return k ? blokai(xml, k) : []; }
