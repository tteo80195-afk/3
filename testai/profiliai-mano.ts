import type { Profilis } from '../src/tipai';

/**
 * 10 išgalvotų profilių su RANKINIU atsakymu (surašytas skaitant šaltinių sąlygas, prieš paleidžiant variklį).
 * `dabar` ir `ruostis` – tik tos, kurios atitinka žmogaus tikslą. `svarbiausia` – viena, nuo kurios pradėtume.
 */
export interface Pavyzdys { id: string; kas: string; profilis: Profilis; dabar: string[]; ruostis: string[]; svarbiausia: string; kodel: string }
const bendra: Profilis = { kaimo_vietove: false, uzt_registruotas: false, skolos: false, de_minimis_3m: 0, nuosavos_lesos: 3000 };

export const PAVYZDZIAI: Pavyzdys[] = [
  { id: 'elektrikas', kas: 'Elektrikas su individualia veikla Kaune, 2,5 metų, nori įrankių',
    profilis: { ...bendra, formos: ['individuali_veikla'], savivaldybe: 'Kauno m.', veiklos_men: 30, darbuotojai: 0, apyvarta: 24000, amzius: 38, sektorius: 'statyba', tikslai: ['iranga'] },
    dabar: ['ilte-garantijos-ukiui', 'ilte-startuok', 'ilte-akf3', 'ilte-aviete', 'ilte-investicines-verslui', 'ilte-garantija-ind', 'ilte-portfelines3'], ruostis: [],
    svarbiausia: 'ilte-startuok', kodel: 'Negrąžinamos paramos įrankiams Kauno mieste neradome; „Startuok“ taiko 50 % palūkanų nuolaidą veikiantiems iki 3 metų.' },
  { id: 'mb-taurage', kas: '3 žmonių MB Tauragėje, medžio gaminiai',
    profilis: { ...bendra, formos: ['mb'], savivaldybe: 'Tauragės r.', veiklos_men: 20, darbuotojai: 3, apyvarta: 80000, amzius: 34, sektorius: 'gamyba', tikslai: ['iranga', 'rinkodara'] },
    dabar: ['ilte-garantijos-ukiui', 'ilte-startuok', 'ilte-akf3', 'ilte-aviete', 'ilte-investicines-verslui', 'ilte-pokytis', 'ilte-garantija-ind', 'ilte-portfelines3', 'verslo-diagnostika', 'spiecius', 'mentoriai', 'tarptautines-parodos'], ruostis: ['step-defence', 'tautinis-paveldas'],
    svarbiausia: 'ilte-startuok', kodel: 'Veikia iki 3 metų; dalis paskolos gali būti nurašyta. Negrąžinama (tautinis paveldas) – tik su sertifikatu, tai pasakome atskirai.' },
  { id: 'jaunas-ukininkas', kas: 'Jaunas ūkininkas Pasvalio rajone, ūkiui 14 mėnesių',
    profilis: { ...bendra, formos: ['ukininkas'], savivaldybe: 'Pasvalio r.', veiklos_men: 14, darbuotojai: 0, apyvarta: 12000, amzius: 27, sektorius: 'zemes_ukis', kaimo_vietove: true, tikslai: ['ukio_modernizavimas', 'iranga'] },
    dabar: ['trumpos-grandines-2026', 'svv-pasvalio-r', 'ilte-portfelines3', 'ilte-tvarus-ukininkavimas', 'ilte-palukanu-kompensavimas-ukiui', 'ilte-garantijos-ukiui'],
    ruostis: ['trumpos-grandines-2027', 'jaunuju-ukininku-paskola', 'jaunuju-ukininku-dotacija', 'labai-smulkiu-ukiu', 'ukio-peremimas', 'vvg-pasvalio-ukis', 'vvg-pasvalio-verslas'],
    svarbiausia: 'jaunuju-ukininku-dotacija', kodel: 'Didžiausia negrąžinama suma, skirta būtent iki 40 metų ūkininkams.' },
  { id: 'kaimo-bendruomene', kas: 'Kaimo bendruomenė Pasvalio rajone, šventė ir erdvė',
    profilis: { ...bendra, formos: ['bendruomene'], savivaldybe: 'Pasvalio r.', veiklos_men: 96, darbuotojai: 0, apyvarta: 4000, sektorius: 'kultura', kaimo_vietove: true, tikslai: ['bendruomenes_veikla'] },
    dabar: ['kam-nvo-2027', 'socialinis-verslas'], ruostis: ['kaimo-bendruomenes', 'nvo-pasvalio-r', 'vvg-pasvalio-bendruomenes'],
    svarbiausia: 'vvg-pasvalio-bendruomenes', kodel: 'Vietos veiklos grupė – iki 18 183 €, pirmą ketvirtį; nacionalinė parama turtui – iki 3 500 €, rajono konkursas – iki 1 000 €.' },
  { id: 'bedarbis', kas: 'Bedarbis Šiauliuose, 47 m., nori pradėti paslaugų veiklą',
    profilis: { ...bendra, formos: ['gyventojas'], savivaldybe: 'Šiaulių m.', uzt_registruotas: true, amzius: 47, sektorius: 'paslaugos', nuosavos_lesos: 1500, tikslai: ['steigimas', 'iranga'] },
    dabar: ['ilte-verslumas3', 'erasmus-verslininkams', 'spiecius', 'mentoriai', 'socialinis-verslas'], ruostis: ['siauliu-m-konkursas-45', 'siauliu-m-inovatyvus'],
    svarbiausia: 'siauliu-m-konkursas-45', kodel: 'Negrąžinami pinigai vyresniems nei 45 m.; veiklą įregistruoti reikia tik laimėjus. Kol datos nėra – paskola iki 25 000 €.' },
  { id: 'gamybos-uab', kas: '40 žmonių gamybos UAB Panevėžyje, 10 metų',
    profilis: { ...bendra, formos: ['uab'], savivaldybe: 'Panevėžio m.', veiklos_men: 120, darbuotojai: 40, apyvarta: 3200000, amzius: 51, sektorius: 'gamyba', nuosavos_lesos: 100000, tikslai: ['iranga', 'skaitmeninimas'] },
    dabar: ['ilte-garantijos-ukiui', 'ilte-akf3', 'ilte-aviete', 'ilte-investicines-verslui', 'ilte-pokytis', 'ilte-garantija-ind', 'ilte-portfelines3', 'inomokymai', 'skaitmeniniu-inovaciju-centrai', 'verslo-diagnostika', 'spiecius'], ruostis: ['step-defence'],
    svarbiausia: 'ilte-pokytis', kodel: 'Vienintelė skirta būtent pramonei: iki 30 % paskolos gali virsti dotacija.' },
  { id: 'kirpeja', kas: 'Kirpėja su verslo liudijimu Kaišiadorių rajone, 7 mėnesiai',
    profilis: { ...bendra, formos: ['verslo_liudijimas'], savivaldybe: 'Kaišiadorių r.', veiklos_men: 7, darbuotojai: 0, apyvarta: 5000, amzius: 29, sektorius: 'paslaugos', nuosavos_lesos: 800, tikslai: ['iranga', 'rinkodara'] },
    dabar: ['ilte-garantijos-ukiui', 'ilte-verslumas3', 'ilte-startuok', 'ilte-akf3', 'ilte-aviete', 'ilte-investicines-verslui', 'ilte-garantija-ind', 'ilte-portfelines3', 'verslo-diagnostika', 'spiecius', 'mentoriai'],
    ruostis: ['svv-kaisiadoriu-ideja'],
    svarbiausia: 'svv-kaisiadoriu-ideja', kodel: 'Savo rajono subsidija iki 3 000 €, grąžinti nereikia, priėmimas prasideda vasario 1 d.' },
  { id: 'vsi', kas: 'VšĮ Kaune, socialinės paslaugos, 4 metai',
    profilis: { ...bendra, formos: ['vsi'], savivaldybe: 'Kauno m.', veiklos_men: 48, darbuotojai: 4, apyvarta: 60000, sektorius: 'socialine', tikslai: ['bendruomenes_veikla', 'mokymai'] },
    dabar: ['iniciatyvos-kaunui', 'kam-nvo-2027', 'uzt-pameistryste', 'socialinis-verslas', 'mentoriai'], ruostis: [],
    svarbiausia: 'iniciatyvos-kaunui', kodel: 'Savo miesto kvietimas, terminas – sausio 11 d. Jo dalis – socialinių paslaugų projektai, dengia iki 80 %.' },
  { id: 'it-startuolis', kas: '2 metų IT startuolis Kaune, 5 žmonės, kuria DI produktą',
    profilis: { ...bendra, formos: ['uab'], savivaldybe: 'Kauno m.', veiklos_men: 24, darbuotojai: 5, apyvarta: 120000, amzius: 30, sektorius: 'it', nuosavos_lesos: 30000, tikslai: ['di', 'mtep'] },
    dabar: ['ilte-pokytis', 'eic-accelerator', 'eurostars-12', 'inomokymai', 'skaitmeniniu-inovaciju-centrai'], ruostis: ['step-defence'],
    svarbiausia: 'skaitmeniniu-inovaciju-centrai', kodel: 'DI kvietimas reikalauja bent 145 000 € pajamų kasmet, o čia 120 000 €. „EIC Accelerator“ sumos per didelės, todėl dabar – nemokami bandymai.' },
  { id: 'kooperatyvas', kas: 'Pieno kooperatyvas Biržų rajone, 5 metai',
    profilis: { ...bendra, formos: ['kooperatyvas'], savivaldybe: 'Biržų r.', veiklos_men: 60, darbuotojai: 8, apyvarta: 400000, sektorius: 'zemes_ukis', kaimo_vietove: true, nuosavos_lesos: 40000, tikslai: ['ukio_modernizavimas', 'iranga'] },
    dabar: ['ilte-pokytis', 'trumpos-grandines-2026', 'ilte-portfelines3', 'ilte-tvarus-ukininkavimas', 'ilte-perdirbimas', 'ilte-palukanu-kompensavimas-ukiui', 'ilte-garantijos-ukiui', 'ilte-aviete'],
    ruostis: ['trumpos-grandines-2027', 'labai-smulkiu-ukiu'],
    svarbiausia: 'trumpos-grandines-2027', kodel: 'Kooperatyvams tiesiogiai skirta negrąžinama parama; 2026 m. kvietimas baigiasi po dviejų dienų, tad realu ruoštis balandžiui.' },
];
