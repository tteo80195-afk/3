import type { Priemone, Profilis } from '../tipai';
import { dokumentai } from './dokumentai';
import type { Vertinimas } from './vertink';

/**
 * Tikimybės ir darbo valandų įvertis. Tai MŪSŲ prielaidos, ne statistika:
 * kiekviena dedamoji parodoma, o verdikto (tinka / netinka) jis niekada nekeičia.
 */
export type Patirtis = 'pirma' | 'teike' | 'gavo';
export interface Dedamoji { tekstas: string; pokytis: number }
export interface Tikimybe { nuo: number; iki: number; lygis: 'maža' | 'vidutinė' | 'didesnė'; sudetis: Dedamoji[] }

const PRADINE: Record<Priemone['tipas'], [number, string]> = {
  dotacija: [30, 'dotacijoms dažnai rengiami konkursai'],
  subsidija: [40, 'subsidijos dažniau skiriamos pagal aiškias sąlygas'],
  paskola: [45, 'paskolai svarbiausia, ar gebėsite grąžinti'],
  garantija: [45, 'sprendžia bankas kartu su garantijos davėju'],
  investicija: [10, 'investuotojai atsirenka nedaug įmonių'],
  ismoka: [55, 'išmokos dažniau skiriamos visiems atitinkantiems'],
  paslauga: [65, 'paslaugoms atranka dažniausiai švelni'],
};

export interface Aplinkybes { patirtis: Patirtis | null; trukstaPinigu: boolean; turimi: ReadonlySet<string> }

export function tikimybe(p: Priemone, v: Vertinimas, pr: Profilis, a: Aplinkybes): Tikimybe | null {
  if (v.verdiktas === 'netinka' || v.verdiktas === 'laukti') return null;
  const [pradzia, kodel] = PRADINE[p.tipas];
  let t = pradzia;
  const sudetis: Dedamoji[] = [{ tekstas: `Pradžia: ${kodel}`, pokytis: pradzia }];
  const pridek = (tekstas: string, pokytis: number) => { t += pokytis; sudetis.push({ tekstas, pokytis }); };
  for (const i of v.ispejimai) pridek(`Netenkinate pageidavimo: ${i.salyga.tekstas}`, -10);
  for (const i of v.isvados) if (i.salyga.jei_ne === 'ispeja' && i.rezultatas === 'TAIP') pridek(`Tenkinate pageidavimą: ${i.salyga.tekstas}`, 5);
  if (v.neaisku.length) pridek('Dar ne viską atsakėte', -5);
  if (a.patirtis === 'pirma') pridek('Pirma jūsų paraiška', -5);
  if (a.patirtis === 'gavo') pridek('Jau esate gavę paramą', 10);
  if (a.trukstaPinigu) pridek('Neužtenka savų pinigų laukiant išmokos', -10);
  if (v.verdiktas === 'gali_dabar' && v.likoDienu !== null && v.likoDienu < 14) pridek(`Liko mažai laiko (${v.likoDienu} d.)`, -10);
  const dok = dokumentai(p, pr);
  if (dok.length && dok.every((d) => a.turimi.has(d.id))) pridek('Turite visus dažniausiai prašomus dokumentus', 5);
  t = Math.min(75, Math.max(5, t));
  return { nuo: Math.max(1, t - 15), iki: Math.min(85, t + 15), lygis: t < 25 ? 'maža' : t < 50 ? 'vidutinė' : 'didesnė', sudetis };
}

export interface Valandos { nuo: number; iki: number; sudetis: { tekstas: string; nuo: number; iki: number }[] }

export function darboValandos(p: Priemone, pr: Profilis, a: Aplinkybes): Valandos {
  const didele = (p.suma.max ?? 0) > 30000; const maza = p.suma.max !== null && p.suma.max <= 5000;
  const [nuo, iki] = ({
    dotacija: didele ? [20, 40] : maza ? [6, 12] : [12, 24], subsidija: didele ? [12, 24] : maza ? [3, 6] : [6, 14],
    paskola: [5, 10], garantija: [3, 6], investicija: [30, 60], ismoka: [2, 5], paslauga: [1, 3],
  } as Record<Priemone['tipas'], [number, number]>)[p.tipas];
  const sudetis = [{ tekstas: 'Paraiškos pildymas ir derinimas', nuo, iki }];
  const truksta = dokumentai(p, pr).filter((d) => !a.turimi.has(d.id));
  const val = truksta.reduce((s, d) => s + d.valandos, 0);
  if (val) sudetis.push({ tekstas: `Dokumentai, kurių dar neturite (${truksta.length})`, nuo: val * 0.7, iki: val * 1.4 });
  if (a.patirtis === 'pirma') sudetis.push({ tekstas: 'Pirmas kartas: taisyklių skaitymas, klaidų taisymas', nuo: nuo * 0.25, iki: iki * 0.4 });
  const s = (k: 'nuo' | 'iki') => Math.max(1, Math.round(sudetis.reduce((x, y) => x + y[k], 0)));
  return { nuo: s('nuo'), iki: s('iki'), sudetis: sudetis.map((x) => ({ ...x, nuo: Math.round(x.nuo), iki: Math.round(x.iki) })) };
}
