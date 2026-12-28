import { pirkimoTvarka } from './eiga';
import { eurai } from './formatai';
import { klausimas } from './klausimai';
import { ATSAKYMO, isViso, KODEL, kodelNieko, neitraukta } from './kodel';
import { galSvetima, kadaTekstas, kiekDuotu, pasitikslinti, skolosPastaba, suTasku, type KlientoSarasas } from './pasiulymai';

/** Atsisiunčiama lentelė sako tą patį, ką ekranas: būsena, priežastis ir pabaigoje ta pati bendra suma. */
export function klientuLentele(s: KlientoSarasas[], siandien: string, pasiulyta: Record<string, string>): string[][] {
  const v = isViso(s);
  const eil = s.flatMap((x) => {
    const y = kodelNieko(x, siandien); const kodel = [y ? `${KODEL[y.rusis]}. ${y.kodel}` : '', y?.suzinok ?? '', skolosPastaba(x.k) ?? '']; const kas = [x.k.vardas, x.k.atsakymai.savivaldybe ?? '']; const p = x.siulyti.filter((q) => !galSvetima(q));
    if (!p.length) return [[...kas, y && ATSAKYMO.has(y.rusis) ? 'Pasitikslinti' : 'Nieko', '', '', '', '', '', '', '', '', '', '', ...kodel]];
    return p.map((q) => [...kas, pasitikslinti(q) ? 'Pasitikslinti' : 'Siūlyti', q.e.p.pavadinimas, q.e.p.skelbia, suTasku(kadaTekstas(q)), q.data ?? '', kiekDuotu(q.e), pirkimoTvarka(q.e.p), q.e.p.tik_jei ?? '', q.truksta.map((l) => klausimas(l).trumpai).join(', '), pasiulyta[`${x.k.id}|${q.e.p.id}`] ?? '', q.e.p.saltiniai.find((z) => z.oficialus)?.url ?? '', ...kodel]);
  });
  return [['Klientas', 'Savivaldybė', 'Būsena', 'Priemonė', 'Skelbia', 'Kada', 'Data', 'Kiek duotų', 'Pirkimo tvarka', 'Tinka tik jei', 'Ko paklausti', 'Pasiūlyta', 'Šaltinis', 'Kodėl', 'Ką sužinoti', 'Įspėjimas'], ...eil,
    ...(v.suma > 0 ? [['Iš viso', '', '', '', '', '', '', `iki ${eurai(v.suma)}`, '', '', '', '', '', `Po vieną, pirmą, „Siūlyti“ eilutę iš kliento. ${neitraukta(v)}`.trim(), '', '']] : [])];
}
