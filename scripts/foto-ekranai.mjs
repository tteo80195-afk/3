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
export const EKRANAI = [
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
