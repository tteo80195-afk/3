import type { Menuo, Srautas } from './pinigai';
import { grafikas } from './kalendorius';
import type { Priemone } from '../tipai';
import { MENESIAI, MENESIAI_KADA } from './datos';

/** Viena priemonė laiko juostoje: jos srautas ir kalendoriaus mėnuo, kurį teikiama paraiška. */
export interface JuostosDalis { pav: string; pradzia: string; s: Srautas }
export interface Juosta {
  pirmas: string; menesiai: Menuo[];
  /** Didžiausia trūkstama suma, mėnesiai (nuo pirmo), kai ji pasiekiama, prasideda ir baigiasi trūkumas. */
  truksta: number; kada: number | null; nuo: number | null;
  /** Kiek mėnesių reikės skolintų pinigų: iki trūkumas baigiasi arba iki paskutinės išmokos. */
  tiltasMen: number;
  /** Kiek liks pabaigoje, gavus visas paramas. */
  pabaigoje: number; sumokesite: number; gausite: number;
}
const nr = (t: string) => Number(t.slice(0, 4)) * 12 + Number(t.slice(5, 7)) - 1;
export const menuo = (n: number) => `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}`;
export const pridekMenesiu = (t: string, n: number) => menuo(nr(t) + n);
export const menesioVardas = (t: string) => `${t.slice(0, 4)} m. ${MENESIAI[Number(t.slice(5, 7)) - 1]}`;
export const menesiKada = (t: string) => `${t.slice(0, 4)} m. ${MENESIAI_KADA[Number(t.slice(5, 7)) - 1]}`;
export const menesioTrumpai = (t: string) => ['saus', 'vas', 'kov', 'bal', 'geg', 'birž', 'liep', 'rgp', 'rgs', 'spal', 'lapk', 'gruo'][Number(t.slice(5, 7)) - 1]!;
/** Paraišką teiksite, kai prasidės priėmimas; jei jau galima ar data nežinoma – šį mėnesį. */
export const teikimoMenuo = (nuo: string | null, siandien: string) => (nuo && nuo > siandien ? nuo : siandien).slice(0, 7);

/**
 * Kai pirma perkama, žmogus renkasi pirkimo mėnesį. Numatytasis – toks, kad prašymą teiktų jau prasidėjus priėmimui,
 * bet ne praeityje. Srauto nulinis mėnuo yra mėnuo prieš pirkimą.
 */
export function planas(p: { nuo: string | null; iki: string | null }, pirmaPirk: boolean, darbaiMen: number, siandien: string, pasirinkta?: string, pagalPlana?: string): { menuo: string; srautoPradzia: string; teikimas: string; pavelavo: boolean; laukiaMen: number } {
  const dabar = siandien.slice(0, 7); const teikti = teikimoMenuo(p.nuo, siandien); const D = Math.max(1, Math.round(darbaiMen)) - 1; const siulomas = pirmaPirk ? [dabar, pagalPlana && pagalPlana <= teikti ? pridekMenesiu(pagalPlana, -D) : pagalPlana ?? pridekMenesiu(teikti, -D)].sort().at(-1)! : teikti;
  const m = pasirinkta && pasirinkta >= dabar ? pasirinkta : siulomas; const nupirkta = pridekMenesiu(m, D); const teikimas = pirmaPirk ? (nupirkta < teikti ? teikti : nupirkta) : m;
  return { menuo: m, srautoPradzia: pirmaPirk ? pridekMenesiu(m, -1) : m, teikimas, pavelavo: !!p.iki && teikimas > p.iki.slice(0, 7), laukiaMen: pirmaPirk ? nr(teikimas) - nr(nupirkta) : 0 };
}
/** Tas pats pirkimo mėnuo kaip plane; žmogus gali pasirinkti kitą (`pradzia` – 202703). */
export function priemonesPlanas(p: Priemone, siandien: string, mano: Record<string, number> = {}) {
  const pirma = p.tvarka === 'pirma_pirkti'; const x = mano.pradzia;
  return planas(p.terminas, pirma, mano.darbaiMen ?? 1, siandien, x ? `${Math.floor(x / 100)}-${String(x % 100).padStart(2, '0')}` : undefined, pirma ? grafikas(p, siandien).find((d) => d.id === 'pirkti')?.data.slice(0, 7) : undefined);
}

const apv = (n: number) => Math.round(n * 100) / 100;
/** Kelių priemonių pinigai vienoje kalendoriaus juostoje. Savi pinigai bendri visoms. */
export function juosta(dalys: JuostosDalis[], savi: number): Juosta | null {
  if (!dalys.length) return null;
  const d = dalys.map((x) => ({ ...x, n: nr(x.pradzia), nulis: x.s.menesiai[0]!.likutis }));
  // Tuščių mėnesių pradžioje nerodome.
  const nuo0 = Math.min(...d.map((x) => x.n + Math.max(0, x.s.menesiai.findIndex((m) => m.ivykiai.length || m.islaidos || m.iplaukos)))); const iki0 = Math.max(...d.map((x) => x.n + x.s.menesiai.length - 1));
  const menesiai: Menuo[] = [];
  for (let n = nuo0; n <= iki0; n++) {
    const m: Menuo = { men: n - nuo0, islaidos: 0, iplaukos: 0, likutis: savi, dugnas: savi, ivykiai: [] };
    for (const x of d) {
      const i = n - x.n; if (i < 0) continue; const e = x.s.menesiai[i]; const g = e ?? x.s.menesiai.at(-1)!;
      m.likutis += g.likutis - x.nulis; m.dugnas += (e ? e.dugnas : g.likutis) - x.nulis; if (!e) continue;
      m.islaidos += e.islaidos; m.iplaukos += e.iplaukos; if (e.ivykiai.length) m.ivykiai.push(d.length > 1 ? `${x.pav}: ${e.ivykiai.map((t) => t.charAt(0).toLowerCase() + t.slice(1)).join(', ')}` : e.ivykiai.join('. '));
    }
    menesiai.push({ ...m, islaidos: apv(m.islaidos), iplaukos: apv(m.iplaukos), likutis: apv(m.likutis), dugnas: apv(m.dugnas) });
  }
  const min = menesiai.reduce((a, b) => (b.dugnas < a.dugnas ? b : a)); const truksta = apv(Math.max(0, -min.dugnas)); const neig = menesiai.filter((x) => x.dugnas < -0.005).map((x) => x.men); const ismoka = Math.max(0, ...menesiai.filter((x) => x.iplaukos).map((x) => x.men)); const lieka = menesiai.at(-1)!.likutis;
  return { pirmas: menuo(nuo0), menesiai, truksta, kada: truksta ? min.men : null, nuo: neig[0] ?? null, tiltasMen: neig.length ? Math.max(1, (lieka < 0 ? ismoka : neig.at(-1)!) - neig[0]! + 1) : 0, pabaigoje: lieka, sumokesite: apv(menesiai.reduce((s, x) => s + x.islaidos, 0)), gausite: apv(menesiai.reduce((s, x) => s + x.iplaukos, 0)) };
}
/** Paprastos palūkanos už pasiskolintą sumą: pagrindinė dalis grąžinama gale. */
export const tiltoKaina = (suma: number, procentai: number, men: number) => apv(suma * procentai / 100 * men / 12);
