import zali from 'virtual:priemones';
import type { Priemone, Profilis } from './tipai';
import { ikelk, nepatikrinta } from './variklis/schema';
import { vertink, type Vertinimas } from './variklis/vertink';
import { papildyk } from './variklis/klausimai';
import { atsargiai } from './variklis/formatai';
import { darboValandos, tikimybe, type Aplinkybes, type Tikimybe, type Valandos } from './variklis/ivertis';
import { duodaPinigu, grazinama, skaiciuokPriemone, type Parama, type Srautas } from './variklis/pinigai';
import { dienuSkirtumas } from './variklis/vertink';
import type { Bukle } from './saugykla';

export const PRIEMONES = ikelk(zali);
export const DEMO = PRIEMONES.some((p) => p.demo);

export type Grupe = 'gali_dabar' | 'ruoskis' | 'patikslink' | 'kitam_tikslui' | 'laukti' | 'nepatikrinta' | 'netinka';

export interface Eilute {
  p: Priemone;
  v: Vertinimas;
  grupe: Grupe;
  parama: Parama | null;
  srautas: Srautas | null;
  aplinkybes: Aplinkybes;
  tikimybe: Tikimybe | null;
  valandos: Valandos;
  perDidele: boolean;
}

const virsutine = (s: Profilis['apyvarta']): number | null => (s === null || s === undefined ? null : typeof s === 'number' ? s : s.iki);

export function eilute(p: Priemone, b: Bukle, siandien: string): Eilute {
  const profilis: Profilis = papildyk(b.atsakymai);
  const v = vertink(profilis, p, siandien);
  const grupe: Grupe = v.verdiktas === 'netinka' ? 'netinka' : nepatikrinta(p) ? 'nepatikrinta' : v.verdiktas === 'laukti' ? 'laukti' : v.tikslasSutampa === false ? 'kitam_tikslui' : v.verdiktas;
  const { parama, srautas, savi } = duodaPinigu(p) ? skaiciuokPriemone(p, b.projektoSuma ?? 0, atsargiai(profilis.nuosavos_lesos), b.skaiciuokles[p.id]) : { parama: null, srautas: null, savi: undefined };
  const aplinkybes: Aplinkybes = { patirtis: b.patirtis, turimi: new Set(b.turimiDokumentai), trukstaPinigu: savi !== undefined && !!srautas && srautas.truksta > 0 };
  return { p, v, grupe, parama, srautas, aplinkybes, tikimybe: grupe === 'nepatikrinta' ? null : tikimybe(p, v, profilis, aplinkybes), valandos: darboValandos(p, profilis, aplinkybes), perDidele: perDidele(p, virsutine(profilis.apyvarta)) };
}

/** Kiek siaurai skirta: tenkinamos kietos sąlygos be formos ir be „visos sritys, išskyrus vieną“. Kuo siauriau, tuo mažiau konkurentų. */
export const skirtaBendra = (e: Eilute) => e.v.isvados.filter((i) => i.salyga.jei_ne === 'netinka' && i.rezultatas === 'TAIP' && !['formos', 'skolos', 'darbuotojai'].includes(i.salyga.laukas)
  && !(Array.isArray(i.salyga.reiksme) && i.salyga.reiksme.length > 6)).length;
/** Suma, kuri kelis kartus viršija žmogaus metų pajamas, popieriuje tinka, bet praktiškai neįveikiama. */
export function perDidele(p: Priemone, pajamos: number | null): boolean {
  if (pajamos === null) return false;
  if (p.suma.min !== null && p.suma.min > pajamos) return true;
  return p.tipas === 'dotacija' && (p.suma.max ?? 0) > 5 * pajamos;
}
/** Realiausia pirma: patikrintos sąlygos, be įspėjimų, negrąžinama, siaurai skirta tokiems žmonėms, įveikiamo dydžio, mažiau darbo. */
export function realumas(e: Eilute): number {
  const t = e.tikimybe ? (e.tikimybe.nuo + e.tikimybe.iki) / 2 : 0;
  return t - (grazinama(e.p) ? 20 : 0) - (e.p.patikimumas === 'dalinai' ? 5 : 0) - (e.p.tipas === 'paslauga' ? 50 : e.p.tipas === 'garantija' ? 15 : 0) - Math.min(15, e.valandos.iki / 4)
    + Math.min(15, skirtaBendra(e) * 5) - (e.perDidele ? 25 : 0);
}
/** Tiek dienų iki termino dotacijos paraiškai nuo nulio praktiškai nebeužtenka. */
export const NEBESPESITE = 7;
export const nebespes = (e: Eilute) => e.v.likoDienu !== null && e.v.likoDienu < NEBESPESITE && e.v.verdiktas === 'gali_dabar' && (e.p.tipas === 'dotacija' || e.p.tipas === 'subsidija');

/**
 * Viena svarbiausia galimybė. Pirmenybė – pinigams, kurių grąžinti nereikia: suma (ne didesnė nei penkerių metų pajamos)
 * × tikimybė × kiek žmogaus tikslų dengia × kiek siaurai skirta. Jei tokių nėra – realiausia paskola, tik tada paslauga.
 */
export function svarbiausia(eil: Eilute[], b: Pick<Bukle, 'atsakymai' | 'projektoSuma'>): Eilute | null {
  const tinka = eil.filter((e) => (e.grupe === 'gali_dabar' || e.grupe === 'ruoskis') && !nebespes(e));
  const tikslai = b.atsakymai.tikslai ?? []; const pajamos = virsutine(papildyk(b.atsakymai).apyvarta);
  const nauda = (e: Eilute) => {
    const riba = Math.min(e.p.suma.max ?? 1000, e.parama?.parama ?? Infinity, b.projektoSuma ?? Infinity, Math.max(5000, 5 * (pajamos ?? 1000)));
    const dalis = tikslai.length ? tikslai.filter((t) => e.p.tikslai.includes(t)).length / tikslai.length : 1;
    return riba * dalis ** 0.75 * (e.tikimybe ? (e.tikimybe.nuo + e.tikimybe.iki) / 2 : 1) * (1 + skirtaBendra(e) * 0.5) * (e.p.intensyvumas.max === null ? 1 : 1.2) * (e.perDidele ? 0.2 : 1);
  };
  const negrazinami = tinka.filter((e) => duodaPinigu(e.p) && !grazinama(e.p) && e.p.tipas !== 'investicija').sort((x, y) => nauda(y) - nauda(x));
  return negrazinami[0] ?? tinka.find((e) => duodaPinigu(e.p)) ?? tinka[0] ?? null;
}
export function eilutes(b: Bukle, siandien: string, priemones = PRIEMONES): Eilute[] {
  return priemones.map((p) => eilute(p, b, siandien)).sort((x, y) => realumas(y) - realumas(x) || x.p.pavadinimas.localeCompare(y.p.pavadinimas, 'lt'));
}

/** Kiek dienų praėjo nuo patikrinimo; po 30 d. prašome pasitikrinti. */
export const SENA_PO = 30;
export const patikrintaPries = (p: Priemone, siandien: string) => (p.patikrinta ? dienuSkirtumas(p.patikrinta, siandien) : null);
