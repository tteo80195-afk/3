import { readFileSync } from 'node:fs';

/** Bandomasis elektrikas: visi atsakymai išgalvoti. */
export const BUSENA = {
  v: 2, nezinau: {}, eile: ['formos', 'savivaldybe', 'tikslai', 'skolos', 'darbuotojai', 'sektorius', 'nuosavos_lesos'],
  atsakymai: { formos: ['individuali_veikla'], savivaldybe: 'Ukmergės r.', tikslai: ['iranga', 'mokymai'], skolos: false, darbuotojai: 0, sektorius: 'statyba', nuosavos_lesos: { nuo: 3000, iki: 9999 } },
  projektoSuma: 18000, patirtis: 'pirma', turimiDokumentai: ['registracija'], skaiciuokles: {}, planas: ['demo-iranga-kaimo-meistrams', 'demo-mokymai-meistrams', 'demo-savivaldybes-smulkiesiems'], atlikta: [], juodrasciai: {}, pirkimai: {},
};
export const TUSCIA = { ...BUSENA, atsakymai: {}, eile: [], projektoSuma: null, patirtis: null, turimiDokumentai: [], planas: [] };
const KAIMAS = { ...BUSENA, atsakymai: { ...BUSENA.atsakymai, kaimo_vietove: true, veiklos_men: { nuo: 24, iki: 35 } }, eile: [...BUSENA.eile, 'kaimo_vietove', 'veiklos_men'] };
export const JUODRASTIS = {
  id: 'pvz', priemone: 'demo-iranga-kaimo-meistrams', pavadinimas: 'Naujos staklės baldų dirbtuvėms', vardas: 'Medžio darbai', keista: '2026-12-28T10:00:00Z',
  veikla: 'gaminu baldus pagal užsakymą gyventojams ir mažoms kavinėms , daugiausia stalus ir virtuves', patirtis: 'Dirbu 6 metus, per pernai atlikau 48 užsakymus.',
  problema: 'Plokštes pjaunu senomis staklėmis,po kiekvieno pjūvio kraštus šlifuoju rankomis. didesnių užsakymų atsisakau, nes nespėju',
  zala: 'Kiekvienam užsakymui sugaištu 6 valandas šlifavimui. Pernai atsisakiau 14 užsakymų - tai apie 9000 eurų',
  sprendimas: 'nupirksiu formatines pjovimo stakles su dulkių ištraukimu ir pastatysiu jas dabartinėse dirbtuvėse', kodel: 'Pigesnės netinka, nes nepjauna 3 metrų plokščių.',
  pirkiniai: [{ pav: 'Formatinės pjovimo staklės', kiekis: 1, kaina: 14500, kam: 'plokštėms pjauti be šlifavimo', pasiulymas: true }, { pav: 'Dulkių ištraukimo įrenginys', kiekis: 1, kaina: 3499.99, kam: 'saugiam darbui', pasiulymas: false }],
  procentai: 60, riba: 40000, rodikliai: [{ pav: 'Užsakymai per mėnesį', dabar: '4', bus: '6', kada: '2028 m. sausio' }, { pav: 'Vieno užsakymo trukmė, val.', dabar: '40', bus: '30', kada: '' }],
  nauda: 'Klientai baldų lauks 3 savaites vietoj 6.', darbai: [{ pav: 'Užsakymas', nuo: 1, trukme: 1 }, { pav: 'Pristatymas ir montavimas', nuo: 2, trukme: 2 }], savoLesos: 'turiu 8000 eurų santaupų', testinumas: '',
  rizikos: [{ rizika: 'Pabrangs įranga', atsakas: 'Kainą fiksuosime pasiūlyme raštu' }],
};
const SU_JUODRASCIU = { ...KAIMAS, juodrasciai: { pvz: JUODRASTIS } };
const PASIULYMAS = {
  id: 'pvz', keista: '2026-12-28T10:00:00Z', pavadinimas: 'Mokyklos koridoriaus apšvietimo keitimas', pirkejas: 'Bandomoji mokykla (išgalvota)', nr: '00000000', terminas: '2027-01-14', vardas: 'Vardenis Pavardenis', veiklosNr: '000000', kontaktai: '',
  darbai: 'nuimsiu 24 senus šviestuvus, sumontuosiu naujus LED šviestuvus ir išvešiu atliekas', atlikimas: 'per 20 darbo dienų nuo sutarties pasirašymo', garantija: '', galiojaDienu: 60, atskirai: true, atsakymai: { reikalavimai: 'taip', spesiu: 'taip', dokumentai: 'ne' },
  kaina: { medziagos: 1680, valandos: 46, ikainis: 24, km: 180, kmKaina: 0.3, kita: 120, rengimoVal: 5, atsarga: 10, pelnas: 10, pvmMoketojas: true, pvm: 21, biudzetas: 4000 },
};
const SU_PIRKIMU = { ...BUSENA, atlikta: ['pirkimai:registracija'], pirkimai: { ppvz: { ...PASIULYMAS, id: 'ppvz' }, nustatymai: { amatas: 'elektra', iki: 20000, vardas: 'Vardenis Pavardenis' } } };
export const EKRANAI = [
  { vardas: 'pirkimai', kelias: 'pirkimai', busena: SU_PIRKIMU },
  { vardas: 'pirkimai-tuscia', kelias: 'pirkimai', busena: TUSCIA },
  { vardas: 'pirkimai-dalyvauti', kelias: 'pirkimai/dalyvauti', busena: SU_PIRKIMU },
  { vardas: 'pasiulymai', kelias: 'pirkimai/pasiulymai', busena: SU_PIRKIMU },
  { vardas: 'pasiulymas-pirkimas', kelias: 'pasiulymas/ppvz/pirkimas', busena: SU_PIRKIMU },
  { vardas: 'pasiulymas-kaina', kelias: 'pasiulymas/ppvz/kaina', busena: SU_PIRKIMU },
  { vardas: 'pasiulymas-dokumentas', kelias: 'pasiulymas/ppvz/dokumentas', busena: SU_PIRKIMU },
  { vardas: 'paraiskos', kelias: 'paraiskos', busena: SU_JUODRASCIU },
  { vardas: 'paraiska-problema', kelias: 'paraiska/pvz/problema', busena: SU_JUODRASCIU },
  { vardas: 'paraiska-islaidos', kelias: 'paraiska/pvz/islaidos', busena: SU_JUODRASCIU },
  { vardas: 'paraiska-perziura', kelias: 'paraiska/pvz/perziura', busena: SU_JUODRASCIU },
  { vardas: 'pradzia', kelias: '', busena: TUSCIA },
  { vardas: 'anketa-savivaldybe', kelias: 'anketa/savivaldybe' },
  { vardas: 'anketa-tikslai', kelias: 'anketa/tikslai' },
  { vardas: 'anketa-lesos', kelias: 'anketa/nuosavos_lesos' },
  { vardas: 'rezultatai', kelias: 'rezultatai' },
  { vardas: 'priemone', kelias: 'priemone/demo-iranga-kaimo-meistrams', busena: KAIMAS },
  { vardas: 'terminai', kelias: 'terminai' },
  { vardas: 'planas', kelias: 'planas', busena: KAIMAS },
  { vardas: 'apsauga', kelias: 'apsauga' },
  { vardas: 'duomenys', kelias: 'duomenys' },
];

/* ---------- Tikri duomenys ---------- */
const BENDRA = { kaimo_vietove: false, uzt_registruotas: false, skolos: false, de_minimis_3m: 0, nuosavos_lesos: 3000 };
const zmogus = (atsakymai, kita = {}) => ({ ...TUSCIA, atsakymai: { ...BENDRA, ...atsakymai }, eile: Object.keys(atsakymai), ...kita });
export const ZMONES = {
  elektrikas: zmogus({ formos: ['individuali_veikla'], savivaldybe: 'Šiaulių r.', veiklos_men: 18, darbuotojai: 0, apyvarta: 22000, amzius: 34, sektorius: 'statyba', tikslai: ['iranga'] }, { projektoSuma: 5000 }),
  kirpeja: zmogus({ formos: ['verslo_liudijimas'], savivaldybe: 'Radviliškio r.', veiklos_men: 4, darbuotojai: 0, apyvarta: 5000, amzius: 29, sektorius: 'paslaugos', tikslai: ['iranga'] }),
  mb: zmogus({ formos: ['mb'], savivaldybe: 'Kauno m.', veiklos_men: 24, darbuotojai: 3, apyvarta: 90000, amzius: 36, sektorius: 'paslaugos', tikslai: ['iranga'] }),
  itSkola: zmogus({ formos: ['uab'], savivaldybe: 'Kauno r.', veiklos_men: 30, darbuotojai: 5, apyvarta: 150000, amzius: 33, sektorius: 'it', tikslai: ['di'], skolos: true }),
  siauliai: zmogus({ formos: ['mb'], savivaldybe: 'Šiaulių m.', veiklos_men: 30, darbuotojai: 2, apyvarta: 60000, amzius: 38, sektorius: 'gamyba', tikslai: ['iranga'] }, { projektoSuma: 4000 }),
  sodyba: zmogus({ formos: ['gyventojas'], savivaldybe: 'Molėtų r.', veiklos_men: 0, darbuotojai: 0, apyvarta: 0, amzius: 45, sektorius: 'turizmas', tikslai: ['steigimas', 'iranga'], kaimo_vietove: true }, { projektoSuma: 40000 }),
  jurbarkas: zmogus({ formos: ['individuali_veikla'], savivaldybe: 'Jurbarko r.', veiklos_men: 18, darbuotojai: 0, apyvarta: 22000, amzius: 34, sektorius: 'statyba', tikslai: ['iranga'] }, { projektoSuma: 3000 }),
  niekas: zmogus({ formos: ['gyventojas'], savivaldybe: 'Vilniaus m.', amzius: 40, sektorius: 'paslaugos', tikslai: ['patalpos'] }),
};
/** Prieš mėnesį matytas sąrašas: vienos priemonės dar nebuvo, kitos data ir suma buvo kitokios. */
const VISOS = JSON.parse(readFileSync(new URL('../data/priemones.json', import.meta.url), 'utf8'));
const MATYTA = { data: '2026-11-28', p: Object.fromEntries(VISOS.filter((p) => p.id !== 'svv-siauliu-r').map((p) => [p.id, { s: p.statusas, nuo: p.terminas.nuo, iki: p.id === 'uzt-subsidija' ? '2026-12-20' : p.terminas.iki, max: p.id === 'ilte-startuok' ? 50000 : p.suma.max, pav: p.pavadinimas }])) };
MATYTA.p.isgalvota = { s: 'atviras', nuo: null, iki: '2027-03-01', max: 1000, pav: 'Išgalvota priemonė, kurios nebėra' };
/** Pildoma tikra forma. Asmuo ir adresas išgalvoti. */
const FORMA = { ...zmogus({ formos: ['individuali_veikla'], savivaldybe: 'Vilniaus r.', veiklos_men: 18, darbuotojai: 0, apyvarta: 22000, amzius: 34, sektorius: 'statyba', tikslai: ['iranga'] }, { projektoSuma: 2600 }), formos: {
  'svv-vilniaus-r': { t: { vardas: 'Vardenis Pavardenis', pazyma: 'IV-000', adresas: 'Pavyzdžio g. 1, Nemenčinė', veiklosAdresas: 'Pavyzdžio g. 1, Nemenčinė', telefonas: '+370 600 00000', pastas: 'vardenis@example.lt', evrk: 'Elektros instaliacijos įrengimas, 43.21', problema: 'Senas matavimo prietaisas klysta.', vieta: 'Nemenčinė' }, n: { darbuotojai: 0, pajamos: 22000 }, b: {}, rusys: { iranga: 2600 }, priedai: { saskaitos: 2, apmokejimas: 1 }, samata: [] },
  'svv-pasvalio-r': { t: { vardas: 'Vardenis Pavardenis', aprasymas: 'Montuoju elektrą Pasvalio rajone. Prašau dalies įrankių kainos.' }, n: { amzius: 34, prasoma: 3400 }, b: { nauja: true, vmi: true, sodra: true, gavo: true }, rusys: { vietos: 0 }, priedai: { pasiulymai: 1 }, samata: [{ pav: 'Kabelių klojimo įrankiai', suma: 2100 }, { pav: 'Matavimo prietaisas', suma: 900 }] },
} };
const PAVYZDINIAI = async (p) => { await p.locator('input[type=file]').setInputFiles('data/klientai-pavyzdys.csv'); await p.waitForSelector('.klientai h1 mark'); };
export const TIKRI = [
  { vardas: 't-pokyciai', kelias: 'pokyciai', busena: { ...ZMONES.elektrikas, matyta: MATYTA, planas: ['isgalvota', 'uzt-subsidija'] } },
  { vardas: 't-elektrikas', kelias: 'rezultatai', busena: ZMONES.elektrikas },
  { vardas: 't-nezino', kelias: 'rezultatai', busena: { ...ZMONES.elektrikas, projektoSuma: null, planas: [], eile: ['formos', 'tikslai'], atsakymai: { formos: ['uab'], tikslai: ['iranga'] } } },
  { vardas: 't-kirpeja', kelias: 'rezultatai', busena: ZMONES.kirpeja },
  { vardas: 't-mb', kelias: 'rezultatai', busena: ZMONES.mb },
  { vardas: 't-skola', kelias: 'rezultatai', busena: ZMONES.itSkola },
  { vardas: 't-niekas', kelias: 'rezultatai', busena: ZMONES.niekas },
  { vardas: 't-priemone', kelias: 'priemone/svv-siauliu-r', busena: ZMONES.elektrikas },
  { vardas: 't-saskaita', kelias: 'priemone/siauliu-m-iranga', busena: ZMONES.siauliai },
  { vardas: 't-siauliai', kelias: 'rezultatai', busena: ZMONES.siauliai },
  { vardas: 't-santrauka', kelias: 'santrauka/svv-siauliu-r', busena: ZMONES.elektrikas },
  { vardas: 't-terminai', kelias: 'terminai', busena: ZMONES.elektrikas },
  { vardas: 't-planas', kelias: 'planas', busena: { ...ZMONES.elektrikas, planas: ['svv-siauliu-r', 'sme-fund-2027', 'uzt-subsidija'] } },
  { vardas: 't-sodyba', kelias: 'rezultatai', busena: ZMONES.sodyba },
  { vardas: 't-zemelapis', kelias: 'zemelapis', busena: ZMONES.elektrikas },
  { vardas: 't-zemelapis-utena', kelias: 'zemelapis/Visagino', busena: TUSCIA },
  { vardas: 't-savivaldybe', kelias: 'savivaldybe', busena: ZMONES.jurbarkas },
  { vardas: 't-deriniai', kelias: 'deriniai', busena: { ...ZMONES.siauliai, planas: ['siauliu-m-iranga', 'siauliu-m-reklama', 'uzt-subsidija', 'ilte-verslumas3'], gauta: [{ id: 'a', data: '2024-03-10', suma: 120000, kas: 'Įrangos dotacija' }, { id: 'b', data: '2025-09-01', suma: 170000, kas: 'Darbo vietos' }] } },
  { vardas: 't-deriniai-tuscia', kelias: 'deriniai', busena: TUSCIA },
  { vardas: 't-pinigai', kelias: 'pinigai', busena: { ...ZMONES.sodyba, planas: ['vvg-moletu-turizmas'], } },
  { vardas: 't-pinigai-du', kelias: 'pinigai', busena: { ...ZMONES.siauliai, planas: ['siauliu-m-iranga', 'siauliu-m-reklama'], skaiciuokles: { 'siauliu-m-reklama': { projektas: 2500, pradzia: 202704 } }, atsakymai: { ...ZMONES.siauliai.atsakymai, nuosavos_lesos: 1000 } } },
  { vardas: 't-forma-jus', kelias: 'forma/svv-vilniaus-r/jus', busena: FORMA },
  { vardas: 't-forma-parama', kelias: 'forma/svv-vilniaus-r/parama', busena: FORMA },
  { vardas: 't-forma-kodel', kelias: 'forma/svv-pasvalio-r/kodel', busena: FORMA },
  { vardas: 't-forma-samata', kelias: 'forma/svv-pasvalio-r/parama', busena: FORMA },
  { vardas: 't-forma-failas', kelias: 'forma/svv-vilniaus-r/failas', busena: FORMA },
  { vardas: 't-klientai-tuscia', kelias: 'klientai', busena: TUSCIA },
  { vardas: 't-pavyzdys', kelias: 'pavyzdys', busena: TUSCIA, veiksmas: async (p) => { await p.waitForSelector('.formos-vaizdas mark'); } },
  { vardas: 't-klientai', kelias: 'klientai', busena: TUSCIA, veiksmas: PAVYZDINIAI },
  { vardas: 't-klientai-priemones', kelias: 'klientai', busena: TUSCIA, veiksmas: async (p) => { await PAVYZDINIAI(p); await p.getByRole('button', { name: 'Pagal priemonę' }).click(); } },
  { vardas: 't-klientas', kelias: 'klientai', busena: TUSCIA, veiksmas: async (p) => { await PAVYZDINIAI(p); await p.getByRole('link', { name: 'Pvz. 08 metalo gaminiai' }).first().click(); await p.waitForSelector('.klientas'); } },
  { vardas: 't-klientas-forma', kelias: 'klientai', busena: TUSCIA, veiksmas: async (p) => { await PAVYZDINIAI(p); await p.getByRole('link', { name: 'Pvz. 08 metalo gaminiai' }).first().click(); await p.waitForSelector('.klientas'); await p.getByRole('link', { name: 'Pildyti savivaldybės formą' }).click(); await p.waitForSelector('.par-dvi aside dl'); } },
  { vardas: 't-pirkimai', kelias: 'pirkimai', busena: { ...ZMONES.elektrikas, pirkimai: { nustatymai: { amatas: 'elektra' } } } },
];
