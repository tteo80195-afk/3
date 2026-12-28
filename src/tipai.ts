/** Bendri duomenų tipai. Priemonių schema tikrinama `variklis/schema.ts`. */

export type Busena = 'atvira' | 'planuojama' | 'uzdaryta' | 'nepatikrinta';

export type Reiksme = string | number | boolean;
export type Operatorius = 'lygu' | 'nelygu' | 'vienas_is' | 'nera_tarp' | 'turi_bent_viena' | 'bent' | 'daugiausia';

/** Viena patikrinama sąlyga: anketos laukas, operatorius, reikšmė. */
export interface Salyga {
  laukas: LaukoId;
  op: Operatorius;
  reiksme: Reiksme | Reiksme[];
}

export interface Taisykle {
  id: string;
  /** butina – netenkinus netinka; privalumas – keičia tikimybę; */
  rusis: 'butina' | 'privalumas';
  /** Tenkinama, kai tenkinama BENT VIENA sąlyga iš sąrašo. */
  arba: Salyga[];
  /** Sąlyga žmonių kalba, pvz. „Įmonė veikia bent 12 mėnesių“. */
  tekstas: string;
  /** Ką daryti, kad tiktų. Jei nėra, sąlygos pakeisti negalima. */
  kaipIstaisyti?: string;
  /** Nuoroda į dokumento punktą. */
  saltinis?: string;
}

export interface Priemone {
  id: string;
  demo: boolean;
  pavadinimas: string;
  skelbia: string;
  kamSkirta: string;
  santrauka: string;
  rusis: 'subsidija' | 'lengvatine_paskola' | 'garantija' | 'kompensacija';
  suma: { nuo: number | null; iki: number | null; pastaba?: string };
  /** Didžiausia dalis, kurią padengia parama (0–1). null – nežinoma. */
  intensyvumas: number | null;
  /** Didesnis ar mažesnis intensyvumas tam tikriems pareiškėjams (imamas pirmas tinkantis). */
  intensyvumoIsimtys?: { kai: Salyga; intensyvumas: number; tekstas: string }[];
  ismokejimas: { budas: 'po_islaidu' | 'avansas' | 'dalimis' | 'nezinoma'; avansas?: number; pastaba?: string };
  terminas: {
    tipas: 'data' | 'testinis' | 'nezinomas';
    /** YYYY-MM-DD arba YYYY-MM-DDTHH:MM, Vilniaus laiku */
    pradzia: string | null;
    pabaiga: string | null;
  };
  atranka: 'konkursas' | 'eile' | 'nezinoma';
  /** Kokia dalis paraiškų finansuota anksčiau. Tik su šaltiniu. */
  sekmesDalis: { reiksme: number; saltinis: string } | null;
  darboValandos: { nuo: number; iki: number };
  /** Mėnesiai nuo paraiškos pateikimo iki sprendimo ir nuo ataskaitos iki išmokėjimo. */
  trukmes: { vertinimasMen: number | null; ismokejimasMen: number | null };
  salygos: Taisykle[];
  dokumentai: string[];
  finansuojama: string[];
  nefinansuojama: string[];
  nuoroda: string | null;
  patikrinta: string | null;
  busena: Busena;
  /** Tik DEMO įrašams: kokią būseną imituoti. */
  demoBusena?: 'atvira' | 'planuojama';
}

/* ---------- Anketa ---------- */

export type LaukoId =
  | 'forma' | 'sritis' | 'vieta' | 'savivaldybe' | 'veiklosMenesiai' | 'darbuotojai' | 'pajamos'
  | 'amzius' | 'tikslai' | 'projektoSuma' | 'saviPinigai' | 'skolos' | 'pradeta' | 'deMinimis'
  | 'hektarai' | 'patirtis';

export interface Atsakymai {
  forma?: 'planuoja' | 'individuali' | 'imone' | 'ukininkas' | 'bendruomene';
  sritis?: string;
  vieta?: 'kaimas' | 'miestelis' | 'miestas' | 'didmiestis';
  savivaldybe?: string;
  veiklosMenesiai?: number;
  darbuotojai?: number;
  pajamos?: number;
  amzius?: number;
  tikslai?: string[];
  projektoSuma?: number;
  saviPinigai?: number;
  skolos?: 'nera' | 'yra' | 'isdestyta';
  pradeta?: 'ne' | 'taip';
  deMinimis?: number;
  hektarai?: number;
  patirtis?: 'pirma' | 'teike' | 'gavo';
}
/** Laukai, į kuriuos žmogus sąmoningai atsakė „nežinau“. */
export type Nezinau = Partial<Record<LaukoId, true>>;
