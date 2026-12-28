import { dienu } from './variklis/datos';
import zali from 'virtual:priemones';
import type { Priemone, Profilis, Salyga } from './tipai';
import { ikelk, nepatikrinta } from './variklis/schema';
import { busimasProfilis, vertink, type Vertinimas } from './variklis/vertink';
import { papildyk } from './variklis/klausimai';
import { atsargiai, virsutine } from './variklis/formatai';
import { darboValandos, pasiruosimas, pasiruosimoTekstas, sansai, vietine, type Aplinkybes, type Pasiruosimas, type Sansai, type Valandos } from './variklis/ivertis';
import { duodaPinigu, reikiaProjekto, type SRAUTO_PRIELAIDOS, skaiciuokPriemone, tiksloDalis, type Dalis, type GalButi, type Parama, type Srautas } from './variklis/pinigai';
import { priemonesPlanas } from './variklis/grynieji';
import { dienuSkirtumas } from './variklis/vertink';
import type { Bukle } from './saugykla';

/** „3 000 €“, „50 %“ ir „2 d.“ eilutės gale neskaidomi. */
export const nelauzyk = (x: unknown): unknown => JSON.parse(JSON.stringify(x).replace(/(\d) (?=\d{3}(?!\d)|[€%]|(?:d|m|mln|mlrd|mėn|val|tūkst|str)\.)/g, '$1\u00a0').replace(/(mln\.|tūkst\.) (?=€)/g, '$1\u00a0'));
export const PRIEMONES = ikelk(nelauzyk(zali));
export const DEMO = __BANDOMIEJI__ && PRIEMONES.some((p) => p.demo);

export type Grupe = 'gali_dabar' | 'ruoskis' | 'patikslink' | 'permaza' | 'kitam_tikslui' | 'pirma_kita' | 'laukti' | 'nepatikrinta' | 'netinka';

export interface Eilute {
  p: Priemone;
  v: Vertinimas;
  grupe: Grupe;
  parama: Parama | null;
  srautas: Srautas | null;
  /** Mėnesiai, kuriais paremtas srautas. */
  laikas: typeof SRAUTO_PRIELAIDOS | null;
  /** Kiek duotų mažiausiai, kai dalis priklauso nuo aplinkybių. */
  maziausiai: Parama | null;
  /** Dalis ir riba būtent šiam žmogui ir jo tikslams. */
  dalis: Dalis;
  /** Didesnė suma, jei paaiškėtų viena sąlyga (pvz., bent vienas daiktas brangesnis nei 3 000 €). */
  gali: GalButi | null;
  /** Projekto suma, kuriai skaičiuota. Priemonei kitam tikslui – tik jei žmogus įrašė atskirą. */
  projektas: number | null;
  /** Projektas per mažas mažiausiai galimai sumai: kiek bent turėtų kainuoti. */
  reikiaProjekto: number | null;
  /** Planuotas kvietimas, kurio pradžia jau atėjo: galbūt jau atviras. */
  turejoPrasideti: boolean;
  aplinkybes: Aplinkybes;
  sansai: Sansai | null;
  valandos: Valandos;
  /** Per kiek dienų realiai pasiruoš: pagal prašomus dokumentus ir formą. */
  pasiruos: Pasiruosimas;
  perDidele: boolean;
  /** Siaura paskirtis (`tik_jei`) žmogaus srityje įprasta. */
  tiketina: boolean;
  /** Veikla jau vyksta (bent mėnuo). */
  dirba: boolean;
  /** Nėra patikrinto oficialaus šaltinio – net jei žmogui netinka. */
  nepatikrinta: boolean;
}


/** Kiek mėnesių laukti, kol be paties pakeitimų: priklauso tik nuo priemonės ir dienos, o klientų sąrašui skaičiuotume tūkstančius kartų. */
const laukimas = new WeakMap<Priemone, { diena: string; men: number }>();
function laukiaMen(p: Priemone, siandien: string, mano?: Record<string, number>): number {
  if (mano) return priemonesPlanas(p, siandien, mano).laukiaMen;
  const x = laukimas.get(p); if (x?.diena === siandien) return x.men;
  const men = priemonesPlanas(p, siandien).laukiaMen; laukimas.set(p, { diena: siandien, men }); return men;
}

/** Pakopos sąlyga be atsakymo tampa tokiu pat klausimu kaip ir nežinoma kieta priemonės sąlyga. */
function suKlausimais(v: Vertinimas, salygos: Salyga[]): Vertinimas {
  const nauji = salygos.map((salyga) => ({ salyga, rezultatas: 'NEZINOMA' as const }));
  return { ...v, isvados: [...v.isvados, ...nauji], neaisku: [...v.neaisku, ...nauji], trukstaLauku: [...new Set([...v.trukstaLauku, ...salygos.map((s) => (s.laukas === 'regionas' ? 'savivaldybe' : s.laukas))])], verdiktas: v.verdiktas === 'gali_dabar' || v.verdiktas === 'ruoskis' ? 'patikslink' : v.verdiktas };
}

export function eilute(p: Priemone, b: Bukle, siandien: string, profilis: Profilis = papildyk(b.atsakymai)): Eilute {
  const v0 = vertink(profilis, p, siandien);
  const projektas = b.skaiciuokles[p.id]?.projektas ?? (v0.tikslasSutampa === false ? null : b.projektoSuma);
  const tada = busimasProfilis(profilis, p, siandien).profilis; // pakopos pagal veiklos trukmę – priėmimo pradžiai, kaip ir sąlygos
  const dalis = tiksloDalis(p, b.atsakymai.tikslai ?? [], { profilis: tada, projektas, mano: b.skaiciuokles[p.id] });
  const v = dalis.klausti && v0.tikslasSutampa !== false ? suKlausimais(v0, dalis.klausti) : v0; // nežinome, ar šiam tikslui iš viso duotų – pirma klausiame
  const reikia = reikiaProjekto(p, projektas, b.skaiciuokles[p.id]?.procentai ?? dalis.iki);
  const grupe: Grupe = v.verdiktas === 'netinka' ? 'netinka' : nepatikrinta(p) ? 'nepatikrinta' : v.verdiktas === 'laukti' ? 'laukti' : p.reikia_pirma ? 'pirma_kita' : v.tikslasSutampa === false || dalis.neduoda ? 'kitam_tikslui' : reikia ? 'permaza' : v.verdiktas;
  const { laikas, parama, srautas, savi, maziausiai, gali } = duodaPinigu(p) && !reikia ? skaiciuokPriemone(p, projektas ?? 0, atsargiai(profilis.nuosavos_lesos), b.skaiciuokles[p.id], b.atsakymai.tikslai ?? [], tada, laukiaMen(p, siandien, b.skaiciuokles[p.id])) : { laikas: null, parama: null, srautas: null, savi: undefined, maziausiai: null, gali: null };
  const aplinkybes: Aplinkybes = { patirtis: b.patirtis, turimi: new Set([...b.turimiDokumentai, ...b.atlikta]), trukstaPinigu: savi !== undefined && !!srautas && srautas.truksta > 0 };
  const valandos = darboValandos(p, profilis, aplinkybes);
  return { p, v, dirba: (atsargiai(profilis.veiklos_men) ?? 0) > 0, laikas, grupe, nepatikrinta: nepatikrinta(p), parama, srautas, maziausiai, dalis, gali, projektas, reikiaProjekto: reikia, turejoPrasideti: turejoPrasideti(p, siandien), aplinkybes, sansai: grupe === 'nepatikrinta' ? null : sansai(p, v, profilis, aplinkybes), valandos, pasiruos: pasiruosimas(p, profilis, aplinkybes, valandos), perDidele: perDidele(p, virsutine(profilis.apyvarta)), tiketina: !!p.tiketina?.includes(profilis.sektorius ?? '') };
}

/** Kiek siaurai skirta: tenkinamos kietos sąlygos be formos ir be „visos sritys, išskyrus vieną“. Kuo siauriau, tuo mažiau konkurentų. */
export const skirtaBendra = (e: Eilute) => e.v.isvados.filter((i) => i.salyga.jei_ne === 'netinka' && i.rezultatas === 'TAIP' && !['formos', 'skolos', 'darbuotojai'].includes(i.salyga.laukas)
  && !(Array.isArray(i.salyga.reiksme) && i.salyga.reiksme.length > 6)).length;
/** Suma, kuri kelis kartus viršija žmogaus metų pajamas, popieriuje tinka, bet praktiškai neįveikiama. */
export function perDidele(p: Priemone, pajamos: number | null): boolean {
  if (p.salygos.some((s) => s.laukas === 'formos' && Array.isArray(s.reiksme) && s.reiksme.every((f) => ['bendruomene', 'asociacija', 'vsi'].includes(String(f))))) return false; // organizacijos iš savo pajamų projektų nefinansuoja
  if (!pajamos) return false; // dar neprasidėjusiai veiklai lyginti nėra su kuo
  if (p.suma.min !== null && p.suma.min > pajamos) return true;
  return p.tipas === 'dotacija' && (p.suma.max ?? 0) > 10 * pajamos;
}
/** Tiek dienų iki termino dotacijos paraiškai nuo nulio praktiškai nebeužtenka. */
export const NEBESPESITE = 7;
export const nebespes = (e: Eilute) => e.v.likoDienu !== null && e.v.likoDienu < Math.max(NEBESPESITE, e.pasiruos.nuo) && e.v.verdiktas === 'gali_dabar' && (e.p.tipas === 'dotacija' || e.p.tipas === 'subsidija');

export const turejoPrasideti = (p: Priemone, siandien: string) => p.statusas === 'planuojamas' && !!p.terminas.nuo && p.terminas.nuo <= siandien && (!p.terminas.iki || p.terminas.iki >= siandien);
/** Rodome pačiame viršuje: rytoj gali būti per vėlu. */
const skubu = (e: Eilute) => e.turejoPrasideti && e.grupe === 'ruoskis' && pakopa(e.p) === 0 && !e.perDidele && !e.p.tik_jei;

/** Įspėjimas tiems, kurie paraiškos greičiausiai nebespės parengti; `null` – laiko užtenka. Tas pats sakinys visuose ekranuose. */
export const nebespesTekstas = (e: Eilute): string | null => {
  if (!nebespes(e)) return null; const liko = e.v.likoDienu!; const l = liko === 0 ? 'Šiandien paskutinė diena' : `Liko ${dienu(liko)}`;
  return liko < 5 ? `${l}. Jei neturite paruoštų dokumentų, nebespėsite: ruoškitės kitam kvietimui.` : `${l}, o pasiruošti reikia ${pasiruosimoTekstas(e.pasiruos)}: greičiausiai nebespėsite. Teikite tik jei dokumentai jau paruošti.`;
};
/** Laiko dar yra, bet tik tiek, kiek reikia: laukti negalima. */
export const pradekiteSiandien = (e: Eilute): string | null => (!nebespes(e) && e.v.verdiktas === 'gali_dabar' && pakopa(e.p) === 0 && e.v.likoDienu !== null && e.v.likoDienu < e.pasiruos.iki ? `Liko ${dienu(e.v.likoDienu)}, o pasiruošti reikia ${pasiruosimoTekstas(e.pasiruos)}: pradėkite šiandien.` : null);
/** Kvietime parašyta sąlyga, kurios žmogus neatitinka, nors griežtai neatmetame (yra išimčių arba tai praėjusio kvietimo sąlyga). */
export const kliudo = (e: Eilute): string | null => (pakopa(e.p) ? null : e.v.isvados.find(({ rezultatas, salyga: s }) => rezultatas === 'NE' && s.jei_ne === 'ispeja' && (s.laukas === 'kaimo_vietove' || (s.laukas === 'veiklos_men' && s.op === 'ne_maziau')
  || (!e.p.tik_jei && (['sektorius', 'darbuotojai'].includes(s.laukas) || (s.laukas === 'formos' && Array.isArray(s.reiksme) && s.reiksme.includes('bendruomene'))))))?.salyga.tekstas ?? null);

/** Skirta naujai pradedantiems, o žmogus dirba ilgiau ar trukmės nepasakė: antraštėje nežadame. */
export const abejotina = (e: Eilute) => e.v.isvados.some((i) => i.salyga.laukas === 'veiklos_men' && i.salyga.op === 'ne_daugiau' && i.salyga.jei_ne === 'ispeja' && i.rezultatas !== 'TAIP');
/** Sąlyga „pirmą kartą steigiančiam“ iš anketos nepatikrinama: jau dirbančiam jos nežymime kaip tenkinamos. */
export const PIRMA_KARTA = /pirmą kartą/i;
export const pirmaKarta = (e: Eilute) => e.dirba && e.v.isvados.some((i) => PIRMA_KARTA.test(i.salyga.tekstas));
/** „Tinka tik jei …“, o pagal žmogaus sritį tai mažai tikėtina: nerašome „Tinka“ ir į „jums tinka“ neskaičiuojame. */
export const salygine = (e: Eilute) => !!e.p.tik_jei && !e.tiketina;
/** Stipendija kelionei nėra pinigai įrankiams: išmoka dengia ne visus žmogaus tikslus. */
export const neTamTikslui = (p: Priemone, tikslai: readonly string[]) => p.tipas === 'ismoka' && tikslai.some((t) => !p.tikslai.includes(t));

/** Pakopos: 0 – pinigai, kurių grąžinti nereikia, 1 – paskolos ir investicijos, 2 – garantijos, 3 – paslaugos. */
export const pakopa = (p: Priemone) => ({ dotacija: 0, subsidija: 0, ismoka: 0, paskola: 1, investicija: 1, garantija: 2, paslauga: 3 })[p.tipas];

/**
 * Kiek priemonė verta būtent šiam žmogui – tik rikiavimui, ekrane nerodoma. Suma (ne didesnė nei dešimties metų pajamos),
 * padauginta iš to, kiek tikslų dengia, ar vietinė, kiek siaurai skirta, ar dydis ir laikas įveikiami, ar žinoma pradžios data, kiek yra įspėjimų.
 */
function nauda(e: Eilute, b: Pick<Bukle, 'atsakymai' | 'projektoSuma'>, profilis: Profilis): number {
  const { p } = e; const tikslai = b.atsakymai.tikslai ?? []; const pajamos = virsutine(profilis.apyvarta) || null;
  const suma = Math.min(e.dalis.riba ?? 1000, e.parama?.parama ?? Infinity, b.projektoSuma ?? Infinity, pajamos === null ? 25000 : Math.max(5000, 10 * pajamos));
  const dalis = tikslai.length ? tikslai.filter((t) => p.tikslai.includes(t)).length / tikslai.length : 1;
  const mastas = b.projektoSuma ?? pajamos; const netinkamasMastas = mastas !== null && (p.suma.max ?? 0) > 20 * mastas;
  return suma * dalis ** 0.75 * (vietine(p) ? 2 : 1) * (1 + skirtaBendra(e) * 0.5) * (p.intensyvumas.max === null ? 1 : 1.2)
    * (e.perDidele ? 0.001 : netinkamasMastas ? (pakopa(p) ? 0.7 : 0.2) : 1) * (nebespes(e) ? 0.05 : 1) * (e.v.verdiktas === 'ruoskis' && !p.terminas.nuo ? 0.6 : 1) * 0.8 ** (e.sansai?.mazina.length ?? 0) * (p.patikimumas === 'dalinai' ? 0.95 : 1) * (p.dalis_is ? 0.4 : 1);
}

/** Viena svarbiausia galimybė: aukščiausia pakopa, joje – vertingiausia. Kurios nebespėtų, nesiūlome, gerokai per didelę ar siauros paskirties – tik jei kitų nėra. */
const greit = (p: Priemone, siandien: string) => !!p.terminas.nuo && dienuSkirtumas(siandien, p.terminas.nuo) <= 183;
export function svarbiausia(eil: Eilute[], siandien: string): Eilute | null {
  const tinka = eil.filter((e) => (e.grupe === 'gali_dabar' || e.grupe === 'ruoskis') && !nebespes(e));
  const tiksli = (e: Eilute) => !e.perDidele && !salygine(e) && !kliudo(e) && !(pakopa(e.p) === 0 && abejotina(e)); const pirma = tinka.find(tiksli) ?? tinka[0] ?? null;
  // Kvietimo be datos ar tolimo nesiūlome pirma, kol yra negrąžinamų pinigų, kurių galima prašyti jau dabar arba žinoma, kada netrukus bus galima ir kiek duos.
  const tolima = (e: Eilute) => pakopa(e.p) === 0 && e.grupe === 'ruoskis' && !e.turejoPrasideti && (!greit(e.p, siandien) || e.dalis.riba === null);
  if (pirma && tolima(pirma)) return tinka.find((e) => tiksli(e) && !tolima(e) && pakopa(e.p) === 0 && e.p.tipas !== 'ismoka') ?? pirma;
  return pirma;
}

/** Visos priemonės, surikiuotos: pirma negrąžinami pinigai, tada paskolos, garantijos, paslaugos. */
export function eilutes(b: Bukle, siandien: string, priemones = PRIEMONES): Eilute[] {
  const tikslai = b.atsakymai.tikslai ?? [];
  const laiptas = ({ p }: Eilute) => (neTamTikslui(p, tikslai) ? 1.5 : pakopa(p)); // po paskolų
  // Siauros paskirties priemonė savo pakopoje eina po tų, kurios tinka be papildomo „tik jei“, nebent pagal sritį „tik jei“ greičiausiai tenkinamas.
  const siaura = (e: Eilute) => Number(salygine(e));
  const profilis = papildyk(b.atsakymai);
  return priemones.map((p) => eilute(p, b, siandien, profilis)).map((e) => ({ e, n: nauda(e, b, profilis) }))
    .sort((x, y) => Number(skubu(y.e)) - Number(skubu(x.e)) || laiptas(x.e) - laiptas(y.e) || siaura(x.e) - siaura(y.e) || y.n - x.n || x.e.p.pavadinimas.localeCompare(y.e.p.pavadinimas, 'lt')).map((x) => x.e);
}

export { PATIKRA } from './patikros-duomenys';
