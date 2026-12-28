import { useEffect } from 'preact/hooks';
import { useKelias } from './ui/bendri';
import { saugojimasVeikia, useBusena } from './saugykla';
import { Anketa } from './ekranai/Anketa';
import { Rezultatai } from './ekranai/Rezultatai';
import { PriemonesPuslapis } from './ekranai/Priemone';
import { Apsauga } from './ekranai/Apsauga';
import { ManoDuomenys } from './ekranai/ManoDuomenys';

const MENIU = [
  { kelias: '', tekstas: 'Patikra', aktyvus: ['', 'anketa', 'rezultatai', 'priemone'] },
];

export function App() {
  const kelias = useKelias();
  useBusena();
  const [pirmas = '', antras] = kelias;

  useEffect(() => { document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }); }, [kelias.join('/')]);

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
        <Ekranas pirmas={pirmas} antras={antras} />
      </main>
      <footer class="apacia">
        <p>Atsakymai lieka jūsų įrenginyje. Sprendimą dėl paramos priima tik skelbėjas.</p>
        <p><a href="#/apsauga">Kaip atpažinti sukčius</a> <a href="#/duomenys">Mano duomenys</a></p>
      </footer>
    </>
  );
}

function Ekranas({ pirmas, antras }: { pirmas: string; antras?: string }) {
  switch (pirmas) {
    case '': case 'anketa': return <Anketa pradzia={pirmas === ''} klausimoId={antras} />;
    case 'rezultatai': return <Rezultatai />;
    case 'priemone': return <PriemonesPuslapis key={antras} id={antras ?? ''} />;
    case 'apsauga': return <Apsauga />;
    case 'duomenys': return <ManoDuomenys />;
    default: return <section class="siauras"><h1 tabIndex={-1}>Tokio puslapio nėra</h1><p><a class="mygtukas" href="#/">Grįžti į pradžią</a></p></section>;
  }
}
