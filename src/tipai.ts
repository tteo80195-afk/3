/** Tipai pagal DUOMENYS/SCHEMA.md (v1, šaka `uzduotys`). */

export const TIPAI = ['dotacija', 'subsidija', 'paskola', 'garantija', 'investicija', 'ismoka', 'paslauga'] as const;
/** `patvirtintas` – datos paskelbtos, bet priėmimas dar neprasidėjo: tikrinimo dieną `nuo` buvo ateityje. Jam atėjus elgiamės kaip su `atviras`. */
export const STATUSAI = ['atviras', 'patvirtintas', 'nuolatinis', 'planuojamas', 'uzdarytas', 'sustabdytas'] as const;
export const OP = ['bent_viena', 'yra', 'lygu', 'ne_maziau', 'ne_daugiau'] as const;
export const FORMOS = ['gyventojas', 'individuali_veikla', 'verslo_liudijimas', 'mb', 'uab', 'ii', 'kooperatyvas', 'asociacija', 'bendruomene', 'vsi', 'ukininkas'] as const;
export const SEKTORIAI = ['statyba', 'gamyba', 'paslaugos', 'prekyba', 'it', 'zemes_ukis', 'maistas', 'turizmas', 'kultura', 'socialine', 'sveikata', 'gynyba', 'transportas', 'kita'] as const;
export const TIKSLAI = ['steigimas', 'iranga', 'skaitmeninimas', 'di', 'mtep', 'eksportas', 'idarbinimas', 'mokymai', 'energetika', 'patalpos', 'apyvartines', 'intelektine_nuosavybe', 'rinkodara', 'bendruomenes_veikla', 'ukio_modernizavimas', 'transportas'] as const;
export const REGIONAI = ['sostines', 'vvl'] as const;

export type Tipas = (typeof TIPAI)[number];
export type Statusas = (typeof STATUSAI)[number];
export type Op = (typeof OP)[number];
export type Forma = (typeof FORMOS)[number];
export type Tikslas = (typeof TIKSLAI)[number];

/** Tikslus skaičius arba intervalas, kai žmogus pasirinko „2–4“. `iki: null` – be viršutinės ribos. */
export type Skaicius = number | { nuo: number; iki: number | null };

export interface Profilis {
  formos?: string[] | null;
  veiklos_men?: Skaicius | null;
  darbuotojai?: Skaicius | null;
  apyvarta?: Skaicius | null;
  savivaldybe?: string | null;
  /** Išvedamas iš savivaldybės. */
  regionas?: string | null;
  kaimo_vietove?: boolean | null;
  amzius?: Skaicius | null;
  uzt_registruotas?: boolean | null;
  sektorius?: string | null;
  tikslai?: string[] | null;
  skolos?: boolean | null;
  de_minimis_3m?: Skaicius | null;
  nuosavos_lesos?: Skaicius | null;
}
export type Laukas = keyof Profilis;

export interface Salyga {
  laukas: Laukas;
  op: Op;
  reiksme: string | number | boolean | (string | number | boolean)[];
  jei_ne: 'netinka' | 'ispeja';
  tekstas: string;
}

/** Kokią dalį ir iki kiek dengia konkrečiam tikslui. `iki: null` – šaltinyje nenurodyta. */
export interface TiksloDalis { nuo?: number; iki: number | null; riba?: number }

/** Skirtingi procentai skirtingiems pirkiniams. `vienetas_nuo` – mažiausia vieno daikto kaina be PVM. */
export interface Pakopa { tikslai: string[]; procentai: number | null; riba: number | null; tekstas: string; vienetas_nuo?: number; salygos?: Salyga[]; /** Priklauso nuo to, kaip projektą vertins skelbėjas, – anketa to nepasako. */ klausti?: true }

export interface Priemone {
  id: string;
  pavadinimas: string;
  skelbia: string;
  tipas: Tipas;
  statusas: Statusas;
  suma: { min: number | null; max: number | null; tekstas: string | null };
  /** `max` – procentais. */
  intensyvumas: { max: number | null; tekstas: string | null };
  terminas: { nuo: string | null; iki: string | null; tekstas: string | null };
  tikslai: string[];
  salygos: Salyga[];
  rankines_salygos: string[];
  pirma_diena: string[];
  atmetimo_rizika: string | string[] | null;
  saltiniai: { pavadinimas: string; url: string; oficialus: boolean }[];
  /** Nebūtina: tikslūs žodžiai iš šaltinio, kuriais remiasi suma ir terminas. */
  irodymai?: { laukas: 'suma' | 'terminas'; citata: string; url?: string }[];
  /** Nebūtini laukai, kuriuos prideda projekto vadovas. */
  dokumentai?: string[];
  kontaktai?: string;
  /** Kiek pinigų skirta visam kvietimui ir keliems projektams jų užteks – konkurencijos ženklas. Tik iš šaltinio. */
  biudzetas?: { suma: number; projektu?: number; metai?: number };
  /** Tikri skaičiai iš šaltinio, pvz. „2026 m. gautos 568 paraiškos“. */
  konkurencija?: string;
  /** Kiek procentų paramos išmokama iš anksto. */
  avansas?: number;
  /** Id priemonės, kurią būtina jau turėti (pvz., kompensacija tik gavusiems tam tikrą paskolą). */
  reikia_pirma?: string;
  /** Siaura paskirtis, kurios anketa nepatikrina: „tinka tik jei …“. Tokia priemonė niekada nesiūloma pirma. */
  tik_jei?: string;
  /** Sritys, kuriose `tik_jei` tikėtina (sertifikatą dažniausiai turi amatininkai): ten priemonė gali būti ir antraštėje. */
  tiketina?: string[];
  /** Didesnio kvietimo dalis – id įrašo, kuris aprašo visą kvietimą. Rikiuojama po jo. */
  dalis_is?: string;
  /** Kas pirma: pirkti ir prašyti kompensacijos ar teikti ir laukti atsakymo. Nėra lauko – šaltinyje neradome. */
  tvarka?: 'pirma_pirkti' | 'pirma_teikti';
  /** Kiek mėnesių nuo sąskaitos dar galima prašyti, kita sąskaitų sąlyga. */
  saskaita?: { men?: number; pastaba?: string };
  /** Kai dalis ir riba skirtingos kiekvienam tikslui. */
  dalys?: Partial<Record<string, TiksloDalis>>;
  /** Pirmenybė prieš `dalys`, `suma.max` ir `intensyvumas.max`. */
  pakopos?: Pakopa[];
  /** Terminas paimtas iš šio neoficialaus puslapio – rodome prie pačios datos. */
  terminas_is?: string;
  /** Fiksuota išmoka, o ne dalis nuo išlaidų. */
  fiksuota?: true;
  /** Skaičiuojama nuo darbuotojo atlyginimo, o ne nuo projekto kainos: sumos iš projekto neskaičiuojame, rodome `suma.tekstas`. */
  pagrindas?: 'atlyginimas';
  trukmes?: { sprendimas_men: number | null; ismokejimas_men: number | null };
  patikrinta: string | null;
  patikimumas: 'patvirtinta' | 'dalinai';
  ko_nezinom: string[];
  /** Tik bandomiesiems įrašams (testai/demo.json). */
  demo?: true;
}
