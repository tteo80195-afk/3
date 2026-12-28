import savivaldybes from '../../data/savivaldybes.json';
import { pakopa, type Eilute } from '../duomenys';
import { artimiausios } from './artimiausia';
import { dataZodziais, kiek } from './datos';
import { atsargiai, beTasko, didzioji, eurai } from './formatai';
import { vietine } from './ivertis';
import { papildyk } from './klausimai';
import type { Savivaldybe } from './savivaldybe';
import { nuoAtlyginimo } from './pinigai';
import { galSvetima, kada, kiekDuotu, klausimasKlientui, nebespeja, pasitikslinti, pirmaPasitikslinti, suma, tikJei, trumpaiKliento, type KlientoSarasas } from './pasiulymai';
import { rastiSavivaldybe } from './klientai';

/** Kodėl klientui nieko nesiūlome ir ką vieną dalyką sužinoti, kad pasiūlymas atsirastų. */
export type KodelRusis = 'truksta' | 'siaura' | 'nebespes' | 'tikslas' | 'veliau' | 'uzdaryta' | 'savivaldybe' | 'netinka';
export const KODEL: Record<KodelRusis, string> = { truksta: 'Trūksta duomenų', siaura: 'Siaura paskirtis', nebespes: 'Baigiasi', tikslas: 'Kitam tikslui', veliau: 'Dar ne laikas', uzdaryta: 'Uždaryta', savivaldybe: 'Savivaldybės programa', netinka: 'Netinka' };
/** Čia užtenka vieno kliento atsakymo; kitur reikia laukti arba skambinti skelbėjui. */
export const ATSAKYMO = new Set<KodelRusis>(['truksta', 'siaura', 'tikslas']);
export interface Kodel { rusis: KodelRusis; kodel: string; /** Vienas veiksmas ar klausimas. */ suzinok: string; /** Klausimas pačiam klientui – tinka į laišką. */ klientui: string | null; /** Kas atsirastų, jei atsakymas palankus. */ atsirastu: Eilute | null }

const SAV = new Map((savivaldybes as unknown as Savivaldybe[]).map((s) => [s.savivaldybe, s]));
const pav = (e: Eilute) => `„${e.p.pavadinimas}“ (${e.p.skelbia})`;
const TIKSLO: Partial<Record<string, string>> = {
  steigimas: 'pradėti naują veiklą', iranga: 'pirkti įrangą ar įrankius', skaitmeninimas: 'kurti svetainę, el. parduotuvę ar diegti programą', di: 'diegti dirbtinį intelektą', mtep: 'kurti naują gaminį ar technologiją', eksportas: 'dalyvauti parodose ar ieškoti pirkėjų užsienyje', idarbinimas: 'įdarbinti žmogų', mokymai: 'mokytis ar mokyti darbuotojus',
  energetika: 'mažinti energijos sąnaudas', patalpos: 'nuomotis ar tvarkyti patalpas', apyvartines: 'gauti pinigų kasdienėms išlaidoms', intelektine_nuosavybe: 'registruoti prekės ženklą', rinkodara: 'užsakyti reklamą', transportas: 'pirkti transporto priemonę', ukio_modernizavimas: 'atnaujinti ūkio techniką', bendruomene: 'rengti bendruomenės veiklas',
};

/** Kaip parašyti, kad suprastume. Skaičiams užtenka vieno skaičiaus. */
const PAPRASCIAU: Partial<Record<string, string>> = { tikslai: 'įranga', sektorius: 'gamyba', formos: 'UAB', savivaldybe: 'Kauno r.', skolos: 'ne', kaimo_vietove: 'taip', uzt_registruotas: 'ne', veiklos_men: '2024-05-17' };

/** `null` – klientui jau yra ką siūlyti be papildomų klausimų. */
export function kodelNieko(s: KlientoSarasas, siandien: string): Kodel | null {
  const pirmas = s.siulyti[0]; if (pirmas && !pasitikslinti(pirmas)) return null;
  const a = s.k.atsakymai; const forma = s.k.nesuprasta?.formos;
  if (forma && !a.formos?.length) return { rusis: 'truksta', kodel: `Formos „${forma}“ neatpažinome arba jos programoje nėra, todėl nežinome, ką siūlyti.`, suzinok: 'Jei tai UAB, MB, IĮ, VšĮ ar individuali veikla, taip ir parašykite lentelėje ir įkelkite iš naujo. Jei kita forma, paramą teks tikrinti skelbimuose.', klientui: klausimasKlientui(s.k, 'formos'), atsirastu: null };
  // 1. Trūksta atsakymų: iš jų pirmas tas, kuris vienas atveria daugiausia pinigų.
  const su = s.siulyti.filter((p) => p.truksta.length && !tikJei(p));
  if (su.length) {
    const l = pirmaPasitikslinti(s)!; const e = su.find((p) => p.truksta.length === 1 && p.truksta[0] === l) ?? su.find((p) => p.truksta.includes(l))!; const kitu = new Set(su.flatMap((p) => p.truksta)).size - 1;
    const atsirastu = galSvetima(e) ? null : e.e; const ko = trumpaiKliento(l).toLowerCase(); const nes = s.k.nesuprasta?.[l];
    if (nes) return { rusis: 'truksta', kodel: `Nesupratome „${nes}“ (${ko})${kitu > 0 ? `, trūksta ir dar ${kitu}` : ''}.`, suzinok: l === 'savivaldybe' && rastiSavivaldybe(nes).galimos.length > 1 ? `Parašykite lentelėje ${rastiSavivaldybe(nes).galimos.map((x) => `„${x}“`).join(' arba ')} ir įkelkite iš naujo.` : `Parašykite lentelėje paprasčiau, pvz., „${PAPRASCIAU[l] ?? '12'}“, ir įkelkite iš naujo.`, klientui: ['formos', 'savivaldybe', 'tikslai'].includes(l) ? klausimasKlientui(s.k, l) : null, atsirastu };
    return { rusis: 'truksta', kodel: `Lentelėje nėra: ${ko}${kitu > 0 ? ` (ir dar ${kitu})` : ''}.`, suzinok: klausimasKlientui(s.k, l), klientui: klausimasKlientui(s.k, l), atsirastu };
  }
  const vel = nebespeja(s).find((e) => !e.v.neaisku.length);
  if (vel) return { rusis: 'nebespes', kodel: `Tinka ${pav(vel)}, ${kiekDuotu(vel).toLowerCase()}, bet baigiasi ${dataZodziais(vel.p.terminas.iki!)}, todėl paraiškos parengti greičiausiai nebespėsite.`, suzinok: 'Ar klientas dokumentus jau turi? Jei ne, paklauskite skelbėjo, kada kvies kitą kartą.', klientui: `Ar jau turite paruoštus dokumentus paramai ${pav(vel)}? Paraiškas priima tik iki ${dataZodziais(vel.p.terminas.iki!)}`, atsirastu: vel };
  const vietoje = s.eil.filter((e) => vietine(e.p) && e.p.skelbia !== 'Užimtumo tarnyba' && pakopa(e.p) === 0 && e.v.isvados.every((i) => i.salyga.laukas !== 'savivaldybe' || i.rezultatas === 'TAIP'));
  // 2. Viskas tinka, tik klientas nori ne to: užtenka paklausti, ar reikia ir šito. Pirma – savo savivaldybės pinigai.
  const kitam = s.eil.filter((e) => e.grupe === 'kitam_tikslui' && pakopa(e.p) === 0 && !e.perDidele && !e.p.tik_jei && !e.p.reikia_pirma && !e.v.trukstaLauku.length && !netikMastas(e, s) && kada(e, siandien, true) !== null && kada(e, siandien, true) !== 'veliau').sort((x, y) => Number(vietine(y.p)) - Number(vietine(x.p)) || (suma(y) ?? 0) - (suma(x) ?? 0));
  const tikslo = (e: Eilute): Kodel => { const ko = [...e.p.tikslai].sort((x, y) => Number(x === 'steigimas') - Number(y === 'steigimas')).filter((t) => !a.tikslai?.includes(t)).filter((t) => t !== 'steigimas' || !((atsargiai(a.veiklos_men) ?? 0) > 0) || e.p.tikslai.length === 1).map((t) => TIKSLO[t]).filter(Boolean).slice(0, 2).join(' arba '); return { rusis: 'tikslas', kodel: `Tam, ko klientas nori dabar, negrąžinamų pinigų nėra. Yra kitam tikslui: ${pav(e)}${e.dalis.neduoda ? '' : `, ${kiekDuotu(e).toLowerCase()}`}.`, suzinok: `Ar planuojate ${ko || 'kitų išlaidų'}?`, klientui: `Ar planuojate ${ko || 'kitų išlaidų'}?`, atsirastu: e }; };
  if (kitam[0] && vietine(kitam[0].p)) return tikslo(kitam[0]);
  // 3. Tinka, bet priims vėliau.
  const veliau = [...s.veliau].sort((x, y) => Number(vietine(y.p)) - Number(vietine(x.p)) || (x.p.terminas.nuo ?? '9').localeCompare(y.p.terminas.nuo ?? '9')).find((e) => !e.p.tik_jei || e.tiketina);
  if (veliau) return { rusis: 'veliau', kodel: `Tinka ${pav(veliau)}, bet ${veliau.p.terminas.nuo ? `priims nuo ${dataZodziais(veliau.p.terminas.nuo)}` : 'priėmimo data dar nepaskelbta.'}`, suzinok: veliau.p.terminas.nuo ? 'Paklauskite kliento, ar pirkinys gali palaukti: nupirkus anksčiau, parama dažnai prarandama.' : 'Paskambinkite skelbėjui ir paklauskite, kada kvies kitą kartą.', klientui: veliau.p.terminas.nuo ? `Ar pirkinys gali palaukti iki ${dataZodziais(veliau.p.terminas.nuo)}, kai paraiškas pradės priimti ${pav(veliau)}?` : `Ar pirkinys gali palaukti? Jums tiktų ${pav(veliau)}, bet kada priims paraiškas, dar nepaskelbta.`, atsirastu: veliau };
  // 4. Savivaldybės programa yra: uždaryta arba klientas jos neatitinka.
  const uzdaryta = vietoje.find((e) => !e.v.netinkaDel.length && (['uzdarytas', 'sustabdytas'].includes(e.p.statusas) || (!!e.p.terminas.iki && e.p.terminas.iki < siandien)));
  if (uzdaryta) return { rusis: 'uzdaryta', kodel: `${didzioji(pav(uzdaryta))}: ${uzdaryta.p.statusas === 'sustabdytas' ? 'priėmimas sustabdytas.' : uzdaryta.p.terminas.iki ? `priėmimas baigėsi ${dataZodziais(uzdaryta.p.terminas.iki)}` : 'šių metų priėmimas baigtas.'}`, suzinok: `Paskambinkite skelbėjui${uzdaryta.p.kontaktai ? `, tel. ${telefonas(uzdaryta.p.kontaktai)},` : ''} ir paklauskite, kada vėl priims paraiškas.`, klientui: null, atsirastu: uzdaryta };
  const sav = a.savivaldybe ? SAV.get(a.savivaldybe) : undefined;
  if (sav && !vietoje.length) {
    const kas = sav.verslo_programa === 'yra_be_salygu' ? `${sav.savivaldybe} savivaldybė verslo programą turi, bet jos sąlygų dar nepatikrinome.` : sav.verslo_programa === 'nerasta' ? `${sav.savivaldybe} savivaldybės verslo programos ieškojome ir neradome.` : sav.verslo_programa === 'netikrinta' ? `${sav.savivaldybe} savivaldybės programos dar nepatikrinome.` : null;
    if (kas) return { rusis: 'savivaldybe', kodel: kas, suzinok: 'Paskambinkite savivaldybei ir paklauskite, ar remia smulkųjį verslą ir kada priims paraiškas.', klientui: null, atsirastu: null };
  }
  const siaura = s.siulyti.find((p) => tikJei(p)); // Siauras „tik jei“ pigiau paklausti nei aiškintis, kodėl netinka kita.
  if (siaura) return { rusis: 'siaura', kodel: `Lieka tik siauros paskirties ${pav(siaura.e)}, ${kiekDuotu(siaura.e).toLowerCase()}.`, suzinok: `Ar ${beTasko(siaura.e.p.tik_jei!)}?`, klientui: `Ar ${beTasko(siaura.e.p.tik_jei!)}?`, atsirastu: siaura.e };
  if (kitam[0]) return tikslo(kitam[0]);
  // 5. Kieta sąlyga netenkinama: artimiausia priemonė ir žingsnis; neįmanomų keisti nesiūlome – klausiame skelbėjo.
  const artima = artimiausios(s.eil.filter((e) => pakopa(e.p) === 0 && (!e.p.tik_jei || e.tiketina)), papildyk(a), siandien)[0];
  if (artima?.truksta[0] && artima.kaina < 8) return { rusis: 'netinka', kodel: `Arčiausiai ${pav({ p: artima.p } as Eilute)}, bet netinka: ${mazoji(artima.truksta[0].salyga)}.`, suzinok: artima.truksta[0].zingsnis, klientui: null, atsirastu: null };
  const n = vietoje.find((e) => e.v.netinkaDel.length);
  if (n) return { rusis: 'netinka', kodel: `${didzioji(pav(n))} netinka: ${mazoji(n.v.netinkaDel[0]!.salyga.tekstas)}.`, suzinok: 'Paskambinkite savivaldybei ir paklauskite, ar tokiam verslui yra kita priemonė.', klientui: null, atsirastu: null };
  return { rusis: 'netinka', kodel: 'Šiai formai, vietai ir sričiai negrąžinamos paramos mūsų sąraše nėra.', suzinok: 'Ar kitais metais keisis veikla, vieta ar darbuotojų skaičius?', klientui: 'Ar kitais metais keisis jūsų veikla, vieta ar darbuotojų skaičius?', atsirastu: null };
}
/** Milijoninė programa mažam klientui – ne atsakymas, net jei sąlygos tinka. */
const netikMastas = (e: Eilute, s: KlientoSarasas) => { const m = s.k.projektoSuma ?? atsargiai(s.k.atsakymai.apyvarta); return !!m && (e.p.suma.max ?? 0) > 10 * m; };
const mazoji = (t: string) => { const x = beTasko(t); return /^\p{Lu}\p{Ll}/u.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x; };
const telefonas = (t: string) => /(?:\+|\()?\d[\d\s()]{6,}\d/.exec(t)?.[0].trim() ?? t;

/** Viršutinė eilutė – lygiai tų sumų, kurios matomos sąraše (po vieną, pirmą, iš kliento), suma: buhalterė gali ją pati sudėti. */
export function isViso(s: KlientoSarasas[]): { suma: number; klientu: number; /** Siūlome, bet sumos pridėti negalime. */ beSumos: number; /** Iš jų – parama skaičiuojama nuo atlyginimo. */ atlyginimo: number } {
  const r = { suma: 0, klientu: 0, beSumos: 0, atlyginimo: 0 };
  for (const { siulyti: [p] } of s) {
    if (!p || pasitikslinti(p)) continue; const n = suma(p.e);
    if (n !== null) { r.suma += Math.round(n); r.klientu++; } else { r.beSumos++; if (nuoAtlyginimo(p.e.p)) r.atlyginimo++; }
  }
  return r;
}
/** Kas į bendrą sumą neįtraukta ir kodėl. Tuščia, kai įtraukta viskas. */
export function neitraukta({ beSumos, atlyginimo }: ReturnType<typeof isViso>): string {
  const kl = (n: number) => kiek(n, 'klientui', 'klientams', 'klientų'); const be = beSumos - atlyginimo;
  const t = [atlyginimo && `${kl(atlyginimo)} siūloma atlyginimo dalis, ji nuo projekto kainos nepriklauso`, be && `${kl(be)} suma skelbime nenurodyta`].filter(Boolean); return t.length ? `Neįtraukta: ${t.join('; ')}.` : '';
}
export const isVisoTekstas = (v: ReturnType<typeof isViso>) => `Iš viso galima kreiptis dėl iki ${eurai(v.suma)}`;
