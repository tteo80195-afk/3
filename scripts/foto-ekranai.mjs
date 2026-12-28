/** Bandomasis elektrikas: visi atsakymai išgalvoti. */
export const BUSENA = {
  v: 2, nezinau: {}, eile: ['formos', 'savivaldybe', 'tikslai', 'skolos', 'darbuotojai', 'sektorius', 'nuosavos_lesos'],
  atsakymai: { formos: ['individuali_veikla'], savivaldybe: 'Ukmergės r.', tikslai: ['iranga', 'mokymai'], skolos: false, darbuotojai: 0, sektorius: 'statyba', nuosavos_lesos: { nuo: 3000, iki: 9999 } },
  projektoSuma: 18000, patirtis: 'pirma', turimiDokumentai: ['registracija'], skaiciuokles: {}, planas: ['demo-iranga-kaimo-meistrams', 'demo-mokymai-meistrams', 'demo-savivaldybes-smulkiesiems'], atlikta: [], juodrasciai: {}, pirkimai: {},
};
export const TUSCIA = { ...BUSENA, atsakymai: {}, eile: [], projektoSuma: null, patirtis: null, turimiDokumentai: [], planas: [] };
const KAIMAS = { ...BUSENA, atsakymai: { ...BUSENA.atsakymai, kaimo_vietove: true, veiklos_men: { nuo: 24, iki: 35 } }, eile: [...BUSENA.eile, 'kaimo_vietove', 'veiklos_men'] };
export const EKRANAI = [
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
