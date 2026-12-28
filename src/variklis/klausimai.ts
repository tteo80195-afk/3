import type { Atsakymai, LaukoId, Nezinau } from '../tipai';

export interface Variantas { id: string; tekstas: string; paaiskinimas?: string }

export interface Klausimas {
  id: LaukoId;
  klausimas: string;
  /** Trumpas pavadinimas suvestinėms, pvz. „Darbuotojai“. */
  trumpai: string;
  /** Kodėl klausiame – rodoma po klausimu. */
  kodel: string;
  tipas: 'vienas' | 'keli' | 'skaicius' | 'sarasas';
  variantai?: Variantas[];
  vienetas?: string;
  /** Greiti pasirinkimai skaičiams. */
  greiti?: { tekstas: string; reiksme: number }[];
  max?: number;
  /** Ar galima atsakyti „nežinau“. */
  nezinau?: string;
  rodyti?: (a: Atsakymai) => boolean;
}

export const FORMOS: Variantas[] = [
  { id: 'individuali', tekstas: 'Dirbu pats sau', paaiskinimas: 'individuali veikla arba verslo liudijimas' },
  { id: 'imone', tekstas: 'Turiu įmonę', paaiskinimas: 'MB, UAB, IĮ ar kita' },
  { id: 'ukininkas', tekstas: 'Ūkininkauju', paaiskinimas: 'ūkis įregistruotas arba deklaruoju pasėlius' },
  { id: 'bendruomene', tekstas: 'Atstovauju bendruomenei', paaiskinimas: 'bendruomenė, asociacija, VšĮ, fondas' },
  { id: 'planuoja', tekstas: 'Dar tik planuoju pradėti', paaiskinimas: 'veikla dar neregistruota' },
];

export const SRITYS: Variantas[] = [
  { id: 'statyba', tekstas: 'Statyba ir remontas' },
  { id: 'gamyba', tekstas: 'Gamyba, medis, metalas' },
  { id: 'maisto_gamyba', tekstas: 'Maisto gamyba' },
  { id: 'zemes_ukis', tekstas: 'Žemės ūkis' },
  { id: 'auto', tekstas: 'Automobilių remontas' },
  { id: 'transportas', tekstas: 'Transportas, pervežimai' },
  { id: 'maitinimas', tekstas: 'Kavinė, maitinimas' },
  { id: 'turizmas', tekstas: 'Turizmas, nakvynė' },
  { id: 'prekyba', tekstas: 'Prekyba' },
  { id: 'grozis', tekstas: 'Grožis, sveikatingumas' },
  { id: 'it', tekstas: 'IT, dizainas, konsultacijos' },
  { id: 'kuryba', tekstas: 'Kultūra, amatai, kūryba' },
  { id: 'socialine', tekstas: 'Socialinės paslaugos, švietimas' },
  { id: 'kita', tekstas: 'Kita' },
];

export const TIKSLAI: Variantas[] = [
  { id: 'iranga', tekstas: 'Įranga ir įrankiai' },
  { id: 'technika', tekstas: 'Žemės ūkio technika' },
  { id: 'patalpos', tekstas: 'Patalpos, statyba, remontas' },
  { id: 'energija', tekstas: 'Saulės elektrinė, šildymas, energijos taupymas' },
  { id: 'skaitmena', tekstas: 'Programos, e. parduotuvė, automatizavimas' },
  { id: 'darbuotojai', tekstas: 'Įdarbinti žmogų' },
  { id: 'mokymai', tekstas: 'Mokymai sau ar komandai' },
  { id: 'eksportas', tekstas: 'Parduoti užsienyje, parodos' },
  { id: 'pradzia', tekstas: 'Pradėti veiklą' },
  { id: 'transportas', tekstas: 'Automobilis, transportas' },
  { id: 'erdve', tekstas: 'Bendruomenės erdvė ar renginiai' },
  { id: 'apyvarta', tekstas: 'Apyvartinės lėšos' },
];

export const SAVIVALDYBES = [
  'Akmenės r.', 'Alytaus m.', 'Alytaus r.', 'Anykščių r.', 'Birštono', 'Biržų r.', 'Druskininkų', 'Elektrėnų',
  'Ignalinos r.', 'Jonavos r.', 'Joniškio r.', 'Jurbarko r.', 'Kaišiadorių r.', 'Kalvarijos', 'Kauno m.', 'Kauno r.',
  'Kazlų Rūdos', 'Kelmės r.', 'Kėdainių r.', 'Klaipėdos m.', 'Klaipėdos r.', 'Kretingos r.', 'Kupiškio r.', 'Lazdijų r.',
  'Marijampolės', 'Mažeikių r.', 'Molėtų r.', 'Neringos', 'Pagėgių', 'Pakruojo r.', 'Palangos m.', 'Panevėžio m.',
  'Panevėžio r.', 'Pasvalio r.', 'Plungės r.', 'Prienų r.', 'Radviliškio r.', 'Raseinių r.', 'Rietavo', 'Rokiškio r.',
  'Skuodo r.', 'Šakių r.', 'Šalčininkų r.', 'Šiaulių m.', 'Šiaulių r.', 'Šilalės r.', 'Šilutės r.', 'Širvintų r.',
  'Švenčionių r.', 'Tauragės r.', 'Telšių r.', 'Trakų r.', 'Ukmergės r.', 'Utenos r.', 'Varėnos r.', 'Vilkaviškio r.',
  'Vilniaus m.', 'Vilniaus r.', 'Visagino', 'Zarasų r.',
];

const veikia = (a: Atsakymai) => a.forma !== 'planuoja';

export const KLAUSIMAI: Klausimas[] = [
  {
    id: 'forma', trumpai: 'Kas esate', tipas: 'vienas', klausimas: 'Kas esate?', variantai: FORMOS,
    kodel: 'Nuo to labiausiai priklauso, kurios paramos jums apskritai skirtos.',
  },
  {
    id: 'sritis', trumpai: 'Veikla', tipas: 'vienas', klausimas: 'Kokia veikla užsiimate?', variantai: SRITYS,
    kodel: 'Dalis paramų skirta tik tam tikroms veikloms. Jei jų kelios, rinkitės pagrindinę.',
    rodyti: (a) => a.forma !== 'bendruomene',
  },
  {
    id: 'tikslai', trumpai: 'Kam reikia pinigų', tipas: 'keli', klausimas: 'Kam reikia pinigų?', variantai: TIKSLAI,
    kodel: 'Pažymėkite viską, kas tinka. Rodysime paramas, kurios tai finansuoja.',
  },
  {
    id: 'vieta', trumpai: 'Vieta', tipas: 'vienas', klausimas: 'Kur vyks veikla?',
    kodel: 'Kaimo ir mažų miestelių paramos dažnai atskiros nuo miesto.',
    variantai: [
      { id: 'kaimas', tekstas: 'Kaime ar vienkiemyje' },
      { id: 'miestelis', tekstas: 'Miestelyje', paaiskinimas: 'iki maždaug 6 000 gyventojų' },
      { id: 'miestas', tekstas: 'Mieste' },
      { id: 'didmiestis', tekstas: 'Vilniuje, Kaune ar Klaipėdoje' },
    ],
  },
  {
    id: 'savivaldybe', trumpai: 'Savivaldybė', tipas: 'sarasas', klausimas: 'Kurioje savivaldybėje?',
    kodel: 'Savivaldybės turi savo nedideles smulkiojo verslo programas.', nezinau: 'Praleisti',
    variantai: SAVIVALDYBES.map((s) => ({ id: s, tekstas: s })),
  },
  {
    id: 'veiklosMenesiai', trumpai: 'Veikia', tipas: 'skaicius', klausimas: 'Kiek laiko veikiate?', vienetas: 'mėn.',
    kodel: 'Vienos paramos skirtos naujokams, kitos – tik veikiantiems bent metus ar dvejus.', max: 1200, nezinau: 'Nežinau tiksliai',
    greiti: [
      { tekstas: 'Iki pusmečio', reiksme: 3 }, { tekstas: 'Apie metus', reiksme: 12 }, { tekstas: '2 metus', reiksme: 24 },
      { tekstas: '3 metus', reiksme: 36 }, { tekstas: '5 metus ar ilgiau', reiksme: 60 },
    ],
    rodyti: veikia,
  },
  {
    id: 'darbuotojai', trumpai: 'Darbuotojai', tipas: 'skaicius', klausimas: 'Kiek žmonių dirba pas jus?', vienetas: 'žm.',
    kodel: 'Skaičiuokite samdomus darbuotojus, savęs neįtraukite. Pagal tai nustatomas įmonės dydis.', max: 5000, nezinau: 'Nežinau',
    greiti: [
      { tekstas: 'Nė vieno', reiksme: 0 }, { tekstas: '1', reiksme: 1 }, { tekstas: '2–4', reiksme: 3 },
      { tekstas: '5–9', reiksme: 7 }, { tekstas: '10–49', reiksme: 25 },
    ],
    rodyti: veikia,
  },
  {
    id: 'pajamos', trumpai: 'Metinės pajamos', tipas: 'skaicius', klausimas: 'Kiek pajamų gavote per praėjusius metus?', vienetas: '€',
    kodel: 'Kai kur reikalaujama mažiausių pajamų – taip tikrinama, ar veikla tikra. Pakanka apytikslės sumos.', max: 50_000_000, nezinau: 'Nenoriu sakyti',
    greiti: [
      { tekstas: 'Iki 10 000 €', reiksme: 5000 }, { tekstas: 'Apie 25 000 €', reiksme: 25000 }, { tekstas: 'Apie 60 000 €', reiksme: 60000 },
      { tekstas: 'Apie 150 000 €', reiksme: 150000 }, { tekstas: 'Per 300 000 €', reiksme: 350000 },
    ],
    rodyti: veikia,
  },
  {
    id: 'hektarai', trumpai: 'Žemė', tipas: 'skaicius', klausimas: 'Kiek hektarų dirbate?', vienetas: 'ha',
    kodel: 'Ūkio dydis lemia, ar priklausote smulkiesiems ūkiams.', max: 20000, nezinau: 'Nežinau',
    greiti: [
      { tekstas: 'Iki 5 ha', reiksme: 3 }, { tekstas: 'Apie 10 ha', reiksme: 10 }, { tekstas: 'Apie 30 ha', reiksme: 30 }, { tekstas: '100 ha ir daugiau', reiksme: 100 },
    ],
    rodyti: (a) => a.forma === 'ukininkas' || (a.forma === 'planuoja' && a.sritis === 'zemes_ukis'),
  },
  {
    id: 'amzius', trumpai: 'Amžius', tipas: 'skaicius', klausimas: 'Kiek jums metų?', vienetas: 'm.',
    kodel: 'Yra atskirų paramų jauniems žmonėms ir vyresniems nei 50 metų.', max: 110, nezinau: 'Nenoriu sakyti',
    greiti: [
      { tekstas: 'Iki 29', reiksme: 27 }, { tekstas: '30–40', reiksme: 35 }, { tekstas: '41–50', reiksme: 45 }, { tekstas: 'Per 50', reiksme: 55 },
    ],
    rodyti: (a) => a.forma !== 'bendruomene',
  },
  {
    id: 'projektoSuma', trumpai: 'Projekto kaina', tipas: 'skaicius', klausimas: 'Kiek kainuotų viskas, ką norite padaryti?', vienetas: '€',
    kodel: 'Visa suma, ne tik parama. Pakanka spėjimo – vėliau galėsite pakeisti.', max: 20_000_000, nezinau: 'Dar neskaičiavau',
    greiti: [
      { tekstas: '3 000 €', reiksme: 3000 }, { tekstas: '10 000 €', reiksme: 10000 }, { tekstas: '25 000 €', reiksme: 25000 },
      { tekstas: '60 000 €', reiksme: 60000 }, { tekstas: '150 000 €', reiksme: 150000 },
    ],
  },
  {
    id: 'saviPinigai', trumpai: 'Savi pinigai', tipas: 'skaicius', klausimas: 'Kiek savų pinigų galėtumėte skirti?', vienetas: '€',
    kodel: 'Parama dažnai išmokama tik po to, kai jau sumokėjote. Patikrinsime, ar užteks.', max: 20_000_000, nezinau: 'Dar nežinau',
    greiti: [
      { tekstas: 'Beveik nieko', reiksme: 0 }, { tekstas: '2 000 €', reiksme: 2000 }, { tekstas: '5 000 €', reiksme: 5000 },
      { tekstas: '15 000 €', reiksme: 15000 }, { tekstas: '50 000 €', reiksme: 50000 },
    ],
  },
  {
    id: 'pradeta', trumpai: 'Ar pradėta', tipas: 'vienas', klausimas: 'Ar jau ką nors užsakėte ar sumokėjote?',
    kodel: 'Išlaidos, patirtos iki paraiškos, dažnai nebefinansuojamos.',
    variantai: [
      { id: 'ne', tekstas: 'Ne, dar nieko' },
      { id: 'taip', tekstas: 'Taip', paaiskinimas: 'pasirašyta sutartis, sumokėtas avansas arba darbai pradėti' },
    ],
  },
  {
    id: 'skolos', trumpai: 'Skolos', tipas: 'vienas', klausimas: 'Ar turite skolų VMI arba „Sodrai“?', nezinau: 'Nežinau',
    kodel: 'Skola mokesčiams yra dažna atmetimo priežastis. Ją verta sutvarkyti pirmiausia.',
    variantai: [
      { id: 'nera', tekstas: 'Neturiu' },
      { id: 'isdestyta', tekstas: 'Turiu, bet išdėstyta dalimis' },
      { id: 'yra', tekstas: 'Turiu' },
    ],
  },
  {
    id: 'deMinimis', trumpai: 'Jau gauta parama', tipas: 'skaicius', klausimas: 'Kiek valstybės paramos gavote per 3 metus?', vienetas: '€',
    kodel: 'Nereikšmingai (de minimis) pagalbai galioja bendra trejų metų riba.', max: 5_000_000, nezinau: 'Nežinau',
    greiti: [
      { tekstas: 'Nieko', reiksme: 0 }, { tekstas: 'Iki 10 000 €', reiksme: 7000 }, { tekstas: 'Apie 50 000 €', reiksme: 50000 },
    ],
    rodyti: veikia,
  },
  {
    id: 'patirtis', trumpai: 'Patirtis', tipas: 'vienas', klausimas: 'Ar esate teikę paraišką paramai?',
    kodel: 'Pirmą kartą viskas trunka ilgiau – tai įskaičiuosime į darbo valandas.',
    variantai: [
      { id: 'pirma', tekstas: 'Ne, tai būtų pirmas kartas' },
      { id: 'teike', tekstas: 'Taip, bet paramos negavau' },
      { id: 'gavo', tekstas: 'Taip, ir paramą gavau' },
    ],
  },
];

export const klausimas = (id: LaukoId): Klausimas => KLAUSIMAI.find((k) => k.id === id)!;

export const matomiKlausimai = (a: Atsakymai): Klausimas[] => KLAUSIMAI.filter((k) => !k.rodyti || k.rodyti(a));

/** Įrašo reikšmes, kurios aiškios iš kitų atsakymų, ir pašalina paslėptų klausimų likučius. */
export function papildyti(a: Atsakymai): Atsakymai {
  const matomi = new Set(matomiKlausimai(a).map((k) => k.id));
  const b: Atsakymai = Object.fromEntries(Object.entries(a).filter(([k]) => matomi.has(k as LaukoId)));
  if (a.forma === 'planuoja') Object.assign(b, { veiklosMenesiai: 0, darbuotojai: 0, pajamos: 0, deMinimis: 0 });
  if (a.forma === 'bendruomene') b.sritis = 'socialine';
  if (a.forma && a.forma !== 'ukininkas' && b.hektarai === undefined && a.forma !== 'planuoja') b.hektarai = 0;
  return b;
}

export const skaicius = (n: number) => Math.round(n).toLocaleString('lt-LT').replace(/\u00a0|\s/g, '\u00a0');
export const eurai = (n: number) => `${skaicius(n)}\u00a0€`;

/** Atsakymas žmonių kalba. */
export function atsakymoTekstas(id: LaukoId, a: Atsakymai, nezinau: Nezinau = {}): string {
  const v = a[id];
  if (v === undefined) return nezinau[id] ? 'nenurodyta' : 'neatsakyta';
  const k = klausimas(id);
  if (k.variantai) {
    const pav = (x: string) => k.variantai!.find((o) => o.id === x)?.tekstas ?? x;
    return Array.isArray(v) ? (v.length ? v.map(pav).join(', ') : 'nieko nepažymėta') : pav(String(v));
  }
  if (k.vienetas === '€') return eurai(v as number);
  if (id === 'veiklosMenesiai') return v === 0 ? 'dar neveikia' : `${skaicius(v as number)} mėn.`;
  return `${skaicius(v as number)} ${k.vienetas ?? ''}`.trim();
}
