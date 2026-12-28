import { useLayoutEffect } from 'preact/hooks';
import { useKelias } from './ui/bendri';
import { saugojimasVeikia, useBukle } from './saugykla';
import { Anketa, KeliosFormos } from './ekranai/Anketa';
import { Rezultatai } from './ekranai/Rezultatai';
import { PriemonesPuslapis } from './ekranai/Priemone';
import { Santrauka } from './ekranai/Santrauka';
import { Terminai } from './ekranai/Terminai';
import { Atidaryti, ManoPlanas } from './ekranai/Planas';
import { Paraiska, Paraiskos } from './ekranai/Paraiskos';
import { Pirkimai } from './ekranai/Pirkimai';
import { PasiulymoVedlys } from './ekranai/Pasiulymas';
import { Pokyciai } from './ekranai/Pokyciai';
import { Deriniai } from './ekranai/Deriniai';
import { Grynieji } from './ekranai/Grynieji';
import { Klientai } from './ekranai/Klientai';
import { FormosVedlys } from './ekranai/Forma';
import { Zemelapis } from './ekranai/Zemelapis';
import { Savivaldybe } from './ekranai/Savivaldybe';
import { Apsauga } from './ekranai/Apsauga';
import { ManoDuomenys } from './ekranai/ManoDuomenys';

const MENIU = [
  { kelias: '', tekstas: 'Patikra', aktyvus: ['', 'anketa', 'formos', 'rezultatai', 'priemone', 'santrauka', 'savivaldybe', 'pokyciai', 'zemelapis'] },
  { kelias: 'paraiskos', tekstas: 'Paraiškos', aktyvus: ['paraiskos', 'paraiska', 'forma'] },
  { kelias: 'pirkimai', tekstas: 'Pirkimai', aktyvus: ['pirkimai', 'pasiulymas'] },
  { kelias: 'terminai', tekstas: 'Terminai', aktyvus: ['terminai'] },
  { kelias: 'planas', tekstas: 'Planas', aktyvus: ['planas', 'deriniai', 'pinigai'] },
];

export function App() {
  const kelias = useKelias();
  useBukle();
  const [pirmas = '', antras, trecias, ketvirtas] = kelias;

  // Iškart, dar prieš piešiant: kitaip greitas Tab ar Enter nukryptų į seną vietą.
  useLayoutEffect(() => { document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }); }, [pirmas, antras, trecias, ketvirtas]);

  return (
    <>
      <a class="praleisti" href="#turinys" onClick={(e) => { e.preventDefault(); document.getElementById('turinys')?.focus(); }}>Prie turinio</a>
      <header class="virsus">
        <a class="zenklas" href="#/"><span aria-hidden="true">✓</span>Paramų radaras</a>
        <nav aria-label="Pagrindinis meniu">
          {MENIU.map((m) => (
            <a key={m.kelias} href={`#/${m.kelias}`} aria-current={m.aktyvus.includes(pirmas) ? 'page' : undefined}>{m.tekstas}</a>
          ))}
        </nav>
      </header>
      <main id="turinys" tabIndex={-1}>
        {!saugojimasVeikia && <p class="ispejimas">Naršyklė neleidžia išsaugoti atsakymų. Uždarius puslapį jie dings.</p>}
        <Ekranas pirmas={pirmas} antras={antras} trecias={trecias} ketvirtas={ketvirtas} />
      </main>
      <footer class="apacia">
        <p>Atsakymai lieka jūsų įrenginyje. Sprendimą dėl paramos priima tik skelbėjas.</p>
        <p><a href="#/zemelapis">Savivaldybių žemėlapis</a> <a href="#/apsauga">Kaip atpažinti sukčius</a> <a href="#/klientai">Buhalteriams</a> <a href="#/duomenys">Mano duomenys</a></p>
      </footer>
    </>
  );
}

function Ekranas({ pirmas, antras, trecias, ketvirtas }: { pirmas: string; antras?: string; trecias?: string; ketvirtas?: string }) {
  switch (pirmas) {
    case '': case 'kainos': case 'anketa': return <Anketa pradzia={pirmas !== 'anketa'} klausimoId={antras} />;
    case 'formos': return <KeliosFormos />;
    case 'paraiskos': return <Paraiskos />;
    case 'forma': return <FormosVedlys id={antras ?? ''} zingsnis={trecias} klientas={ketvirtas} />;
    case 'paraiska': return <Paraiska id={antras ?? ''} zingsnis={trecias} />;
    case 'pirkimai': return <Pirkimai skiltis={antras} />;
    case 'pasiulymas': return <PasiulymoVedlys id={antras ?? ''} zingsnis={trecias} />;
    case 'terminai': return <Terminai />;
    case 'planas': return <ManoPlanas />;
    case 'atidaryti': return <Atidaryti key={antras} kodas={antras ?? ''} />;
    case 'rezultatai': return <Rezultatai />;
    case 'priemone': return <PriemonesPuslapis key={antras} id={antras ?? ''} />;
    case 'santrauka': return <Santrauka id={antras ?? ''} />;
    case 'pokyciai': return <Pokyciai />;
    case 'klientai': return <Klientai id={antras} />;
    case 'deriniai': return <Deriniai />;
    case 'pinigai': return <Grynieji />;
    case 'zemelapis': return <Zemelapis sav={antras} />;
    case 'savivaldybe': return <Savivaldybe />;
    case 'apsauga': return <Apsauga />;
    case 'duomenys': return <ManoDuomenys />;
    default: return <section class="siauras"><h1 tabIndex={-1}>Tokio puslapio nėra</h1><p><a class="mygtukas" href="#/">Grįžti į pradžią</a></p></section>;
  }
}
