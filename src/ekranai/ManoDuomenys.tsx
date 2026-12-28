import { useState } from 'preact/hooks';
import { gauti, istrintiViska, keisti, suderinti, TUSCIA, useBusena } from '../saugykla';
import { matomiKlausimai, atsakymoTekstas } from '../variklis/klausimai';
import { atsisiusti } from '../ui/bendri';

export function ManoDuomenys() {
  const b = useBusena();
  const [klausia, setKlausia] = useState(false);
  const [zinute, setZinute] = useState('');
  const klausimai = matomiKlausimai(b.atsakymai);
  return (
    <article class="tekstas">
      <h1 tabIndex={-1}>Mano duomenys</h1>
      <p class="ivadas">Viskas, ką įrašote, laikoma tik šioje naršyklėje. Mes to nematome, todėl pametus telefoną ar išvalius naršyklę duomenys dings. Jei norite, pasidarykite kopiją.</p>
      <h2>Anketos atsakymai</h2>
      <dl class="suvestine">
        {klausimai.map((k) => (
          <div key={k.id}><dt>{k.trumpai}</dt><dd>{atsakymoTekstas(k.id, b.atsakymai, b.nezinau)} <a href={k.id === 'forma' ? '#/' : `#/anketa/${k.id}`} aria-label={`Keisti: ${k.trumpai}`}>Keisti</a></dd></div>
        ))}
      </dl>
      <h2>Kopija</h2>
      <p class="mygtukai">
        <button type="button" class="mygtukas antras" onClick={() => atsisiusti(JSON.stringify(gauti(), null, 2), 'paramu-radaras-kopija.json', 'application/json')}>Atsisiųsti kopiją</button>
        <label class="mygtukas antras">Įkelti kopiją
          <input class="tik-skaitytuvui" type="file" accept=".json,application/json" onChange={async (e) => {
            const f = e.currentTarget.files?.[0]; e.currentTarget.value = '';
            if (!f) return;
            try {
              const n = suderinti(JSON.parse(await f.text()));
              if (n === TUSCIA) throw new Error();
              keisti(() => n); setZinute('Kopija įkelta.');
            } catch { setZinute('Šio failo perskaityti nepavyko. Reikia failo, kurį anksčiau čia atsisiuntėte.'); }
          }} />
        </label>
      </p>
      <h2>Ištrinti</h2>
      {klausia ? (
        <div class="ispejimas">
          <p>Bus ištrinti atsakymai, skaičiavimai ir juodraščiai. Atkurti nepavyks.</p>
          <p class="mygtukai">
            <button type="button" class="mygtukas pavojus" onClick={() => { istrintiViska(); setKlausia(false); setZinute('Viskas ištrinta.'); }}>Ištrinti viską</button>
            <button type="button" class="mygtukas antras" onClick={() => setKlausia(false)}>Palikti</button>
          </p>
        </div>
      ) : <p><button type="button" class="mygtukas antras" onClick={() => setKlausia(true)}>Ištrinti mano duomenis…</button></p>}
      <p role="status">{zinute}</p>
    </article>
  );
}
