import type { Priemone, Profilis } from '../tipai';

/** Dažniausi paraiškų dokumentai. Tai bendras darbinis sąrašas – galutinis visada yra kvietimo apraše. */
export interface Dokumentas { id: string; pavadinimas: string; kur: string; /** Mūsų įvertis, jei dokumento dar nėra. */ valandos: number; /** Kiek darbo dienų laukiama, kol kiti atsakys: tiekėjai, VMI, bankas. Mūsų įvertis. */ laukti?: [number, number] }

const D = {
  registracija: { pavadinimas: 'Veiklos registracijos įrodymas', kur: 'Įmonei – Registrų centro išrašas, individualiai veiklai – VMI pažyma, ūkiui – registracijos pažymėjimas.', valandos: 0.5 },
  finansai: { pavadinimas: 'Praėjusių metų finansinės ataskaitos arba deklaracija', kur: 'Paprašykite buhalterio arba atsisiųskite pateiktą deklaraciją iš VMI sistemos.', valandos: 1, laukti: [0, 3] },
  mokesciai: { pavadinimas: 'Pažyma apie skolas VMI ir „Sodrai“', kur: 'Užsakoma internetu VMI ir „Sodros“ paskyrose. Galioja ribotą laiką, tad neužsakykite per anksti.', valandos: 0.5, laukti: [1, 3] },
  pasiulymai: { pavadinimas: 'Kainų pasiūlymai iš tiekėjų', kur: 'Paprašykite bent trijų tiekėjų to paties daikto kainos raštu, su data ir rekvizitais.', valandos: 4, laukti: [3, 10] },
  planas: { pavadinimas: 'Projekto aprašymas arba verslo planas', kur: 'Juodraštį galite susidėti čia, skiltyje „Paraiškos“.', valandos: 10 },
  biudzetas: { pavadinimas: 'Projekto sąmata', kur: 'Paraiškos vedlys ją sudaro iš jūsų pirkinių sąrašo.', valandos: 1.5 },
  de_minimis: { pavadinimas: 'Deklaracija apie jau gautą paramą', kur: 'Formą prideda skelbėjas. Jei nepamenate, kiek gavote, paklauskite jo.', valandos: 0.5 },
  lesos: { pavadinimas: 'Įrodymas, kad turite savo dalį pinigų', kur: 'Banko sąskaitos išrašas arba banko raštas dėl paskolos.', valandos: 1, laukti: [0, 3] },
  patalpos: { pavadinimas: 'Patalpų ar žemės dokumentai', kur: 'Registrų centro išrašas arba nuomos sutartis. Pasitikrinkite, ar ji galios visą projekto laiką.', valandos: 1.5, laukti: [0, 5] },
  protokolas: { pavadinimas: 'Susirinkimo protokolas arba įgaliojimas', kur: 'Reikia, kai sprendimą priima nariai arba paraišką teikia ne vadovas.', valandos: 2, laukti: [3, 10] },
  uzt: { pavadinimas: 'Užimtumo tarnybos registracija', kur: 'Registruojamasi internetu Užimtumo tarnybos sistemoje.', valandos: 1, laukti: [1, 3] },
  darbo_vieta: { pavadinimas: 'Darbo vietos aprašymas', kur: 'Pareigos, atlyginimas, darbo laikas ir reikalingos priemonės.', valandos: 1 },
} satisfies Record<string, Omit<Dokumentas, 'id'>>;

/** Raktas, kuriuo pažymimas skelbėjo prašomas dokumentas (`atlikta`). */
export const skelbejoDok = (p: Priemone, d: string) => `${p.id}:dok:${d}`;
const LAUKIMAS: [RegExp, [number, number]][] = [[/leidim|techninis projekt|projektinė/i, [10, 30]], [/pasiūlym|protokol|sutikim|susitarim|partner/i, [3, 10]], [/pažym|išraš|deklaracij|ataskait/i, [1, 3]]];
const laukimas = (d: string) => { const l = LAUKIMAS.find(([r]) => r.test(d))?.[1]; return l ? { laukti: l } : {}; };
/** Ko prašo pats skelbėjas; bendras sąrašas – tik kai tikslaus neturime. Tas pats visuose ekranuose. */
export function reikalingi(p: Priemone, pr: Profilis): Dokumentas[] {
  return p.dokumentai?.length ? p.dokumentai.map((d) => ({ id: skelbejoDok(p, d), pavadinimas: d, kur: '', valandos: /verslo plan|projekto apraš/i.test(d) ? 10 : /pasiūlym/i.test(d) ? 4 : 1, ...laukimas(d) })) : dokumentai(p, pr);
}

export function dokumentai(p: Priemone, pr: Profilis): Dokumentas[] {
  const id = new Set<keyof typeof D>();
  const gyventojas = pr.formos?.length === 1 && pr.formos[0] === 'gyventojas';
  const t = new Set(p.tikslai);
  const nori = (x: string) => t.has(x) && (!pr.tikslai?.length || pr.tikslai.includes(x));
  if (!gyventojas) id.add('registracija');
  if (p.tipas !== 'paslauga') {
    if (!gyventojas) { id.add('finansai'); id.add('mokesciai'); }
    if (p.tipas === 'paskola' || p.tipas === 'garantija' || p.tipas === 'investicija') id.add('planas');
    if (p.tipas === 'dotacija' || p.tipas === 'subsidija') { id.add('pasiulymai'); id.add('biudzetas'); id.add('lesos'); if (!gyventojas) id.add('de_minimis'); }
    if (p.tipas === 'dotacija') id.add('planas');
  }
  if (nori('patalpos') || nori('energetika')) id.add('patalpos');
  if (nori('idarbinimas')) id.add('darbo_vieta');
  if (pr.formos?.some((f) => ['bendruomene', 'asociacija', 'vsi', 'kooperatyvas'].includes(f))) id.add('protokolas');
  if (p.salygos.some((s) => s.laukas === 'uzt_registruotas')) id.add('uzt');
  return [...id].map((i) => ({ id: i, ...D[i] }));
}
