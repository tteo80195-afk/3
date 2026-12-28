import { TUSCIOS, type Reiksmes } from './formos';

/** Parodomasis kelias: dešimt iš trisdešimties išgalvotų klientų. Tyčia ne vien sėkmingi – trims šį mėnesį nėra ko siūlyti. */
export const PAVYZDINIAI = ['01', '03', '04', '08', '09', '12', '14', '16', '26', '28'];
export const pavyzdziuLentele = (csv: string) => { const [antraste, ...e] = csv.trim().split(/\r?\n/); return [antraste!, ...e.filter((x) => PAVYZDINIAI.includes(/^Pvz\. (\d+)/.exec(x)?.[1] ?? ''))].join('\n'); };

/** Kuo pildyti savo lentelę: pirma būtini stulpeliai, tada lemiamas, tada tikslinantys. */
export const STULPELIU_LAIPTAI = [['Forma', 'Savivaldybė'], ['Ko reikia'], ['Sritis', 'Veikia nuo', 'Darbuotojai', 'Skolos', 'Kaime']];
/** Ta pati lentelė, palikus tik kliento vardą ir nurodytus stulpelius. */
export const tikStulpeliai = (csv: string, pav: string[]) => { const e = csv.trim().split(/\r?\n/).map((x) => x.split(';')); const nr = ['Klientas', ...pav].map((x) => e[0]!.indexOf(x)); return e.map((x) => nr.map((i) => x[i] ?? '').join(';')).join('\n'); };
/** Ką apie klientą turėjo lentelė – kad matytųsi, iš ko padarytas atsakymas. */
export function klientoEilute(csv: string, vardas: string): string {
  const [a, ...e] = csv.trim().split(/\r?\n/).map((x) => x.split(';')); const k = e.find((x) => x[0] === vardas); const v = (p: string) => k?.[a!.indexOf(p)] ?? '';
  return [v('Forma'), v('Savivaldybė'), v('Sritis'), v('Veikia nuo') ? `veikia nuo ${v('Veikia nuo')}` : 'veiklos dar nepradėjo', `darbuotojų – ${v('Darbuotojai') || '0'}`, v('Skolos') === 'taip' ? 'turi skolų' : 'skolų nėra', `reikia: ${v('Ko reikia')}`].filter(Boolean).join('; ') + '.';
}

/** Išgalvoti atsakymai tikrai formai. Kiekviename laukelyje, kurį kas nors galėtų palaikyti tikru, matyti, kad tai pavyzdys. */
export const PAVYZDINES_FORMOS: Record<string, { klientas: string; imone: boolean; r: Reiksmes }> = {
  'svv-vilniaus-r': { klientas: '08', imone: true, r: { ...TUSCIOS,
    t: { vardas: 'PAVYZDYS, UAB „Išgalvoti metalo gaminiai“', kodas: '000000000', adresas: 'Pavyzdžio g. 1, Nemenčinė', veiklosAdresas: 'Pavyzdžio g. 1, Nemenčinė', telefonas: '+370 600 00000', pastas: 'pavyzdys@example.lt', bankas: 'Pavyzdinis bankas', saskaita: 'LT00 0000 0000 0000 0000', evrk: 'Metalo konstrukcijų gamyba, 25.11',
      problema: 'Suvirinimo aparatui 14 metų. Pernai jis gedo 9 kartus, dėl to vėlavo 6 užsakymai.', sprendimas: 'Nusipirkome naują suvirinimo aparatą. Gedimų nebėra, vienas gaminys trunka 40 minučių trumpiau. Pristatėme gaminius parodoje užsienyje.', kitas: '„Vienos įmonės“ deklaracija', vieta: 'Nemenčinė', pareigos: 'Direktorius', pasirasys: 'Vardenis Pavardenis' },
    n: { darbuotojai: 24, vietiniai: 15, pajamos: 1_900_000, turtas: 640_000 }, rusys: { iranga: 3400, parodos: 2000 }, priedai: { saskaitos: 2, apmokejimas: 2, irodymai: 3, kitas: 1 } } },
};
