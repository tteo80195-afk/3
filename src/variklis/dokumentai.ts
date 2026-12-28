/** Dažniausi paraiškų dokumentai. Tai bendras darbinis sąrašas; galutinis visada yra kvietimo apraše. */
export interface Dokumentas {
  pavadinimas: string;
  kur: string;
  /** Mūsų įvertis, kiek valandų užtrunka, jei dokumento dar nėra. */
  valandos: number;
}

export const DOKUMENTAI: Record<string, Dokumentas> = {
  registracija: { pavadinimas: 'Veiklos registracijos įrodymas', kur: 'Įmonei – Registrų centro išrašas, individualiai veiklai – VMI pažyma, ūkiui – ūkininko ūkio registracijos pažymėjimas.', valandos: 0.5 },
  finansai: { pavadinimas: 'Praėjusių metų finansinės ataskaitos arba deklaracija', kur: 'Paprašykite buhalterio arba atsisiųskite savo pateiktą deklaraciją iš VMI sistemos.', valandos: 1 },
  mokesciai: { pavadinimas: 'Pažyma, kad nėra skolų VMI ir „Sodrai“', kur: 'Užsakoma internetu prisijungus prie VMI ir „Sodros“ paskyrų. Dažnai galioja ribotą laiką, tad neskubėkite per anksti.', valandos: 0.5 },
  pasiulymai: { pavadinimas: 'Pirkinių komerciniai pasiūlymai (kainos)', kur: 'Paprašykite bent trijų tiekėjų to paties daikto kainos raštu, su data ir rekvizitais.', valandos: 4 },
  verslo_planas: { pavadinimas: 'Verslo planas arba projekto aprašymas', kur: 'Juodraštį galite susidėti šio puslapio vedlyje, skiltyje „Paraiškos“.', valandos: 12 },
  biudzetas: { pavadinimas: 'Projekto biudžetas (sąmata)', kur: 'Vedlys iš jūsų pirkinių sąrašo sudarys lentelę.', valandos: 2 },
  de_minimis: { pavadinimas: 'Deklaracija apie gautą de minimis pagalbą', kur: 'Formą prideda kvietimo skelbėjas. Gautas sumas galite pasitikrinti pagalbos registre arba paprašyti skelbėjo.', valandos: 0.5 },
  finansavimas: { pavadinimas: 'Įrodymas, kad turite savo dalį pinigų', kur: 'Banko sąskaitos išrašas arba banko sprendimas dėl paskolos.', valandos: 1.5 },
  patalpos: { pavadinimas: 'Patalpų ar žemės nuosavybės arba nuomos dokumentai', kur: 'Registrų centro išrašas arba nuomos sutartis. Pasitikrinkite, ar sutartis galios visą projekto laiką.', valandos: 1.5 },
  leidimai: { pavadinimas: 'Statybos ar kiti leidimai', kur: 'Kreipkitės į savivaldybę. Gali užtrukti ilgiausiai iš visų dokumentų, tad aiškinkitės pirmą savaitę.', valandos: 8 },
  igaliojimas: { pavadinimas: 'Įgaliojimas arba susirinkimo protokolas', kur: 'Reikia, jei teikia ne vadovas arba sprendimą turi priimti nariai.', valandos: 2 },
  cv: { pavadinimas: 'Gyvenimo aprašymas ir kvalifikacijos įrodymai', kur: 'Diplomai, pažymėjimai, darbų nuotraukos, klientų rekomendacijos.', valandos: 1.5 },
  darbo_vieta: { pavadinimas: 'Darbo vietos aprašymas', kur: 'Pareigos, atlyginimas, darbo laikas, kokios priemonės reikalingos.', valandos: 1.5 },
  paseliai: { pavadinimas: 'Pasėlių deklaracija ir valdos duomenys', kur: 'Atsisiunčiama iš žemės ūkio informacinių sistemų arba gaunama seniūnijoje.', valandos: 1 },
  bendruomenes_pritarimas: { pavadinimas: 'Gyventojų poreikio įrodymas', kur: 'Trumpa apklausa, parašų lapas arba susirinkimo protokolas.', valandos: 3 },
};
