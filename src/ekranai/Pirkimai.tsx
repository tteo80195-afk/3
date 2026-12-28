import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { gauk, keisk, perjunk, useBukle, useSiandien } from '../saugykla';
import { SAVIVALDYBES } from '../variklis/savivaldybes';
import { dataZodziais } from '../variklis/datos';
import {
  AMATAI, pretenzijaIki, naujasPasiulymas, paieskosNuoroda, PIRKIMU_SALTINIAI as S, pranesimuKodai, prisistatymas, suderinkPasiulyma, vietosZodis, type Amatas, type Pasiulymas,
} from '../variklis/pirkimai';
import { eiti, SkaiciausLaukas, TekstoLaukas } from '../ui/bendri';

const N = ({ s, t }: { s: { pav: string; url: string }; t?: string }) => <a href={s.url} target="_blank" rel="noreferrer noopener">{t ?? s.pav}</a>;
/** Oficialūs grupių pavadinimai iš CVP IS žinyno. */
const GRUPES: Record<string, string> = {
  '03000000': 'Žemės ūkio, ūkininkavimo, žvejybos, miškininkystės ir susiję produktai', '15000000': 'Maistas, gėrimai, tabakas ir susiję produktai', '22000000': 'Spaudiniai ir susiję produktai',
  '39000000': 'Baldai, dekoratyviniai patalpų objektai, buitiniai prietaisai ir valikliai', '44000000': 'Statybinės konstrukcijos ir medžiagos', '45000000': 'Statybos darbai', '50000000': 'Remonto ir priežiūros paslaugos',
  '55000000': 'Viešbučių, restoranų ir mažmeninės prekybos paslaugos', '60000000': 'Transporto paslaugos', '72000000': 'IT paslaugos', '77000000': 'Žemės ūkio, miškininkystės, sodininkystės paslaugos', '79000000': 'Verslo paslaugos: rinkodaros, spausdinimo ir kitos',
  '80000000': 'Švietimo ir mokymo paslaugos', '90000000': 'Nuotekų ir atliekų šalinimo, valymo ir aplinkosaugos paslaugos', '92000000': 'Poilsio, kultūros ir sporto paslaugos',
};

export const visiPasiulymai = (x: Record<string, unknown>): Pasiulymas[] => Object.entries(x).filter(([k]) => k.startsWith('p')).map(([, v]) => suderinkPasiulyma(v)).filter((p): p is Pasiulymas => !!p).sort((a, b) => b.keista.localeCompare(a.keista));

/** Naujas pasiūlymas perima tai, kas jau įrašyta ankstesniame: vardą, kontaktus, įkainius. */
export function sukurkPasiulyma() {
  const dabar = new Date(); const id = `p${dabar.getTime().toString(36)}`; const n = naujasPasiulymas(id, dabar.toISOString());
  const pask = visiPasiulymai(gauk().pirkimai)[0];
  if (pask) {
    Object.assign(n, { vardas: pask.vardas, veiklosNr: pask.veiklosNr, kontaktai: pask.kontaktai });
    const { ikainis, kmKaina, atsarga, pelnas, pvmMoketojas, pvm } = pask.kaina; n.kaina = { ...n.kaina, ikainis, kmKaina, atsarga, pelnas, pvmMoketojas, pvm };
  }
  keisk((b) => ({ pirkimai: { ...b.pirkimai, [id]: n } }));
  eiti(`pasiulymas/${id}/pirkimas`);
}

const SKILTYS = [['', 'Rasti'], ['dalyvauti', 'Kaip dalyvauti'], ['pasiulymai', 'Pasiūlymai']] as const;
export function Pirkimai({ skiltis = '' }: { skiltis?: string }) {
  const s = SKILTYS.find((x) => x[0] === skiltis) ?? SKILTYS[0];
  return (
    <div class="pirkimai">
      <nav class="zingsniu-juosta" aria-label="Viešieji pirkimai">
        {SKILTYS.map(([k, t]) => <a key={k} href={`#/pirkimai${k && `/${k}`}`} aria-current={k === s[0] ? 'page' : undefined}>{t}</a>)}
      </nav>
      {s[0] === '' ? <Paieska /> : s[0] === 'dalyvauti' ? <Vadovas /> : <Pasiulymai />}
    </div>
  );
}

/* ---------- Paieška ---------- */
interface Nustatymai { amatas?: string; iki?: number; savivaldybe?: string; vardas?: string; patirtis?: string; kontaktai?: string }
function useNustatymai(): [Nustatymai, (x: Partial<Nustatymai>) => void] {
  const b = useBukle(); const o = (b.pirkimai.nustatymai ?? {}) as Record<string, unknown>; const n: Nustatymai = {};
  for (const k of ['amatas', 'savivaldybe', 'vardas', 'patirtis', 'kontaktai'] as const) if (typeof o[k] === 'string') n[k] = o[k] as string;
  if (typeof o.iki === 'number') n.iki = o.iki;
  return [n, (x) => keisk((y) => ({ pirkimai: { ...y.pirkimai, nustatymai: { ...(y.pirkimai.nustatymai as object | undefined), ...x } } }))];
}

function Paieska() {
  const b = useBukle(); const [n, set] = useNustatymai();
  const [visi, setVisi] = useState(false); const [zodis, setZodis] = useState('');
  const a = AMATAI.find((x) => x.id === n.amatas);
  const mano = AMATAI.filter((x) => x.sektoriai.includes(b.atsakymai.sektorius ?? '')); const siaurai = !visi && !!(a || mano.length); const rodyti = !siaurai ? AMATAI : a ? [a] : mano;
  const sav = SAVIVALDYBES.includes(n.savivaldybe ?? '') ? n.savivaldybe! : b.atsakymai.savivaldybe ?? '';
  return (
    <>
      <h1 tabIndex={-1}>Rasti viešąjį pirkimą</h1>
      <p class="ivadas">Mokyklos, seniūnijos ir ligoninės perka ir smulkius darbus. Pasirinkite, ką darote – atversime CVP IS paiešką tik su tais pirkimais, kuriems dar galima teikti pasiūlymą.</p>
      <h2>Ką darote?</h2>
      <div class="segmentai amatai" role="group" aria-label="Ką darote?">
        {rodyti.map((x) => <button type="button" key={x.id} aria-pressed={x.id === a?.id} onClick={() => { set({ amatas: x.id }); setVisi(false); }}>{x.pav}</button>)}
        {siaurai && <button type="button" onClick={() => setVisi(true)}>Kiti darbai…</button>}
      </div>
      {a && (
        <div class="par-dvi pirk-paieska">
          <section>
            <h2>Atverti CVP IS paiešką</h2>
            <SkaiciausLaukas etikete="Didžiausia pirkimo vertė (nebūtina)" vienetas="€" max={1e8} vietoj="pvz., 20 000" reiksme={n.iki} keisti={(iki) => set({ iki })} pagalba={n.iki ? 'Dalis pirkėjų vertės nenurodo, tokių pirkimų gali nesimatyti.' : undefined} />
            <ul class="paieskos">
              {a.raktai.map((r) => <li key={r}><a href={paieskosNuoroda({ zodis: r, iki: n.iki })} target="_blank" rel="noreferrer noopener"><b>{r}…</b><span>atviri dabar</span></a><a class="buve" href={paieskosNuoroda({ zodis: r, visi: true })} target="_blank" rel="noreferrer noopener" aria-label={`${r}: visi, ir buvę`}>ir buvę</a></li>)}
            </ul>
            <p>Atvirų šiandien nėra? Atverkite „ir buvę“: pamatysite, kas tokius darbus perka ir kokia buvo vertė.</p>
            <TekstoLaukas etikete="Kitas žodis" reiksme={zodis} keisti={setZodis} vietoj="pvz., pavės" pagalba="Rašykite žodžio pradžią be galūnės: „pavės“ ras ir „pavėsinės“, ir „pavėsinių“." />
            {zodis.trim() ? <p><a class="mygtukas" href={paieskosNuoroda({ zodis, iki: n.iki })} target="_blank" rel="noreferrer noopener">Ieškoti „{zodis.trim()}“</a></p> : null}
            <p class="kodel">Paieška atsivers naujame lange. Prisijungti nereikia.</p>
          </section>
          <section>
            <h2>Gauti laiškus apie naujus</h2>
            <p>CVP IS pati atsiunčia laišką, kai paskelbiamas pirkimas su jūsų kodu. Užsiregistravę įrašykite:</p>
            <ul class="kodai">{pranesimuKodai(a).map((k) => <li key={k}><Kopija t={k} /><span>{GRUPES[k]}</span></li>)}</ul>
            <p><b>Rinkitės šį bendrą kodą, ne siauresnį.</b> Pasirinkę tik siaurą, laiško apie gretimus tos pačios grupės darbus negausite.</p>
            <details><summary>Siauresni kodai paieškai</summary><ul class="kodai">{a.kodai.map(([k, t]) => <li key={k}><Kopija t={k} /><span>{t}</span></li>)}</ul><p>Kodai įrašomi <N s={S.isplestine} t="CVP IS išplėstinėje paieškoje" />, laukelyje „BVPŽ kodai“.</p></details>
            <p class="saltinis">Šaltiniai: <N s={S.vadovas} />, 3.9.2 skyrius; <N s={S.kodai} />. Tikrinta {dataZodziais(S.tikrinta)}</p>
          </section>
          <Neskelbiami a={a} sav={sav} n={n} set={set} />
        </div>
      )}
    </>
  );
}

function Kopija({ t }: { t: string }) {
  const [z, setZ] = useState(false);
  return <button type="button" class="kodas" onClick={async () => { try { await navigator.clipboard.writeText(t); setZ(true); setTimeout(() => setZ(false), 2000); } catch { /* kodas matomas, jį galima pažymėti ranka */ } }}>{t}<small role="status">{z ? 'nukopijuota' : 'kopijuoti'}</small></button>;
}

function Neskelbiami({ a, sav, n, set }: { a: Amatas; sav: string; n: Nustatymai; set: (x: Partial<Nustatymai>) => void }) {
  const [z, setZ] = useState('');
  const t = prisistatymas(a, sav ? VIETA(sav) : '', n.vardas ?? '', n.patirtis ?? '', n.kontaktai ?? '');
  return (
    <section class="per-visa">
      <h2>Kai pirkimo niekas neskelbia</h2>
      <p class="ivadas">Kai numatoma sutarties vertė neviršija <b>15{'\u00a0'}000{'\u00a0'}€ be PVM</b>, įstaiga paprastai gali pirkti be skelbimo ir kreiptis net į vieną tiekėją. Kad paklaustų jūsų, ji turi žinoti, kad esate.</p>
      <p>Atsakyti ar pirkti įstaiga neprivalo, bet laiškas nieko nekainuoja. <span class="saltinis">Šaltinis: <N s={S.neskelbiama} />. Tikrinta {dataZodziais(S.tikrinta)}</span></p>
      <div class="par-dvi">
        <div>
          <div class="laukas"><label for="pirk-sav">Kur dirbate</label><select id="pirk-sav" value={sav} onChange={(e) => set({ savivaldybe: e.currentTarget.value })}><option value="">Pasirinkite savivaldybę</option>{SAVIVALDYBES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
          {sav && <p><a class="mygtukas antras" href={paieskosNuoroda({ pirkejas: vietosZodis(sav), visi: true })} target="_blank" rel="noreferrer noopener">Ką perka „{vietosZodis(sav)}“ įstaigos</a></p>}
          <TekstoLaukas etikete="Jūsų vardas ar įmonė" reiksme={n.vardas ?? ''} keisti={(vardas) => set({ vardas })} />
          <TekstoLaukas etikete="Vienas sakinys apie patirtį" reiksme={n.patirtis ?? ''} keisti={(patirtis) => set({ patirtis })} vietoj="pvz., Dirbu 6 metus, pernai sutvarkiau 3 mokyklų apšvietimą" />
          <TekstoLaukas etikete="Telefonas, el. paštas" reiksme={n.kontaktai ?? ''} keisti={(kontaktai) => set({ kontaktai })} pagalba="Lieka tik jūsų įrenginyje." />
        </div>
        <div>
          <div class="popierius laiskas">{t.split('\n\n').map((x) => <p key={x}>{x.split(/(\[[^\]]+\])/).map((y) => (y.startsWith('[') ? <mark key={y}>{y}</mark> : y))}</p>)}</div>
          <p class="mygtukai"><button type="button" class="mygtukas" onClick={async () => { try { await navigator.clipboard.writeText(t); setZ('Nukopijuota. Įklijuokite į laišką įstaigai.'); } catch { setZ('Naršyklė neleido kopijuoti. Pažymėkite tekstą ranka.'); } }}>Kopijuoti laišką</button><span role="status">{z}</span></p>
        </div>
      </div>
    </section>
  );
}
/** „Ukmergės r.“ → „Ukmergės rajono“, „Vilniaus m.“ → „Vilniaus miesto“ */
const VIETA = (s: string) => s.replace(/ r\.$/, ' rajono').replace(/ m\.$/, ' miesto').replace(/ sav\.$/, '');

/* ---------- Kaip dalyvauti ---------- */
function Z({ id, pav, children }: { id: string; pav: string; children: ComponentChildren }) {
  const k = `pirkimai:${id}`; const y = useBukle().atlikta.includes(k);
  return <li class={y ? 'atlikta' : ''}><h2>{pav}</h2>{children}<label class="zymimas be-remo"><input type="checkbox" checked={y} aria-label={`Padaryta: ${pav}`} onChange={() => perjunk('atlikta', k)} /><span>Padaryta</span></label></li>;
}
/** Pretenzijos laikas skaičiuojamas darbo dienomis, todėl datą lengva supainioti. */
function Pretenzija() {
  const [d, setD] = useState(''); const siandien = useSiandien(); const iki = d && d <= siandien ? pretenzijaIki(d) : '';
  return (
    <details class="paaiskinta pretenzija"><summary>Manote, kad sprendė neteisingai?</summary>
      <p>Pretenziją pirkėjui per CVP IS reikia pateikti per 5 darbo dienas. Mažos vertės pirkime sutartį gali pasirašyti iš karto, todėl siųskite tą pačią dieną.</p>
      <TekstoLaukas etikete="Kada sužinojote sprendimą" data reiksme={d} keisti={setD} />
      <p role="status">{!d ? '' : !iki ? 'Ši diena dar neatėjo.' : iki < siandien ? <>Laikas baigėsi <b>{dataZodziais(iki)}</b></> : <>Pateikite iki <b>{dataZodziais(iki)}</b></>}</p>
      <p>Pirkėjas turi atsakyti per 6 darbo dienas. Jei atmes, į teismą kreiptis lieka 5 darbo dienos; prieš tai pasitarkite su teisininku. <span class="saltinis">Šaltinis: <N s={S.pretenzijos} />.</span></p>
    </details>
  );
}

function Vadovas() {
  return (
    <div class="siauras platesnis">
      <h1 tabIndex={-1}>Kaip mažam meistrui dalyvauti</h1>
      <p class="ivadas">Įmonės steigti nebūtina: registruotis gali ir dirbantis su individualios veiklos pažyma, verslo liudijimu ar ūkininkas. Registracija nemokama.</p>
      <ol class="zingsniai-nr">
        <Z id="registracija" pav="Užsiregistruokite CVP IS">
          <p>Atverkite <N s={S.forma} t="CVP IS registracijos formą" />. Vietoj įmonės kodo įrašykite individualios veiklos pažymos, verslo liudijimo arba ūkininko pažymėjimo numerį. <b>Asmens kodo nerašykite.</b></p>
          <p>Registraciją patikrina per 3 darbo dienas ir atsako el. paštu, todėl nelaukite, kol rasite pirkimą.</p>
          <p>Registravotės senojoje sistemoje? Registruokitės iš naujo.</p>
        </Z>
        <Z id="kodai" pav="Įsirašykite savo darbų kodus">
          <p>Prisijungę atverkite savo organizacijos valdymą ir įrašykite BVPŽ kodus. Tada apie naujus pirkimus ateis laiškas. <a href="#/pirkimai">Kokie kodai jums tinka</a></p>
        </Z>
        <Z id="skaitymas" pav="Radę pirkimą, pirmiausia ieškokite priežasčių atsisakyti">
          <p>Taip greitai atmesite netinkamus. Dokumentuose suraskite:</p>
          <ul><li>ko reikalauja iš tiekėjo (patirties, atestatų);</li><li>iki kada teikti ir per kiek laiko atlikti;</li><li>kada sumokės ir ar duoda avansą;</li><li>kokia bauda už vėlavimą;</li><li>ar kaina, ar ir kokybė lemia laimėtoją.</li></ul>
          <p>Neaišku? Klauskite pirkėjo per CVP IS susirašinėjimą, kol nesibaigė klausimų laikas.</p>
        </Z>
        <Z id="kaina" pav="Suskaičiuokite kainą ir nuspręskite, ar verta">
          <p>Įskaičiuokite kelionę, dokumentų pildymą ir netikėtumus. Mažiau už savikainą nesiūlykite. <a href="#/pirkimai/pasiulymai">Skaičiuoti</a></p>
        </Z>
        <Z id="pateikimas" pav="Pateikite bent diena anksčiau">
          <p>Po termino sistema pasiūlymų nepriima. Nepriima ir neužbaigtų. Pateikto pasiūlymo pataisyti negalima – reikia teikti naują.</p>
          <p>Mažos vertės pirkime pasiūlymui gali būti skirtos vos 3 darbo dienos (<N s={S.ribos} t="pirkimai.lt" />, neoficialus), todėl vardą, kontaktus ir įkainius susirašykite iš anksto.</p>
          <p>Jei pirkėjas pridėjo savo pasiūlymo formą, pildykite ją, o ne mūsų juodraštį.</p>
        </Z>
        <Z id="po" pav="Po sprendimo">
          <p>Laimėjus CVP IS atsiras užduotis patvirtinti. Pralaimėjus paklauskite pirkėjo kodėl: tai geriausia pamoka kitam kartui.</p>
          <Pretenzija />
        </Z>
      </ol>
      <h2>Kiek laiko ir pinigų</h2>
      <dl class="faktai-eil">
        <div><dt>Iki 15{'\u00a0'}000{'\u00a0'}€ be PVM</dt><dd>Įstaiga gali kreiptis tiesiai į jus, be skelbimo. <N s={S.neskelbiama} t="VPT" /></dd></div>
        <div><dt>Mažiau nei 70{'\u00a0'}000{'\u00a0'}€ prekės ir paslaugos, 174{'\u00a0'}000{'\u00a0'}€ darbai</dt><dd>Mažos vertės pirkimas: paprastesnė tvarka. Ribos be PVM. <N s={S.ribos} t="pirkimai.lt, neoficialus" /></dd></div>
        <div><dt>30 dienų</dt><dd>Per tiek pirkėjas turi sumokėti gavęs sąskaitą. Ilgiau, iki 60 dienų, tik jei taip parašyta sutartyje ir tam yra pagrindas. <N s={S.mokejimai} t="Įstatymo 5 straipsnis" /></dd></div>
      </dl>
      <h2>Dėl ko pasiūlymus atmeta</h2>
      <p>Dažniausiai dėl per didelės kainos ir dėl to, kad pasiūlymas neatitinka pirkimo dokumentų. Trečia priežastis – tiekėjas neatsakė į prašymą patikslinti. Taip buvo didesniuose 2025 m. pirkimuose; kaip yra mažos vertės, duomenų neradome. <span class="saltinis">Šaltinis: <N s={S.atmetimas} /> (neoficialus, remiasi VPT).</span></p>
      <p>Prieš pateikdami pasitikrinkite pagal trumpą sąrašą: jis yra kiekvieno <a href="#/pirkimai/pasiulymai">jūsų pasiūlymo</a> paskutiniame žingsnyje.</p>
      <p class="saltinis">Šaltiniai: <N s={S.registracija} />, 4, 5.3.10, 10 ir 14 punktai; <N s={S.vadovas} />, 3.9.2, 5.6 ir 6.4 skyriai; <N s={S.forma} />. Tikrinta {dataZodziais(S.tikrinta)} Trečias ir ketvirtas žingsniai – mūsų patarimai.</p>
      <aside class="ispejimas"><strong>Ko nepatikrinome.</strong> 70{'\u00a0'}000 ir 174{'\u00a0'}000{'\u00a0'}€ ribų pačiame teisės akte neperskaitėme: svetainė neatsidarė. Prieš remdamiesi jomis atverkite <N s={S.tvarka} t="mažos vertės pirkimų tvarkos aprašą" />.</aside>
    </div>
  );
}

/* ---------- Pasiūlymų sąrašas ---------- */
function Pasiulymai() {
  const b = useBukle(); const siandien = useSiandien(); const p = visiPasiulymai(b.pirkimai); const [trinti, setTrinti] = useState<string | null>(null);
  return (
    <div class="siauras platesnis">
      <h1 tabIndex={-1}>Mano pasiūlymai</h1>
      <p class="ivadas">Įrašykite, ką radote pirkime. Suskaičiuosime kainą, pasakysime, ar verta teikti, ir surašysime pasiūlymą.</p>
      <p><button type="button" class="mygtukas" onClick={sukurkPasiulyma}>Skaičiuoti naują pasiūlymą</button></p>
      {p.length > 0 && (
        <ul class="trumpos">
          {p.map((x) => (
            <li key={x.id} class="su-mygtuku">
              <span><a href={`#/pasiulymas/${x.id}/pirkimas`}>{x.pavadinimas.trim() || 'Pasiūlymas be pavadinimo'}</a><p>{[x.pirkejas, x.terminas && (x.terminas < siandien ? `terminas baigėsi ${dataZodziais(x.terminas)}` : `iki ${dataZodziais(x.terminas)}`)].filter(Boolean).join(', ') || 'Dar nieko neįrašyta'}</p></span>
              {trinti === x.id
                ? <span class="mygtukai"><button type="button" class="mygtukas pavojus" onClick={() => { keisk((s) => { const n = { ...s.pirkimai }; delete n[x.id]; return { pirkimai: n }; }); setTrinti(null); }}>Ištrinti</button><button type="button" class="mygtukas antras" onClick={() => setTrinti(null)}>Palikti</button></span>
                : <button type="button" class="tylus" aria-label={`Ištrinti pasiūlymą ${x.pavadinimas}`} onClick={() => setTrinti(x.id)}>Ištrinti</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
