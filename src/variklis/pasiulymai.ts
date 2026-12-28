import type { Laukas } from '../tipai';
import { eilutes, nebespes, pakopa, PRIEMONES, type Eilute } from '../duomenys';
import { TUSCIA } from '../saugykla';
import { dataZodziais, pridetiDienu } from './datos';
import { beTasko, didzioji, eurai, mazoji } from './formatai';
import { NEDUODA } from './pinigai';
import { klausimas } from './klausimai';
import type { Klientas } from './klientai';
import { dienuSkirtumas } from './vertink';
import { priemonesIvykiai, type Ivykis } from './kalendorius';

/** Kada apie priemonę kalbėti: baigiasi per mėnesį, prasideda per pusantro (dokumentams reikia laiko), atvira be artimo termino. */
export type Kada = 'baigiasi' | 'prasideda' | 'atvira';
export interface Pasiulymas { e: Eilute; kada: Kada; data: string | null; /** Didžiausia suma pagal skelbimą, ne laukiama. */ suma: number | null; /** Kurių atsakymų trūksta, kad žinotume, ar tikrai tinka. */ truksta: Laukas[] }
export interface KlientoSarasas { k: Klientas; /** Visos priemonės su vertinimu – paaiškinimui, kodėl nieko. */ eil: Eilute[]; siulyti: Pasiulymas[]; /** Tinka, bet ne šį mėnesį. */ veliau: Eilute[]; paskolu: number }
export const BAIGIASI_PER = 31; export const PRASIDEDA_PER = 45;

/** Ar apie šią priemonę verta kalbėti dabar. `null` – uždaryta arba nebespės. `kitam` – vertiname taip, lyg tikslas sutaptų. */
export function kada(e: Eilute, siandien: string, kitam = false): { kada: Kada; data: string | null } | 'veliau' | null {
  const { nuo, iki } = e.p.terminas;
  if (nuo && nuo > siandien) return nuo <= pridetiDienu(siandien, PRASIDEDA_PER) ? { kada: 'prasideda', data: nuo } : 'veliau';
  if (e.turejoPrasideti) return { kada: 'baigiasi', data: iki };
  if (e.p.statusas === 'planuojamas') return 'veliau';
  if (e.p.statusas === 'uzdarytas' || e.p.statusas === 'sustabdytas' || (iki && iki < siandien) || nebespes({ ...e, v: { ...e.v, verdiktas: 'gali_dabar' } })) return null;
  return { kada: !kitam && iki && iki <= pridetiDienu(siandien, BAIGIASI_PER) ? 'baigiasi' : 'atvira', data: iki };
}
/** Didžiausia suma šiam klientui pagal skelbimą: jo projektas, jo tikslas, programos riba. `null` – skelbime sumos nėra. */
export const suma = (e: Eilute): number | null => e.parama?.parama ?? e.dalis.riba;
/** Rikiavimui: suma, padidinta, kai laikas spaudžia. Suma be skaičiaus prilyginama mažai, kad neužgožtų žinomų. */
export function svoris(p: Pasiulymas, siandien: string): number {
  const d = p.data ? dienuSkirtumas(siandien, p.data) : null;
  return (p.suma ?? 500) * (p.kada === 'baigiasi' ? (d !== null && d <= 14 ? 2 : 1.5) : p.kada === 'prasideda' ? (d !== null && d <= 14 ? 1.4 : 1.2) : 1);
}

export function klientoSarasas(k: Klientas, siandien: string, visos = PRIEMONES): KlientoSarasas {
  const eil = eilutes({ ...TUSCIA, atsakymai: k.atsakymai, eile: Object.keys(k.atsakymai) as Laukas[], projektoSuma: k.projektoSuma }, siandien, visos);
  const siulyti: Pasiulymas[] = []; const veliau: Eilute[] = [];
  const tinka = eil.filter(arTinka);
  for (const e of tinka) {
    if (pakopa(e.p) !== 0) continue; const kd = kada(e, siandien);
    if (kd === 'veliau') { veliau.push(e); continue; } if (!kd) continue;
    // Nežinodami, kam reikia pinigų, nesakome „siūlykite“ – pirma tegul paklausia.
    siulyti.push({ e, ...kd, suma: suma(e), truksta: [...(k.atsakymai.tikslai?.length ? [] : ['tikslai' as Laukas]), ...e.v.trukstaLauku.filter((l) => l !== 'tikslai')] });
  }
  // Pirma tai, kas tikrai tinka; „tik jei“ ir neaiškios – po jų. Toliau – pinigai ir laikas.
  siulyti.sort((x, y) => laiptas(x) - laiptas(y) || svoris(y, siandien) - svoris(x, siandien));
  return { k, eil, siulyti, veliau, paskolu: tinka.filter((e) => pakopa(e.p) === 1 && e.grupe !== 'patikslink').length };
}
export const arTinka = (e: Eilute) => ['gali_dabar', 'ruoskis', 'patikslink'].includes(e.grupe) && !e.perDidele && !e.p.reikia_pirma;
const laiptas = (p: Pasiulymas) => (p.truksta.length ? 2 : 0) + (tikJei(p) ? 1 : 0);
/** Klientai, dėl kurių verta skambinti pirmiausia: daugiau pinigų ir mažiau laiko – aukščiau. */
export function visiKlientai(kl: Klientas[], siandien: string, visos = PRIEMONES): KlientoSarasas[] {
  const l = (s: KlientoSarasas) => (s.siulyti[0] ? laiptas(s.siulyti[0]) : 9); const sv = (s: KlientoSarasas) => (s.siulyti[0] ? svoris(s.siulyti[0], siandien) : 0);
  return kl.map((k) => klientoSarasas(k, siandien, visos)).sort((a, b) => l(a) - l(b) || sv(b) - sv(a) || a.k.vardas.localeCompare(b.k.vardas, 'lt'));
}
/** Kurio vieno atsakymo klausti pirma: to, kuris vienas atveria daugiausia pinigų. */
export function pirmaPasitikslinti(s: KlientoSarasas): Laukas | null {
  const t = new Map<Laukas, number>();
  for (const p of s.siulyti) if (!tikJei(p)) for (const l of p.truksta) t.set(l, (t.get(l) ?? 0) + (p.suma ?? 500) / p.truksta.length ** 2);
  return [...t].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** Siauros paskirties priemonė, kuri šiai sričiai neįprasta: jos nesiūlome, tik primename pasitikslinti. */
export const tikJei = (p: Pasiulymas) => !!p.e.p.tik_jei && !p.e.tiketina;
/** Prieš siūlant reikia ko nors paklausti: trūksta atsakymų arba paskirtis siaura. */
export const pasitikslinti = (p: Pasiulymas) => tikJei(p) || p.truksta.length > 0;
export const suTasku = (t: string) => (/ d$/.test(t) ? `${t}.` : t.replace(/\u00a0d$/, '\u00a0d.'));
export const kadaTekstas = (p: Pasiulymas): string => { const d = p.data && beTasko(dataZodziais(p.data, false)); return p.e.turejoPrasideti ? 'Turėjo prasidėti, pasitikrinkite skelbimą' : p.kada === 'prasideda' ? `Prasideda ${d}` : p.kada === 'baigiasi' ? `Baigiasi ${d}` : d ? `Atvira iki ${d}` : 'Atvira, be termino'; };
export const kiekDuotu = (e: Eilute): string => (e.parama ? `iki ${eurai(e.parama.parama)}` : e.dalis.neduoda ? didzioji(NEDUODA) : e.dalis.riba === null && e.dalis.gali ? `gali būti iki ${eurai(e.dalis.gali.suma)}` : e.dalis.riba !== null ? `iki ${eurai(e.dalis.riba)}` : didzioji(e.p.suma.tekstas ?? 'suma nenurodyta'));
/** Didesnė suma, kurios dar nežadame: priklauso nuo daikto kainos ar kito nežinomo atsakymo. */
export const galiButi = (e: Eilute): string | null => (e.gali ?? e.dalis.gali ? `Gali būti iki ${eurai((e.gali ?? e.dalis.gali)!.suma)}, jei: ${mazoji(beTasko((e.gali ?? e.dalis.gali)!.tekstas))}` : null);

/** Paruoštas laiškas klientui: ką siūlome, kada ir ko dar reikia paklausti. */
export function laiskasKlientui(s: KlientoSarasas, klausimas1: string | null = null): string {
  const p = s.siulyti.filter((x) => !x.e.p.tik_jei || x.e.tiketina).slice(0, 3); const klausti = [...new Set([...p.flatMap((x) => x.truksta), ...(s.k.atsakymai.tikslai?.length ? [] : ['tikslai' as Laukas])])];
  const eil = p.map((x, i) => `${i + 1}. ${x.e.p.pavadinimas} (${x.e.p.skelbia}). ${didzioji(kiekDuotu(x.e))}. ${galiButi(x.e) ? `${galiButi(x.e)}. ` : ''}${beTasko(kadaTekstas(x))}.${x.e.p.pirma_diena[0] ? ` Pirmas žingsnis: ${beTasko(x.e.p.pirma_diena[0])}.` : ''}`);
  return [
    'Laba diena,',
    p.length ? `peržiūrėjau, kokia parama jums galėtų tikti. Verta pasidomėti ${p.length === 1 ? 'šia' : 'šiomis'}:\n${eil.join('\n')}` : 'peržiūrėjau, kokia parama jums galėtų tikti. Šį mėnesį negrąžinamos paramos neradau, bet jūsų atsakymai gali tai pakeisti.',
    ...(klausimas1 && !klausti.length ? [`Kad surasčiau daugiau, parašykite: ${klausimas1.charAt(0).toLowerCase()}${klausimas1.slice(1)}`] : []),
    ...(klausti.length ? [`Kad patikrinčiau tiksliau, parašykite:\n${klausti.map((l) => `– ${klausimas(l).klausimas}`).join('\n')}`] : []),
    'Sprendimą priima skelbėjas, todėl paramos pažadėti negaliu. Jei domina, atsakykite – parengsime dokumentų sąrašą.',
  ].join('\n\n');
}

/** Vienas įvykis kiekvienai datai, aprašyme – kuriems klientams ji svarbi. */
export function klientuIvykiai(s: KlientoSarasas[], siandien: string): Ivykis[] {
  const m = new Map<string, { p: Eilute['p']; kam: string[] }>();
  for (const x of s) for (const { e } of x.siulyti) { const y = m.get(e.p.id) ?? { p: e.p, kam: [] }; y.kam.push(x.k.vardas); m.set(e.p.id, y); }
  return [...m.values()].flatMap(({ p, kam }) => priemonesIvykiai(p, siandien, false).map((i) => ({ ...i, uid: `klientai-${i.uid}`, aprasymas: `Klientai (${kam.length}): ${kam.join(', ')}\n${i.aprasymas ?? ''}` }))).sort((a, b) => a.data.localeCompare(b.data));
}
