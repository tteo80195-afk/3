import { PokyciuJuosta, useMatyta } from './Pokyciai';
import { savSakinys, savZinia } from './Savivaldybe';
import { useMemo, useState } from 'preact/hooks';
import { atsakyk, keisk, perjunk, useBukle, useSiandien } from '../saugykla';
import { abejotina, DEMO, PRIEMONES, eilutes, kliudo, nebespes, nebespesTekstas, pradekiteSiandien, PIRMA_KARTA, neTamTikslui, pakopa, pirmaKarta, salygine, skirtaBendra, svarbiausia, type Eilute, type Grupe } from '../duomenys';
import { artimiausios, DAR_ARTIMA, type Artima } from '../variklis/artimiausia';
import { dienuSkirtumas } from '../variklis/vertink';
import { atsakyta, atsakymoTekstas, klausimas, papildyk } from '../variklis/klausimai';
import { beTasko, didzioji, eurai, euruTarpas, sujungti } from '../variklis/formatai';
import { dataZodziais, kiek } from '../variklis/datos';
import { kasPirma, pirmaDiena, pirmasZingsnis } from '../variklis/eiga';
import { derinys } from '../variklis/deriniai';
import { pasiruosimoTekstas } from '../variklis/ivertis';
import { biudzetoTekstas, duodaPinigu, grazinama, konkurencija, NEDUODA, perMenesi, uzteks } from '../variklis/pinigai';
import { Antspaudas, DemoZyma, pavadinimas, Saltinis, SkaiciausLaukas, Skelbia, SukciuIspejimas, sumosTekstas, terminoTekstas, TipoZyma } from '../ui/bendri';
import { GalButiDaugiau } from '../ui/GalButiDaugiau';
import type { Laukas } from '../tipai';
import { Atsakymas } from '../ui/Atsakymas';

export function Rezultatai() {
  const b = useBukle();
  const siandien = useSiandien();
  const eil = useMemo(() => eilutes(b, siandien), [b, siandien]);
  const yra = b.eile.some((l) => atsakyta(l, b.atsakymai, b.nezinau));
  useMatyta(yra, siandien);
  if (!yra) {
    return (
      <section class="siauras">
        <h1 tabIndex={-1}>Pirma atsakykite į kelis klausimus</h1>
        <p>Be jų negalime pasakyti, kas jums tinka.</p>
        <p><a class="mygtukas" href="#/">Pradėti</a></p>
      </section>
    );
  }
  const g = (x: Grupe) => eil.filter((e) => e.grupe === x);
  const dabar = g('gali_dabar'); const ruoskis = g('ruoskis'); const patikslink = g('patikslink');
  const niekas = !dabar.length && !ruoskis.length && !patikslink.length; const skola = b.atsakymai.skolos === true;
  const siandienos = ruoskis.filter((e) => e.turejoPrasideti); const [visas, setVisas] = useState(false); const beTikslo = !skola && !b.atsakymai.tikslai?.length; const klausti = beTikslo ? ['tikslai' as Laukas] : patikslink.length > DAUG_NEAISKIU && !visas ? svarbiausiKlausimai(patikslink) : [];
  const pradeti = svarbiausia(eil, siandien); const kolLaukiate = !skola && pradeti?.grupe === 'ruoskis' && !pradeti.turejoPrasideti ? dabar.find((e) => !nebespes(e) && !abejotina(e) && !kliudo(e) && pakopa(e.p) < 2 && (!e.p.tik_jei || e.tiketina)) : undefined;
  const tinka = [...dabar, ...ruoskis]; const negrazinamu = tinka.filter((e) => duodaPinigu(e.p) && !grazinama(e.p) && !e.perDidele && !e.p.tik_jei).length; const ypatingos = tinka.filter((e) => pakopa(e.p) === 0 && !e.perDidele && e.p.tik_jei && e !== pradeti);
  const artimos = niekas || !negrazinamu ? artimiausios(niekas ? eil : eil.filter((e) => !grazinama(e.p) && e.v.tikslasSutampa !== false), papildyk(b.atsakymai), siandien) : [];
  const suSalyga = tinka.filter((e) => salygine(e) && !nebespes(e)).length;
  const sav = b.atsakymai.savivaldybe;
  const zinia = savZinia(sav, b.atsakymai.formos);

  // Su skola: kas tinka jau dabar, ir kas – tik ją sutvarkius.
  const suSkola = skola ? dabar.filter(galimaSuSkola) : []; const uzt = b.atsakymai.uzt_registruotas === true ? g('nepatikrinta').find((e) => e.p.salygos.some((s) => s.laukas === 'uzt_registruotas' && s.reiksme === true)) : undefined;
  // Pirma ta grupė, kurioje yra svarbiausia galimybė.
  const pilnu = (x: Grupe) => (klausti.length ? 0 : pradeti && pradeti.grupe !== x ? 1 : 2);
  const sk = { dabar: <Skyrius key="d" pilnu={pilnu('gali_dabar')} pav={skola ? 'Sutvarkius skolą' : 'Gali dabar'} pirma={pradeti?.p.id} eil={dabar.filter((e) => !suSkola.includes(e))} />, ruoskis: <Skyrius key="r" pilnu={siandienos.length ? 1 : pilnu('ruoskis')} pav="Ruoškitės" paaiskinimas="Paraiškų dar nepriima." pirma={pradeti?.p.id} eil={ruoskis.filter((e) => !e.turejoPrasideti)} />, siandien: <Skyrius key="s" pav="Pasitikrinkite šiandien" paaiskinimas="Priėmimas turėjo prasidėti. Ar tikrai prasidėjo, matysite skelbime." pirma={pradeti?.p.id} eil={siandienos} /> };

  return (
    <div class="rezultatai">
      <header class="rez-virsus">
        <h1 tabIndex={-1}>{skola ? 'Pirma sutvarkykite skolą' : beTikslo ? 'Kam reikia pinigų?' : pradeti ? antraste(pradeti, siandien, ypatingos.length > 0, patikslink.some((e) => pakopa(e.p) === 0)) : patikslink.length ? 'Reikia dar kelių atsakymų' : 'Dabar tinkamų galimybių neradome'}</h1>
        {skola && <p class="ispejimas">Su skola VMI ar „Sodrai“ dauguma skelbėjų paraišką atmeta. Dėl mokėjimo dalimis kreipkitės į VMI ar „Sodrą“.</p>}
        {uzt && <p>Paklauskite savo Užimtumo tarnybos konsultanto: <a href={`#/priemone/${uzt.p.id}`}>{pavadinimas(uzt.p)}</a>. Sąlygų dar nepatikrinome.</p>}
        {beTikslo && <p class="ivadas">Pažymėkite, ir pasakysime, nuo ko pradėti. Kol nežinome, žemiau – viskas, kas galėtų tikti.</p>}
        {klausti.length > 0 && <DarKlausimas laukai={klausti} beAntrastes={beTikslo} />}
        {pradeti && !beTikslo && <p class="ivadas">{skola ? 'Sutvarkius realiausia: ' : pakopa(pradeti.p) > 0 && 'Realiausia: '}<a href={`#/priemone/${pradeti.p.id}`}>{skola || pakopa(pradeti.p) > 0 ? pavadinimas(pradeti.p) : 'Ką daryti pirmą dieną'}</a>. {kodelRealiausia(pradeti, skola).join(' ')}{pradeti.p.tik_jei && <> <b>Tinka tik jei {pradeti.p.tik_jei}.</b></>}</p>}
        {kolLaukiate && !beTikslo && <p>{kolLaukiate.p.tvarka === 'pirma_pirkti' ? 'Kol laukiate, paklauskite, ar grąžintų dalį už pirkinį' : kolLaukiate.aplinkybes.trukstaPinigu ? 'Kol laukiate, pasidomėkite (savų pinigų pritrūktų)' : 'Kol laukiate, jau dabar galite kreiptis'}: <a href={`#/priemone/${kolLaukiate.p.id}`}>{pavadinimas(kolLaukiate.p)}</a>{pakopa(kolLaukiate.p) === 1 && ' (paskola)'}.</p>}
        {ypatingos.map((e) => <p key={e.p.id}>Pinigų grąžinti nereikėtų, bet tinka tik jei {e.p.tik_jei}: <a href={`#/priemone/${e.p.id}`}>{pavadinimas(e.p)}</a>{/\.$/.test(pavadinimas(e.p)) ? '' : '.'}{nederaSu(e, [kolLaukiate, pradeti])}</p>)}
        {tinka.length > 1 && sudetis(tinka, skola, b.atsakymai.tikslai ?? []) && <p>{sudetis(tinka, skola, b.atsakymai.tikslai ?? [])}{suSalyga > 0 && !skola && ` Dar ${suSalyga} – tik su papildoma sąlyga.`}</p>}
        <PokyciuJuosta eil={eil} />
        {zinia && <p class="sav-zinia"><b>{sav} savivaldybė.</b> {savSakinys(zinia)} <a href="#/savivaldybe">{zinia.verslo_programa === 'yra_be_salygu' ? 'Ką žinome ir laiškas savivaldybei' : 'Laiškas savivaldybei'}</a></p>}
        {niekas && <NiekasNetinka eil={eil} artimos={artimos} />}
        {pradeti && !beTikslo && <p><a href={`#/santrauka/${pradeti.p.id}`}>Vieno puslapio santrauka buhalterei</a></p>}
        {__BANDOMIEJI__ && DEMO && <p class="bandomoji-juosta">Čia rodomi bandomieji įrašai, pažymėti DEMO. Tokių paramų nėra – jie tik parodo, kaip veikia patikra.</p>}
        <div class="projektas">
          <SkaiciausLaukas etikete="Kiek iš viso kainuotų tai, ką planuojate?" vienetas="€" max={1e9} teigiamas vietoj="pvz., 10 000" reiksme={b.projektoSuma ?? undefined} keisti={(n) => keisk(() => ({ projektoSuma: n && n > 0 ? n : null }))}
            pagalba="Įrašius parodysime, kiek duotų parama, kiek reikės savų ir kiek teks sumokėti iš anksto." />
        </div>
      </header>

      {suSkola.length > 0 && <Skyrius pav="Gali dabar, ir su skola" pilnu={0} eil={suSkola} />}
      {sk.siandien}{pradeti?.grupe === 'ruoskis' ? <>{sk.ruoskis}{sk.dabar}</> : <>{sk.dabar}{sk.ruoskis}</>}
      {!niekas && !negrazinamu && !klausti.length && !patikslink.some((e) => pakopa(e.p) === 0) && (
        <section class="grupe"><h2>Negrąžinamos paramos šiam tikslui neradome</h2>
          {artimos[0] && artimos[0].kaina < DAR_ARTIMA ? <><p>Artimiausia, kurios grąžinti nereikėtų:</p><ArtimosKortele a={artimos[0]} /></> : <p>Mūsų sąraše jos nėra nei dabar, nei artimiausiu metu. <a href="#/anketa/tikslai">Pabandyti kitą tikslą</a></p>}
        </section>
      )}
      {klausti.length ? <section class="grupe"><h2>Trūksta atsakymo <span class="kiekis">{patikslink.length}</span></h2><p>Dėl {kiek(patikslink.length, 'galimybės', 'galimybių', 'galimybių')} dar negalime pasakyti, ar jums tinka.</p><p><button type="button" class="mygtukas antras" onClick={() => setVisas(true)}>Rodyti visas</button></p></section>
        : <Skyrius pav="Trūksta atsakymo" paaiskinimas="Atsakykite čia pat – rezultatas pasikeis iškart." eil={patikslink} />}
      <Suskleista pav="Kitos galimybės, ne jūsų pirkiniui" eil={[...g('permaza'), ...g('kitam_tikslui')]} paaiskinimas="Pinigai skirti kitam tikslui arba didesniam projektui." />
      <Suskleista pav="Pirma reikia gauti kitą paramą" eil={g('pirma_kita')} paaiskinimas="Šios skirtos tik tiems, kas jau pasinaudojo kita priemone." />
      <Suskleista pav="Laukti – dabar uždaryta" eil={g('laukti')} paaiskinimas="Dalis kvietimų kartojasi. Verta žinoti, kam ruoštis." />
      <Suskleista pav="Nepatikrinta" eil={g('nepatikrinta')} paaiskinimas="Neturime patikrinto oficialaus šaltinio, todėl šių galimybių nerodome kaip atvirų." />
      <Suskleista pav="Netinka" eil={g('netinka')} />
      <p class="nuorodos"><a href="#/deriniai">Ką galima imti kartu</a> <a href="#/pinigai">Kada išleisite, kada grįš pinigai</a> <a href="#/zemelapis">Kas yra jūsų ir kitose savivaldybėse</a></p>
      <SukciuIspejimas trumpas />
    </div>
  );
}

/** Pirmas sakinys – vienas aiškus atsakymas. Skaičiaus nerašome: dotacijų su garantijomis nesudedame. */
export function antraste(e: Eilute, siandien: string, ypatingos: boolean, trukstaAtsakymu: boolean): string {
  const { p, v } = e;
  if (pakopa(p) > 0) return `${trukstaAtsakymu ? 'Ar gausite negrąžinamos paramos, priklauso nuo kelių atsakymų' : ypatingos ? 'Negrąžinama parama – tik ypatingam atvejui' : 'Negrąžinamos paramos dabar neradome'}. ${trukstaAtsakymu ? 'Dabar yra' : 'Yra'} ${{ 1: 'paskolos', 2: 'garantijos', 3: 'nemokama pagalba' }[pakopa(p) as 1 | 2 | 3]}.`;
  if (e.turejoPrasideti) return `Pasitikrinkite šiandien: ${pavadinimas(p)}`;
  if (v.verdiktas !== 'ruoskis') {
    const truksta = e.aplinkybes.trukstaPinigu && e.srautas ? eurai(e.srautas.truksta) : null;
    if (p.tvarka === 'pirma_pirkti') return `Grąžina dalį už pirkinį: ${pavadinimas(p)}`; // antraštė nėra patarimas pirkti: grąžinti gali ir neduoti
    return truksta ? `Pirma suraskite trūkstamus ${truksta}: ${pavadinimas(p)}` : `Dabar galite kreiptis: ${pavadinimas(p)}`;
  }
  return p.terminas.nuo && p.terminas.nuo > siandien ? `Realiausi pinigai atsidaro ${dataZodziais(p.terminas.nuo, dienuSkirtumas(siandien, p.terminas.nuo) > 300)}: ${pavadinimas(p)}` : `Realiausi pinigai dar neatsidarė: ${pavadinimas(p)}`;
}

/** Trumpi sakiniai: žmogus skaito telefone ir skuba. */
export function kodelRealiausia(e: Eilute, skola = false): string[] {
  const r: string[] = [];
  if (e.turejoPrasideti) r.push('Priėmimas turėjo prasidėti.');
  else if (e.v.verdiktas === 'ruoskis') r.push(e.p.terminas.nuo ? 'Liko sulaukti pradžios.' : 'Priėmimo data dar nepaskelbta.');
  if (e.v.verdiktas === 'gali_dabar' && e.p.tvarka === 'pirma_pirkti' && !grazinama(e.p)) {
    r.push('Prieš pirkdami paskambinkite ir paklauskite, ar pirkinys tinka ir ar dar yra pinigų.'); const iki = e.parama && eurai(e.parama.parama);
    if (iki) r.push(e.aplinkybes.trukstaPinigu && e.srautas ? `Jums trūktų ${eurai(e.srautas.truksta)}. Pirkti skolintais pinigais dėl paramos neverta: grąžintų tik iki ${iki}.` : `Grąžintų iki ${iki} iš ${eurai(e.projektas!)}.`);
  }
  const nauja = abejotina(e) || pirmaKarta(e);
  const ne = kliudo(e); if (ne) r.push(`Neatitinkate: „${beTasko(ne)}“. Paklauskite skelbėjo, ar vis tiek galite.`);
  else r.push(nauja ? 'Skirta pradedantiems pirmą kartą: paklauskite, ar dar tinkate.' : skola ? 'Be skolos kitas sąlygas, kurias galime patikrinti, atitiktumėte.' : 'Visas sąlygas, kurias galime patikrinti, atitinkate.');
  if (skirtaBendra(e) >= 2 && !nauja && !ne && e.v.tikslasSutampa === true) r.push('Skirta būtent tokiems kaip jūs.');
  if (duodaPinigu(e.p) && !grazinama(e.p)) r.push('Pinigų grąžinti nereikia.');
  r.push(`Realiai pasiruošite per ${pasiruosimoTekstas(e.pasiruos)}.`); const u = uzteks(e.p); if (u) r.push(u.startsWith('užteks') ? `Pinigų ${u}.` : `${didzioji(u)}.`);
  return r;
}

/** Paslauga, prie kurios šaltinis nemini nei skolų, nei finansinių sunkumų, skolingam nedraudžiama. */
export const galimaSuSkola = (e: Eilute) => e.p.tipas === 'paslauga' && ![...e.p.salygos.map((s) => s.tekstas), ...e.p.rankines_salygos].some((t) => /skol|finansinių sunkum/i.test(t));

/** Dotacijų, paskolų ir paslaugų nesudedame į vieną skaičių. Neskaičiuojame to, ko žmogus greičiausiai negaus: ne tam pirkiniui, nebespės, „tik jei“, didesnio kvietimo dalis. */
export function sudetis(visos: Eilute[], skola: boolean, tikslai: readonly string[]): string {
  const t = visos.filter((e) => !salygine(e) && !nebespes(e) && !neTamTikslui(e.p, tikslai) && !visos.some((x) => x.p.id === e.p.dalis_is));
  const d = (s: Eilute[]) => {
    const n = (f: (e: Eilute) => boolean) => s.filter(f).length; const pask = n((e) => grazinama(e.p)); const pasl = n((e) => e.p.tipas === 'paslauga'); const neg = s.length - pask - pasl;
    return sujungti([neg && `negrąžinama parama (${neg})`, pask && `paskolos ir garantijos (${pask})`, pasl && `nemokama pagalba (${pasl})`].filter(Boolean) as string[]);
  };
  if (!skola) return t.length ? `Jums tinka: ${d(t)}.` : '';
  const jau = t.filter(galimaSuSkola); const po = t.filter((e) => !jau.includes(e));
  return [jau.length && `Jau dabar, ir su skola: ${d(jau)}.`, po.length && `Sutvarkius skolą: ${d(po)}.`].filter(Boolean).join(' ');
}
/** Kai greta siūlome dvi priemones, kurių kartu imti negalima, tai pasakome ten pat. */
export const nederaSu = (e: Eilute, su: (Eilute | null | undefined)[]) => su.flatMap((x) => { const t = x && x !== e ? derinys(x.p, e.p) : null; return t?.isvada === 'negalima' ? [` ${t.tekstas}`] : []; })[0] ?? '';

function NiekasNetinka({ eil, artimos }: { eil: Eilute[]; artimos: Artima[] }) {
  const b = useBukle();
  const kitam = eil.filter((e) => e.grupe === 'kitam_tikslui');
  const pagalba = kitam.filter((e) => e.p.tipas === 'paslauga').slice(0, 2); const kitiPinigai = kitam.filter((e) => e.p.tipas !== 'paslauga').length;
  const artima = artimos[0] && artimos[0].kaina < DAR_ARTIMA ? artimos[0] : null; const kitos = artima ? artimos.slice(1, 3).filter((a) => a.kaina < DAR_ARTIMA) : [];
  return (
    <div class="niekas">
      {artima ? <><h2>Artimiausia jums</h2><ArtimosKortele a={artima} /></>
        : <p>Artimų irgi neradome: likusios skirtos kitoms savivaldybėms, sritims ar kitokio amžiaus žmonėms.</p>}
      {kitos.length > 0 && <><h3>Taip pat netoli</h3><ul class="trumpos">{kitos.map((a) => <li key={a.p.id}><a href={`#/priemone/${a.p.id}`}>{pavadinimas(a.p)}</a> <TipoZyma p={a.p} /><p>{a.truksta.length && a.truksta[0]!.zingsnis.slice(0, 22) === artima!.truksta[0]?.zingsnis.slice(0, 22) && a.truksta.length === 1 ? 'Reikia to paties.' : koTruksta(a)}</p></li>)}</ul></>}
      <h2>Ką daryti toliau</h2>
      <ol class="toliau">
        {artima && <li>{artima.truksta[0]?.zingsnis ?? (artima.uzdaryta ? <>Įsidėkite priminimą: priėmimas dabar uždarytas. <a href="#/terminai">Terminai</a></> : 'Apsvarstykite, ar jums aktualus kitas tikslas.')}</li>}
        {kitiPinigai > 0 && <li>Yra {kiek(kitiPinigai, 'galimybė', 'galimybės', 'galimybių')} kitam tikslui. <a href="#/anketa/tikslai">Pakeisti, kam reikia pinigų</a></li>}
        {pagalba.length > 0 && <li>Pasinaudokite nemokama pagalba: {pagalba.map((e, i) => <>{i > 0 && ', '}<a key={e.p.id} href={`#/priemone/${e.p.id}`}>{e.p.pavadinimas}</a></>)}.</li>}
        <li>Paklauskite savo savivaldybės{b.atsakymai.savivaldybe ? ` (${b.atsakymai.savivaldybe})` : ''}, ar ji turi verslo arba bendruomenių rėmimo programą.{savZinia(b.atsakymai.savivaldybe, b.atsakymai.formos) && <> <a href="#/savivaldybe">Laiškas jau parašytas</a></>}</li>
        <li>Kai pasikeis veiklos trukmė, pajamos ar forma, pasitikrinkite iš naujo – atsakymai lieka išsaugoti.</li>
      </ol>
    </div>
  );
}

/** Kai neaišku tiek daug, sąrašas nieko nepasako: klausiame to, kas išspręstų daugiausia. */
const DAUG_NEAISKIU = 5;
export function svarbiausiKlausimai(eil: Eilute[]): Laukas[] {
  const n = new Map<Laukas, number>(); for (const e of eil) for (const l of e.v.trukstaLauku) n.set(l, (n.get(l) ?? 0) + 1 / e.v.trukstaLauku.length);
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l]) => l);
}
function DarKlausimas({ laukai, beAntrastes }: { laukai: Laukas[]; beAntrastes?: boolean }) {
  const b = useBukle(); const l = laukai[0]!; const k = klausimas(l);
  return (
    <section class="patikslinimas dar-klausimas" aria-label="Klausimas">
      {!beAntrastes && <h2>{k.klausimas}</h2>}
      <Atsakymas key={l} k={k} reiksme={b.atsakymai[l]} etikete={k.klausimas} tikTiksliai={b.atsakymai[l] !== undefined && b.atsakymai[l] !== null} rinktis={(v) => atsakyk(l, v)} zymeti={(v) => atsakyk(l, v)} />
      {laukai.length > 1 && <p>Po to: {laukai.slice(1).map((x) => klausimas(x).klausimas).join(' ')}</p>}
    </section>
  );
}

const koTruksta = (a: Artima) => (a.truksta.length ? a.truksta.map((t) => t.zingsnis).join(' ') : a.uzdaryta ? 'Sąlygas atitinkate, bet priėmimas uždarytas.' : 'Sąlygas atitinkate, bet pinigai skirti kitam tikslui.');

function ArtimosKortele({ a }: { a: Artima }) {
  return (
    <div class="artima" data-id={a.p.id}>
      <h3><a href={`#/priemone/${a.p.id}`}>{pavadinimas(a.p)}</a></h3><Skelbia p={a.p} />
      <p class="zymos"><TipoZyma p={a.p} /><span>{sumosTekstas(a.p)}</span></p>
      <p>Atitinkate {a.atitinka} iš {a.isViso} privalomų sąlygų.</p>
      {a.truksta.length > 0 && <><h4>Ko trūksta</h4><ul>{a.truksta.map((t) => <li key={t.salyga}><b>{t.salyga}.</b> {t.zingsnis}</li>)}</ul></>}
      {a.kitasTikslas && <p>Pinigai skirti kitam tikslui: {sujungti(a.p.tikslai.map((t) => klausimas('tikslai').variantai.find((v) => v.reiksme === t)?.tekstas.toLowerCase() ?? t))}. <a href="#/anketa/tikslai">Keisti tikslą</a></p>}
      {a.uzdaryta && <p>Priėmimas dabar uždarytas. Savivaldybės ir fondai kvietimus dažnai kartoja – pasitikrinkite šaltinyje.</p>}
    </div>
  );
}

function Skyrius({ pav, paaiskinimas, eil, pirma, pilnu = 2 }: { pav: string; paaiskinimas?: string; eil: Eilute[]; pirma?: string; /** Kiek kortelių rodyti pilnai. */ pilnu?: number }) {
  // Pilnos kortelės – tik pirmoms. Kitos negrąžinamos (ir laukiančios atsakymo) – po eilutę, paskolos, garantijos, paslaugos ir per didelės – suskleistos.
  const b = useBukle(); const salutine = (e: Eilute) => !e.v.neaisku.length && (e.perDidele || pakopa(e.p) > 0); const ne = (e: Eilute) => neTamTikslui(e.p, b.atsakymai.tikslai ?? []);
  // Svarbiausia – pirma, stipendija ne tam pirkiniui – tik eilute.
  const pilnos = [...eil.filter((e) => e.p.id === pirma), ...eil.filter((e) => e.p.id !== pirma && !salutine(e) && !ne(e)), ...eil.filter((e) => e.p.id !== pirma && salutine(e))].slice(0, pilnu);
  // Pilnai verta rodyti tik tai, ką žmogus gali daryti: ne kvietimą, kurio nebespės, ne „tik jei“ ir ne būsimą, kurio sumos dar nėra; iš paskolų – daugiausia vieną.
  const verta = pilnos.filter((e, i) => e.p.id === pirma || (!nebespes(e) && !salygine(e) && !(e.grupe === 'ruoskis' && e.dalis.riba === null) && !(i > 0 && salutine(e)))); pilnos.length = 0; pilnos.push(...verta);
  const eilutemis = eil.filter((e) => !pilnos.includes(e) && !salutine(e)); const kitos = eil.filter((e) => !pilnos.includes(e) && salutine(e));
  if (!eil.length) return null;
  return <section class="grupe"><h2>{pav} <span class="kiekis">{eil.length}</span></h2>{paaiskinimas && <p>{paaiskinimas}</p>}{pilnos.map((e) => <Kortele key={e.p.id} e={e} trumpai={e.p.id !== pirma} />)}
    {eilutemis.length > 0 && <div class="vienos">{eilutemis.map((e) => <Viena key={e.p.id} e={e} />)}</div>}
    {kitos.length > 0 && <details class="kitos"><summary>{pilnos.length + eilutemis.length > 0 && 'Dar '}{kiek(kitos.length, 'galimybė', 'galimybės', 'galimybių')}: {[...new Set(kitos.map((e) => (e.p.tipas === 'paslauga' ? 'nemokama pagalba' : pakopa(e.p) === 0 ? 'dideliems projektams' : 'paskolos ir garantijos')))].join(', ')}</summary><ul class="trumpos">{kitos.map((e) => <Trumpa key={e.p.id} e={e} />)}</ul></details>}</section>;
}
/** Viena eilutė: pavadinimas, skelbėjas, suma, data. Paspaudus – visa kortelė. */
function Viena({ e }: { e: Eilute }) {
  const siandien = useSiandien(); const [atverta, setAtverta] = useState(false); const suma = duodaPinigu(e.p) || e.p.suma.max !== null ? (e.parama ? `iki ${eurai(e.parama.parama)}` : e.dalis.neduoda ? NEDUODA : e.p.pagrindas ? 'dalis darbuotojo atlyginimo' : e.dalis.riba === null && e.dalis.gali ? `gali būti iki ${eurai(e.dalis.gali.suma)}` : e.dalis.riba !== null ? `iki ${eurai(e.dalis.riba)}${perMenesi(e.p)}` : 'suma nenurodyta') : 'pinigų neduoda';
  return <details class="viena" onToggle={(x) => setAtverta(x.currentTarget.open)}><summary><b>{pavadinimas(e.p)}</b><span>{e.p.skelbia}. {didzioji(suma)}. {beTasko(terminoTekstas(e.p, e.v, siandien))}.</span></summary>{atverta && <Kortele e={e} trumpai />}</details>;
}
function Suskleista({ pav, paaiskinimas, eil, atverta }: { pav: string; paaiskinimas?: string; eil: Eilute[]; atverta?: boolean }) {
  if (!eil.length) return null;
  return (
    <details class="kitos" open={atverta}>
      <summary>{pav} ({eil.length})</summary>
      {paaiskinimas && <p>{paaiskinimas}</p>}
      <ul class="trumpos">{eil.map((e) => <Trumpa key={e.p.id} e={e} />)}</ul>
    </details>
  );
}

function Trumpa({ e }: { e: Eilute }) {
  const b = useBukle(); const siandien = useSiandien(); const a = papildyk(b.atsakymai);
  return (
    <li>
      <a href={`#/priemone/${e.p.id}`}>{pavadinimas(e.p)}</a> <TipoZyma p={e.p} /><Skelbia p={e.p} />
      {e.grupe === 'netinka'
        ? <ul class="kodel-ne">{e.v.netinkaDel.map((i) => <li key={i.salyga.tekstas}>Netinka, nes reikia: „{beTasko(i.salyga.tekstas)}“. Jūsų atsakymas: {beTasko(atsakymoTekstas(i.salyga.laukas, a, b.nezinau))}.</li>)}</ul>
        : <p>{beTasko(terminoTekstas(e.p, e.v, siandien))}. {nebespes(e) && 'Greičiausiai nebespėsite. '}{e.grupe === 'laukti' && e.v.neaisku.length === 0 && 'Sąlygas atitinkate.'}{e.grupe === 'permaza' && <b>Reikia didesnio projekto: bent {eurai(e.reikiaProjekto!)}.</b>}{e.grupe === 'kitam_tikslui' && (e.dalis.neduoda ? e.dalis.neduoda : e.v.neaisku.length ? 'Kelių atsakymų dar trūksta.' : !e.p.tik_jei && 'Sąlygas atitinkate.')}{salygine(e) && ` Tinka tik jei ${beTasko(e.p.tik_jei!)}.`}{e.grupe === 'pirma_kita' && ` Tik jei jau gavote: ${beTasko(PRIEMONES.find((x) => x.id === e.p.reikia_pirma)?.pavadinimas ?? 'kitą paramą')}.`}</p>}
    </li>
  );
}

/** Pilnai – tik svarbiausia galimybė; kitose sąlygų sąrašas suskleistas, kad telefone tektų mažiau slinkti. */
function Kortele({ e, trumpai }: { e: Eilute; trumpai: boolean }) {
  const b = useBukle(); const siandien = useSiandien();
  const { p, v } = e;
  // Pageidavimų tekstai dažnai aprašo išimtis („ilgiau veikiantiems tinka tik…“), varnelė prie jų klaidintų.
  const tenkina = v.isvados.filter((i) => i.rezultatas === 'TAIP' && i.salyga.jei_ne === 'netinka' && !(pirmaKarta(e) && PIRMA_KARTA.test(i.salyga.tekstas)));
  const itraukta = b.planas.includes(p.id);
  return (
    <article class="kortele" data-id={p.id} data-verdiktas={v.verdiktas}>
      <div class="k-antspaudas"><Antspaudas v={v.verdiktas} e={e} /></div>
      <div class="k-turinys">
        <h3><a href={`#/priemone/${p.id}`}>{pavadinimas(p)}</a></h3><Skelbia p={p} />
        <p class="zymos">{__BANDOMIEJI__ && p.demo && <DemoZyma />}<TipoZyma p={p} /><span>{terminoTekstas(p, v, siandien)}</span></p>
        {p.tik_jei && <p class="pastaba">Tinka tik jei {p.tik_jei}.</p>}
        {e.turejoPrasideti ? <Turejo e={e} /> : v.laikas && <p class="pastaba">{v.laikas}</p>}
        {nebespesTekstas(e) && <p class="pastaba"><b>{nebespesTekstas(e)}</b></p>}
        {pradekiteSiandien(e) && <p class="pastaba">{pradekiteSiandien(e)}</p>}
        {kliudo(e) && <p class="pastaba">Neatitinkate: „{beTasko(kliudo(e)!)}“. Paklauskite skelbėjo, ar vis tiek galite.</p>}
        {v.neaisku.length > 0 && <Patikslinimas e={e} />}
        <Skaiciai e={e} />
        {b.atsakymai.skolos === true && v.verdiktas === 'gali_dabar' && !p.salygos.some((x) => x.laukas === 'skolos') && <p class="pastaba">Ar skola leidžiama, pasitikslinkite.</p>}
        <div class="k-dvi"><div>
        {!trumpai && tenkina.length > 0 && <Tenkina eil={tenkina} />}
        {pirmaKarta(e) && <p class="pastaba">Skirta tik pradedantiems pirmą kartą. Jau dirbate, todėl paklauskite skelbėjo, ar dar tinkate.</p>}
        {v.ispejimai.length > 0 && <ul class="saukteliai" aria-label="Įspėjimai">{v.ispejimai.map((i) => <li key={i.salyga.tekstas}>{i.salyga.tekstas}</li>)}</ul>}
        </div><div>
        {!trumpai && <Nezinom p={p} />}
        {pirmasZingsnis(p) && <p class="pirmas"><b>Pirmas žingsnis.</b> {pirmasZingsnis(p)}</p>}
        {(p.rankines_salygos.length > 0 || p.pirma_diena.length > 1 || trumpai) && (
          <details>
            <summary>{trumpai ? 'Kodėl tinka ir ką pasitikrinti' : 'Ko pasitikrinti pačiam ir visa pirma diena'}</summary>
            {trumpai && <><p>{v.neaisku.length ? `Atitinkate ${tenkina.length} iš ${tenkina.length + v.neaisku.length} privalomų sąlygų.` : 'Atitinkate visas sąlygas, kurias galime patikrinti.'}</p>{tenkina.length > 0 && <Tenkina eil={tenkina} />}<Nezinom p={p} /></>}
            {p.rankines_salygos.length > 0 && <><h4>Pasitikrinkite patys</h4><ul>{p.rankines_salygos.map((r) => <li key={r}>{r}</li>)}</ul></>}
            <h4>Pirma diena</h4><ol>{pirmaDiena(p).map((r) => <li key={r}>{r}</li>)}</ol>
          </details>
        )}
        </div></div>
        <Saltinis p={p} siandien={siandien} />
        <p class="mygtukai"><a class="mygtukas" href={`#/priemone/${p.id}`}>Skaičiuoti</a>
          <button type="button" class="mygtukas antras" aria-pressed={itraukta} onClick={() => perjunk('planas', p.id)}>{itraukta ? 'Plane ✓' : 'Į mano planą'}</button></p>
      </div>
    </article>
  );
}

const Tenkina = ({ eil }: { eil: Eilute['v']['isvados'] }) => <ul class="varneles" aria-label="Kodėl tinka">{eil.map((i) => <li key={i.salyga.tekstas}>{i.salyga.tekstas}{i.pastaba && <small>{i.pastaba}</small>}</li>)}</ul>;

/** Ko nežinome – visada matoma, bet viena pastraipa. */
export function Nezinom({ p }: { p: Eilute['p'] }) {
  if (p.patikimumas !== 'dalinai' && !p.ko_nezinom.length) return null;
  return <p class="nezinom"><b>{p.patikimumas === 'dalinai' ? 'Patikrinta tik iš dalies.' : 'Ko dar nežinome.'}</b> {p.ko_nezinom.map((x) => `${beTasko(x)}.`).join(' ')}</p>;
}

/** Pradžia jau atėjo, bet ar kvietimas tikrai paskelbtas, žino tik šaltinis. */
export function Turejo({ e }: { e: Eilute }) {
  const s = e.p.saltiniai.find((x) => x.oficialus);
  return <div class="ispejimas"><p><strong>{e.v.laikas}</strong>{e.v.likoDienu !== null && ` Iki termino ${kiek(e.v.likoDienu, 'liko diena', 'liko dienos', 'liko dienų').replace(/^(\d+) (liko) (.+)$/, '$2 $1 $3')}.`}</p>{s && <p><a class="mygtukas" href={s.url} target="_blank" rel="noreferrer noopener">Atidaryti skelbimą</a></p>}</div>;
}

function daliesTekstas({ p, dalis: d }: Eilute): string {
  return p.pagrindas ? 'nuo atlyginimo, ne nuo projekto' : p.fiksuota ? 'fiksuota suma' : d.iki === null ? (p.pakopos || p.dalys ? null : p.intensyvumas.tekstas) ?? 'šaltinyje nenurodyta' : d.nuo ? `${d.nuo}–${d.iki} %` : `iki ${d.iki} %`;
}

export function Skaiciai({ e }: { e: Eilute }) {
  const { p, parama, srautas, maziausiai: m } = e; const b = useBukle(); const pirma = p.reikia_pirma ? null : kasPirma(p); const kitam = e.v.tikslasSutampa === false;
  const paskola = p.tipas === 'paskola';
  return (
    <>
      <dl class="skaiciai">
        {parama ? <>
          <div><dt>{paskola ? 'Paskola iki' : 'Duotų iki'}</dt><dd><mark>{euruTarpas((m ?? parama).parama, parama.parama)}</mark></dd></div>
          <div><dt>Jūsų dalis</dt><dd>{euruTarpas(parama.savi, (m ?? parama).savi)}</dd></div>
          <div><dt>Sumokėti iš anksto</dt><dd class={e.aplinkybes.trukstaPinigu ? 'blogai' : ''}>{eurai(srautas!.isAnksto)}</dd></div>
        </> : <>
          <div><dt>Suma</dt><dd class={grazinama(p) || (p.suma.tekstas?.length ?? 0) > 24 ? 'paprasta' : ''}>{duodaPinigu(p) || p.suma.max !== null ? sumosTekstas(p, e.dalis) : 'pinigų neduoda'}</dd></div>
          {duodaPinigu(p) && !e.dalis.neduoda && <div><dt>{paskola ? 'Dengia' : 'Paramos dalis'}</dt><dd class={daliesTekstas(e).length > 24 ? 'paprasta' : ''}>{daliesTekstas(e)}</dd></div>}
        </>}
        {p.tipas !== 'paslauga' && <div><dt>Pasiruošite per</dt><dd>{pasiruosimoTekstas(e.pasiruos)}</dd></div>}
      </dl>
      {e.dalis.neduoda && <p class="pastaba">{e.dalis.neduoda}</p>}
      <GalButiDaugiau p={p} gali={e.gali} />
      {biudzetoTekstas(p) && <p class="biudzetas"><b>{biudzetoTekstas(p)}.</b></p>}
      {konkurencija(p) && <p>Konkurencija: {konkurencija(p)}.</p>}
      {pirma && <p class={`eiga-eilute kp-${pirma.kas}`}><b>{pirma.antraste}.</b> {p.saskaita?.men ? `Sąskaita – ne senesnė kaip ${kiek(p.saskaita.men, 'mėnesio', 'mėnesių', 'mėnesių')}.` : p.saskaita?.pastaba ?? pirma.tekstas}</p>}
      {m && <p>Tiksli suma priklauso nuo to, kam leisite: {beTasko(p.intensyvumas.tekstas ?? '')}.</p>}
      {!parama && !p.pagrindas && p.avansas === 0 && p.tvarka !== 'pirma_pirkti' && !kitam && !e.dalis.neduoda && duodaPinigu(p) && <p class="pastaba">Pinigai grąžinami tik po išlaidų: iš anksto sumokėti teks {b.projektoSuma ? <>visą projekto sumą – {eurai(b.projektoSuma)}</> : 'patiems viską'}.</p>}
      {kitam && !parama && duodaPinigu(p) && <p class="pastaba">Šiai priemonei reikia atskiro projekto.</p>}
      {p.fiksuota && <p>Tai fiksuota išmoka, o ne dalis nuo išlaidų.</p>}
      {b.projektoSuma && !p.pagrindas && !parama && !kitam && !e.dalis.neduoda && !p.fiksuota && !e.reikiaProjekto && p.intensyvumas.tekstas === null && duodaPinigu(p) && <p class="pastaba">Kiek duotų jūsų projektui, pasakyti negalime: paramos dalis šaltinyje nenurodyta.</p>}
      {e.perDidele && !parama && <p class="pastaba">Ši galimybė skirta gerokai didesniems projektams, nei įprasta jūsų pajamų dydžio verslui.</p>}
      {e.reikiaProjekto && <p class="pastaba"><b>Reikia didesnio projekto: bent {eurai(e.reikiaProjekto)}.</b> Mažiausia galima suma – {eurai(p.suma.min!)}.</p>}
      {e.aplinkybes.trukstaPinigu && <p class="klaida">Savų pinigų neužteks: laukiant išmokos trūks apie {eurai(srautas!.truksta)}.</p>}
    </>
  );
}

function Patikslinimas({ e }: { e: Eilute }) {
  const b = useBukle();
  const [nezino, setNezino] = useState(false);
  const l = e.v.trukstaLauku[0]!;
  const k = klausimas(l); const reiksme = b.atsakymai[l];
  const kitos = e.v.trukstaLauku.length - 1;
  const intervalas = reiksme !== undefined && reiksme !== null;
  const reikia = e.v.neaisku.find((i) => (i.salyga.laukas === 'regionas' ? 'savivaldybe' : i.salyga.laukas) === l)!.salyga.tekstas;
  return (
    <div class="patikslinimas">
      <h4>{k.klausimas}</h4>
      <p>Reikalavimas: {reikia}.{intervalas && ` Jūsų atsakymas (${atsakymoTekstas(l, b.atsakymai)}) apima ribą, todėl reikia tikslesnio.`}{kitos > 0 && ` Po šio liks ${kiek(kitos, 'klausimas', 'klausimai', 'klausimų')}.`}</p>
      <Atsakymas key={l} k={k} reiksme={reiksme} etikete={k.klausimas} tikTiksliai={intervalas} rinktis={(v) => atsakyk(l, v)} zymeti={(v) => atsakyk(l, v)} />
      {!intervalas && <button type="button" class="nuoroda" onClick={() => { atsakyk(l, null); setNezino(true); }}>Nežinau</button>}
      {nezino && <p role="status">Gerai. Kol nežinote, šios galimybės nežymime kaip tinkamos. {k.kodel}</p>}
    </div>
  );
}
