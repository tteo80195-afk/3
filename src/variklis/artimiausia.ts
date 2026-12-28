import type { Priemone, Profilis, Salyga, Skaicius } from '../tipai';
import { dataZodziais, menesius } from './datos';
import { beTasko, eurai, sujungti } from './formatai';
import { klausimas } from './klausimai';
import { grazinama } from './pinigai';
import { nepatikrinta } from './schema';
import { beSav, type SalygosIsvada, type Vertinimas } from './vertink';

/**
 * Kai niekas netinka: kuri priemonė arčiausiai ir ką dėl jos daryti.
 * Kiekviena netenkinama sąlyga turi „kainą“ – kiek sunku ją pakeisti. Infinity – pakeisti neįmanoma (pvz., amžius).
 */
export interface Artima { p: Priemone; kaina: number; truksta: { salyga: string; zingsnis: string }[]; atitinka: number; isViso: number; uzdaryta: boolean; kitasTikslas: boolean }

const nuo = (s: Skaicius | null | undefined) => (s === null || s === undefined ? null : typeof s === 'number' ? s : s.nuo);
function pridekMenesiu(data: string, n: number): string {
  const [m, men] = data.split('-').map(Number) as [number, number]; const viso = m * 12 + men - 1 + n;
  return `${Math.floor(viso / 12)}-${String(viso % 12 + 1).padStart(2, '0')}-01`;
}
/** „2027 m. balandžio“ – be dienos. */
const menuo = (d: string) => dataZodziais(d).replace(/\s\d+\s*d\.$/u, '');
const FORMU_KILM: Record<string, string> = { individuali_veikla: 'individuali veikla', verslo_liudijimas: 'verslo liudijimas', mb: 'MB', uab: 'UAB', ii: 'IĮ', kooperatyvas: 'kooperatyvas', asociacija: 'asociacija', bendruomene: 'bendruomenė', vsi: 'VšĮ', ukininkas: 'ūkininko ūkis', gyventojas: 'gyventojas' };
const reiksmes = (s: Salyga) => [s.reiksme].flat() as string[];

export function kliutis(i: SalygosIsvada, pr: Profilis, siandien: string): { kaina: number; zingsnis: string } {
  const s = i.salyga; const r = s.reiksme; const naujokas = pr.formos?.length === 1 && pr.formos[0] === 'gyventojas';
  switch (s.laukas) {
    case 'skolos': return { kaina: 1, zingsnis: 'Sumokėkite skolą VMI ir „Sodrai“. Jei mokate dalimis, paklauskite skelbėjo, ar užtenka sutarties dėl mokėjimo dalimis.' };
    case 'uzt_registruotas': return { kaina: 1, zingsnis: r ? 'Užsiregistruokite Užimtumo tarnyboje – tai daroma internetu.' : 'Tinka tik neregistruotiems Užimtumo tarnyboje.' };
    case 'formos': {
      const galimos = sujungti(reiksmes(s).filter((x) => x !== 'gyventojas').map((x) => FORMU_KILM[x] ?? x), 'arba');
      // Vien dėl paramos įmonės niekas nekeičia, o ūkininko ūkio MB neįsteigs: tai ne „artima“.
      return naujokas ? { kaina: 1.5, zingsnis: `Įregistruokite veiklą. Tinka: ${galimos}.` } : { kaina: 8, zingsnis: `Paraišką turi teikti ${galimos}. Dėl paramos formos nekeiskite – pirma paklauskite buhalterio arba ieškokite partnerio.` };
    }
    case 'veiklos_men': {
      if (s.op !== 'ne_maziau' || typeof r !== 'number') return { kaina: Infinity, zingsnis: 'Skirta tik naujesnei veiklai.' };
      const n = r - (nuo(pr.veiklos_men) ?? 0);
      return { kaina: (naujokas ? 2 : 1) + n / 6, zingsnis: naujokas ? `Įregistruokite veiklą ir dirbkite ${menesius(r)} – anksčiausiai ${menuo(pridekMenesiu(siandien, r))} mėnesį atitiksite.` : `Palaukite dar ${menesius(n)}: atitiksite apie ${menuo(pridekMenesiu(siandien, n))} mėnesį.` };
    }
    case 'apyvarta': {
      if (s.op !== 'ne_maziau' || typeof r !== 'number') return { kaina: Infinity, zingsnis: 'Skirta mažesnių pajamų verslui.' };
      const turi = nuo(pr.apyvarta) ?? 0;
      return { kaina: 2 + Math.min(4, turi > 0 ? r / turi : 4), zingsnis: `Metų pajamų trūksta apie ${eurai(r - turi)}.` };
    }
    case 'darbuotojai': {
      if (s.op !== 'ne_maziau' || typeof r !== 'number') return { kaina: Infinity, zingsnis: 'Skirta mažesnei įmonei.' };
      return { kaina: 3 + r - (nuo(pr.darbuotojai) ?? 0), zingsnis: `Darbuotojų trūksta: ${r - (nuo(pr.darbuotojai) ?? 0)}.` };
    }
    case 'nuosavos_lesos': return { kaina: 3, zingsnis: 'Pasirūpinkite savo dalimi: santaupos, paskola arba mažesnis projektas.' };
    case 'sektorius': return { kaina: 8, zingsnis: `Skirta kitai sričiai: ${sujungti(reiksmes(s).map((x) => (klausimas('sektorius').variantai.find((v) => v.reiksme === x)?.tekstas ?? x).split(',')[0]!.toLowerCase()), 'arba')}.` };
    case 'kaimo_vietove': return { kaina: 8, zingsnis: r ? 'Veikla turėtų vykti kaimo vietovėje.' : 'Veikla turėtų vykti mieste.' };
    case 'savivaldybe': return { kaina: 9, zingsnis: `Galioja tik ${beSav(String(reiksmes(s)[0]))} savivaldybėje. Vien dėl paramos keltis neverta.` };
    case 'regionas': return { kaina: 9, zingsnis: r === 'vvl' ? 'Veikla turėtų vykti ne Vilniaus apskrityje.' : 'Veikla turėtų vykti Vilniaus apskrityje.' };
    case 'amzius': return { kaina: Infinity, zingsnis: 'Amžiaus riba netinka.' };
    default: return { kaina: 6, zingsnis: `${beTasko(s.tekstas)}.` };
  }
}

/** Brangiau – jau ne „artima“: reikėtų keisti vietą ar sritį. */
export const DAR_ARTIMA = 8;

/** Artimiausios pirma, lygias palieka gauta tvarka (vertingesnės pirma). Tik patikrintos, be neįmanomų; uždarytos – jei visa kita tinka ar beveik tinka. */
export function artimiausios(eil: { p: Priemone; v: Vertinimas }[], pr: Profilis, siandien: string): Artima[] {
  const r: Artima[] = [];
  for (const { p, v } of eil) {
    if (nepatikrinta(p) || p.tipas === 'paslauga' || p.reikia_pirma || v.neaisku.length || (v.verdiktas === 'gali_dabar' || v.verdiktas === 'ruoskis') && v.tikslasSutampa !== false) continue;
    const k = v.netinkaDel.map((i) => ({ salyga: i.salyga.tekstas, ...kliutis(i, pr, siandien) }));
    // Uždarytas kvietimas gali kartotis kitais metais, bet tai ne nuo žmogaus priklauso.
    const uzdaryta = p.statusas === 'uzdarytas' || p.statusas === 'sustabdytas' || (p.terminas.iki !== null && p.terminas.iki < siandien);
    const kitasTikslas = v.tikslasSutampa === false;
    const kaina = k.reduce((s, x) => s + x.kaina, 0) + (uzdaryta ? 2.5 : 0) + (kitasTikslas ? 5 : 0) + (p.tipas === 'garantija' ? 4 : grazinama(p) ? 1 : 0);
    if (!Number.isFinite(kaina)) continue;
    const kietos = v.isvados.filter((i) => i.salyga.jei_ne === 'netinka');
    r.push({ p, kaina, truksta: k.map(({ salyga, zingsnis }) => ({ salyga, zingsnis })), atitinka: kietos.length - k.length, isViso: kietos.length, uzdaryta, kitasTikslas });
  }
  return r.sort((a, b) => a.kaina - b.kaina);
}
