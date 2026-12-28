import { describe, expect, it } from 'vitest';
import { skaiciusPradzioje, skaitytiSkaiciu } from '../src/variklis/formatai';
import { tvarkyk } from '../src/variklis/tekstas';
import { grafikas, priemonesIvykiai } from '../src/variklis/kalendorius';
import { naujasPasiulymas, pasiulymoDokumentas } from '../src/variklis/pirkimai';
import { isViso, naujasJuodrastis, patikra, skyrius } from '../src/variklis/juodrastis';
import { iskoduok, koduok, TUSCIA } from '../src/saugykla';
import { eilute } from '../src/duomenys';
import { priemone, SIANDIEN } from './profiliai';

/** Klaidos, rastos kodo peržiūroje: kiekviena turi testą, kad negrįžtų. */
describe('kodo peržiūros radiniai', () => {
  it('taškas gali skirti tūkstančius', () => {
    for (const [t, n] of [['10.000', 10000], ['1.234.567,50', 1234567.5], ['12.5', 12.5], ['0.125', 0.125], ['12 500,50', 12500.5], ['1250.000', 1250], ['2500', 2500], ['abc', null], ['.', null]] as const) expect(skaitytiSkaiciu(t), t).toBe(n);
    for (const [t, n] of [['9.000 eurų', 9000], ['12 000', 12000], ['-3,5', -3.5], ['6 val.', 6], ['daug', null]] as const) expect(skaiciusPradzioje(t), t).toBe(n);
  });
  it('„tipo“ šalinamas tik kaip užpildas', () => {
    expect(tvarkyk('Reikia C tipo laikiklių ir naujo tipo staklių.')).toBe('Reikia C tipo laikiklių ir naujo tipo staklių.');
    expect(tvarkyk('Tipo dirbu vienas.')).toBe('Dirbu vienas.');
  });
  it('uždarytam kvietimui datų nesiūlo', () => {
    for (const statusas of ['uzdarytas', 'sustabdytas'] as const) {
      const p = priemone({ statusas, terminas: { nuo: null, iki: '2027-12-01', tekstas: null } });
      expect(grafikas(p, SIANDIEN)).toEqual([]); expect(priemonesIvykiai(p, SIANDIEN, true)).toEqual([]);
    }
  });
  it('pasiūlyme kontaktai nepakinta, o darbai lieka atskirose eilutėse', () => {
    const p = { ...naujasPasiulymas('p1', ''), vardas: 'UAB Nu.Tipo', kontaktai: 'Vardas.Pavarde@pavyzdys.lt', darbai: 'Nuimsiu senus\nSumontuosiu naujus' };
    const t = pasiulymoDokumentas(p, '').blokai.filter((b) => b.t === 'p').map((b) => b.tekstas);
    expect(t.slice(0, 3)).toEqual(['UAB Nu.Tipo, Vardas.Pavarde@pavyzdys.lt', 'Nuimsiu senus.', 'Sumontuosiu naujus.']);
  });
  it('sąmatos suma sutampa su lentelės eilutėmis', () => {
    const e = { kiekis: 1, kam: '', pasiulymas: false };
    const j = { ...naujasJuodrastis('j1', null, ''), pirkiniai: [{ ...e, pav: 'Staklės', kaina: 10000 }, { ...e, pav: ' ', kaina: 2000 }] };
    const l = skyrius('islaidos', j, {}).find((b) => b.t === 'lentele')!;
    expect(isViso(j)).toBe(10000); expect(l.t === 'lentele' && l.eilutes).toHaveLength(1);
    expect(patikra(j, {}, null).some((x) => x.svarbi && x.tekstas.includes('be pavadinimo'))).toBe(true);
  });
  it('nuoroda veikia ir be anketos atsakymų, bet tuščia – ne', () => {
    expect(iskoduok(koduok({ ...TUSCIA, planas: ['a'] }))?.planas).toEqual(['a']);
    expect(iskoduok(koduok(TUSCIA))).toBeNull();
  });
  it('nepatikrintam įrašui tikimybės nerodo', () => {
    const e = eilute(priemone({ patikrinta: null }), TUSCIA, SIANDIEN);
    expect(e.grupe).toBe('nepatikrinta'); expect(e.tikimybe).toBeNull();
  });
  it('skaičiuoklės pataisymai galioja visur', () => {
    const p = priemone({ tipas: 'dotacija', intensyvumas: { max: 50, tekstas: null }, suma: { min: null, max: null, tekstas: null } });
    const b = { ...TUSCIA, projektoSuma: 10000, atsakymai: { nuosavos_lesos: 0 } };
    expect(eilute(p, b, SIANDIEN).aplinkybes.trukstaPinigu).toBe(true);
    const po = eilute(p, { ...b, skaiciuokles: { [p.id]: { savi: 20000, procentai: 80 } } }, SIANDIEN);
    expect(po.aplinkybes.trukstaPinigu).toBe(false); expect(po.parama?.parama).toBe(8000);
  });
});
