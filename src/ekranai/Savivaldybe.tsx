import { useState } from 'preact/hooks';
import zinios from '../../data/savivaldybes.json';
import { nelauzyk } from '../duomenys';
import { useBukle } from '../saugykla';
import { dataZodziais } from '../variklis/datos';
import { laiskasSavivaldybei, type SavZinia } from '../variklis/savivaldybe';

const VISOS = nelauzyk(zinios) as SavZinia[];
/** Tik verslui ir pradedantiems: bendruomenių paramos šiame faile nerinkome. */
export const savZinia = (sav?: string | null, formos?: string[] | null): SavZinia | undefined =>
  formos?.length && formos.every((x) => ['bendruomene', 'asociacija', 'vsi'].includes(x)) ? undefined : VISOS.find((x) => x.savivaldybe === sav);

const N = ({ url, t }: { url: string; t: string }) => <a href={url} target="_blank" rel="noreferrer noopener">{t}</a>;

export function Savivaldybe() {
  const b = useBukle(); const [z, setZ] = useState(''); const sav = b.atsakymai.savivaldybe; const s = savZinia(sav, b.atsakymai.formos);
  if (!sav || !s) return <section class="siauras"><h1 tabIndex={-1}>Savivaldybės parama</h1><p>{sav ? `Ką žinome apie ${sav} savivaldybės paramą, rasite rezultatuose.` : 'Pirma pasakykite, kurioje savivaldybėje dirbate.'}</p><p><a class="mygtukas" href={sav ? '#/rezultatai' : '#/anketa/savivaldybe'}>{sav ? 'Rezultatai' : 'Atsakyti'}</a></p></section>;
  const t = laiskasSavivaldybei(sav, b.atsakymai, b.projektoSuma);
  return (
    <div class="siauras platesnis">
      <p><a href="#/rezultatai">Atgal į rezultatus</a></p>
      <h1 tabIndex={-1}>{sav} savivaldybės parama verslui</h1>
      {s.lygis === 'skaityta' ? <>
        <p class="ivadas">{s.kas}</p>
        {s.pirma_pirkti && <p>Pinigus grąžina už jau patirtas išlaidas, todėl saugokite sąskaitas ir banko išrašus. Prieš pirkdami vis tiek paklauskite, ar jūsų pirkinys tinka.</p>}
        <p class="pastaba">Savivaldybės puslapis mums neatsidarė, todėl sąlygų nepatikrinome ir prie jums tinkamų nerodome.</p>
        <p class="saltinis">Šaltinis: <N url={s.saltinis!.url} t={s.saltinis!.pavadinimas} />{!s.saltinis!.oficialus && ' (neoficialus)'}: „{s.citata}“. Tikrinta {dataZodziais(s.patikrinta)}</p>
      </> : s.lygis === 'puslapis' ? <p class="ivadas">Radome savivaldybės puslapį apie paramą verslui, bet jo perskaityti negalėjome. Ar ji galioja dabar ir kiek duoda, nežinome – atverkite patys.</p>
        : <p class="ivadas">Ieškojome {dataZodziais(s.patikrinta)}, bet galiojančios programos neradome. Tai nereiškia, kad jos nėra: apie dalį paramos parašoma tik savivaldybės svetainėje.</p>}
      <p><a class="mygtukas" href={s.puslapis} target="_blank" rel="noreferrer noopener">Atverti savivaldybės puslapį</a></p>
      <h2>Laiškas savivaldybei</h2>
      <p>Penki klausimai, nuo kurių priklauso, ar verta teikti. Adresą rasite savivaldybės puslapyje.</p>
      <div class="popierius laiskas">{t}</div>
      <p class="mygtukai"><button type="button" class="mygtukas antras" onClick={async () => { try { await navigator.clipboard.writeText(t); setZ('Nukopijuota.'); } catch { setZ('Naršyklė neleido kopijuoti. Pažymėkite tekstą ranka.'); } }}>Kopijuoti laišką</button><span role="status">{z}</span></p>
    </div>
  );
}
