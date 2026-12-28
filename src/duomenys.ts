import zali from '../data/priemones.json';
import { ikeltiPriemones } from './variklis/schema';
import { dabartineBusena, type BusenosIsvada } from './variklis/busena';
import { ivertinti, rikiuoti, type Ivertinimas } from './variklis/ivertis';
import type { Busena0 } from './saugykla';

export const PRIEMONES = ikeltiPriemones(zali);
export const YRA_TIKRU = PRIEMONES.some((p) => !p.demo);

/** DEMO rodomi, kol nėra tikrų įrašų; vėliau – tik paprašius. */
export const arRodytiDemo = (b: Busena0) => b.rodytiDemo ?? !YRA_TIKRU;
export const rodomos = (b: Busena0) => PRIEMONES.filter((p) => !p.demo || arRodytiDemo(b));

export interface Eilute extends Ivertinimas { busena: BusenosIsvada }

export function visosEilutes(b: Busena0, dabar = new Date()): Eilute[] {
  const turimi = new Set(b.turimiDokumentai);
  const poId = new Map<string, BusenosIsvada>();
  const iv = rodomos(b).map((p) => {
    const bus = dabartineBusena(p, dabar);
    poId.set(p.id, bus);
    return ivertinti(p, b.atsakymai, b.nezinau, turimi, bus.likoDienu);
  });
  return rikiuoti(iv).map((i) => ({ ...i, busena: poId.get(i.priemone.id)! }));
}
