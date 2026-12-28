import { useState } from 'preact/hooks';
import duomenys from '../../data/savivaldybes.json';
import { nelauzyk } from '../duomenys';
import { useBukle } from '../saugykla';
import { dataZodziais } from '../variklis/datos';
import { ismoketaTekstas, KOTIS, laiskasSavivaldybei, type Savivaldybe as Sav } from '../variklis/savivaldybe';

export const SAVIVALDYBIU_ZINIOS = nelauzyk(duomenys) as Sav[];
/** Tik verslui ir pradedantiems, ir tik kai jos programos nėra tarp priemonių. */
export const savZinia = (sav?: string | null, formos?: string[] | null): Sav | undefined =>
  formos?.length && formos.every((x) => ['bendruomene', 'asociacija', 'vsi'].includes(x)) ? undefined : SAVIVALDYBIU_ZINIOS.find((x) => x.savivaldybe === sav && x.verslo_programa !== 'yra');
/** Vienas sakinys – ką žinome. Tyla čia klaidintų: žmogus pagalvotų, kad savivaldybė nieko neduoda. */
export const savSakinys = (s: Sav): string => (s.verslo_programa === 'yra_be_salygu' ? `Jūsų savivaldybė turi programą verslui, bet jos sąlygų dar nepatikrinome. ${s.pastaba ?? s.zinia?.kas ?? ''}`.trim()
  : s.verslo_programa === 'nerasta' ? s.pastaba ?? 'Savivaldybės programos verslui neradome.'
    : s.zinia?.lygis === 'puslapis' ? 'Savivaldybės puslapį apie paramą verslui radome, bet jo perskaityti negalėjome. Ar jūsų savivaldybė duoda pinigų, dar nežinome.' : 'Ar jūsų savivaldybė remia smulkųjį verslą, dar nepatikrinome.');

const N = ({ url, t }: { url: string; t: string }) => <a href={url} target="_blank" rel="noreferrer noopener">{t}</a>;

export function Savivaldybe() {
  const b = useBukle(); const [z, setZ] = useState(''); const sav = b.atsakymai.savivaldybe; const s = savZinia(sav, b.atsakymai.formos);
  if (!sav || !s) return <section class="siauras"><h1 tabIndex={-1}>Savivaldybės parama</h1><p>{sav ? `Ką žinome apie ${sav} savivaldybės paramą, rasite rezultatuose.` : 'Pirma pasakykite, kurioje savivaldybėje dirbate.'}</p><p><a class="mygtukas" href={sav ? '#/rezultatai' : '#/anketa/savivaldybe'}>{sav ? 'Rezultatai' : 'Atsakyti'}</a></p></section>;
  const t = laiskasSavivaldybei(sav, b.atsakymai, b.projektoSuma); const m = s.zinia; const kas = m?.kas; const puslapis = m?.puslapis;
  return (
    <div class="siauras platesnis">
      <p><a href="#/rezultatai">Atgal į rezultatus</a></p>
      <h1 tabIndex={-1}>{sav} savivaldybės parama verslui</h1>
      <p class="ivadas">{savSakinys(s)}</p>
      {kas && <>
        {s.pastaba && <p>{kas}</p>}
        {m!.pirma_pirkti && <p>Pinigus grąžina už jau patirtas išlaidas, todėl saugokite sąskaitas ir banko išrašus. Prieš pirkdami vis tiek paklauskite, ar jūsų pirkinys tinka.</p>}
        <p class="saltinis">Šaltinis: <N url={m!.saltinis!.url} t={m!.saltinis!.pavadinimas} />{!m!.saltinis!.oficialus && ' (neoficialus)'}: „{m!.citata}“. Tikrinta {dataZodziais(m!.patikrinta)}</p>
      </>}
      {m?.ismoketa && <p>{ismoketaTekstas(m.ismoketa)} <small>Suskaičiavome <N url={KOTIS} t="valstybės pagalbos registre KOTIS" />, {dataZodziais(m.patikrinta)}</small></p>}
      {puslapis && <p><a class="mygtukas" href={puslapis} target="_blank" rel="noreferrer noopener">Atverti savivaldybės puslapį</a></p>}
      <h2>Laiškas savivaldybei</h2>
      <p>Penki klausimai, nuo kurių priklauso, ar verta teikti. Adresą rasite savivaldybės puslapyje.</p>
      <div class="popierius laiskas">{t}</div>
      <p class="mygtukai"><button type="button" class="mygtukas antras" onClick={async () => { try { await navigator.clipboard.writeText(t); setZ('Nukopijuota.'); } catch { setZ('Naršyklė neleido kopijuoti. Pažymėkite tekstą ranka.'); } }}>Kopijuoti laišką</button><span role="status">{z}</span></p>
    </div>
  );
}
