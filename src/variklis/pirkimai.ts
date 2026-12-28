import { dienuSkirtumas } from './vertink';
import { dataZodziais, dienu } from './datos';
import { didzioji, beTasko, eurai, euraiCentais } from './formatai';
import { tvarkyk } from './tekstas';
import { darboDienos, type Ivykis } from './kalendorius';
import type { Blokas, Dokumentas0 } from './dokumentas';

/* ---------- Oficialūs šaltiniai ---------- */
const CVPIS = 'https://viesiejipirkimai.lt/epps';
/** Šaltiniai atverti ir perskaityti nurodytą dieną. Ko perskaityti nepavyko, čia nėra. */
export const PIRKIMU_SALTINIAI = {
  neskelbiama: { pav: 'Viešųjų pirkimų tarnybos konsultacija apie neskelbiamą apklausą', url: 'https://klausk.vpt.lt/hc/lt/articles/115005398229' },
  tikrinta: '2026-12-28',
  registracija: { pav: 'Registracijos CVP IS tvarkos aprašas', url: `${CVPIS}/cft/downloadInfoItem.do?documentId=1053` },
  vadovas: { pav: 'CVP IS vadovas tiekėjams (anglų k.)', url: `${CVPIS}/cft/downloadInfoItem.do?documentId=1153` },
  forma: { pav: 'CVP IS tiekėjo registracijos forma', url: `${CVPIS}/prepareRegisterEOOrg.do?registerEO=true` },
  kodai: { pav: 'CVP IS kodų žinynas', url: `${CVPIS}/cpv/displayCpvAction.do` },
  pradzia: { pav: 'CVP IS', url: `${CVPIS}/home.do` },
  isplestine: { pav: 'CVP IS išplėstinė paieška', url: `${CVPIS}/prepareAdvancedSearch.do?type=cftFTS` },
  pretenzijos: { pav: 'Viešųjų pirkimų įstatymo 102 straipsnis', url: 'https://klausk.vpt.lt/hc/lt/articles/360016428039' },
  mokejimai: { pav: 'Mokėjimų vėlavimo prevencijos įstatymo 5 straipsnis', url: 'https://www.infolex.lt/ta/12068:str5' },
  /** Neoficialūs: rodomi tik su nuoroda ir žodžiu „neoficialus“. */
  ribos: { pav: 'Pirkimai.lt apie mažos vertės pirkimus', url: 'https://pirkimai.lt/blog/mazos-vertes-pirkimai' },
  atmetimas: { pav: 'Pirkimai.lt apie pasiūlymų atmetimą', url: 'https://pirkimai.lt/blog/viesuju-pirkimu-pasiulymas' },
  /** Neatverta: svetainė atmetė automatinę užklausą. Rodoma tik kaip nuoroda, be mūsų teiginių. */
  tvarka: { pav: 'Mažos vertės pirkimų tvarkos aprašas', url: 'https://e-seimas.lrs.lt/portal/legalAct/lt/TAD/a5a0b8525d0611e7a53b83ca0142260e/asr' },
} as const;

/* ---------- Amatai: žodžiai ir kodai ---------- */
export interface Amatas {
  id: string; pav: string; sektoriai: string[];
  /** Žodžių pradžios: CVP IS pagal jas randa ir kitas galūnes. */
  raktai: string[];
  /** BVPŽ kodai, pavadinimai – iš CVP IS žinyno. */
  kodai: [string, string][];
  /** Kaip prisistatyti laiške. */
  darau: string;
}
export const AMATAI: Amatas[] = [
  { id: 'elektra', pav: 'Elektra', sektoriai: ['statyba'], raktai: ['elektros', 'apšvietim', 'instaliacij'], kodai: [['45310000', 'Elektros instaliacijos montavimo darbai'], ['50700000', 'Remonto ir priežiūros paslaugos, susijusios su pastatais']], darau: 'elektros instaliacijos ir apšvietimo darbus' },
  { id: 'santechnika', pav: 'Santechnika, šildymas', sektoriai: ['statyba'], raktai: ['vandentiek', 'šildym', 'santechnik', 'nuotek'], kodai: [['45330000', 'Vandentiekio ir sanitarinių įrenginių įrengimo darbai'], ['50700000', 'Remonto ir priežiūros paslaugos, susijusios su pastatais']], darau: 'santechnikos ir šildymo sistemų darbus' },
  { id: 'remontas', pav: 'Vidaus remontas, apdaila', sektoriai: ['statyba'], raktai: ['remonto', 'patalpų remont', 'dažym', 'grind'], kodai: [['45410000', 'Tinkavimo darbai'], ['45430000', 'Grindų ir sienų dangų klojimo darbai'], ['45440000', 'Dažymo ir poliravimo darbai']], darau: 'patalpų remonto ir apdailos darbus' },
  { id: 'stogai', pav: 'Stogai, fasadai', sektoriai: ['statyba'], raktai: ['stogo', 'stogų', 'fasad'], kodai: [['45260000', 'Stogų dengimas ir kiti specialieji profesiniai statybos darbai'], ['45320000', 'Izoliacijos darbai']], darau: 'stogų ir fasadų darbus' },
  { id: 'medis', pav: 'Baldai, langai, durys', sektoriai: ['gamyba'], raktai: ['bald', 'langų', 'durų'], kodai: [['39100000', 'Baldai'], ['45420000', 'Stalių ir dailidžių montavimo darbai']], darau: 'baldus ir stalių gaminius, juos sumontuoju' },
  { id: 'tvoros', pav: 'Tvoros, metalo gaminiai', sektoriai: ['gamyba', 'statyba'], raktai: ['tvor', 'turėkl', 'metalo'], kodai: [['45340000', 'Aptvarų, turėklų ir saugos įrenginių montavimo darbai'], ['44000000', 'Statybinės konstrukcijos ir medžiagos; pagalbiniai statybos gaminiai (išskyrus elektros prietaisus)']], darau: 'tvoras, turėklus ir kitus metalo gaminius' },
  { id: 'aplinka', pav: 'Žolės pjovimas, medžiai', sektoriai: ['zemes_ukis', 'paslaugos'], raktai: ['žolės', 'pjovim', 'medžių', 'želdin'], kodai: [['77310000', 'Žaliųjų zonų sodinimo ir priežiūros paslaugos'], ['77340000', 'Medžių genėjimas ir gyvatvorių karpymas']], darau: 'žolės pjovimo ir želdinių priežiūros darbus' },
  { id: 'valymas', pav: 'Valymas, sniegas', sektoriai: ['paslaugos'], raktai: ['valym', 'sniego'], kodai: [['90900000', 'Valymo ir sanitarinės paslaugos'], ['90600000', 'Valymo ir sanitarinės paslaugos miesto ir kaimo vietovėse bei kitos susijusios paslaugos']], darau: 'patalpų ir teritorijų valymo darbus' },
  { id: 'autoremontas', pav: 'Automobilių remontas', sektoriai: ['paslaugos', 'transportas'], raktai: ['automobilių remont', 'transporto priemonių', 'autobus'], kodai: [['50100000', 'Transporto priemonių ir su jomis susijusių įrenginių remonto, priežiūros ir kitos paslaugos']], darau: 'automobilių remonto ir priežiūros darbus' },
  { id: 'vezimas', pav: 'Vežimas', sektoriai: ['transportas'], raktai: ['pervežim', 'vežimo', 'keleivių'], kodai: [['60000000', 'Transporto paslaugos (išskyrus atliekų išvežimo transportą)']], darau: 'keleivių ir krovinių vežimo paslaugas' },
  { id: 'maistas', pav: 'Maistas, maitinimas', sektoriai: ['maistas', 'turizmas'], raktai: ['maitinim', 'maisto', 'kavos'], kodai: [['55300000', 'Restoranų ir maisto tiekimo paslaugos'], ['55500000', 'Valgyklų ir pagaminto valgio tiekimo paslaugos'], ['15000000', 'Maistas, gėrimai, tabakas ir susiję produktai']], darau: 'maitinimo renginiuose paslaugas' },
  { id: 'ukis', pav: 'Ūkio produkcija', sektoriai: ['zemes_ukis'], raktai: ['daržov', 'vaisi', 'maisto produkt'], kodai: [['03000000', 'Žemės ūkio, ūkininkavimo, žvejybos, miškininkystės ir susiję produktai'], ['15300000', 'Vaisiai, daržovės ir panašūs produktai']], darau: 'savo ūkyje užaugintus produktus' },
  { id: 'mokymai', pav: 'Mokymai, renginiai', sektoriai: ['kultura', 'socialine'], raktai: ['mokym', 'rengini', 'edukacij'], kodai: [['80500000', 'Apmokymo paslaugos'], ['92000000', 'Poilsio, kultūros ir sporto paslaugos']], darau: 'mokymus ir renginius' },
  { id: 'spauda', pav: 'Spauda, reklama', sektoriai: ['paslaugos', 'kultura'], raktai: ['spausdinim', 'leidyb', 'reklam'], kodai: [['79800000', 'Spausdinimo ir susijusios paslaugos'], ['22000000', 'Spaudiniai ir susiję produktai']], darau: 'spausdinimo ir reklamos gamybos darbus' },
  { id: 'it', pav: 'IT, kompiuterių priežiūra', sektoriai: ['it'], raktai: ['svetain', 'programin', 'kompiuter'], kodai: [['72000000', 'IT paslaugos: konsultavimas, programinės įrangos kūrimas, internetas ir aptarnavimo paslaugos'], ['50300000', 'Remonto, priežiūros ir kitos paslaugos, susijusios su asmeniniais kompiuteriais, biuro įranga, telekomunikacijų bei garso ir vaizdo įranga']], darau: 'svetainių kūrimo ir kompiuterių priežiūros darbus' },
];
export const virsutinis = (kodas: string) => `${kodas.slice(0, 2)}000000`;
/** Pranešimams: tik viršutiniai kodai, nes siauras kodas nepraneša apie gretimus tos pačios grupės kodus. */
export const pranesimuKodai = (a: Amatas) => [...new Set(a.kodai.map((k) => virsutinis(k[0])))];

export interface Paieska { zodis?: string; pirkejas?: string; iki?: number | null; /** Įtraukti ir pasibaigusius. */ visi?: boolean }
/** Tiesioginė CVP IS paieška. Be `visi` – tik tie pirkimai, kuriems dar galima teikti pasiūlymą. */
export function paieskosNuoroda(p: Paieska): string {
  const q = new URLSearchParams({ mode: 'search', isFTS: 'true', type: 'cftFTS', ...(p.visi ? {} : { status: 'cft.status.tender.submission' }) });
  if (p.zodis?.trim()) q.set('title', p.zodis.trim());
  if (p.pirkejas?.trim()) q.set('contractAuthority', p.pirkejas.trim());
  if (p.iki) q.set('estimatedValueMax', String(Math.round(p.iki)));
  return `${CVPIS}/viewCFTSAction.do?${q.toString().replaceAll('+', '%20')}`;
}
/** „Ukmergės r.“ → „Ukmergės“: taip randami ir savivaldybės, ir jos mokyklų pirkimai. */
export const vietosZodis = (sav: string) => sav.replace(/\s+(m|r|sav)\.?$/i, '').trim();

/* ---------- Kaina ---------- */
export interface Kaina {
  medziagos: number; valandos: number; ikainis: number; km: number; kmKaina: number; kita: number; rengimoVal: number;
  atsarga: number; pelnas: number; pvmMoketojas: boolean; pvm: number; biudzetas: number | null;
}
export const PRADINE_KAINA: Kaina = {
  medziagos: 0, valandos: 0, ikainis: 0, km: 0, kmKaina: 0.3, kita: 0, rengimoVal: 4, atsarga: 10, pelnas: 10, pvmMoketojas: false, pvm: 21, biudzetas: null,
};
const apv = (n: number) => Math.round(n * 100) / 100;
export interface KainosRezultatas {
  darbas: number; kelione: number; rengimas: number; savikaina: number; atsarga: number; pelnas: number;
  kaina: number; pvm: number; suPvm: number;
  /** Ką sumokėsite dar negavę pinigų iš pirkėjo. */
  isKisenes: number;
}
/** Null, kol nėra iš ko skaičiuoti: nulinė kaina atrodytų kaip atsakymas. */
export function skaiciuokKaina(k: Kaina): KainosRezultatas | null {
  const darbas = apv(k.valandos * k.ikainis); const kelione = apv(k.km * k.kmKaina); const rengimas = apv(k.rengimoVal * k.ikainis);
  if (!(k.medziagos + darbas + k.kita > 0)) return null;
  const savikaina = apv(k.medziagos + darbas + kelione + k.kita + rengimas);
  const atsarga = apv(savikaina * k.atsarga / 100);
  const pelnas = apv((savikaina + atsarga) * k.pelnas / 100);
  const kaina = apv(savikaina + atsarga + pelnas);
  const pvm = k.pvmMoketojas ? apv(kaina * k.pvm / 100) : 0;
  return { darbas, kelione, rengimas, savikaina, atsarga, pelnas, kaina, pvm, suPvm: apv(kaina + pvm), isKisenes: apv(k.medziagos + kelione + k.kita) };
}
/** Valandos įkainis iš to, kiek žmogus nori uždirbti ir kiek valandų realiai parduoda. */
export function valandosIkainis(noriu: number, islaidos: number, valandos: number): number | null {
  return valandos > 0 && noriu > 0 ? Math.ceil((noriu + islaidos) / valandos * 2) / 2 : null;
}

/* ---------- Pasiūlymas ---------- */
export type Atsakymas = 'taip' | 'ne' | 'nezinau';
export const VERTOS_KLAUSIMAI = [
  { id: 'reikalavimai', tekstas: 'Ar atitinkate visus reikalavimus tiekėjui?', pagalba: 'Patirtis, atestatai, apyvarta – ieškokite skyriaus apie kvalifikaciją.' },
  { id: 'spesiu', tekstas: 'Ar spėsite atlikti darbą per nurodytą laiką?', pagalba: 'Už vėlavimą dažnai skaičiuojami delspinigiai.' },
  { id: 'dokumentai', tekstas: 'Ar turite visus prašomus dokumentus?', pagalba: 'Pažymas, sertifikatus, medžiagų aprašymus.' },
] as const;
export type VertosId = (typeof VERTOS_KLAUSIMAI)[number]['id'];

/** Prieš spaudžiant „pateikti“. Pagal pirkimai.lt atmetimo priežastis ir CVP IS vadovą. */
export const PATIKRA = [
  { id: 'reikalavimai', tekstas: 'Prie kiekvieno reikalavimo turiu atsakymą ir failą, kuris tai įrodo' },
  { id: 'formos', tekstas: 'Pirkėjo formos nepakeistos. Dėl klaidų jose klausiau pirkėjo' },
  { id: 'kaina', tekstas: 'Kaina visur ta pati: formoje, pasiūlyme ir prieduose' },
  { id: 'pvm', tekstas: 'Aišku, ar kaina su PVM, ar be jo' },
  { id: 'pagrindimas', tekstas: 'Jei kaina labai maža, galiu paaiškinti, iš ko ji susideda' },
  { id: 'busena', tekstas: 'CVP IS rodo, kad pasiūlymas pateiktas, o ne juodraštis' },
  { id: 'pastas', tekstas: 'Kasdien tikrinsiu CVP IS žinutes: į prašymą patikslinti reikia atsakyti laiku' },
] as const;
/** Mažos vertės pirkime klausti galima likus bent 2 darbo dienoms iki termino. */
export const klaustiIki = (terminas: string) => darboDienos(terminas, -2);
/** Pretenzijai – 5 darbo dienos, skaičiuojant nuo kitos dienos. */
export const pretenzijaIki = (suzinojau: string) => darboDienos(suzinojau, 5);

export interface Pasiulymas {
  patikrinta: string[];
  id: string; keista: string; pavadinimas: string; pirkejas: string; nr: string; terminas: string;
  vardas: string; veiklosNr: string; kontaktai: string; darbai: string; atlikimas: string; garantija: string; galiojaDienu: number; atskirai: boolean;
  atsakymai: Partial<Record<VertosId, Atsakymas>>; kaina: Kaina;
}
export const naujasPasiulymas = (id: string, dabar: string): Pasiulymas => ({
  id, keista: dabar, pavadinimas: '', pirkejas: '', nr: '', terminas: '', vardas: '', veiklosNr: '', kontaktai: '', darbai: '', atlikimas: '', garantija: '', patikrinta: [], galiojaDienu: 60, atskirai: false, atsakymai: {}, kaina: PRADINE_KAINA,
});
const DATA = /^\d{4}-\d{2}-\d{2}$/;
/** Priima tik to paties pavidalo reikšmes: sugadintas įrašas neturi sulaužyti puslapio. */
export function suderinkPasiulyma(x: unknown): Pasiulymas | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>; if (typeof o.id !== 'string') return null;
  const imk = <T extends object>(pr: T, is: unknown): T => {
    const s = (is && typeof is === 'object' ? is : {}) as Record<string, unknown>; const r = { ...pr } as Record<string, unknown>;
    for (const [k, v] of Object.entries(pr)) if (typeof s[k] === typeof v && v !== null && (typeof v !== 'number' || (Number.isFinite(s[k]) && (s[k] as number) >= 0)) && typeof v !== 'object') r[k] = s[k];
    return r as T;
  };
  const p = imk(naujasPasiulymas(o.id, ''), o);
  p.kaina = imk(PRADINE_KAINA, o.kaina);
  const biudzetas = (o.kaina as Kaina | undefined)?.biudzetas; p.kaina.biudzetas = typeof biudzetas === 'number' && biudzetas > 0 ? biudzetas : null;
  p.patikrinta = Array.isArray(o.patikrinta) ? PATIKRA.map((x) => x.id as string).filter((x) => (o.patikrinta as unknown[]).includes(x)) : [];
  if (!DATA.test(p.terminas)) p.terminas = '';
  const a = (o.atsakymai && typeof o.atsakymai === 'object' ? o.atsakymai : {}) as Record<string, unknown>;
  p.atsakymai = Object.fromEntries(VERTOS_KLAUSIMAI.filter((k) => ['taip', 'ne', 'nezinau'].includes(a[k.id] as string)).map((k) => [k.id, a[k.id]])) as Pasiulymas['atsakymai'];
  return p;
}

export type VertosVerdiktas = 'verta' | 'atsargiai' | 'neverta' | 'patikslink';
export interface Priezastis { r: 'TAIP' | 'NE' | 'NEZINOMA'; tekstas: string; minksta?: boolean }
/** Ar verta teikti pasiūlymą. Kiekvienas atsakymas turi priežastį; ko nežinome, to nespėjame. */
export function arVerta(p: Pasiulymas, siandien: string, savi?: number): { verdiktas: VertosVerdiktas; priezastys: Priezastis[] } {
  const pr: Priezastis[] = []; const k = skaiciuokKaina(p.kaina); const a = p.atsakymai; const b = p.kaina.biudzetas;
  const dek = (r: Priezastis['r'], tekstas: string, minksta = false) => pr.push({ r, tekstas, ...(minksta ? { minksta } : {}) });
  if (p.terminas) {
    const liko = dienuSkirtumas(siandien, p.terminas);
    if (liko < 0) dek('NE', `Terminas baigėsi ${beTasko(dataZodziais(p.terminas))}. Pavėluotų pasiūlymų sistema nepriima.`);
    else if (liko < 3) dek('NE', `Liko tik ${liko === 0 ? 'šiandiena' : dienu(liko)}. Teikite iš karto: sistema paskutinę valandą gali strigti.`, true);
    else dek('TAIP', `Iki termino liko ${dienu(liko)}.`);
  } else dek('NEZINOMA', 'Neįrašėte, iki kada teikti pasiūlymą.');
  const T: Record<VertosId, [string, string, string]> = {
    reikalavimai: ['Atitinkate reikalavimus tiekėjui.', 'Neatitinkate reikalavimų tiekėjui, todėl pasiūlymą gali atmesti. Paklauskite pirkėjo, ar galite remtis partnerio patirtimi.', 'Perskaitykite reikalavimus tiekėjui: nuo jų reikia pradėti.'],
    spesiu: ['Darbą spėsite atlikti laiku.', 'Darbo laiku nespėsite atlikti.', 'Pasitikrinkite, per kiek laiko reikia atlikti darbą.'],
    dokumentai: ['Dokumentus turite.', 'Dar trūksta dokumentų. Pasižiūrėkite, ar suspėsite juos gauti.', 'Pasitikrinkite, kokių dokumentų prašo.'],
  };
  for (const q of VERTOS_KLAUSIMAI) {
    const t = T[q.id]; const x = a[q.id];
    if (x === 'taip') dek('TAIP', t[0]); else if (x === 'ne') dek('NE', t[1], q.id === 'dokumentai'); else dek('NEZINOMA', t[2]);
  }
  if (!k) dek('NEZINOMA', 'Suskaičiuokite kainą: be jos neaišku, ar uždirbsite.');
  else if (!b) dek('NEZINOMA', 'Pirkėjo numatomos vertės neįrašėte. Jei jos skelbime nėra, tai nieko blogo.', true);
  else if (k.savikaina > b) dek('NE', `Pirkėjas numatė ${eurai(b)}, o jums pačiam darbas kainuos ${eurai(k.savikaina)}. Dirbtumėte nuostolingai.`);
  else if (k.kaina > b) dek('NE', `Jūsų kaina ${eurai(k.kaina)} didesnė nei numatyta ${eurai(b)}. Sumažinus iki jos, liktų ${eurai(b - k.savikaina)} atsargai ir pelnui.`, true);
  else dek('TAIP', `Kaina ${eurai(k.kaina)} telpa į numatytus ${eurai(b)}.`);
  if (k && k.isKisenes > 0) {
    if (savi === undefined) dek('NEZINOMA', `Iki apmokėjimo iš savų pinigų reikės maždaug ${eurai(k.isKisenes)}.`, true);
    else if (savi < k.isKisenes) dek('NE', `Medžiagoms ir kelionėms reikės ${eurai(k.isKisenes)}, o turite apie ${eurai(savi)}. Paklauskite apie avansą arba tiekėjo atidėjimą.`, true);
    else dek('TAIP', `Savų pinigų iki apmokėjimo užteks (reikės ${eurai(k.isKisenes)}).`);
  }
  const verdiktas: VertosVerdiktas = pr.some((x) => x.r === 'NE' && !x.minksta) ? 'neverta' : pr.some((x) => x.r === 'NEZINOMA' && !x.minksta) ? 'patikslink' : pr.some((x) => x.r === 'NE') ? 'atsargiai' : 'verta';
  return { verdiktas, priezastys: pr };
}

/** Pasiūlymas pirkėjui. Savikainos, atsargos ir pelno pirkėjui nerodome. */
export function pasiulymoDokumentas(p: Pasiulymas, data: string): Dokumentas0 {
  const r = skaiciuokKaina(p.kaina); const blokai: Blokas[] = [];
  const eil = (h: string, t: string, ko: string) => blokai.push({ t: 'h', tekstas: h }, ...(t.trim() ? tvarkyk(t).split('\n').map((e): Blokas => ({ t: 'p', tekstas: e })) : [{ t: 'truksta', tekstas: ko } as Blokas]));
  // Vardas, numeris ir kontaktai rašomi tiksliai taip, kaip įvesti: teksto tvarkymas sugadintų el. paštą.
  const tiekejas = [p.vardas.trim(), p.veiklosNr.trim() && `kodas arba pažymos Nr. ${p.veiklosNr.trim()}`, p.kontaktai.trim()].filter(Boolean).join(', ');
  blokai.push({ t: 'h', tekstas: 'Tiekėjas' }, tiekejas ? { t: 'p', tekstas: tiekejas } : { t: 'truksta', tekstas: 'jūsų vardas ar įmonė, kodas ir kontaktai' });
  if (!p.vardas.trim() && (p.veiklosNr.trim() || p.kontaktai.trim())) blokai.push({ t: 'truksta', tekstas: 'jūsų vardas ir pavardė arba įmonės pavadinimas' });
  eil('Ką siūlome', p.darbai, 'ką tiksliai padarysite ar pristatysite');
  blokai.push({ t: 'h', tekstas: 'Kaina' });
  if (!r) blokai.push({ t: 'truksta', tekstas: 'kaina' });
  else {
    const med = apv(p.kaina.medziagos * (r.kaina / r.savikaina));
    const eilutes = p.atskirai && p.kaina.medziagos > 0 && med < r.kaina ? [['Medžiagos', euraiCentais(med)], ['Darbai', euraiCentais(apv(r.kaina - med))]] : [[beTasko(p.pavadinimas) || 'Darbai pagal pirkimo sąlygas', euraiCentais(r.kaina)]];
    if (p.kaina.pvmMoketojas) eilutes.push(['Iš viso be PVM', euraiCentais(r.kaina)], [`PVM ${p.kaina.pvm.toLocaleString('lt-LT')} %`, euraiCentais(r.pvm)]);
    blokai.push({ t: 'lentele', antraste: ['Kas', 'Suma'], eilutes, suma: [p.kaina.pvmMoketojas ? 'Iš viso su PVM' : 'Iš viso', euraiCentais(r.suPvm)], desineje: [1], plociai: [70, 30] });
    blokai.push({ t: 'p', tekstas: `Į kainą įskaičiuotos visos išlaidos, reikalingos darbui atlikti.${p.kaina.pvmMoketojas ? '' : ' Tiekėjas nėra PVM mokėtojas.'}` });
  }
  eil('Atlikimo laikas', p.atlikimas, 'per kiek dienų atliksite darbą');
  if (p.garantija.trim()) eil('Garantija', p.garantija, '');
  blokai.push({ t: 'h', tekstas: 'Pasiūlymo galiojimas' }, { t: 'p', tekstas: `Pasiūlymas galioja ${dienu(p.galiojaDienu)} nuo pasiūlymų pateikimo termino.` });
  blokai.push({ t: 'p', tekstas: 'Pasirašo: ______________________________ (vardas, pavardė, parašas)' });
  return {
    pavadinimas: `Pasiūlymas${p.pavadinimas.trim() ? `: ${beTasko(p.pavadinimas)}` : ''}`,
    paantraste: [...(p.pirkejas.trim() ? [`Pirkėjas: ${p.pirkejas.trim()}`] : []), ...(p.nr.trim() ? [`Pirkimo ID: ${p.nr.trim()}`] : []), data], blokai,
  };
}

export const pasiulymoIvykis = (p: Pasiulymas): Ivykis => ({
  uid: p.id, data: p.terminas, pavadinimas: `Pasiūlymo terminas: ${p.pavadinimas.trim() || 'viešasis pirkimas'}`, priminimai: [7, 3, 1],
  aprasymas: [p.pirkejas, p.nr && `Pirkimo ID ${p.nr}`, 'Tikslią valandą pasitikrinkite CVP IS.'].filter(Boolean).join('\n'),
});

/** Trumpas laiškas įstaigai, kuri smulkius darbus perka be skelbimo. */
export function prisistatymas(a: Amatas, vieta: string, vardas: string, patirtis: string, kontaktai: string): string {
  return [
    'Laba diena,',
    `esu ${vardas.trim() || '[jūsų vardas]'}. Siūlau ${a.darau}${vieta ? `, dirbu ${vieta} savivaldybėje` : ''}. ${patirtis.trim() ? `${didzioji(beTasko(patirtis))}.` : '[Vienas sakinys apie patirtį: kiek metų, kokie darbai.]'}`,
    'Galiu pateikti kainą darbams iki 15 000 € be PVM. Jei tokių planuojate, parašykite – kainą atsiųsiu raštu.',
    `${kontaktai.trim() || '[telefonas, el. paštas]'}`,
  ].join('\n\n');
}
