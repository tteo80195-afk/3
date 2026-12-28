import type { Priemone } from '../tipai';
import { keisk, useBukle } from '../saugykla';
import { beTasko, eurai } from '../variklis/formatai';
import type { GalButi } from '../variklis/pinigai';

const maza = (t: string) => (/^[A-ZĄČĘĖĮŠŲŪŽ][a-ząčęėįšųūž]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

/** Didesnis procentas galioja tik brangiam daiktui: klausiame vietoje, o kol neatsakyta – rodome mažesnę sumą. */
export function GalButiDaugiau({ p, gali }: { p: Priemone; gali: GalButi | null }) {
  const b = useBukle(); const ats = Object.entries(b.skaiciuokles[p.id] ?? {}).filter(([k]) => k.startsWith('daiktas_')).map(([k, v]) => [Number(k.slice(8)), v] as const).sort((x, y) => x[0] - y[0]);
  const rasyk = (n: number, v: number) => keisk((s) => ({ skaiciuokles: { ...s.skaiciuokles, [p.id]: { ...s.skaiciuokles[p.id], [`daiktas_${n}`]: v } } }));
  const istrink = () => keisk((s) => { const x = Object.fromEntries(Object.entries(s.skaiciuokles[p.id] ?? {}).filter(([k]) => !k.startsWith('daiktas_'))); const k = { ...s.skaiciuokles }; if (Object.keys(x).length) k[p.id] = x; else delete k[p.id]; return { skaiciuokles: k }; });
  if (!gali && !ats.length) return null;
  return (
    <div class="gali-daugiau">
      {ats.length > 0 && <p>{ats.map(([n, v]) => `${v ? 'Bent vienas daiktas' : 'Nė vienas daiktas'} ${v ? '' : 'ne'}kainuoja ${eurai(n)} ar daugiau.`).join(' ')} <button type="button" class="nuoroda" onClick={istrink}>Keisti</button></p>}
      {gali && <p>Gali būti iki <b>{eurai(gali.suma)}</b>, jei: {maza(beTasko(gali.tekstas))}.</p>}
      {gali?.vienetas && <fieldset><legend>Ar bent vienas daiktas kainuoja {eurai(gali.vienetas)} ar daugiau?</legend><button type="button" class="mygtukas antras" onClick={() => rasyk(gali.vienetas!, 1)}>Taip</button> <button type="button" class="mygtukas antras" onClick={() => rasyk(gali.vienetas!, 0)}>Ne</button></fieldset>}
    </div>
  );
}
