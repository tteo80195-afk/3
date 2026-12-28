import zali from 'virtual:priemones';
import type { Priemone, Profilis } from './tipai';
import { ikelk, nepatikrinta } from './variklis/schema';
import { vertink, type Vertinimas } from './variklis/vertink';
import { papildyk } from './variklis/klausimai';
import { atsargiai } from './variklis/formatai';
import { darboValandos, sansai, vietine, type Aplinkybes, type Sansai, type Valandos } from './variklis/ivertis';
import { duodaPinigu, skaiciuokPriemone, type Parama, type Srautas } from './variklis/pinigai';
import { dienuSkirtumas } from './variklis/vertink';
import type { Bukle } from './saugykla';

/** „3 000 €“ ir „50 %“ eilutės gale neskaidomi. */
const nelauzyk = (x: unknown): unknown => JSON.parse(JSON.stringify(x).replace(/(\d) (?=\d{3}(?!\d)|[€%])/g, '$1\u00a0'));
export const PRIEMONES = ikelk(nelauzyk(zali));
export const DEMO = PRIEMONES.some((p) => p.demo);

export type Grupe = 'gali_dabar' | 'ruoskis' | 'patikslink' | 'kitam_tikslui' | 'pirma_kita' | 'laukti' | 'nepatikrinta' | 'netinka';

export interface Eilute {
  p: Priemone;
  v: Vertinimas;
  grupe: Grupe;
  parama: Parama | null;
  srautas: Srautas | null;
  aplinkybes: Aplinkybes;
  sansai: Sansai | null;
  valandos: Valandos;
  perDidele: boolean;
}

const virsutine = (s: Profilis['apyvarta']): number | null => (s === null || s === undefined ? null : typeof s === 'number' ? s : s.iki);

export function eilute(p: Priemone, b: Bukle, siandien: string): Eilute {
  const profilis: Profilis = papildyk(b.atsakymai);
  const v = vertink(profilis, p, siandien);
  const grupe: Grupe = v.verdiktas === 'netinka' ? 'netinka' : nepatikrinta(p) ? 'nepatikrinta' : v.verdiktas === 'laukti' ? 'laukti' : v.tikslasSutampa === false ? 'kitam_tikslui' : p.reikia_pirma ? 'pirma_kita' : v.verdiktas;
  const { parama, srautas, savi } = duodaPinigu(p) ? skaiciuokPriemone(p, b.projektoSuma ?? 0, atsargiai(profilis.nuosavos_lesos), b.skaiciuokles[p.id]) : { parama: null, srautas: null, savi: undefined };
  const aplinkybes: Aplinkybes = { patirtis: b.patirtis, turimi: new Set(b.turimiDokumentai), trukstaPinigu: savi !== undefined && !!srautas && srautas.truksta > 0 };
  return { p, v, grupe, parama, srautas, aplinkybes, sansai: grupe === 'nepatikrinta' ? null : sansai(p, v, profilis, aplinkybes), valandos: darboValandos(p, profilis, aplinkybes), perDidele: perDidele(p, virsutine(profilis.apyvarta)) };
}

/** Kiek siaurai skirta: tenkinamos kietos sąlygos be formos ir be „visos sritys, išskyrus vieną“. Kuo siauriau, tuo mažiau konkurentų. */
export const skirtaBendra = (e: Eilute) => e.v.isvados.filter((i) => i.salyga.jei_ne === 'netinka' && i.rezultatas === 'TAIP' && !['formos', 'skolos', 'darbuotojai'].includes(i.salyga.laukas)
  && !(Array.isArray(i.salyga.reiksme) && i.salyga.reiksme.length > 6)).length;
/** Suma, kuri kelis kartus viršija žmogaus metų pajamas, popieriuje tinka, bet praktiškai neįveikiama. */
export function perDidele(p: Priemone, pajamos: number | null): boolean {
  if (!pajamos) return false; // dar neprasidėjusiai veiklai lyginti nėra su kuo
  if (p.suma.min !== null && p.suma.min > pajamos) return true;
  return p.tipas === 'dotacija' && (p.suma.max ?? 0) > 10 * pajamos;
}
/** Tiek dienų iki termino dotacijos paraiškai nuo nulio praktiškai nebeužtenka. */
export const NEBESPESITE = 7;
export const nebespes = (e: Eilute) => e.v.likoDienu !== null && e.v.likoDienu < NEBESPESITE && e.v.verdiktas === 'gali_dabar' && (e.p.tipas === 'dotacija' || e.p.tipas === 'subsidija');

/** Pakopos: 0 – pinigai, kurių grąžinti nereikia, 1 – paskolos ir investicijos, 2 – garantijos, 3 – paslaugos. */
export const pakopa = (p: Priemone) => ({ dotacija: 0, subsidija: 0, ismoka: 0, paskola: 1, investicija: 1, garantija: 2, paslauga: 3 })[p.tipas];

/**
 * Kiek priemonė verta būtent šiam žmogui – tik rikiavimui, ekrane nerodoma. Suma (ne didesnė nei dešimties metų pajamos),
 * padauginta iš to, kiek tikslų dengia, ar vietinė, kiek siaurai skirta, ar dydis ir laikas įveikiami, kiek yra įspėjimų.
 */
function nauda(e: Eilute, b: Pick<Bukle, 'atsakymai' | 'projektoSuma'>): number {
  const { p } = e; const tikslai = b.atsakymai.tikslai ?? []; const pajamos = virsutine(papildyk(b.atsakymai).apyvarta) || null;
  const suma = Math.min(p.suma.max ?? 1000, e.parama?.parama ?? Infinity, b.projektoSuma ?? Infinity, pajamos === null ? 25000 : Math.max(5000, 10 * pajamos));
  const dalis = tikslai.length ? tikslai.filter((t) => p.tikslai.includes(t)).length / tikslai.length : 1;
  const mastas = b.projektoSuma ?? pajamos; const netinkamasMastas = mastas !== null && (p.suma.max ?? 0) > 20 * mastas;
  return suma * dalis ** 0.75 * (vietine(p) ? 2 : 1) * (1 + skirtaBendra(e) * 0.5) * (p.intensyvumas.max === null ? 1 : 1.2)
    * (e.perDidele ? 0.001 : netinkamasMastas ? (pakopa(p) ? 0.7 : 0.2) : 1) * (nebespes(e) ? 0.05 : 1) * (p.tik_jei ? 0.1 : 1) * 0.8 ** (e.sansai?.mazina.length ?? 0) * (p.patikimumas === 'dalinai' ? 0.95 : 1);
}

/** Viena svarbiausia galimybė: aukščiausia pakopa, joje – vertingiausia. Kurios nebespėtų, nesiūlome, gerokai per didelę ar siauros paskirties – tik jei kitų nėra. */
export function svarbiausia(eil: Eilute[]): Eilute | null {
  const tinka = eil.filter((e) => (e.grupe === 'gali_dabar' || e.grupe === 'ruoskis') && !nebespes(e));
  return tinka.find((e) => !e.perDidele && !e.p.tik_jei) ?? tinka[0] ?? null;
}

/** Visos priemonės, surikiuotos: pirma negrąžinami pinigai, tada paskolos, garantijos, paslaugos. */
export function eilutes(b: Bukle, siandien: string, priemones = PRIEMONES): Eilute[] {
  const tikslai = b.atsakymai.tikslai ?? [];
  // Stipendija kelionei nėra pinigai įrankiams: jei išmoka dengia ne visus tikslus, ji eina po paskolų.
  const laiptas = ({ p }: Eilute) => (p.tipas === 'ismoka' && tikslai.some((t) => !p.tikslai.includes(t)) ? 1.5 : pakopa(p));
  // Siauros paskirties priemonė savo pakopoje eina po tų, kurios tinka be papildomo „tik jei“.
  return priemones.map((p) => eilute(p, b, siandien)).map((e) => ({ e, n: nauda(e, b) }))
    .sort((x, y) => laiptas(x.e) - laiptas(y.e) || Number(!!x.e.p.tik_jei) - Number(!!y.e.p.tik_jei) || y.n - x.n || x.e.p.pavadinimas.localeCompare(y.e.p.pavadinimas, 'lt')).map((x) => x.e);
}

/** Kiek dienų praėjo nuo patikrinimo; po 30 d. prašome pasitikrinti. */
export const SENA_PO = 30;
export const patikrintaPries = (p: Priemone, siandien: string) => (p.patikrinta ? dienuSkirtumas(p.patikrinta, siandien) : null);
