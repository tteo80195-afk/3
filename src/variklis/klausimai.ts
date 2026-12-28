import type { Laukas, Priemone, Profilis, Skaicius } from '../tipai';
import { skaiciausTekstas, sujungti } from './formatai';
import { vertink } from './vertink';

export interface Variantas<T = unknown> { reiksme: T; tekstas: string; paaiskinimas?: string }

export interface Klausimas {
  id: Laukas;
  klausimas: string;
  /** Trumpas pavadinimas suvestinėse. */
  trumpai: string;
  kodel: string;
  tipas: 'vienas' | 'keli' | 'skaicius' | 'savivaldybe';
  variantai: Variantas[];
  vienetas?: string;
  max?: number;
}

const iki = (n: number): Skaicius => ({ nuo: 0, iki: n });
const nuoIki = (nuo: number, i: number | null): Skaicius => ({ nuo, iki: i });
const TAIP_NE: Variantas[] = [{ reiksme: true, tekstas: 'Taip' }, { reiksme: false, tekstas: 'Ne' }];

export const KLAUSIMAI: Klausimas[] = [
  {
    id: 'formos', trumpai: 'Kas esate', tipas: 'vienas', klausimas: 'Kas esate?',
    kodel: 'Nuo to labiausiai priklauso, kurios paramos jums skirtos.',
    variantai: [
      { reiksme: 'individuali_veikla', tekstas: 'Dirbu pagal individualią veiklą' },
      { reiksme: 'verslo_liudijimas', tekstas: 'Dirbu su verslo liudijimu' },
      { reiksme: 'mb', tekstas: 'Turiu MB' },
      { reiksme: 'uab', tekstas: 'Turiu UAB' },
      { reiksme: 'ii', tekstas: 'Turiu individualią įmonę (IĮ)' },
      { reiksme: 'ukininkas', tekstas: 'Ūkininkauju' },
      { reiksme: 'bendruomene', tekstas: 'Atstovauju bendruomenei' },
      { reiksme: 'asociacija', tekstas: 'Atstovauju asociacijai' },
      { reiksme: 'vsi', tekstas: 'Atstovauju viešajai įstaigai (VšĮ)' },
      { reiksme: 'kooperatyvas', tekstas: 'Atstovauju kooperatyvui' },
      { reiksme: 'gyventojas', tekstas: 'Veiklos dar neturiu', paaiskinimas: 'planuoju pradėti arba ieškau paramos sau' },
    ],
  },
  { id: 'savivaldybe', trumpai: 'Savivaldybė', tipas: 'savivaldybe', klausimas: 'Kur veikiate?', kodel: 'Paramos skiriasi pagal regioną, o savivaldybės turi savo programų.', variantai: [] },
  {
    id: 'tikslai', trumpai: 'Kam reikia pinigų', tipas: 'keli', klausimas: 'Kam reikia pinigų?', kodel: 'Pažymėkite viską, kas tinka.',
    variantai: [
      { reiksme: 'steigimas', tekstas: 'Pradėti veiklą' },
      { reiksme: 'iranga', tekstas: 'Įranga ir įrankiai' },
      { reiksme: 'patalpos', tekstas: 'Patalpos, statyba, remontas' },
      { reiksme: 'energetika', tekstas: 'Saulės elektrinė, energijos taupymas' },
      { reiksme: 'transportas', tekstas: 'Transportas' },
      { reiksme: 'idarbinimas', tekstas: 'Įdarbinti žmogų' },
      { reiksme: 'mokymai', tekstas: 'Mokymai' },
      { reiksme: 'apyvartines', tekstas: 'Apyvartinės lėšos' },
      { reiksme: 'skaitmeninimas', tekstas: 'Programos, e. parduotuvė, automatizavimas' },
      { reiksme: 'rinkodara', tekstas: 'Reklama, prekės ženklas' },
      { reiksme: 'eksportas', tekstas: 'Pardavimai užsienyje, parodos' },
      { reiksme: 'ukio_modernizavimas', tekstas: 'Ūkio technika ir pastatai' },
      { reiksme: 'bendruomenes_veikla', tekstas: 'Bendruomenės erdvė, renginiai' },
      { reiksme: 'di', tekstas: 'Dirbtinis intelektas' },
      { reiksme: 'mtep', tekstas: 'Naujo gaminio kūrimas, tyrimai' },
      { reiksme: 'intelektine_nuosavybe', tekstas: 'Patentai, dizaino apsauga' },
    ],
  },
  {
    id: 'sektorius', trumpai: 'Sritis', tipas: 'vienas', klausimas: 'Kokia jūsų sritis?', kodel: 'Dalis paramų skirta tik tam tikroms sritims. Jei jų kelios, rinkitės pagrindinę.',
    variantai: [
      { reiksme: 'statyba', tekstas: 'Statyba, remontas, elektra, santechnika' },
      { reiksme: 'gamyba', tekstas: 'Gamyba, medis, metalas' },
      { reiksme: 'paslaugos', tekstas: 'Paslaugos žmonėms ir įmonėms' },
      { reiksme: 'prekyba', tekstas: 'Prekyba' },
      { reiksme: 'maistas', tekstas: 'Maistas, kavinė' },
      { reiksme: 'zemes_ukis', tekstas: 'Žemės ūkis' },
      { reiksme: 'transportas', tekstas: 'Transportas' },
      { reiksme: 'turizmas', tekstas: 'Turizmas, nakvynė' },
      { reiksme: 'it', tekstas: 'IT, programavimas' },
      { reiksme: 'kultura', tekstas: 'Kultūra, amatai' },
      { reiksme: 'socialine', tekstas: 'Socialinės paslaugos, švietimas' },
      { reiksme: 'sveikata', tekstas: 'Sveikata' },
      { reiksme: 'gynyba', tekstas: 'Gynybos pramonė' },
      { reiksme: 'kita', tekstas: 'Kita' },
    ],
  },
  {
    id: 'veiklos_men', trumpai: 'Veikia', tipas: 'skaicius', vienetas: 'mėn.', max: 1200, klausimas: 'Kiek laiko veikiate?',
    kodel: 'Skaičiuokite nuo įregistravimo. Vienos paramos skirtos naujokams, kitos – jau dirbantiems.',
    variantai: [
      { reiksme: nuoIki(0, 5), tekstas: 'Iki pusmečio' }, { reiksme: nuoIki(6, 11), tekstas: '6–11 mėnesių' }, { reiksme: nuoIki(12, 23), tekstas: '1–2 metus' },
      { reiksme: nuoIki(24, 35), tekstas: '2–3 metus' }, { reiksme: nuoIki(36, 59), tekstas: '3–5 metus' }, { reiksme: nuoIki(60, null), tekstas: '5 metus ar ilgiau' },
    ],
  },
  {
    id: 'darbuotojai', trumpai: 'Darbuotojai', tipas: 'skaicius', vienetas: 'žm.', max: 100000, klausimas: 'Kiek turite darbuotojų?', kodel: 'Tik samdomi, savęs neskaičiuokite.',
    variantai: [
      { reiksme: 0, tekstas: 'Nė vieno' }, { reiksme: 1, tekstas: '1' }, { reiksme: nuoIki(2, 4), tekstas: '2–4' }, { reiksme: nuoIki(5, 9), tekstas: '5–9' },
      { reiksme: nuoIki(10, 49), tekstas: '10–49' }, { reiksme: nuoIki(50, 249), tekstas: '50–249' }, { reiksme: nuoIki(250, null), tekstas: '250 ar daugiau' },
    ],
  },
  {
    id: 'apyvarta', trumpai: 'Metų pajamos', tipas: 'skaicius', vienetas: '€', max: 1e10, klausimas: 'Kiek pajamų gavote per metus?', kodel: 'Visos pajamos prieš išlaidas per paskutinius metus. Pakanka intervalo.',
    variantai: [
      { reiksme: iki(9999), tekstas: 'Iki 10 000 €' }, { reiksme: nuoIki(10000, 29999), tekstas: '10–30 tūkst. €' }, { reiksme: nuoIki(30000, 99999), tekstas: '30–100 tūkst. €' },
      { reiksme: nuoIki(100000, 299999), tekstas: '100–300 tūkst. €' }, { reiksme: nuoIki(300000, 1999999), tekstas: '300 tūkst. – 2 mln. €' }, { reiksme: nuoIki(2000000, null), tekstas: 'Daugiau nei 2 mln. €' },
    ],
  },
  { id: 'kaimo_vietove', trumpai: 'Kaimo vietovė', tipas: 'vienas', klausimas: 'Ar veikla vyksta kaime ar mažame miestelyje?', kodel: 'Kaimo vietovėms skiriama atskira parama.', variantai: TAIP_NE },
  {
    id: 'amzius', trumpai: 'Amžius', tipas: 'skaicius', vienetas: 'm.', max: 120, klausimas: 'Kiek jums metų?', kodel: 'Yra paramų tik jauniems arba tik vyresniems žmonėms.',
    variantai: [
      { reiksme: nuoIki(18, 29), tekstas: '18–29' }, { reiksme: nuoIki(30, 40), tekstas: '30–40' }, { reiksme: nuoIki(41, 50), tekstas: '41–50' }, { reiksme: nuoIki(51, 64), tekstas: '51–64' }, { reiksme: nuoIki(65, 120), tekstas: '65 ar daugiau' },
    ],
  },
  { id: 'uzt_registruotas', trumpai: 'Užimtumo tarnyba', tipas: 'vienas', klausimas: 'Ar esate registruoti Užimtumo tarnyboje?', kodel: 'Dalis paramos pradedantiems skiriama tik ten registruotiems.', variantai: TAIP_NE },
  { id: 'skolos', trumpai: 'Skolos VMI ar „Sodrai“', tipas: 'vienas', klausimas: 'Ar turite skolų VMI arba „Sodrai“?', kodel: 'Skola mokesčiams dažnai sustabdo paraišką. Ją verta sutvarkyti pirmiausia.', variantai: [{ reiksme: false, tekstas: 'Neturiu' }, { reiksme: true, tekstas: 'Turiu' }] },
  {
    id: 'de_minimis_3m', trumpai: 'Gauta parama per 3 metus', tipas: 'skaicius', vienetas: '€', max: 1e8, klausimas: 'Kiek valstybės paramos verslui gavote per 3 metus?', kodel: 'Smulkiai (de minimis) pagalbai galioja bendra trejų metų riba.',
    variantai: [{ reiksme: 0, tekstas: 'Nieko' }, { reiksme: nuoIki(1, 20000), tekstas: 'Iki 20 000 €' }, { reiksme: nuoIki(20001, 100000), tekstas: '20–100 tūkst. €' }, { reiksme: nuoIki(100001, null), tekstas: 'Daugiau nei 100 000 €' }],
  },
  {
    id: 'nuosavos_lesos', trumpai: 'Savi pinigai', tipas: 'skaicius', vienetas: '€', max: 1e9, klausimas: 'Kiek savų pinigų galėtumėte įdėti?', kodel: 'Parama dažnai išmokama tik po to, kai jau sumokėjote. Patikrinsime, ar užteks.',
    variantai: [
      { reiksme: 0, tekstas: 'Beveik nieko' }, { reiksme: nuoIki(1000, 2999), tekstas: '1–3 tūkst. €' }, { reiksme: nuoIki(3000, 9999), tekstas: '3–10 tūkst. €' },
      { reiksme: nuoIki(10000, 29999), tekstas: '10–30 tūkst. €' }, { reiksme: nuoIki(30000, null), tekstas: '30 000 € ar daugiau' },
    ],
  },
];

export const klausimas = (id: Laukas): Klausimas => KLAUSIMAI.find((k) => k.id === id)!;

export type Nezinau = Partial<Record<Laukas, true>>;
export const DAUGIAUSIA_KLAUSIMU = 10;
const PIRMI: Laukas[] = ['formos', 'savivaldybe', 'tikslai'];

export const atsakyta = (l: Laukas, p: Profilis, n: Nezinau) => !!n[l] || (p[l] !== undefined && p[l] !== null && !(Array.isArray(p[l]) && !(p[l] as unknown[]).length));

/** Reikšmės, kurios savaime aiškios iš kitų atsakymų. */
export function papildyk(p: Profilis): Profilis {
  if (p.formos?.length === 1 && p.formos[0] === 'gyventojas') return { ...p, veiklos_men: 0, darbuotojai: 0, apyvarta: 0 };
  return p;
}

/**
 * Kuriuos klausimus rodyti: trys pradiniai, jau atsakyti, tada tie, kurių atsakymas dar gali
 * pakeisti kurios nors priemonės verdiktą – svarbiausi pirma, iš viso ne daugiau kaip 10.
 * Likę klausimai užduodami prie konkrečios priemonės rezultatuose.
 */
export function anketosKlausimai(p: Profilis, n: Nezinau, eile: Laukas[], priemones: Priemone[], siandien: string): Klausimas[] {
  const pilnas = papildyk(p);
  const isvesti = new Set((Object.keys(pilnas) as Laukas[]).filter((l) => p[l] === undefined));
  const atsakyti = eile.filter((l) => !PIRMI.includes(l) && !isvesti.has(l) && atsakyta(l, p, n));
  const svoris = new Map<Laukas, number>();
  for (const pr of priemones) {
    const v = vertink(pilnas, pr, siandien);
    if (v.verdiktas === 'netinka') continue;
    const reiksmingumas = (v.tikslasSutampa === false ? 0.2 : 1) * (pr.statusas === 'uzdarytas' || pr.statusas === 'sustabdytas' ? 0.3 : 1);
    for (const i of v.isvados) if (i.rezultatas === 'NEZINOMA') {
      svoris.set(i.salyga.laukas, (svoris.get(i.salyga.laukas) ?? 0) + reiksmingumas * (i.salyga.jei_ne === 'netinka' ? 1 : 0.3));
    }
  }
  // Savų pinigų dydis verdikto nekeičia, bet lemia, ar žmogus išgyvens iki išmokos.
  if (!svoris.has('nuosavos_lesos')) svoris.set('nuosavos_lesos', 0.01);
  const nauji = [...svoris.entries()]
    .filter(([l]) => l !== 'regionas' && !PIRMI.includes(l) && !isvesti.has(l) && !atsakyta(l, p, n))
    .sort((a, b) => b[1] - a[1] || KLAUSIMAI.findIndex((k) => k.id === a[0]) - KLAUSIMAI.findIndex((k) => k.id === b[0]))
    .map(([l]) => l);
  const vietos = DAUGIAUSIA_KLAUSIMU - PIRMI.length - atsakyti.length;
  const imami = vietos <= 0 ? [] : nauji.length <= vietos ? nauji : [...nauji.filter((l) => l !== 'nuosavos_lesos').slice(0, vietos - 1), ...(nauji.includes('nuosavos_lesos') ? ['nuosavos_lesos' as const] : [])];
  return [...PIRMI, ...atsakyti, ...imami].map(klausimas);
}

const tasPats = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export const pasirinkta = (v: Variantas, r: unknown) => tasPats(v.reiksme, r);

export function atsakymoTekstas(l: Laukas, p: Profilis, n: Nezinau = {}): string {
  const v = p[l];
  if (v === undefined || v === null || (Array.isArray(v) && !v.length)) return n[l] ? 'nežinau' : 'neatsakyta';
  if (l === 'regionas' || l === 'savivaldybe') return String(l === 'regionas' ? (v === 'sostines' ? 'Sostinės regionas' : 'Vidurio ir vakarų Lietuva') : v);
  const k = klausimas(l);
  if (Array.isArray(v)) { const t = v.map((x) => String(k.variantai.find((o) => o.reiksme === x)?.tekstas ?? x)); return t.some((x) => x.includes(' ir ')) ? t.join(', ') : sujungti(t); }
  if (k.tipas === 'skaicius') {
    if (l === 'veiklos_men' && v === 0) return 'dar neveikia';
    if (l === 'darbuotojai' && v === 0) return 'nė vieno';
    return skaiciausTekstas(v as Skaicius, k.vienetas!);
  }
  return k.variantai.find((o) => tasPats(o.reiksme, v))?.tekstas ?? String(v);
}
