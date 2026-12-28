import type { Priemone, Profilis, Salyga } from '../src/tipai';

/** Išgalvoti įrašai ir profiliai – tik testams. */
export const SIANDIEN = '2026-12-28';
export const salyga = (laukas: Salyga['laukas'], op: Salyga['op'], reiksme: Salyga['reiksme'], jei_ne: Salyga['jei_ne'] = 'netinka'): Salyga => ({ laukas, op, reiksme, jei_ne, tekstas: `${laukas} ${op} ${String(reiksme)}` });
export const priemone = (x: Partial<Priemone> = {}): Priemone => ({
  id: 'bandomoji', pavadinimas: 'Bandomoji', skelbia: 'Testas', tipas: 'dotacija', statusas: 'atviras',
  suma: { min: null, max: 5000, tekstas: null }, intensyvumas: { max: 65, tekstas: null }, terminas: { nuo: null, iki: '2027-02-01', tekstas: null },
  tikslai: ['iranga'], salygos: [salyga('formos', 'bent_viena', ['mb', 'uab'])], rankines_salygos: [], pirma_diena: ['Žingsnis'], atmetimo_rizika: null,
  saltiniai: [{ pavadinimas: 'Šaltinis', url: 'https://example.lrv.lt/x', oficialus: true }], patikrinta: '2026-12-28', patikimumas: 'patvirtinta', ko_nezinom: [], ...x,
});
export const mb: Profilis = {
  formos: ['mb'], veiklos_men: 24, darbuotojai: 3, apyvarta: 50000, savivaldybe: 'Ukmergės r.', kaimo_vietove: false, amzius: 40, uzt_registruotas: false,
  sektorius: 'gamyba', tikslai: ['iranga'], skolos: false, de_minimis_3m: 0, nuosavos_lesos: 5000,
};
