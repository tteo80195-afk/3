import { pirkimoTvarka } from './eiga';
import type { Laukas, Priemone } from '../tipai';
import { eilutes, kliudo, nebespes, pakopa, PRIEMONES, salygine, type Eilute } from '../duomenys';
import { TUSCIA } from '../saugykla';
import { dataZodziais, dienu, kiek, pridetiDienu } from './datos';
import { grazinama, NEDUODA, nuoAtlyginimo, perMenesi } from './pinigai';
import { beTasko, didzioji, eurai, mazoji } from './formatai';
import { pasiruosimoTekstas, vietine } from './ivertis';
import { klausimas } from './klausimai';
import type { Klientas } from './klientai';
import { dienuSkirtumas } from './vertink';
import { darboDienaPries, priemonesIvykiai, type Ivykis } from './kalendorius';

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
export const suma = (e: Eilute): number | null => e.parama?.parama ?? ribaKlientui(e);
/** Kai procento nežinome, nerodome daugiau, nei kainuoja kliento projektas. */
const ribaKlientui = (e: Eilute): number | null => (e.dalis.riba !== null && e.projektas && !grazinama(e.p) && !nuoAtlyginimo(e.p) && !perMenesi(e.p) ? Math.min(e.dalis.riba, e.projektas) : e.dalis.riba);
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
/** Klientui tiktų, bet baigiasi taip greitai, kad paraiškos parengti greičiausiai nebespės. */
export const nebespeja = (s: KlientoSarasas) => s.eil.filter((e) => arTinka(e) && pakopa(e.p) === 0 && nebespes(e) && !salygine(e));
export const arTinka = (e: Eilute) => ['gali_dabar', 'ruoskis', 'patikslink'].includes(e.grupe) && !e.perDidele && !e.p.reikia_pirma;
const laiptas = (p: Pasiulymas) => (p.truksta.length ? 2 : 0) + (tikJei(p) || kliudo(p.e) ? 1 : 0);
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
/** Savivaldybės nežinome, o programa – tik vienos iš jų: greičiausiai svetimo rajono, todėl klientui jos nerašome. */
export const galSvetima = (p: Pasiulymas) => p.truksta.includes('savivaldybe') && vietine(p.e.p);
/** Dėl skolos paraišką dažnai atmeta, net kai pačiame skelbime mes tokios sąlygos neturime. */
export const skolosPastaba = (k: Klientas): string | null => (k.atsakymai.skolos === true ? 'Turi skolų: tegul pirma sumoka arba paklauskite skelbėjo, ar priims.' : null);
const NE_ZINGSNIS = /kita proga|praleiskite|nebespėsite|ruoškitės kitam/i;
/** Pirmas tikras veiksmas; „šiandien“ ir „liko mėnuo“ išimame, nes laiškas gali būti išsiųstas po savaitės. */
export function pirmasZingsnis(p: Priemone): string | null {
  const z = p.pirma_diena.find((t) => !NE_ZINGSNIS.test(t)); return z ? didzioji(beTasko(beTasko(z).replace(/^Šiandien /, '').replace(/[:,]\s*(iki termino )?liko [^:,.]*$/, ''))) : null;
}
export const suTasku = (t: string) => (/ d$/.test(t) ? `${t}.` : t.replace(/\u00a0d$/, '\u00a0d.'));
export const kadaTekstas = (p: Pasiulymas): string => { const d = p.data && beTasko(dataZodziais(p.data, false)); return p.e.turejoPrasideti ? 'Turėjo prasidėti, pasitikrinkite skelbimą' : p.kada === 'prasideda' ? `Prasideda ${d}` : p.kada === 'baigiasi' ? `Baigiasi ${d}` : d ? `Atvira iki ${d}` : 'Atvira, be termino'; };
export const kiekDuotu = (e: Eilute): string => (e.parama ? `iki ${eurai(e.parama.parama)}` : e.dalis.neduoda ? didzioji(NEDUODA) : e.dalis.riba === null && e.dalis.gali ? `gali būti iki ${eurai(e.dalis.gali.suma)}` : e.dalis.riba !== null ? `iki ${eurai(ribaKlientui(e)!)}${perMenesi(e.p)}` : didzioji(e.p.suma.tekstas ?? 'suma nenurodyta'));
/** Didesnė suma, kurios dar nežadame: priklauso nuo daikto kainos ar kito nežinomo atsakymo. */
export const galiButi = (e: Eilute): string | null => (e.gali ?? e.dalis.gali ? `Gali būti iki ${eurai((e.gali ?? e.dalis.gali)!.suma)}, jei: ${mazoji(beTasko((e.gali ?? e.dalis.gali)!.tekstas))}` : null);

/** Paruoštas laiškas klientui: ką siūlome, kada ir ko dar reikia paklausti. */
export function laiskasKlientui(s: KlientoSarasas, klausimas1: string | null = null): string {
  // Kol nežinome, ko klientui reikia, tik klausiame: spėti pasiūlymai laiške atrodo kaip atsitiktinis sąrašas.
  const p = s.k.atsakymai.tikslai?.length ? s.siulyti.filter((x) => (!x.e.p.tik_jei || x.e.tiketina) && !galSvetima(x)).slice(0, 3) : []; const nes = s.k.nesuprasta ?? {};
  // Ko nesupratome lentelėje, tą buhalterė žino: skaičių ir datų kliento neklausiame iš naujo.
  const klausti = [...new Set([...(s.siulyti.some(galSvetima) ? ['savivaldybe' as Laukas] : []), ...(p.length ? p : s.siulyti.filter((x) => !tikJei(x)).slice(0, 3)).flatMap((x) => x.truksta), ...(s.k.atsakymai.tikslai?.length ? [] : ['tikslai' as Laukas])])].filter((l) => !nes[l] || ['formos', 'savivaldybe', 'tikslai'].includes(l));
  const eil = p.map((x, i) => { const z = pirmasZingsnis(x.e.p); return `${i + 1}. ${x.e.p.pavadinimas.replace(/\(LEADER[^)]*\)/, '– ES parama kaimo vietovėms')} (${x.e.p.skelbia}). ${beTasko(didzioji(kiekDuotu(x.e)))}. ${galiButi(x.e) ? `${galiButi(x.e)}. ` : ''}${beTasko(kadaTekstas(x)).replace('Atvira, be termino', 'Priima dabar, termino nėra')}. ${pirkimoTvarka(x.e.p)}.${z ? ` Pirmas žingsnis: ${z}.` : ''}`; });
  const klausia = !!klausimas1 || klausti.length > 0;
  return [
    'Laba diena,',
    p.length ? `peržiūrėjau, kokia parama jums galėtų tikti. Verta pasidomėti ${p.length === 1 ? 'šia' : 'šiomis'}:\n${eil.join('\n')}`
      : `peržiūrėjau, kokia parama jums galėtų tikti. ${klausti.length ? 'Kad galėčiau atsakyti, trūksta jūsų atsakymo.' : klausimas1 ? 'Šį mėnesį negrąžinamos paramos neradau, bet jūsų atsakymas gali tai pakeisti.' : 'Šį mėnesį jums tinkamos negrąžinamos paramos neradau.'}`,
    ...(skolosPastaba(s.k) && (p.length || klausia) ? ['Turimais duomenimis, turite skolų. Su skola paraišką gali atmesti, todėl pirma ją sumokėkite arba paklauskite skelbėjo, ar priims.'] : []),
    ...(klausimas1 && !klausti.length ? [`Kad surasčiau daugiau, parašykite: ${klausimas1.charAt(0).toLowerCase()}${klausimas1.slice(1)}`] : []),
    ...(klausti.length ? [`Kad patikrinčiau tiksliau, parašykite:\n${klausti.map((l) => `– ${klausimasKlientui(s.k, l)}`).join('\n')}`] : []),
    p.length ? 'Sprendimą priima skelbėjas, todėl paramos pažadėti negaliu. Jei domina, atsakykite.'
      : klausia ? 'Kai atsakysite, patikrinsiu iš naujo. Sprendimą priima skelbėjas, todėl paramos pažadėti negaliu.' : 'Dabar nieko daryti nereikia. Jei planuojate pirkinių ar kitų pokyčių, parašykite – patikrinsiu iš naujo.',
  ].join('\n\n');
}
/** Nesupratę pirkinio, jo pavadinimą vis tiek turime: klausiame ne iš naujo, o ar teisingai suprantame. */
export const klausimasKlientui = (k: Klientas, l: Laukas) => (l === 'tikslai' && k.nesuprasta?.tikslai ? `Ar teisingai suprantu, kad jums reikia: ${k.nesuprasta.tikslai}?` : l === 'formos' ? 'Kokia jūsų veiklos forma: UAB, MB, individuali veikla, verslo liudijimas ar kita?' : klausimas(l).klausimas);
export const trumpaiKliento = (l: Laukas) => (l === 'formos' ? 'Veiklos forma' : klausimas(l).trumpai);

/** Vienas įvykis kiekvienai datai, aprašyme – kuriems klientams siūlyti, o kurių pirma pasiklausti. */
/** Prieš kiek dienų iki termino priminti buhalterei. */
export const PRIMINTI = [30, 14, 5];
export function klientuIvykiai(s: KlientoSarasas[], siandien: string): Ivykis[] {
  const m = new Map<string, { p: Eilute['p']; siulyti: string[]; klausti: string[]; ruosis: Eilute['pasiruos'] }>();
  for (const x of s) for (const q of x.siulyti) {
    if (galSvetima(q)) continue; const y = m.get(q.e.p.id) ?? { p: q.e.p, siulyti: [], klausti: [], ruosis: q.e.pasiruos }; const ko = q.truksta.map((l) => klausimas(l).trumpai.toLowerCase()).join(', ');
    if (pasitikslinti(q)) y.klausti.push(`${x.k.vardas}${ko && ` (${ko})`}`); else y.siulyti.push(x.k.vardas); m.set(q.e.p.id, y);
  }
  const eil = (kas: string, kam: string[]) => (kam.length ? `${kas} (${kam.length}): ${kam.join(', ')}\n` : '');
  return [...m.values()].flatMap(({ p, siulyti, klausti, ruosis }) => {
    const kam = `${eil('Siūlyti', siulyti)}${eil('Pasitikslinti', klausti)}${p.tik_jei ? `Tinka tik jei ${beTasko(p.tik_jei)}.\n` : ''}Pasiruošti reikia: ${pasiruosimoTekstas(ruosis)}.\n`;
    const visi = priemonesIvykiai(p, siandien, false).map((i): Ivykis => ({ ...i, uid: `klientai-${i.uid}`, aprasymas: `${kam}${i.aprasymas ?? ''}`, ...(i.uid.endsWith('-iki') ? { priminimai: [0] } : {}) }));
    // Priminimai – atskiri įvykiai: „Google“ kalendorius įkeltų failų įspėjimų nepaiso. Savaitgalio priminimas – darbo dieną prieš.
    const iki = visi.find((i) => i.uid.endsWith('-iki')); const n = siulyti.length + klausti.length;
    const liko = iki ? PRIMINTI.flatMap((d): Ivykis[] => { const data = darboDienaPries(pridetiDienu(iki.data, -d)); return data < siandien ? [] : [{ uid: `klientai-${p.id}-liko${d}`, data, pavadinimas: `Liko ${dienu(dienuSkirtumas(data, iki.data))} (${kiek(n, 'klientas', 'klientai', 'klientų')}): ${p.pavadinimas} – ${p.skelbia}`, aprasymas: `${d === 5 ? 'Kas dokumentų dar neturi, greičiausiai nebespės.\n' : ''}${iki.aprasymas}`, url: iki.url, priminimai: [0] }]; }) : [];
    return [...visi, ...liko];
  }).sort((a, b) => a.data.localeCompare(b.data));
}
