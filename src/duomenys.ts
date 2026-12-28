import zali from 'virtual:priemones';
import type { Priemone, Profilis } from './tipai';
import { ikelk, nepatikrinta } from './variklis/schema';
import { vertink, type Vertinimas } from './variklis/vertink';
import { papildyk } from './variklis/klausimai';
import { atsargiai } from './variklis/formatai';
import { darboValandos, tikimybe, type Aplinkybes, type Tikimybe, type Valandos } from './variklis/ivertis';
import { duodaPinigu, grazinama, ismokamaIskart, piniguSrautas, SRAUTO_PRIELAIDOS, skaiciuokParama, type Parama, type Srautas } from './variklis/pinigai';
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
}

export function eilute(p: Priemone, b: Bukle, siandien: string): Eilute {
  const profilis: Profilis = papildyk(b.atsakymai);
  const v = vertink(profilis, p, siandien);
  const grupe: Grupe = v.verdiktas === 'netinka' ? 'netinka' : nepatikrinta(p) ? 'nepatikrinta' : v.verdiktas === 'laukti' ? 'laukti' : v.tikslasSutampa === false ? 'kitam_tikslui' : v.verdiktas;
  const projektas = b.projektoSuma;
  const parama = projektas && duodaPinigu(p) ? skaiciuokParama(projektas, p.intensyvumas.max, p.suma.max) : null;
  const savi = atsargiai(profilis.nuosavos_lesos);
  const srautas = projektas && parama ? piniguSrautas({ ...SRAUTO_PRIELAIDOS, projektas, parama: parama.parama, savi: savi ?? 0, avansas: ismokamaIskart(p) ? 100 : 0 }) : null;
  const aplinkybes: Aplinkybes = { patirtis: b.patirtis, turimi: new Set(b.turimiDokumentai), trukstaPinigu: savi !== undefined && !!srautas && srautas.truksta > 0 };
  return { p, v, grupe, parama, srautas, aplinkybes, tikimybe: tikimybe(p, v, profilis, aplinkybes), valandos: darboValandos(p, profilis, aplinkybes) };
}

/** Realiausia pirma: patikrintos sąlygos, be įspėjimų, negrąžinama, didesnė tikimybė, mažiau darbo. */
export function realumas(e: Eilute): number {
  const t = e.tikimybe ? (e.tikimybe.nuo + e.tikimybe.iki) / 2 : 0;
  return t - (grazinama(e.p) ? 20 : 0) - (e.p.patikimumas === 'dalinai' ? 10 : 0) - (duodaPinigu(e.p) ? 0 : 25) - Math.min(15, e.valandos.iki / 4);
}
export function eilutes(b: Bukle, siandien: string): Eilute[] {
  return PRIEMONES.map((p) => eilute(p, b, siandien)).sort((x, y) => realumas(y) - realumas(x) || x.p.pavadinimas.localeCompare(y.p.pavadinimas, 'lt'));
}

/** Kiek dienų praėjo nuo patikrinimo; po 30 d. prašome pasitikrinti. */
export const SENA_PO = 30;
export const patikrintaPries = (p: Priemone, siandien: string) => (p.patikrinta ? dienuSkirtumas(p.patikrinta, siandien) : null);
