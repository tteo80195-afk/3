import { describe, expect, it } from 'vitest';
import { eilute, eilutes, pirmaKarta, PRIEMONES, svarbiausia } from '../src/duomenys';
import { TUSCIA, type Bukle } from '../src/saugykla';
import { antraste, galimaSuSkola, kodelRealiausia, nederaSu, sudetis } from '../src/ekranai/Rezultatai';
import { laikoTekstas } from '../src/ekranai/Grynieji';
import { sumosTekstas } from '../src/ui/bendri';
import { menesiKada, juosta, pridekMenesiu, priemonesPlanas } from '../src/variklis/grynieji';
import { grafikas } from '../src/variklis/kalendorius';
import { pirmaDiena, pirmasZingsnis, pirkimoTvarka } from '../src/variklis/eiga';
import { skaiciuokPriemone, tiksloDalis } from '../src/variklis/pinigai';
import { eurai, skaitytiSkaiciu } from '../src/variklis/formatai';
import { arVerta, naujasPasiulymas } from '../src/variklis/pirkimai';
import { reikalingi } from '../src/variklis/dokumentai';
import { tekstu } from '../src/variklis/dokumentas';
import { dokumentas, naujasJuodrastis, paramaIs, patikra, skyrius, suderinkJuodrasti } from '../src/variklis/juodrastis';
import { PIRMA_PIRKTI, zenklu } from '../src/ekranai/Paraiskos';
import { priemone } from './profiliai';
import vadovo from './vadovo-profiliai.json';
import type { Profilis } from '../src/tipai';

/** Penkių pirmą kartą programą atsivertusių žmonių radiniai. */
const S = '2026-12-28'; const pr = (id: string) => PRIEMONES.find((p) => p.id === id)!; const T = (t: string) => t.replace(/\u00a0/g, ' ');
const b = (atsakymai: Profilis, x: Partial<Bukle> = {}): Bukle => ({ ...TUSCIA, atsakymai: atsakymai as never, ...x });
const vad = (id: string) => vadovo.profiliai.find((x) => x.id === id)!.profilis as Profilis;
const bendra: Profilis = { darbuotojai: 0, kaimo_vietove: false, uzt_registruotas: false, skolos: false, de_minimis_3m: 0 };
const stogdengys: Profilis = { ...bendra, formos: ['verslo_liudijimas'], savivaldybe: 'Radviliškio r.', veiklos_men: { nuo: 60, iki: null }, apyvarta: { nuo: 30000, iki: 100000 }, amzius: 40, sektorius: 'statyba', tikslai: ['iranga'], nuosavos_lesos: 1000 };
const nagai: Profilis = { ...bendra, formos: ['gyventojas'], savivaldybe: 'Vilniaus m.', veiklos_men: 0, amzius: 27, uzt_registruotas: true, sektorius: 'paslaugos', tikslai: ['steigimas', 'iranga', 'patalpos'], nuosavos_lesos: 0 };
const mbSkola: Profilis = { ...bendra, formos: ['mb'], savivaldybe: 'Kauno m.', veiklos_men: { nuo: 12, iki: 24 }, amzius: 30, sektorius: 'it', tikslai: ['skaitmeninimas', 'rinkodara'], skolos: true, nuosavos_lesos: 3000 };
const ukis: Profilis = { ...bendra, formos: ['ukininkas'], savivaldybe: 'Tauragės r.', veiklos_men: { nuo: 36, iki: 60 }, amzius: 34, kaimo_vietove: true, sektorius: 'zemes_ukis', tikslai: ['ukio_modernizavimas'], nuosavos_lesos: 3000 };

describe('antraštė sako tikrą pirmą žingsnį', () => {
  const an = (x: Bukle) => { const e = svarbiausia(eilutes(x, S), S)!; return { e, t: T(antraste(e, S, false, false)) }; };
  it('kai pirma reikia pirkti ir trūksta pinigų – ne „galite kreiptis“', () => {
    const { e, t } = an(b(stogdengys, { projektoSuma: 4000 })); expect(e.p.id).toBe('svv-radviliskio-r'); expect(t).toMatch(/^Grąžina dalį už pirkinį: /);
    expect(kodelRealiausia(e).map(T).slice(0, 2)).toEqual(['Prieš pirkdami paskambinkite ir paklauskite, ar pirkinys tinka ir ar dar yra pinigų.', 'Jums trūktų 3 000 €. Pirkti skolintais pinigais dėl paramos neverta: grąžintų tik iki 800 €.']);
    expect(kodelRealiausia(an(b({ ...stogdengys, nuosavos_lesos: 9000 }, { projektoSuma: 4000 })).e).map(T)).toContain('Grąžintų iki 800 € iš 4 000 €.');
    expect(an(b({ ...stogdengys, nuosavos_lesos: 9000 }, { projektoSuma: 4000 })).t).toMatch(/^Grąžina dalį už pirkinį: /);
  });
  it('visiems vadovo profiliams su bet kokia kaina: „Dabar galite kreiptis“ – tik kai nereikia pirkti pirma ir užtenka pinigų', () => {
    for (const x of vadovo.profiliai) for (const projektoSuma of [null, 800, 5000, 40000]) { const e = svarbiausia(eilutes(b(x.profilis as Profilis, { projektoSuma }), S), S); if (!e) continue; if (/Dabar galite kreiptis/.test(antraste(e, S, false, false))) { expect(e.p.tvarka, x.id).not.toBe('pirma_pirkti'); expect(e.aplinkybes.trukstaPinigu, x.id).toBe(false); } }
  });
  it('nė viena antraštė neliepia pirkti; „būtent tokiems kaip jūs“ – tik kai tikslas pasirinktas', () => {
    for (const x of vadovo.profiliai) for (const projektoSuma of [null, 800, 5000, 40000]) { const e = svarbiausia(eilutes(b(x.profilis as Profilis, { projektoSuma }), S), S); if (e) expect(antraste(e, S, false, false), x.id).not.toMatch(/nusipirkite/i); const n = svarbiausia(eilutes(b({ ...(x.profilis as Profilis), tikslai: undefined }, { projektoSuma }), S), S); if (n) expect(kodelRealiausia(n).join(' '), x.id).not.toContain('Skirta būtent'); }
  });
  it('laiške ir CSV – kada pirkti: visos trys tvarkos', () => {
    const t = (tvarka?: 'pirma_pirkti' | 'pirma_teikti') => pirkimoTvarka({ ...pr('svv-radviliskio-r'), tvarka }); expect(t('pirma_pirkti')).toBe('Pirmiausia perkama, tada prašoma. Prieš pirkdami pasitarkite su manimi'); expect(t('pirma_teikti')).toBe('Nieko nepirkite, kol negautas patvirtinimas'); expect(t()).toMatch(/^Prieš pirkdami.*paklauskite/);
  });
  it('su skola nesakome, kad visas sąlygas atitinka', () => {
    const e = svarbiausia(eilutes(b({ ...stogdengys, skolos: true }), S), S)!; expect(kodelRealiausia(e, true).join(' ')).not.toContain('Visas sąlygas'); expect(kodelRealiausia(e, true).join(' ')).toContain('Be skolos kitas sąlygas');
  });
  it('pažymos, galiojančios mėnesį, – ne pirmas žingsnis prieš pirkinį', () => {
    expect(pirmasZingsnis(pr('svv-radviliskio-r'))).toMatch(/^Paklauskite skelbėjo.*tada pirkite/); expect(pirmaDiena(pr('svv-radviliskio-r'))).toHaveLength(pr('svv-radviliskio-r').pirma_diena.length + 1);
    expect(pirmasZingsnis(pr('ilte-pokytis'))).toBe(pr('ilte-pokytis').pirma_diena[0]);
  });
  it('„naujai pradedantiems“ seniai dirbančiam antraštėje nežadama', () => {
    const p = priemone({ id: 'nauja', salygos: [{ laukas: 'veiklos_men', op: 'ne_daugiau', reiksme: 24, jei_ne: 'ispeja', tekstas: 'Ūkis naujas' }] }); const kita = priemone({ id: 'kita', salygos: [], suma: { min: null, max: 500, tekstas: null } });
    const s = (men: Profilis['veiklos_men'], P = [p, kita]) => svarbiausia(eilutes(b({ formos: ['ukininkas'], tikslai: ['iranga'], veiklos_men: men }), S, P), S)!;
    expect(s(10).p.id).toBe('nauja'); expect(s({ nuo: 36, iki: 60 }).p.id).toBe('kita'); expect(s(null).p.id).toBe('kita');
    expect(kodelRealiausia(s(40, [p])).join(' ')).not.toMatch(/atitinkate|būtent/);
  });
});

it('„pirmą kartą steigiančiam“ jau ūkininkaujančiam nepažymima kaip tenkinama', () => {
  const p = priemone({ salygos: [{ laukas: 'formos', op: 'bent_viena', reiksme: ['ukininkas', 'gyventojas'], jei_ne: 'netinka', tekstas: 'Pirmą kartą ūkį steigiančiam žmogui' }] });
  const e = (x: Profilis) => eilute(p, b({ ...ukis, ...x }), S); expect(pirmaKarta(e({}))).toBe(true); expect(kodelRealiausia(e({})).join(' ')).toMatch(/paklauskite, ar dar tinkate/); expect(kodelRealiausia(e({})).join(' ')).not.toMatch(/atitinkate|būtent/);
  expect(pirmaKarta(e({ formos: ['gyventojas'], veiklos_men: 0 }))).toBe(false); expect(kodelRealiausia(e({ formos: ['gyventojas'], veiklos_men: 0 })).join(' ')).toMatch(/atitinkate/);
});

describe('ko žmogus negaus, to neskaičiuojame', () => {
  it('su skola nemokama pagalba tinka jau dabar', () => {
    const t = eilutes(b(mbSkola), S).filter((e) => e.grupe === 'gali_dabar' || e.grupe === 'ruoskis'); const s = sudetis(t, true, mbSkola.tikslai!);
    expect(s).toMatch(/^Jau dabar, ir su skola: nemokama pagalba \(\d+\)\. Sutvarkius skolą: /); expect(s.split('Sutvarkius')[0]).not.toMatch(/paskol/); expect(t.filter(galimaSuSkola).length).toBeGreaterThan(0);
    expect(galimaSuSkola({ p: priemone({ tipas: 'paslauga', rankines_salygos: ['Įmonė neturi skolų'] }) } as never)).toBe(false);
  });
  it('„tik jei“ be ženklo, kad tinka, ir stipendija ne pirkiniui į „Jums tinka“ nepatenka', () => {
    const e = eilutes(b(stogdengys), S); const g = e.find((x) => x.p.id === 'ilte-garantijos-ukiui')!; expect(sudetis([g], false, ['iranga'])).toBe('');
    const n = eilutes(b(nagai), S).filter((x) => x.grupe === 'gali_dabar' || x.grupe === 'ruoskis'); expect(n.some((x) => x.p.id === 'erasmus-verslininkams')).toBe(true); expect(sudetis(n, false, nagai.tikslai!)).not.toMatch(/negrąžinama/);
  });
  it('kompensacija gavusiems kitą paskolą – visada „pirma reikia kitos“, net kai tikslas kitas', () => {
    for (const x of [stogdengys, mbSkola]) expect(eilute(pr('esfa-darbo-uzmokestis'), b(x), S).grupe).toBe('pirma_kita');
  });
  it('prie palūkanų kompensavimo pasakoma, kad šiai paskolai jis negalioja', () => {
    const e = eilutes(b(ukis), S); const x = (id: string) => e.find((y) => y.p.id === id)!;
    expect(nederaSu(x('ilte-palukanu-kompensavimas-ukiui'), [undefined, x('ilte-tvarus-ukininkavimas')])).toBe(' Paskolai tvariam ūkininkavimui palūkanų nekompensuoja.'); expect(nederaSu(x('ilte-aviete'), [x('ilte-tvarus-ukininkavimas'), null])).toBe('');
  });
  it('nepatikrinta priemonė lieka pažymėta ir tada, kai netinka: bendras skaičius nešokinėja', () => {
    for (const uzt of [true, false, null]) expect(eilute(pr('uzt-savarankiskas'), b({ ...nagai, uzt_registruotas: uzt }), S).nepatikrinta).toBe(true);
  });
});

describe('projektas mažesnis už mažiausią sumą', () => {
  const x = (projektoSuma: number | null) => eilutes(b(vad('it-su-skola'), { projektoSuma }), S); const di = (n: number | null) => x(n).find((e) => e.p.id === 'di-vystymas-2')!;
  it('5 000 € – prie „Kitos galimybės“, be sumos, antraštėje nesiūloma; 100 000 € ir be kainos – kaip buvo', () => {
    expect(di(5000)).toMatchObject({ grupe: 'permaza', reikiaProjekto: 50000, parama: null, srautas: null }); expect(svarbiausia(x(5000), S)?.p.id).not.toBe('di-vystymas-2');
    expect(di(100000)).toMatchObject({ grupe: 'gali_dabar', reikiaProjekto: null }); expect(di(100000).parama!.parama).toBe(80000); expect(di(50000).reikiaProjekto).toBeNull(); expect(di(49999).reikiaProjekto).toBe(50000);
    expect(di(null)).toMatchObject({ grupe: 'gali_dabar', reikiaProjekto: null }); expect(svarbiausia(x(null), S)?.p.id).toBe('di-vystymas-2');
  });
  it('niekam ir su jokia kaina nerodoma mažiau, nei galima gauti', () => {
    for (const v of vadovo.profiliai) for (const n of [500, 5000, 30000, 200000]) for (const e of eilutes(b(v.profilis as Profilis, { projektoSuma: n }), S)) if (e.parama && e.p.suma.min && !e.p.fiksuota && e.p.tipas !== 'ismoka') expect(e.parama.parama, `${v.id} ${e.p.id} ${n}`).toBeGreaterThanOrEqual(e.p.suma.min);
  });
  it('garantijai mažiausia suma lyginama su paskolos dalimi', () => { expect(eilute(pr('ilte-garantijos-ukiui'), b(ukis, { projektoSuma: 4000, atsakymai: { ...ukis, tikslai: ['ukio_modernizavimas'] } as never }), S)).toMatchObject({ grupe: 'permaza', reikiaProjekto: 6250 }); });
});

describe('pinigų grafikas ir planas sako tą patį', () => {
  const pirkti = (id: string) => grafikas(pr(id), S).find((d) => d.id === 'pirkti')!.data.slice(0, 7);
  it('elektrikas, 5 000 €, savų 2 000 €: perka sausį, gavus 1 500 € lieka −1 500 €', () => {
    const e = eilute(pr('svv-siauliu-r'), b(vad('elektrikas'), { projektoSuma: 5000 }), S); const pl = priemonesPlanas(e.p, S);
    expect(pirkti('svv-siauliu-r')).toBe('2027-01'); expect(pl).toMatchObject({ menuo: '2027-01', teikimas: '2027-02', laukiaMen: 1 });
    const j = juosta([{ pav: 'x', pradzia: pl.srautoPradzia, s: e.srautas! }], 2000)!; const gauna = j.menesiai.find((m) => m.iplaukos)!;
    expect(j.pirmas).toBe('2027-01'); expect(j.menesiai[0]!.islaidos).toBe(5000); expect(gauna).toMatchObject({ iplaukos: 1500, likutis: -1500 }); expect(e.srautas!.menesiai.find((m) => m.iplaukos)!.likutis).toBe(-1500);
    expect(pridekMenesiu(pl.menuo, e.srautas!.grizimoMen)).toBe(pridekMenesiu(j.pirmas, gauna.men));
  });
  it('visur, kur pirma perkama: pirkimo mėnuo iš plano, o „pinigai grįš po N“ sutampa su juosta', () => {
    for (const p of PRIEMONES.filter((x) => x.tvarka === 'pirma_pirkti' && grafikas(x, S).length)) { const pl = priemonesPlanas(p, S); expect(pl.menuo, p.id).toBe(grafikas(p, S).find((d) => d.id === 'pirkti')?.data.slice(0, 7) ?? pl.menuo);
      const s = skaiciuokPriemone({ ...p, pakopos: undefined, dalys: undefined, intensyvumas: { max: 50, tekstas: null } }, 4000, 1000, {}, [], undefined, pl.laukiaMen).srautas!; expect(pridekMenesiu(pl.menuo, s.grizimoMen), p.id).toBe(pridekMenesiu(pl.srautoPradzia, s.menesiai.find((m) => m.iplaukos)!.men)); }
    expect(eilute(pr('svv-radviliskio-r'), b(stogdengys, { projektoSuma: 4000 }), S).srautas!.grizimoMen).toBe(5); expect(menesiKada('2027-01')).toBe('2027 m. sausį');
  });
  it('laiko prielaidos – tos, kuriomis skaičiuota', () => {
    const e = eilute(pr('svv-radviliskio-r'), b(stogdengys, { projektoSuma: 4000 }), S); expect(laikoTekstas([e])).toContain('sprendimas – 3, pirkimas ir darbai – 1, išmoka – 2 mėn.'); expect(laikoTekstas([{ laikas: null }])).toBe('Laikas dažniausiai yra mūsų prielaida.');
  });
});

describe('fiksuota ir mėnesinė išmoka, ribos pagal kryptį', () => {
  it('fiksuotai išmokai rašoma suma, o ne procentas', () => {
    const f = (mano: Record<string, number>) => skaiciuokPriemone(pr('jaunuju-ukininku-dotacija'), 20000, 3000, mano, ['iranga']).parama;
    expect(f({ procentai: 100 })).toBeNull(); expect(f({ suma: 60000 })).toEqual({ parama: 60000, savi: 0, apribota: false }); expect(f({ suma: 90000 })).toMatchObject({ parama: 60000, apribota: true }); expect(f({ suma: 15000 })!.savi).toBe(5000);
  });
  it('„per mėnesį“ prie sumos nedingsta', () => { expect(T(sumosTekstas(priemone({ suma: { min: 600, max: 1200, tekstas: '600–1 200 € per mėnesį' } })))).toBe('600–1 200 € per mėnesį'); expect(T(sumosTekstas(pr('erasmus-verslininkams')))).toBe('600–7 200 €'); expect(T(sumosTekstas(pr('svv-radviliskio-r')))).not.toMatch(/mėnesį/); });
  it('nuo krypties priklausančios didesnės ribos nežadame – ji „gali būti“', () => {
    const p = priemone({ pakopos: [{ tikslai: ['iranga'], procentai: 95, riba: 3500, tekstas: 'Turtui' }, { tikslai: ['iranga'], procentai: 95, riba: 5500, tekstas: 'Viešosioms erdvėms', klausti: true }] });
    expect(tiksloDalis(p, ['iranga'], { projektas: 8000 })).toMatchObject({ riba: 3500, gali: { suma: 5500, vienetas: null } }); expect(eurai(8000 - 3500)).toMatch(/4.500/);
  });
});

describe('paraiškos juodraštis', () => {
  const j = { ...naujasJuodrastis('j', pr('jaunuju-ukininku-dotacija'), '', { iki: null, riba: 60000 }), pirkiniai: [{ pav: 'Traktorius', kiekis: 1, kaina: 20000, kam: 'Laukui', pasiulymas: true }] };
  it('fiksuotai išmokai prašo sumos, o ne procento', () => {
    const p = pr('jaunuju-ukininku-dotacija'); const t = (x: typeof j) => patikra(x, {}, p).map((y) => y.tekstas).join(' ');
    expect(t(j)).toContain('Įrašykite, kokios išmokos prašote.'); expect(t(j)).not.toContain('kokią dalį'); expect(t({ ...j, prasoma: 50000 })).not.toContain('kokios išmokos'); expect(paramaIs({ ...j, prasoma: 50000 })).toEqual({ parama: 50000, savi: 0, apribota: false });
    expect(suderinkJuodrasti({ ...j, prasoma: 50000 })!.prasoma).toBe(50000); expect(suderinkJuodrasti({ id: 'senas' })!.prasoma).toBeNull();
  });
  it('kai pirma perkama, grafikas skaičiuojamas nuo pirkimo ir be sutarties', () => {
    const darbai = PIRMA_PIRKTI.map(([pav, nuo, trukme]) => ({ pav, nuo, trukme })); const t = (p: string) => tekstu(skyrius('grafikas', { ...j, darbai }, {}, pr(p)));
    expect(t('svv-radviliskio-r')).toContain('nuo pirkimo'); expect(t('svv-radviliskio-r')).not.toMatch(/sutart/i); expect(t('jaunuju-ukininku-dotacija')).toContain('nuo sutarties');
    expect(JSON.stringify(dokumentas({ ...j, darbai }, {}, pr('svv-radviliskio-r'), 'x'))).not.toMatch(/nuo sutarties/);
  });
  it('tuščias rizikų skyrius – ne „užpildytas“', () => { const s = (n: number) => patikra({ ...j, rizikos: Array(n).fill({ rizika: 'Vėluos', atsakas: 'Palauksime' }) }, {}, null).filter((x) => x.z === 'rizikos').map((x) => x.svarbi); expect([s(0), s(1), s(2)]).toEqual([[true], [false], []]); });
  it('ženklų skaičius linksniuojamas', () => { expect([1, 41, 52, 263, 11, 20].map(zenklu)).toEqual(['1 ženklas', '41 ženklas', '52 ženklai', '263 ženklai', '11 ženklų', '20 ženklų']); });
});

describe('dokumentai ir smulkmenos', () => {
  it('plane – tie patys dokumentai kaip priemonės puslapyje, pažymėtų į darbą neskaičiuojame', () => {
    const p = pr('svv-radviliskio-r'); const d = reikalingi(p, stogdengys); expect(d.map((x) => x.pavadinimas)).toEqual(p.dokumentai);
    expect(reikalingi(pr('jaunuju-ukininku-dotacija'), ukis).length).toBeGreaterThan(3);
    const e = eilute(p, b(stogdengys), S); expect(e.valandos.sudetis[1]!.tekstas).toContain(`(${p.dokumentai!.length})`); expect(eilute(p, b(stogdengys, { atlikta: d.map((x) => x.id) }), S).valandos.sudetis.map((x) => x.tekstas).join()).not.toContain('Dokumentai');
  });
  it('„4000 eurų“ suprantama, „abc“ – ne; praėjusio termino sakinyje vienas taškas', () => {
    expect([skaitytiSkaiciu('4000 eurų'), skaitytiSkaiciu('4 000 eur.'), skaitytiSkaiciu('abc'), skaitytiSkaiciu('eurų')]).toEqual([4000, 4000, null, null]);
    expect(arVerta({ ...naujasPasiulymas('x', S), terminas: '2026-12-20' }, S).priezastys[0]!.tekstas).not.toMatch(/\.\./);
  });
});
