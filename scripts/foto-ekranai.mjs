/** Bandomasis meistras: visi atsakymai išgalvoti. */
export const BUSENA = {
  v: 1, nezinau: {}, turimiDokumentai: ['registracija'], skaiciuokles: {}, atlikta: [], rodytiDemo: null, juodrasciai: {}, pirkimai: {},
  atsakymai: {
    forma: 'individuali', sritis: 'gamyba', tikslai: ['iranga', 'mokymai'], vieta: 'miestelis', savivaldybe: 'Ukmergės r.', veiklosMenesiai: 24, darbuotojai: 0,
    pajamos: 25000, amzius: 35, projektoSuma: 18000, saviPinigai: 5000, pradeta: 'ne', skolos: 'nera', deMinimis: 0, patirtis: 'pirma',
  },
};
export const TUSCIA = { ...BUSENA, atsakymai: {}, turimiDokumentai: [] };
export const EKRANAI = [
  { vardas: 'pradzia', kelias: '', busena: TUSCIA },
  { vardas: 'anketa-tikslai', kelias: 'anketa/tikslai' },
  { vardas: 'anketa-suma', kelias: 'anketa/projektoSuma' },
  { vardas: 'rezultatai', kelias: 'rezultatai' },
  { vardas: 'priemone', kelias: 'priemone/demo-iranga-kaimo-meistrams' },
  { vardas: 'apsauga', kelias: 'apsauga' },
  { vardas: 'duomenys', kelias: 'duomenys' },
];
