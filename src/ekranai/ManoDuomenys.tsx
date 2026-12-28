import { useState } from 'preact/hooks';
import { gauk, istrinkViska, keisk, suderink, TUSCIA, useBukle, type Bukle } from '../saugykla';
import { gaukKlientus, istrinkKlientus, keiskKlientus, suderinkKlientus, useKlientai, type KlientuBukle } from '../klientuSaugykla';
import { atsakymoTekstas, atsakyta, KLAUSIMAI } from '../variklis/klausimai';
import { atsisiusti } from '../ui/bendri';

export function ManoDuomenys() {
  const b = useBukle(); const klientu = useKlientai().klientai.length;
  const [klausia, setKlausia] = useState(false);
  const [zinute, setZinute] = useState('');
  const [kopija, setKopija] = useState<{ b: Bukle; k: KlientuBukle | null } | null>(null);
  // Senesnėse kopijose klientų nėra – tada dabartinių neliečiame.
  const imk = (n: { b: Bukle; k: KlientuBukle | null }) => { keisk(() => n.b); const ok = !n.k || keiskKlientus(() => n.k!); setKopija(null); setZinute(ok ? 'Kopija įkelta.' : 'Kopija įkelta, bet klientų sąrašo naršyklė neišsaugojo – uždarius puslapį jis dings.'); };
  const klausimai = KLAUSIMAI.filter((k) => atsakyta(k.id, b.atsakymai, b.nezinau));
  return (
    <article class="tekstas">
      <h1 tabIndex={-1}>Mano duomenys</h1>
      <p class="ivadas">Viskas, ką įrašote, laikoma tik šioje naršyklėje. Mes to nematome, todėl pametus telefoną ar išvalius naršyklę duomenys dings. Jei norite, pasidarykite kopiją.</p>
      <h2>Anketos atsakymai</h2>
      {!klausimai.length && <p>Atsakymų dar nėra. <a href="#/">Pradėti anketą</a></p>}
      {klausimai.length > 0 && <dl class="suvestine">
        {klausimai.map((k) => (
          <div key={k.id}><dt>{k.trumpai}</dt><dd>{atsakymoTekstas(k.id, b.atsakymai, b.nezinau)} <a href={k.id === 'formos' ? '#/' : `#/anketa/${k.id}`} aria-label={`Keisti: ${k.trumpai}`}>Keisti</a></dd></div>
        ))}
      </dl>}
      <h2>Kopija</h2>
      <p class="mygtukai">
        <button type="button" class="mygtukas antras" onClick={() => atsisiusti(JSON.stringify({ ...gauk(), ...(klientu ? { klientai: gaukKlientus() } : {}) }, null, 2), 'paramu-radaras-kopija.json', 'application/json')}>Atsisiųsti kopiją</button>
        <label class="mygtukas antras">Įkelti kopiją
          <input class="tik-skaitytuvui" type="file" accept=".json,application/json" onChange={async (e) => {
            const f = e.currentTarget.files?.[0]; e.currentTarget.value = '';
            if (!f) return;
            try {
              const o = JSON.parse(await f.text()); const b0 = suderink(o); if (b0 === TUSCIA) throw new Error();
              const k0 = suderinkKlientus(o.klientai); const n = { b: b0, k: k0.klientai.length ? k0 : null };
              setZinute('');
              // Klausiame tik tada, kai yra ką prarasti.
              if (JSON.stringify(gauk()) === JSON.stringify(TUSCIA) && !(n.k && klientu)) imk(n); else setKopija(n);
            } catch { setZinute('Šio failo perskaityti nepavyko. Reikia failo, kurį anksčiau čia atsisiuntėte.'); }
          }} />
        </label>
      </p>
      {kopija && (
        <div class="ispejimas" role="alert">
          <p>Kopija pakeis viską, kas dabar įrašyta: atsakymus, planą, juodraščius ir pasiūlymus{kopija.k && ', taip pat klientų sąrašą'}. Naujesni juodraščiai dings.</p>
          <p class="mygtukai">
            <button type="button" class="mygtukas pavojus" onClick={() => imk(kopija)}>Pakeisti kopija</button>
            <button type="button" class="mygtukas antras" onClick={() => setKopija(null)}>Palikti dabartinius</button>
          </p>
        </div>
      )}
      <h2>Ištrinti</h2>
      {klausia ? (
        <div class="ispejimas">
          <p>Bus ištrinti atsakymai, skaičiavimai, juodraščiai{klientu > 0 && ` ir klientų sąrašas (${klientu})`}. Atkurti nepavyks.</p>
          <p class="mygtukai">
            <button type="button" class="mygtukas pavojus" onClick={() => { istrinkViska(); istrinkKlientus(); setKlausia(false); setZinute('Viskas ištrinta.'); }}>Ištrinti viską</button>
            <button type="button" class="mygtukas antras" onClick={() => setKlausia(false)}>Palikti</button>
          </p>
        </div>
      ) : <p><button type="button" class="mygtukas antras" onClick={() => setKlausia(true)}>Ištrinti mano duomenis…</button></p>}
      <p role="status">{zinute}</p>
    </article>
  );
}
