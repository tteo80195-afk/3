import { useEffect, useMemo } from 'preact/hooks';
import { gauk, keisk, useBukle, useSiandien, type Bukle } from '../saugykla';
import { eilutes, PRIEMONES, type Eilute } from '../duomenys';
import { pokyciai, uzfiksuok, type Pokyciai as P, type Pokytis, type Rusis } from '../variklis/pokyciai';
import { dataZodziais, kiek } from '../variklis/datos';
import { eurai } from '../variklis/formatai';
import { pavadinimas, Skelbia, TipoZyma } from '../ui/bendri';

/** Pokyčiai tik iš to, kas tinka: privalomos sąlygos tenkinamos, tikslas tas, suma įveikiama. Plane esančios – visada. */
export function manoPokyciai(b: Bukle, eil: Eilute[], siandien: string): P | null {
  if (!b.matyta || b.matyta.data >= siandien) return null;
  const pagal = new Map(eil.map((e) => [e.p.id, e]));
  const tinka = (id: string) => { const e = pagal.get(id)!; return e.grupe !== 'nepatikrinta' && (b.planas.includes(id) || (!e.v.netinkaDel.length && !e.v.neaisku.length && e.v.tikslasSutampa !== false && !e.dalis.neduoda && !e.perDidele && !e.p.reikia_pirma)); };
  return pokyciai(b.matyta, eil.map((e) => e.p), (p) => tinka(p.id), b.planas, siandien);
}
export const pazymekMatyta = (siandien: string) => keisk(() => ({ matyta: uzfiksuok(PRIEMONES, siandien) }));
/** Pirmą kartą pamačius rezultatus įsimename, ką žmogus matė. */
export function useMatyta(rodoma: boolean, siandien: string) { useEffect(() => { if (rodoma && !gauk().matyta) pazymekMatyta(siandien); }, [rodoma]); }

const GRUPES: { pav: string; r: Rusis[] }[] = [
  { pav: 'Naujos', r: ['nauja'] }, { pav: 'Artėja arba jau prasidėjo', r: ['prasidejo', 'arteja_pabaiga', 'arteja_pradzia'] }, { pav: 'Pasikeitė data ar suma', r: ['pasikeite'] }, { pav: 'Baigėsi', r: ['baigesi'] },
];
const GRUPIU_ZODZIAI: [number, string, string, string][] = [[0, 'nauja', 'naujos', 'naujų'], [1, 'artėja', 'artėja', 'artėja'], [2, 'pasikeitė', 'pasikeitė', 'pasikeitė'], [3, 'baigėsi', 'baigėsi', 'baigėsi']];
const grupes = (p: P) => GRUPES.map((g) => p.sarasas.filter((x) => g.r.includes(x.rusis)));

function kas(x: Pokytis): string {
  const d = x.data && dataZodziais(x.data, false).replace(/\.$/, '');
  switch (x.rusis) {
    case 'nauja': return d ? `Šios anksčiau sąraše nebuvo. ${x.p.terminas.nuo === x.data ? 'Priimti pradės' : 'Priima iki'} ${d}.` : 'Šios anksčiau sąraše nebuvo.';
    case 'prasidejo': return x.p.statusas === 'planuojamas' ? 'Turėjo prasidėti. Pasitikrinkite skelbimą šiandien.' : `Jau priima paraiškas${d ? ` iki ${d}` : ''}.`;
    case 'arteja_pabaiga': return `Paskutinė diena – ${d}.`;
    case 'arteja_pradzia': return `Priimti pradės ${d}.`;
    case 'baigesi': return x.data ? `Priėmimas baigėsi ${d}.` : 'Paraiškų nebepriima.';
    case 'pasikeite': {
      const b = x.buvo!; const t = x.p.terminas; const v = (s: string | null) => (s ? dataZodziais(s) : 'nenurodyta');
      return [b.nuo !== t.nuo && `Pradžia buvo ${v(b.nuo)}, dabar ${v(t.nuo)}`, b.iki !== t.iki && `Pabaiga buvo ${v(b.iki)}, dabar ${v(t.iki)}`,
        b.max !== x.p.suma.max && `Suma buvo ${b.max === null ? 'nenurodyta' : `iki ${eurai(b.max)}`}, dabar ${x.p.suma.max === null ? 'nenurodyta' : `iki ${eurai(x.p.suma.max)}`}`].filter(Boolean).map((s) => `${String(s).replace(/\.$/, '')}.`).join(' ');
    }
  }
}

/** Viena eilutė pradžios ir rezultatų ekranuose. */
export function PokyciuJuosta({ eil }: { eil: Eilute[] }) {
  const b = useBukle(); const siandien = useSiandien(); const p = useMemo(() => manoPokyciai(b, eil, siandien), [b, eil, siandien]);
  if (!p || !(p.sarasas.length + p.dingo.length)) return null;
  const g = grupes(p); const t = GRUPIU_ZODZIAI.filter(([i]) => g[i]!.length).map(([i, ...z]) => kiek(g[i]!.length, ...z)).join(', ') || kiek(p.dingo.length, 'dingo iš sąrašo', 'dingo iš sąrašo', 'dingo iš sąrašo');
  return <p class="pokyciu-juosta"><b>Nuo {dataZodziais(p.nuo, false)}</b> {t}. <a href="#/pokyciai">Kas pasikeitė</a></p>;
}

export function Pokyciai() {
  const b = useBukle(); const siandien = useSiandien();
  const eil = useMemo(() => eilutes(b, siandien), [b, siandien]); const p = useMemo(() => manoPokyciai(b, eil, siandien), [b, eil, siandien]);
  if (!p) {
    return (
      <section class="siauras"><h1 tabIndex={-1}>Kas pasikeitė</h1>
        <p>{b.matyta ? 'Šiandien jau viską matėte. Grįžkite po kelių savaičių – parodysime tik tai, kas nauja, artėja ar baigėsi.' : 'Pirma peržiūrėkite rezultatus. Kitą kartą čia parodysime tik tai, kas pasikeitė.'}</p>
        <p><a class="mygtukas" href="#/rezultatai">Rezultatai</a></p></section>
    );
  }
  const g = grupes(p); const nieko = !p.sarasas.length && !p.dingo.length;
  return (
    <div class="siauras platesnis pokyciai">
      <h1 tabIndex={-1}>{nieko ? 'Niekas nepasikeitė' : 'Kas pasikeitė'}</h1>
      <p class="ivadas">Lyginame su {dataZodziais(p.nuo)} Rodome tik tai, kas tinka jums arba yra jūsų plane.</p>
      {!p.atnaujinta && <p class="pastaba">Nuo to laiko priemonių sąrašo neatnaujinome. Naujų kvietimų čia gali trūkti.</p>}
      {GRUPES.map((x, i) => g[i]!.length > 0 && (
        <section key={x.pav}><h2>{x.pav} <span class="kiekis">{g[i]!.length}</span></h2>
          <ul class="trumpos">{g[i]!.map((y) => <li key={y.p.id}><a href={`#/priemone/${y.p.id}`}>{pavadinimas(y.p)}</a> <TipoZyma p={y.p} />{b.planas.includes(y.p.id) && <span class="tipas">Jūsų plane</span>}<Skelbia p={y.p} /><p>{kas(y)}{y.p.tik_jei && ` Tinka tik jei ${y.p.tik_jei}.`}</p></li>)}</ul>
        </section>
      ))}
      {p.dingo.length > 0 && <section><h2>Sąraše nebėra</h2><ul class="trumpos">{p.dingo.map((d) => <li key={d.id}>{d.pav}<p>Buvo jūsų plane. Pasitikrinkite pas skelbėją, ar kvietimas dar galioja.</p></li>)}</ul></section>}
      <p class="mygtukai">{!nieko && <button type="button" class="mygtukas" onClick={() => { pazymekMatyta(siandien); location.hash = '#/rezultatai'; }}>Peržiūrėjau, kitą kartą rodyti naujesnius</button>}<a class="mygtukas antras" href="#/rezultatai">Visi rezultatai</a></p>
    </div>
  );
}
