import type { Priemone } from '../tipai';
import { keisk, useBukle, useSiandien } from '../saugykla';
import { atsargiai, beTasko, eurai, euruTarpas } from '../variklis/formatai';
import { busimasProfilis } from '../variklis/vertink';
import { NEDUODA, skaiciuokPriemone, tiksloDalis } from '../variklis/pinigai';
import { atsakymoTekstas, papildyk } from '../variklis/klausimai';
import { menesiu } from '../variklis/datos';
import { SkaiciausLaukas } from '../ui/bendri';
import { GalButiDaugiau } from '../ui/GalButiDaugiau';
import { SrautoGrafikas } from '../ui/SrautoGrafikas';

/** `atskiras` – priemonė ne tam, ką žmogus planuoja pirkti: bendra projekto kaina jai netinka. */
export function Skaiciuokle({ p, atskiras }: { p: Priemone; atskiras: boolean }) {
  const b = useBukle(); const siandien = useSiandien();
  const mano = b.skaiciuokles[p.id] ?? {};
  const set = (k: string) => (n: number | undefined) => keisk((s) => {
    const x = { ...s.skaiciuokles[p.id] }; if (n === undefined) delete x[k]; else x[k] = n;
    return { skaiciuokles: { ...s.skaiciuokles, [p.id]: x } };
  });
  const projektas = (atskiras ? mano.projektas : b.projektoSuma) ?? 0;
  const tikslai = b.atsakymai.tikslai ?? []; const profilis = busimasProfilis(papildyk(b.atsakymai), p, siandien).profilis; const dalis = tiksloDalis(p, tikslai, { profilis, projektas, mano });
  const { procentai, riba, savi, avansas, maziausiai: m, gali, laikas, parama: r, srautas: s } = skaiciuokPriemone(p, projektas, atsargiai(b.atsakymai.nuosavos_lesos), mano, tikslai, profilis);
  const paskola = p.tipas === 'paskola'; const pirk = p.tvarka === 'pirma_pirkti'; const zodis = paskola ? 'paskola' : 'parama';

  return (
    <div class="skaiciuokle">
      <div class="sk-laukai">
        <SkaiciausLaukas etikete="Viso projekto kaina" vienetas="€" max={1e9} vietoj="pvz., 10 000" reiksme={projektas || undefined} keisti={atskiras ? (n) => set('projektas')(n && n > 0 ? n : undefined) : (n) => keisk(() => ({ projektoSuma: n && n > 0 ? n : null }))}
          pagalba={atskiras ? 'Jūsų planuojamam pirkiniui ši priemonė neskirta. Įrašykite atskiro projekto kainą.' : undefined} />
        <SkaiciausLaukas etikete="Savų pinigų turite" vienetas="€" max={1e9} vietoj="0" reiksme={savi} keisti={set('savi')}
          pagalba={mano.savi === undefined && typeof b.atsakymai.nuosavos_lesos === 'object' && b.atsakymai.nuosavos_lesos ? `Anketoje nurodėte ${atsakymoTekstas('nuosavos_lesos', b.atsakymai)}. Skaičiuojame nuo mažesnės sumos.` : undefined} />
        <SkaiciausLaukas etikete={paskola ? 'Kokią dalį dengia paskola' : 'Paramos dalis'} vienetas="%" max={100} reiksme={procentai ?? undefined} keisti={set('procentai')}
          pagalba={p.fiksuota ? 'Tai fiksuota išmoka, o ne dalis nuo išlaidų.' : dalis.neduoda ? 'Šiam tikslui jūsų atveju neduoda: žiūrėkite sąlygas.' : dalis.iki === null ? 'Jūsų tikslui šaltinyje nenurodyta. Įrašykite tik jei sužinojote iš skelbėjo.' : mano.procentai !== undefined && mano.procentai !== dalis.iki ? `Šaltinyje: ${dalis.iki} %` : p.pakopos ? 'Pagal jūsų tikslą ir atsakymus.' : p.intensyvumas.tekstas ?? undefined} />
        <details>
          <summary>Laikas ir avansas (mūsų prielaidos)</summary>
          <p>{p.avansas !== undefined ? `Pagal šaltinį iš karto išmokama ${p.avansas} %. Laikas – mūsų prielaida.` : 'Šių skaičių šaltinyje neturime.'} Tikslius raskite kvietimo apraše arba paklauskite skelbėjo.</p>
          <SkaiciausLaukas etikete="Laukiate sprendimo" vienetas="mėn." max={36} reiksme={laikas.sprendimasMen} keisti={set('sprendimasMen')} />
          <SkaiciausLaukas etikete="Perkate ir atliekate darbus" vienetas="mėn." max={36} reiksme={laikas.darbaiMen} keisti={set('darbaiMen')} />
          <SkaiciausLaukas etikete={pirk ? 'Laukiate išmokos po sprendimo' : 'Laukiate išmokos po ataskaitos'} vienetas="mėn." max={36} reiksme={laikas.ismokaMen} keisti={set('ismokaMen')} />
          {!pirk && <SkaiciausLaukas etikete="Kiek išmokama iš karto" vienetas="%" max={100} reiksme={avansas} keisti={set('avansas')} />}
        </details>
        {Object.keys(mano).length > 0 && <button type="button" class="nuoroda" onClick={() => keisk((x) => { const k = { ...x.skaiciuokles }; delete k[p.id]; return { skaiciuokles: k }; })}>Atstatyti pradines reikšmes</button>}
      </div>
      <div class="sk-rezultatas">
        {!projektas ? <p>Įrašykite projekto kainą – parodysime, kiek duotų {zodis}, kiek reikės savų ir kada pinigai grįš.</p>
          : !r || !s ? <p class="pastaba">{p.fiksuota ? `Išmoka fiksuota: ${p.suma.tekstas ?? 'suma nurodyta šaltinyje'}. Nuo projekto kainos ji nepriklauso.` : dalis.neduoda ? `Pagal jūsų atsakymus ${NEDUODA}. Iš šios programos galite gauti: ${beTasko(p.suma.tekstas ?? 'žiūrėkite skelbimą')}.` : 'Paramos dalis jūsų tikslui šaltinyje nenurodyta, todėl skaičiaus nerodome. Paklauskite skelbėjo ir įrašykite procentus.'}</p>
            : (
              <>
                <dl class="skaiciai">
                  <div><dt>{paskola ? 'Paskola' : 'Duotų iki'}</dt><dd><mark>{euruTarpas((m ?? r).parama, r.parama)}</mark></dd></div>
                  <div><dt>Jūsų dalis</dt><dd>{euruTarpas(r.savi, (m ?? r).savi)}</dd></div>
                  <div><dt>Sumokėti iš anksto</dt><dd>{eurai(s.isAnksto)}</dd></div>
                  <div><dt>{paskola ? 'Pinigai jūsų sąskaitoje' : 'Pinigai grįš'}</dt><dd>po {menesiuKilm(s.grizimoMen)}{pirk && <small>nuo pirkimo</small>}</dd></div>
                </dl>
                {m && <p>Dalis priklauso nuo to, kam leisite: nuo {dalis.nuo} iki {dalis.iki} %.</p>}
                <GalButiDaugiau p={p} gali={gali} />
                {r.apribota && !gali && <p>Daugiau nei {eurai(riba!)} neduotų.</p>}
                {p.suma.min !== null && r.parama < p.suma.min && <p class="pastaba">Mažiausia galima suma – {eurai(p.suma.min)}. Tokiam projektui ši galimybė netiks.</p>}
                {pirk && <p class="pastaba">Prašymą atmetus, {eurai(projektas)} liktų jūsų išlaida.</p>}
                {paskola && <p class="pastaba">Šiuos pinigus reikės grąžinti su palūkanomis.</p>}
                {savi === undefined ? <p class="pastaba">Nenurodėte, kiek turite savų pinigų, todėl skaičiuojame nuo nulio.</p>
                  : s.truksta > 0 ? <p class="ispejimas"><strong>Pinigų pritrūks {s.trukstaNuoMen}-ą mėnesį: trūks {eurai(s.truksta)}.</strong> <a href="#/pinigai">Kaip pergyventi iki išmokos</a></p>
                    : <p class="gerai">Savų pinigų užtenka visam laikotarpiui.</p>}
                <details><summary>Pinigai kiekvieną mėnesį</summary><SrautoGrafikas s={s} /></details>
              </>
            )}
      </div>
    </div>
  );
}
/** po 1 mėnesio, po 8 mėnesių, po 21 mėnesio */
const menesiuKilm = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? `${n} mėnesio` : `${menesiu(n).split(' ')[0]} mėnesių`);
