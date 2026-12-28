import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { importuok } from '../src/variklis/klientai';
import { visiKlientai } from '../src/variklis/pasiulymai';
import { PAVYZDINES_FORMOS, PAVYZDINIAI, pavyzdziuLentele } from '../src/variklis/pavyzdys';
import { FORMOS, formaPagal, formosIrasai, patikraForma } from '../src/variklis/formos';
import { pildykXml } from '../src/variklis/docxforma';
import { docxVaizdas, IKI, NUO, type Blokas } from '../src/variklis/docxvaizdas';
import { zipFailai } from '../src/variklis/zip';

const skaityk = (f: string) => readFileSync(new URL(`../data/${f}`, import.meta.url));
const s = visiKlientai(importuok(pavyzdziuLentele(skaityk('klientai-pavyzdys.csv').toString()), '2026-12-28').klientai, '2026-12-28');
test('dešimt klientų, vardai rodo, kad pavyzdys, dalis be pasiūlymo', () => {
  expect(s).toHaveLength(PAVYZDINIAI.length); expect(s.every((x) => x.k.vardas.startsWith('Pvz. '))).toBe(true); expect(s.filter((x) => !x.siulyti.length).length).toBeGreaterThanOrEqual(2);
});
test('pavyzdinės formos: programa siūloma tam klientui, nieko netrūksta, išgalvoti duomenys akivaizdūs', () => {
  for (const [id, { klientas, imone, r }] of Object.entries(PAVYZDINES_FORMOS)) {
    const k = s.find((x) => x.k.vardas.startsWith(`Pvz. ${klientas} `))!; expect(k.siulyti.map((p) => p.e.p.id)).toContain(id);
    expect(patikraForma(formaPagal(id)!, r, imone).filter((t) => t.svarbu)).toEqual([]);
    expect(r.t.vardas).toContain('PAVYZDYS'); expect(r.t.pastas).toMatch(/@example\.lt$/); expect(r.t.kodas ?? '0').toMatch(/^0+$/);
  }
});
test('formos vaizdas: savivaldybės tekstas, mūsų įrašai pažymėti, langeliai matomi', async () => {
  const f = formaPagal('svv-vilniaus-r')!; const { r, imone } = PAVYZDINES_FORMOS['svv-vilniaus-r']!; const xml = new TextDecoder().decode(await zipFailai(new Uint8Array(skaityk('formos/vilniaus-r.docx'))).get('word/document.xml')!());
  const visas = pildykXml(xml, formosIrasai(f, r, imone, '2026-12-28').map((i) => ('tekstas' in i ? { ...i, tekstas: NUO + i.tekstas + IKI } : i)), f.zenklai);
  const dalys = (b: Blokas[]): { t: string; musu: boolean }[] => b.flatMap((x) => (x.rusis === 'p' ? x.dalys : x.eilutes.flat().flatMap((l) => dalys(l.blokai)))); const d = dalys(docxVaizdas(visas));
  expect(d.filter((x) => x.musu).map((x) => x.t)).toEqual(expect.arrayContaining(['PAVYZDYS, UAB „Išgalvoti metalo gaminiai“', '000000000', 'X'])); expect(d.filter((x) => !x.musu).map((x) => x.t).join(' ')).toContain('Pareiškėjo pavadinimas'); expect(d.some((x) => /[\ue000\ue001]/.test(x.t))).toBe(false);
});
test('kiekvieną savivaldybės formą galima parodyti ekrane', async () => {
  for (const f of FORMOS) { const xml = new TextDecoder().decode(await zipFailai(new Uint8Array(skaityk(`formos/${f.failas}.docx`))).get('word/document.xml')!()); const t = JSON.stringify(docxVaizdas(xml)); expect(t.length, f.priemone).toBeGreaterThan(2000); for (const z of f.zenklai) expect(t.replace(/\s+/g, ' '), `${f.priemone}: ${z.yra}`).toContain(z.yra.split(' ')[0]!); }
});
