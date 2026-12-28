import type { Laukas } from '../tipai';
import { eilutes, nebespes, pakopa, PRIEMONES, type Eilute } from '../duomenys';
import { TUSCIA } from '../saugykla';
import { dataZodziais, pridetiDienu } from './datos';
import { beTasko, didzioji, eurai } from './formatai';
import { klausimas } from './klausimai';
import type { Klientas } from './klientai';
import { priemonesIvykiai, type Ivykis } from './kalendorius';

/** Kada apie priemonę kalbėti: baigiasi per mėnesį, prasideda per pusantro (dokumentams reikia laiko), atvira be artimo termino. */
export type Kada = 'baigiasi' | 'prasideda' | 'atvira';
export interface Pasiulymas { e: Eilute; kada: Kada; data: string | null; /** Kurių atsakymų trūksta, kad žinotume, ar tikrai tinka. */ truksta: Laukas[] }
export interface KlientoSarasas { k: Klientas; siulyti: Pasiulymas[]; /** Tinka, bet ne šį mėnesį. */ veliau: Eilute[]; paskolu: number }
export const BAIGIASI_PER = 31; export const PRASIDEDA_PER = 45;

export function klientoSarasas(k: Klientas, siandien: string, visos = PRIEMONES): KlientoSarasas {
  const eil = eilutes({ ...TUSCIA, atsakymai: k.atsakymai, eile: Object.keys(k.atsakymai) as Laukas[], projektoSuma: k.projektoSuma }, siandien, visos);
  const tinka = eil.filter((e) => ['gali_dabar', 'ruoskis', 'patikslink'].includes(e.grupe) && !e.perDidele && !e.p.reikia_pirma);
  const siulyti: Pasiulymas[] = []; const veliau: Eilute[] = [];
  for (const e of tinka) {
    if (pakopa(e.p) !== 0) continue;
    const { nuo, iki } = e.p.terminas; 
    // Nežinodami, kam reikia pinigų, nesakome „siūlykite“ – pirma tegul paklausia.
    const truksta: Laukas[] = [...(k.atsakymai.tikslai?.length ? [] : ['tikslai' as Laukas]), ...e.v.trukstaLauku.filter((l) => l !== 'tikslai')];
    if (nuo && nuo > siandien) { if (nuo <= pridetiDienu(siandien, PRASIDEDA_PER)) siulyti.push({ e, kada: 'prasideda', data: nuo, truksta }); else veliau.push(e); } else if (e.turejoPrasideti) siulyti.push({ e, kada: 'baigiasi', data: iki, truksta });
    else if (e.p.statusas === 'planuojamas' || e.p.statusas === 'uzdarytas' || e.p.statusas === 'sustabdytas' || (iki && iki < siandien)) { if (e.p.statusas === 'planuojamas') veliau.push(e); } else if (nebespes({ ...e, v: { ...e.v, verdiktas: 'gali_dabar' } })) continue;
    else siulyti.push({ e, kada: iki && iki <= pridetiDienu(siandien, BAIGIASI_PER) ? 'baigiasi' : 'atvira', data: iki, truksta });
  }
  const eile = { baigiasi: 0, prasideda: 1, atvira: 2 };
  // Pirma tai, kas tikrai tinka ir skuba; „tik jei“ ir neaiškios – po jų. Lygias palieka variklio tvarka.
  siulyti.sort((x, y) => Number(!!x.truksta.length) - Number(!!y.truksta.length) || Number(!!x.e.p.tik_jei && !x.e.tiketina) - Number(!!y.e.p.tik_jei && !y.e.tiketina) || eile[x.kada] - eile[y.kada]);
  return { k, siulyti, veliau, paskolu: tinka.filter((e) => pakopa(e.p) === 1 && e.grupe !== 'patikslink').length };
}
/** Klientai, kuriems reikia skambinti pirmiausia, – viršuje. */
export function visiKlientai(kl: Klientas[], siandien: string, visos = PRIEMONES): KlientoSarasas[] {
  const svoris = (s: KlientoSarasas) => { const p = s.siulyti[0]; return !p ? 9 : (p.truksta.length ? 4 : 0) + (p.e.p.tik_jei && !p.e.tiketina ? 3 : 0) + { baigiasi: 0, prasideda: 1, atvira: 2 }[p.kada]; };
  return kl.map((k) => klientoSarasas(k, siandien, visos)).sort((a, b) => svoris(a) - svoris(b) || (a.siulyti[0]?.data ?? '9').localeCompare(b.siulyti[0]?.data ?? '9') || a.k.vardas.localeCompare(b.k.vardas, 'lt'));
}

/** Siauros paskirties priemonė, kuri šiai sričiai neįprasta: jos nesiūlome, tik primename pasitikslinti. */
export const tikJei = (p: Pasiulymas) => !!p.e.p.tik_jei && !p.e.tiketina;
/** Prieš siūlant reikia ko nors paklausti: trūksta atsakymų arba paskirtis siaura. */
export const pasitikslinti = (p: Pasiulymas) => tikJei(p) || p.truksta.length > 0;
export const suTasku = (t: string) => (/ d$/.test(t) ? `${t}.` : t.replace(/\u00a0d$/, '\u00a0d.'));
export const kadaTekstas = (p: Pasiulymas): string => { const d = p.data && beTasko(dataZodziais(p.data, false)); return p.e.turejoPrasideti ? 'Turėjo prasidėti, pasitikrinkite skelbimą' : p.kada === 'prasideda' ? `Prasideda ${d}` : p.kada === 'baigiasi' ? `Baigiasi ${d}` : d ? `Atvira iki ${d}` : 'Atvira, be termino'; };
export const kiekDuotu = (e: Eilute): string => (e.parama ? `iki ${eurai(e.parama.parama)}` : e.p.suma.max !== null ? `iki ${eurai(e.p.suma.max)}` : didzioji(e.p.suma.tekstas ?? 'suma nenurodyta'));

/** Paruoštas laiškas klientui: ką siūlome, kada ir ko dar reikia paklausti. */
export function laiskasKlientui(s: KlientoSarasas): string {
  const p = s.siulyti.filter((x) => !x.e.p.tik_jei || x.e.tiketina).slice(0, 3); const klausti = [...new Set([...p.flatMap((x) => x.truksta), ...(s.k.atsakymai.tikslai?.length ? [] : ['tikslai' as Laukas])])];
  const eil = p.map((x, i) => `${i + 1}. ${x.e.p.pavadinimas} (${x.e.p.skelbia}). ${didzioji(kiekDuotu(x.e))}. ${beTasko(kadaTekstas(x))}.${x.e.p.pirma_diena[0] ? ` Pirmas žingsnis: ${beTasko(x.e.p.pirma_diena[0])}.` : ''}`);
  return [
    'Laba diena,',
    p.length ? `peržiūrėjau, kokia parama jums galėtų tikti. Verta pasidomėti ${p.length === 1 ? 'šia' : 'šiomis'}:\n${eil.join('\n')}` : 'peržiūrėjau, kokia parama jums galėtų tikti. Šį mėnesį negrąžinamos paramos neradau, bet jūsų atsakymai gali tai pakeisti.',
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
