import { useMemo } from 'preact/hooks';
import { useBukle, useSiandien } from '../saugykla';
import { eilutes, type Eilute } from '../duomenys';
import { ics, priemonesIvykiai } from '../variklis/kalendorius';
import { MENESIAI, dienu } from '../variklis/datos';
import { didzioji } from '../variklis/formatai';
import { dienuSkirtumas } from '../variklis/vertink';
import { pasiulymoIvykis } from '../variklis/pirkimai';
import { visiPasiulymai } from './Pirkimai';
import { Turejo } from './Rezultatai';
import { atsisiusti, pavadinimas, terminoIs, DemoZyma, Skelbia, TipoZyma } from '../ui/bendri';

interface Irasas { data: string; rusis: 'iki' | 'nuo'; id: string; kelias: string; pav: string; e?: Eilute }

export function Terminai() {
  const b = useBukle(); const siandien = useSiandien();
  const eil = useMemo(() => eilutes(b, siandien).filter((e) => e.grupe !== 'netinka' && e.grupe !== 'nepatikrinta' && !['uzdarytas', 'sustabdytas'].includes(e.p.statusas)), [b, siandien]);
  const pasiulymai = visiPasiulymai(b.pirkimai).filter((p) => p.terminas >= siandien);
  const irasai: Irasas[] = eil.flatMap((e) => {
    const { nuo, iki } = e.p.terminas; const r: Irasas[] = []; const x = { id: e.p.id, kelias: `priemone/${e.p.id}`, pav: pavadinimas(e.p), e };
    if (nuo && nuo > siandien) r.push({ data: nuo, rusis: 'nuo', ...x });
    if (iki && iki >= siandien) r.push({ data: iki, rusis: 'iki', ...x });
    return r;
  }).concat(pasiulymai.map((p) => ({ data: p.terminas, rusis: 'iki' as const, id: p.id, kelias: `pasiulymas/${p.id}/pirkimas`, pav: p.pavadinimas.trim() || 'Pasiūlymas be pavadinimo' }))).sort((x, y) => x.data.localeCompare(y.data));
  const menesiai = [...new Set(irasai.map((i) => i.data.slice(0, 7)))];
  const nuolat = eil.filter((e) => e.v.verdiktas !== 'laukti' && !e.p.terminas.iki && !(e.p.terminas.nuo && e.p.terminas.nuo > siandien));
  const turejo = eil.filter((e) => e.turejoPrasideti && e.grupe !== 'kitam_tikslui');
  const visi = eil.filter((e) => e.grupe !== 'pirma_kita').flatMap((e) => priemonesIvykiai(e.p, siandien, false)).concat(pasiulymai.map(pasiulymoIvykis));
  return (
    <div class="terminai">
      <h1 tabIndex={-1}>Terminai</h1>
      {turejo.length > 0 && <section><h2>Pasitikrinkite šiandien</h2>{turejo.map((e) => <div key={e.p.id}><h3><a href={`#/priemone/${e.p.id}`}>{pavadinimas(e.p)}</a></h3><Skelbia p={e.p} /><Turejo e={e} /></div>)}</section>}
      {irasai.length ? (
        <>
          <p class="ivadas">Datos galimybių, kurių jūsų atsakymai neatmetė. Netinkamų čia nerodome.{pasiulymai.length > 0 && ' Kartu – jūsų pasiūlymai viešiesiems pirkimams.'}</p>
          <p><button type="button" class="mygtukas" onClick={() => atsisiusti(ics(visi, new Date()), 'paramu-terminai.ics', 'text/calendar;charset=utf-8')}>Įsidėti visas datas į kalendorių (.ics)</button></p>
          {menesiai.map((m) => (
            <section key={m} class="menuo">
              <h2>{didzioji(MENESIAI[Number(m.slice(5)) - 1]!)} <span>{m.slice(0, 4)}</span></h2>
              <ol>
                {irasai.filter((i) => i.data.startsWith(m)).map((i) => {
                  const liko = dienuSkirtumas(siandien, i.data);
                  return (
                    <li key={i.rusis + i.id} class={i.rusis}>
                      <time dateTime={i.data}>{Number(i.data.slice(8))}</time>
                      <div>
                        <p>{i.rusis === 'iki' ? 'Paskutinė diena' : 'Pradeda priimti'} – {liko === 0 ? 'šiandien' : `po ${dienuKilm(liko)}`}{i.e && terminoIs(i.e.p)}</p>
                        <a href={`#/${i.kelias}`}>{i.pav}</a>{i.e && <Skelbia p={i.e.p} />}
                        {i.e ? <p class="zymos">{__BANDOMIEJI__ && i.e.p.demo && <DemoZyma />}<TipoZyma p={i.e.p} />{i.e.grupe === 'kitam_tikslui' && <span>Kitam tikslui</span>}{i.e.grupe === 'permaza' && <span>Didesniam projektui</span>}{i.e.grupe === 'pirma_kita' && <span>Tik jei jau gavote kitą paramą</span>}{i.e.grupe === 'patikslink' && <span>Trūksta jūsų atsakymo</span>}</p> : <p class="zymos"><span>Mano pasiūlymas viešajam pirkimui</span></p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </>
      ) : <p class="ivadas">Artimiausių terminų nėra. <a href="#/">Patikrinkite, kas jums tinka</a></p>}
      {nuolat.length > 0 && <section class="nuolat"><h2>Be paskutinės dienos</h2><ul class="trumpos">{nuolat.map((e) => <li key={e.p.id}><a href={`#/priemone/${e.p.id}`}>{pavadinimas(e.p)}</a><Skelbia p={e.p} /><p>{e.p.terminas.tekstas ?? 'Terminas šaltinyje nenurodytas'}{terminoIs(e.p)}</p></li>)}</ul></section>}
    </div>
  );
}
/** po 1 dienos, po 5 dienų, po 21 dienos */
const dienuKilm = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? `${n} dienos` : `${dienu(n).split(' ')[0]} dienų`);
