import { useMemo } from 'preact/hooks';
import { keisti, useBusena } from '../saugykla';
import { arRodytiDemo, visosEilutes, YRA_TIKRU, type Eilute } from '../duomenys';
import { eurai, klausimas, matomiKlausimai } from '../variklis/klausimai';
import { Antspaudas, BusenosZyma, DemoZyma, SukciuIspejimas, terminoTekstas } from '../ui/bendri';
import { kiek, valandu } from '../variklis/datos';

const ARTIMOS = ['atvira', 'planuojama'];

export function Rezultatai() {
  const b = useBusena();
  const eilutes = useMemo(() => visosEilutes(b), [b]);
  const klausimai = matomiKlausimai(b.atsakymai);
  const neatsakyti = klausimai.filter((k) => b.atsakymai[k.id] === undefined && !b.nezinau[k.id]);
  const gyvos = eilutes.filter((e) => ARTIMOS.includes(e.busena.busena));
  const tinka = gyvos.filter((e) => e.sprendimas.verdiktas === 'tinka');
  const gali = gyvos.filter((e) => e.sprendimas.verdiktas === 'truksta');
  const kolkas = gyvos.filter((e) => e.sprendimas.verdiktas === 'kolkas');
  const netinka = gyvos.filter((e) => e.sprendimas.verdiktas === 'netinka');
  const uzdarytos = eilutes.filter((e) => e.busena.busena === 'uzdaryta');
  const nepatikrintos = eilutes.filter((e) => e.busena.busena === 'nepatikrinta');

  if (neatsakyti.length === klausimai.length) {
    return (
      <section class="siauras">
        <h1 tabIndex={-1}>Pirma atsakykite į kelis klausimus</h1>
        <p>Be jų negalime pasakyti, kas jums tinka.</p>
        <p><a class="mygtukas" href="#/">Pradėti</a></p>
      </section>
    );
  }

  const antraste = tinka.length
    ? `Jums tinka ${kiek(tinka.length, 'parama', 'paramos', 'paramų')}`
    : gali.length ? `${gali.length === 1 ? 'Viena parama' : kiek(gali.length, 'parama', 'paramos', 'paramų')} gali tikti` : 'Šiuo metu tinkamos paramos neradome';

  return (
    <div class="rezultatai">
      <header class="rez-virsus">
        <h1 tabIndex={-1}>{antraste}</h1>
        {!tinka.length && !gali.length && <p>Žemiau matote, kas konkrečiai netiko. Kartais pakanka pakeisti vieną dalyką arba palaukti.</p>}
        {neatsakyti.length > 0 && (
          <p class="truksta">Dar neatsakyta: {neatsakyti.map((k) => k.trumpai.toLowerCase()).join(', ')}. <a href={`#/anketa/${neatsakyti[0]!.id}`}>Atsakyti</a></p>
        )}
        {arRodytiDemo(b) && (
          <p class="demo-juosta">Čia rodomi bandomieji įrašai, pažymėti DEMO. Tokių paramų nėra – jie skirti parodyti, kaip veikia patikra.
            {YRA_TIKRU && <> <button type="button" class="nuoroda" onClick={() => keisti(() => ({ rodytiDemo: false }))}>Slėpti DEMO</button></>}
          </p>
        )}
      </header>

      <Grupe eilutes={tinka} />
      <Grupe pav={tinka.length ? 'Gali tikti – trūksta atsakymų' : undefined} eilutes={gali} />
      <Grupe pav="Kol kas ne – bet galite pakeisti" eilutes={kolkas} />

      {netinka.length > 0 && (
        <details class="kitos" open={!tinka.length && !gali.length}>
          <summary>Netinka ({netinka.length}) – žiūrėti kodėl</summary>
          <Trumpos eilutes={netinka} />
        </details>
      )}
      {uzdarytos.length > 0 && (
        <details class="kitos">
          <summary>Jau uždarytos ({uzdarytos.length})</summary>
          <Trumpos eilutes={uzdarytos} />
        </details>
      )}
      {nepatikrintos.length > 0 && (
        <details class="kitos">
          <summary>Nepatikrintos ({nepatikrintos.length}) – neturime patikimo šaltinio</summary>
          <p>Šių paramų nerodome kaip atvirų, kol neperžiūrėtas oficialus šaltinis.</p>
          <Trumpos eilutes={nepatikrintos} />
        </details>
      )}
      <SukciuIspejimas trumpas />
      {YRA_TIKRU && !arRodytiDemo(b) && (
        <p><button type="button" class="nuoroda" onClick={() => keisti(() => ({ rodytiDemo: true }))}>Rodyti bandomuosius (DEMO) įrašus</button></p>
      )}
    </div>
  );
}

function Grupe({ pav, eilutes }: { pav?: string; eilutes: Eilute[] }) {
  if (!eilutes.length) return null;
  return (
    <section class="grupe">
      {pav && <h2>{pav}</h2>}
      {eilutes.map((e) => <Kortele key={e.priemone.id} e={e} />)}
    </section>
  );
}

function Kortele({ e }: { e: Eilute }) {
  const b = useBusena();
  const { priemone: p, sprendimas: s, pinigai, tikimybe: t, valandos } = e;
  const yraSuma = b.atsakymai.projektoSuma !== undefined;
  const paskola = p.rusis === 'lengvatine_paskola';
  const taisytinos = s.isvados.filter((i) => i.taisykle.rusis === 'butina' && i.rezultatas === 'ne');
  return (
    <article class="kortele">
      <div class="k-antspaudas"><Antspaudas v={s.verdiktas} /></div>
      <div class="k-turinys">
        <h3><a href={`#/priemone/${p.id}`}>{p.pavadinimas}</a></h3>
        <p class="zymos">{p.demo && <DemoZyma />}<BusenosZyma b={e.busena} p={p} /> <span>{terminoTekstas(p, e.busena)}</span></p>
        <p class="nes">{s.priezastis}</p>
        {s.verdiktas === 'truksta' && <p><a href={`#/anketa/${s.truksta[0]}`}>Atsakyti: {klausimas(s.truksta[0]!).trumpai.toLowerCase()}</a></p>}
        {s.verdiktas === 'kolkas' && <ul class="ka-daryti">{taisytinos.map((i) => <li key={i.taisykle.id}>{i.taisykle.kaipIstaisyti}</li>)}</ul>}
        {t && (
          <dl class="skaiciai">
            <div>
              <dt>{paskola ? 'Paskola iki' : yraSuma ? 'Gautumėte iki' : 'Didžiausia suma'}</dt>
              <dd><mark>{yraSuma ? eurai(pinigai.parama) : p.suma.iki !== null ? eurai(p.suma.iki) : 'nenurodyta'}</mark></dd>
            </div>
            {yraSuma && <div><dt>Turėkite savų</dt><dd class={pinigai.truksta > 0 && b.atsakymai.saviPinigai !== undefined ? 'blogai' : ''}>{eurai(pinigai.pikas)}</dd></div>}
            <div><dt>Darbas</dt><dd>{valandos.nuo}–{valandu(valandos.iki)}</dd></div>
            <div><dt>Tikimybė (mūsų įvertis)</dt><dd>{t.lygis}, {t.nuo}–{t.iki} %</dd></div>
          </dl>
        )}
        {t && e.sumazinta && <p class="pastaba">Skaičiuojame projektą už {eurai(e.projektas)}: brangesniam ši parama nebedidėja.</p>}
        {yraSuma && t && pinigai.truksta > 0 && b.atsakymai.saviPinigai !== undefined && (
          <p class="pastaba">Kol gausite išmoką, trūks {eurai(pinigai.truksta)}. Priemonės puslapyje parodome, kada ir kiek.</p>
        )}
      </div>
    </article>
  );
}

function Trumpos({ eilutes }: { eilutes: Eilute[] }) {
  return (
    <ul class="trumpos">
      {eilutes.map((e) => (
        <li key={e.priemone.id}>
          <a href={`#/priemone/${e.priemone.id}`}>{e.priemone.pavadinimas}</a>
          <p>{e.busena.busena === 'uzdaryta' || e.busena.busena === 'nepatikrinta' ? `${terminoTekstas(e.priemone, e.busena)}. ` : ''}{e.sprendimas.priezastis}</p>
        </li>
      ))}
    </ul>
  );
}
