import type { Atsakymai, Priemone } from '../tipai';
import { tikrintiSalyga } from './taisykles';
import { papildyti } from './klausimai';

export const PVM = 0.21;

export interface PinigaiIvestis {
  /** Visa kaina, kurią sumokėsite tiekėjams (su PVM). */
  suma: number;
  /** Ar PVM susigrąžinate per VMI. Tada parama skaičiuojama nuo sumos be PVM. */
  pvmMoketojas: boolean;
  intensyvumas: number;
  /** Didžiausia parama; null – ribos nėra arba nežinoma. */
  riba: number | null;
  savi: number;
  vertinimasMen: number;
  projektasMen: number;
  ismokejimasMen: number;
  budas: 'po_islaidu' | 'avansas' | 'dalimis';
  avansas: number;
  /** Metinės palūkanos trūkstamai sumai, pvz. 0.08. */
  palukanos: number;
}

export interface Menuo {
  men: number;
  islaidos: number;
  pajamos: number;
  /** Jūsų pinigai mėnesio gale (neigiama – trūksta). */
  likutis: number;
  ivykis?: string;
}

export interface PinigaiIsvada {
  tinkamosIslaidos: number;
  parama: number;
  apribotaRiba: boolean;
  grizesPvm: number;
  /** Kiek galiausiai sumokate iš savo kišenės. */
  savasIndelis: number;
  /** Didžiausia suma, kurią vienu metu turėsite padengti patys. */
  pikas: number;
  pikoMen: number;
  /** Kiek trūksta pikui padengti. */
  truksta: number;
  palukanuKaina: number;
  /** Mėnuo, kai gaunama paskutinė paramos dalis. */
  grizimoMen: number;
  menesiai: Menuo[];
}

const apv = (n: number) => Math.round(n * 100) / 100;

export function skaiciuotiPinigus(i: PinigaiIvestis): PinigaiIsvada {
  const suma = Math.max(0, i.suma);
  const bePvm = suma / (1 + PVM);
  const tinkamos = i.pvmMoketojas ? bePvm : suma;
  const pagalDali = tinkamos * i.intensyvumas;
  const parama = apv(i.riba === null ? pagalDali : Math.min(pagalDali, i.riba));
  const pvm = i.pvmMoketojas ? apv(suma - bePvm) : 0;

  const V = Math.max(0, Math.round(i.vertinimasMen));
  const D = Math.max(1, Math.round(i.projektasMen));
  const I = Math.max(0, Math.round(i.ismokejimasMen));
  const pabaiga = V + D; // paskutinis projekto mėnuo
  const grizimas = pabaiga + I;

  const srautai = Array.from({ length: Math.max(grizimas, i.pvmMoketojas ? pabaiga + 2 : 0) + 2 }, () => ({ isl: 0, paj: 0, iv: [] as string[] }));
  srautai[0]!.iv.push('Pateikiate paraišką');
  if (V > 0) srautai[V]!.iv.push('Sprendimas dėl paramos');
  // Išlaidos paskirstomos tolygiai per projekto mėnesius.
  for (let m = V + 1; m <= pabaiga; m++) {
    srautai[m]!.isl += suma / D;
    if (pvm) srautai[m + 2]!.paj += pvm / D; // PVM grįžta maždaug po dviejų mėnesių
  }
  srautai[V + 1]!.iv.push('Pradedate pirkti');
  srautai[pabaiga]!.iv.push('Projektas baigtas, teikiate ataskaitą');
  if (parama > 0) {
    if (i.budas === 'avansas') {
      const av = parama * Math.min(1, Math.max(0, i.avansas));
      srautai[V + 1]!.paj += av;
      srautai[V + 1]!.iv.push('Gaunate avansą');
      if (parama - av > 0.005) { srautai[grizimas]!.paj += parama - av; srautai[grizimas]!.iv.push('Gaunate likusią paramą'); }
    } else if (i.budas === 'dalimis') {
      const vidurys = Math.min(grizimas, V + Math.ceil(D / 2) + I);
      srautai[vidurys]!.paj += parama / 2;
      srautai[vidurys]!.iv.push('Gaunate pirmą paramos dalį');
      srautai[grizimas]!.paj += parama / 2;
      srautai[grizimas]!.iv.push('Gaunate paskutinę paramos dalį');
    } else {
      srautai[grizimas]!.paj += parama;
      srautai[grizimas]!.iv.push('Gaunate paramą');
    }
  }

  let kaupta = 0; let pikas = 0; let pikoMen = 0; let palukanos = 0;
  const menesiai: Menuo[] = srautai.map((s, men) => {
    // Išlaidos dažniausiai apmokamos anksčiau, nei ateina to mėnesio įplaukos; avansas – išimtis.
    const avansinis = i.budas === 'avansas' && men === V + 1;
    const dugnas = kaupta - s.isl + (avansinis ? s.paj : 0);
    if (-dugnas > pikas + 0.005) { pikas = -dugnas; pikoMen = men; }
    if (i.savi + dugnas < 0) palukanos += -(i.savi + dugnas) * i.palukanos / 12;
    kaupta += s.paj - s.isl;
    return { men, islaidos: apv(s.isl), pajamos: apv(s.paj), likutis: apv(i.savi + kaupta), ivykis: s.iv.join('. ') || undefined };
  });

  return {
    tinkamosIslaidos: apv(tinkamos), parama, apribotaRiba: i.riba !== null && pagalDali > i.riba, grizesPvm: pvm,
    savasIndelis: apv(suma - parama - pvm), pikas: apv(pikas), pikoMen, truksta: apv(Math.max(0, pikas - i.savi)),
    palukanuKaina: apv(palukanos), grizimoMen: i.budas === 'avansas' && i.avansas >= 1 ? V + 1 : grizimas, menesiai,
  };
}

export function intensyvumasMan(p: Priemone, a: Atsakymai): { dalis: number | null; tekstas?: string } {
  const b = papildyti(a);
  const x = p.intensyvumoIsimtys?.find((e) => tikrintiSalyga(e.kai, b) === 'taip');
  return x ? { dalis: x.intensyvumas, tekstas: x.tekstas } : { dalis: p.intensyvumas };
}

/**
 * Didžiausias projektas, kuriam dar gaunama visa paramos dalis. Kas virš jo – vien jūsų pinigai,
 * todėl brangesniam sumanymui skaičiuojame tik šią dalį.
 */
export function didziausiasProjektas(riba: number | null, dalis: number): number {
  return riba === null || dalis <= 0 ? Infinity : Math.ceil(riba / dalis);
}

/** Pradinės skaičiuoklės reikšmės. `spejimai` – laukai, kurių šaltinis nenurodo ir kuriuos parinkome patys. */
export function pradiniaiPinigai(p: Priemone, a: Atsakymai): { ivestis: PinigaiIvestis; spejimai: string[]; sumazinta: boolean } {
  const spejimai: string[] = [];
  const { dalis } = intensyvumasMan(p, a);
  if (dalis === null) spejimai.push('paramos dalis (50 %)');
  if (a.projektoSuma === undefined) spejimai.push('projekto kaina (10 000 €)');
  if (a.saviPinigai === undefined) spejimai.push('savi pinigai (0 €)');
  if (p.trukmes.vertinimasMen === null) spejimai.push('vertinimo trukmė (3 mėn.)');
  if (p.trukmes.ismokejimasMen === null) spejimai.push('išmokėjimo trukmė (2 mėn.)');
  if (p.ismokejimas.budas === 'nezinoma') spejimai.push('parama po išlaidų (atsargus variantas)');
  spejimai.push('projekto trukmė (3 mėn.)');
  const norima = a.projektoSuma ?? 10000;
  const suma = Math.min(norima, didziausiasProjektas(p.suma.iki, dalis ?? 0.5));
  return {
    ivestis: {
      suma, pvmMoketojas: false, intensyvumas: dalis ?? 0.5, riba: p.suma.iki,
      savi: a.saviPinigai ?? 0, vertinimasMen: p.trukmes.vertinimasMen ?? 3, projektasMen: 3,
      ismokejimasMen: p.trukmes.ismokejimasMen ?? 2,
      budas: p.ismokejimas.budas === 'nezinoma' ? 'po_islaidu' : p.ismokejimas.budas, avansas: p.ismokejimas.avansas ?? 0, palukanos: 0.08,
    },
    spejimai, sumazinta: suma < norima,
  };
}
