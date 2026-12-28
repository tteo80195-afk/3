import type { Atsakymai, Nezinau, Priemone } from '../tipai';
import { DOKUMENTAI } from './dokumentai';
import { pradiniaiPinigai, skaiciuotiPinigus, type PinigaiIsvada } from './pinigai';
import { spresti, type Sprendimas } from './taisykles';

/**
 * Tikimybės ir darbo valandų įvertis.
 * Tai ne statistika: jei oficialios sėkmės dalies nėra, pradedame nuo atviros prielaidos
 * ir parodome kiekvieną pataisą, kad žmogus galėtų nesutikti.
 */
export interface Dedamoji { tekstas: string; pokytis: number }

export interface Tikimybe {
  nuo: number; iki: number;
  lygis: 'maža' | 'vidutinė' | 'didesnė';
  sudetis: Dedamoji[];
  /** Ar pradinis skaičius paimtas iš šaltinio. */
  isSaltinio: boolean;
}

const PRADINE = { konkursas: 0.35, eile: 0.5, nezinoma: 0.3 } as const;

export interface Aplinkybes { turimiDokumentai: ReadonlySet<string>; likoDienu: number | null; pinigai: PinigaiIsvada }

export function tikimybe(p: Priemone, s: Sprendimas, a: Atsakymai, ap: Aplinkybes): Tikimybe | null {
  if (s.verdiktas === 'netinka' || s.verdiktas === 'kolkas') return null;
  const sudetis: Dedamoji[] = [];
  let t: number;
  if (p.sekmesDalis) {
    t = p.sekmesDalis.reiksme;
    sudetis.push({ tekstas: 'Pradžia: tiek paraiškų finansuota anksčiau (yra šaltinis)', pokytis: t });
  } else {
    t = PRADINE[p.atranka];
    const k = { konkursas: 'konkursas – vertinami balai', eile: 'finansuojama iš eilės, kol yra pinigų', nezinoma: 'atrankos būdas nežinomas' }[p.atranka];
    sudetis.push({ tekstas: `Pradžia: mūsų prielaida, nes statistikos neturime (${k})`, pokytis: t });
  }
  const prideti = (tekstas: string, pokytis: number) => { t += pokytis; sudetis.push({ tekstas, pokytis }); };

  for (const i of s.isvados.filter((x) => x.taisykle.rusis === 'privalumas' && x.rezultatas !== 'nezinoma')) {
    prideti(`${i.rezultatas === 'taip' ? 'Turite privalumą' : 'Neturite privalumo'}: ${i.taisykle.tekstas}`, i.rezultatas === 'taip' ? 0.05 : -0.04);
  }
  if (a.patirtis === 'gavo') prideti('Jau esate gavę paramą', 0.05);
  if (a.patirtis === 'pirma') prideti('Tai pirma jūsų paraiška', -0.05);
  if (ap.pinigai.truksta > 0) prideti('Neužtenka savų pinigų laukiant išmokos', -0.1);
  const reikia = p.dokumentai.length;
  if (reikia) {
    const turi = p.dokumentai.filter((d) => ap.turimiDokumentai.has(d)).length;
    if (turi === reikia) prideti('Turite visus dokumentus', 0.05);
  }
  if (ap.likoDienu !== null && ap.likoDienu >= 0 && ap.likoDienu < 14) prideti(`Liko mažai laiko (${ap.likoDienu} d.)`, -0.1);
  if (s.verdiktas === 'truksta') prideti('Dar ne viskas atsakyta', -0.05);

  t = Math.min(0.8, Math.max(0.05, t));
  const plotis = p.sekmesDalis ? 0.08 : 0.15;
  const nuo = Math.max(0.03, t - plotis); const iki = Math.min(0.9, t + plotis);
  return { nuo: apv5(nuo), iki: apv5(iki), lygis: t < 0.25 ? 'maža' : t < 0.5 ? 'vidutinė' : 'didesnė', sudetis, isSaltinio: !!p.sekmesDalis };
}
const apv5 = (x: number) => Math.max(1, Math.round(x * 20) * 5);

export interface Valandos { nuo: number; iki: number; sudetis: { tekstas: string; nuo: number; iki: number }[] }

export function darboValandos(p: Priemone, a: Atsakymai, turimi: ReadonlySet<string>): Valandos {
  const sudetis = [{ tekstas: 'Paraiškos pildymas ir derinimas', ...p.darboValandos }];
  const truksta = p.dokumentai.filter((d) => !turimi.has(d));
  const dok = truksta.reduce((s, d) => s + (DOKUMENTAI[d]?.valandos ?? 1), 0);
  if (dok) sudetis.push({ tekstas: `Dokumentai, kurių dar neturite (${truksta.length})`, nuo: dok * 0.7, iki: dok * 1.4 });
  if (a.patirtis === 'pirma') {
    sudetis.push({ tekstas: 'Pirmas kartas: taisyklių skaitymas ir klaidų taisymas', nuo: p.darboValandos.nuo * 0.25, iki: p.darboValandos.iki * 0.4 });
  }
  return {
    nuo: Math.max(1, Math.round(sudetis.reduce((s, x) => s + x.nuo, 0))),
    iki: Math.max(1, Math.round(sudetis.reduce((s, x) => s + x.iki, 0))),
    sudetis: sudetis.map((x) => ({ ...x, nuo: Math.round(x.nuo), iki: Math.round(x.iki) })),
  };
}

export interface Ivertinimas {
  priemone: Priemone;
  sprendimas: Sprendimas;
  pinigai: PinigaiIsvada;
  spejimai: string[];
  /** Projekto kaina, nuo kurios skaičiuota, ir ar ji mažesnė už žmogaus norimą. */
  projektas: number;
  sumazinta: boolean;
  tikimybe: Tikimybe | null;
  valandos: Valandos;
  /** Parama × tikimybės vidurys ÷ valandų vidurys. Paskoloms neskaičiuojama. */
  valandosVerte: number | null;
}

export function ivertinti(p: Priemone, a: Atsakymai, n: Nezinau, turimi: ReadonlySet<string>, likoDienu: number | null): Ivertinimas {
  const sprendimas = spresti(p, a, n);
  const { ivestis, spejimai, sumazinta } = pradiniaiPinigai(p, a);
  const pinigai = skaiciuotiPinigus(ivestis);
  const t = tikimybe(p, sprendimas, a, { turimiDokumentai: turimi, likoDienu, pinigai });
  const valandos = darboValandos(p, a, turimi);
  const dovanojama = p.rusis === 'subsidija' || p.rusis === 'kompensacija';
  const valandosVerte = t && dovanojama && a.projektoSuma !== undefined
    ? (pinigai.parama * ((t.nuo + t.iki) / 200)) / ((valandos.nuo + valandos.iki) / 2) : null;
  return { priemone: p, sprendimas, pinigai, spejimai, projektas: ivestis.suma, sumazinta, tikimybe: t, valandos, valandosVerte };
}

const EILE = { tinka: 0, truksta: 1, kolkas: 2, netinka: 3 } as const;
export function rikiuoti(x: Ivertinimas[]): Ivertinimas[] {
  // Grąžinami pinigai – po dovanojamų.
  const grazinama = (i: Ivertinimas) => Number(i.priemone.rusis === 'lengvatine_paskola' || i.priemone.rusis === 'garantija');
  const verte = (i: Ivertinimas) => (i.tikimybe ? i.pinigai.parama * (i.tikimybe.nuo + i.tikimybe.iki) : 0);
  return [...x].sort((a, b) => EILE[a.sprendimas.verdiktas] - EILE[b.sprendimas.verdiktas] || grazinama(a) - grazinama(b) || verte(b) - verte(a));
}
