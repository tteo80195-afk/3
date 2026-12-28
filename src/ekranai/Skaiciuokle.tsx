import type { Priemone } from '../tipai';
import { keisk, useBukle } from '../saugykla';
import { atsargiai, eurai } from '../variklis/formatai';
import { ismokamaIskart, piniguSrautas, skaiciuokParama, SRAUTO_PRIELAIDOS } from '../variklis/pinigai';
import { atsakymoTekstas } from '../variklis/klausimai';
import { menesiu } from '../variklis/datos';
import { SkaiciausLaukas } from '../ui/bendri';
import { SrautoGrafikas } from '../ui/SrautoGrafikas';

export function Skaiciuokle({ p }: { p: Priemone }) {
  const b = useBukle();
  const mano = b.skaiciuokles[p.id] ?? {};
  const set = (k: string) => (n: number | undefined) => keisk((s) => {
    const x = { ...s.skaiciuokles[p.id] }; if (n === undefined) delete x[k]; else x[k] = n;
    return { skaiciuokles: { ...s.skaiciuokles, [p.id]: x } };
  });
  const projektas = b.projektoSuma ?? 0;
  const procentai = mano.procentai ?? p.intensyvumas.max;
  const riba = mano.riba ?? p.suma.max;
  const savi = mano.savi ?? atsargiai(b.atsakymai.nuosavos_lesos);
  const avansas = mano.avansas ?? (ismokamaIskart(p) ? 100 : 0);
  const laikas = { ...SRAUTO_PRIELAIDOS, ...Object.fromEntries(Object.entries(mano).filter(([k]) => k in SRAUTO_PRIELAIDOS)) } as typeof SRAUTO_PRIELAIDOS;
  const r = skaiciuokParama(projektas, procentai, riba);
  const s = r ? piniguSrautas({ projektas, parama: r.parama, savi: savi ?? 0, avansas, ...laikas }) : null;
  const paskola = p.tipas === 'paskola'; const zodis = paskola ? 'paskola' : 'parama';

  return (
    <div class="skaiciuokle">
      <div class="sk-laukai">
        <SkaiciausLaukas etikete="Viso projekto kaina" vienetas="€" max={1e9} vietoj="pvz., 10 000" reiksme={b.projektoSuma ?? undefined} keisti={(n) => keisk(() => ({ projektoSuma: n && n > 0 ? n : null }))} />
        <SkaiciausLaukas etikete="Kiek savų pinigų turite" vienetas="€" max={1e9} vietoj="0" reiksme={savi} keisti={set('savi')}
          pagalba={mano.savi === undefined && typeof b.atsakymai.nuosavos_lesos === 'object' && b.atsakymai.nuosavos_lesos ? `Anketoje nurodėte ${atsakymoTekstas('nuosavos_lesos', b.atsakymai)}. Skaičiuojame nuo mažesnės sumos.` : undefined} />
        <SkaiciausLaukas etikete={paskola ? 'Kokią dalį dengia paskola' : 'Paramos dalis'} vienetas="%" max={100} reiksme={procentai ?? undefined} keisti={set('procentai')}
          pagalba={p.intensyvumas.max === null ? 'Šaltinyje nenurodyta. Įrašykite tik jei sužinojote iš skelbėjo.' : mano.procentai !== undefined && mano.procentai !== p.intensyvumas.max ? `Šaltinyje: ${p.intensyvumas.max} %` : p.intensyvumas.tekstas ?? undefined} />
        <details>
          <summary>Laikas ir avansas (mūsų prielaidos)</summary>
          <p>Šių skaičių šaltinyje neturime. Tikslius raskite kvietimo apraše arba paklauskite skelbėjo.</p>
          <SkaiciausLaukas etikete="Laukiate sprendimo" vienetas="mėn." max={36} reiksme={laikas.sprendimasMen} keisti={set('sprendimasMen')} />
          <SkaiciausLaukas etikete="Perkate ir atliekate darbus" vienetas="mėn." max={36} reiksme={laikas.darbaiMen} keisti={set('darbaiMen')} />
          <SkaiciausLaukas etikete="Laukiate išmokos po ataskaitos" vienetas="mėn." max={36} reiksme={laikas.ismokaMen} keisti={set('ismokaMen')} />
          <SkaiciausLaukas etikete="Kiek išmokama iš karto" vienetas="%" max={100} reiksme={avansas} keisti={set('avansas')} />
        </details>
        {Object.keys(mano).length > 0 && <button type="button" class="nuoroda" onClick={() => keisk((x) => { const k = { ...x.skaiciuokles }; delete k[p.id]; return { skaiciuokles: k }; })}>Atstatyti pradines reikšmes</button>}
      </div>
      <div class="sk-rezultatas">
        {!projektas ? <p>Įrašykite projekto kainą – parodysime, kiek duotų {zodis}, kiek reikės savų ir kada pinigai grįš.</p>
          : !r || !s ? <p class="pastaba">Paramos dalis šaltinyje nenurodyta, todėl skaičiaus nerodome. Paklauskite skelbėjo ir įrašykite procentus.</p>
            : (
              <>
                <dl class="skaiciai">
                  <div><dt>{paskola ? 'Paskola' : 'Duotų iki'}</dt><dd><mark>{eurai(r.parama)}</mark></dd></div>
                  <div><dt>Jūsų dalis</dt><dd>{eurai(r.savi)}</dd></div>
                  <div><dt>Sumokėti iš anksto</dt><dd>{eurai(s.isAnksto)}</dd></div>
                  <div><dt>{paskola ? 'Pinigai jūsų sąskaitoje' : 'Pinigai grįš'}</dt><dd>po {menesiuKilm(s.grizimoMen)}</dd></div>
                </dl>
                {r.apribota && <p>Pritaikyta didžiausia suma – {eurai(riba!)}. Brangesniam projektui ši {zodis} nebedidėja.</p>}
                {p.suma.min !== null && r.parama < p.suma.min && <p class="pastaba">Mažiausia galima suma – {eurai(p.suma.min)}. Tokiam projektui ši galimybė netiks.</p>}
                {paskola && <p class="pastaba">Šiuos pinigus reikės grąžinti su palūkanomis.</p>}
                {savi === undefined ? <p class="pastaba">Nenurodėte, kiek turite savų pinigų, todėl skaičiuojame nuo nulio.</p>
                  : s.truksta > 0 ? <p class="ispejimas"><strong>Pinigų pritrūks {s.trukstaNuoMen} mėnesį: trūks {eurai(s.truksta)}.</strong> Prieš teikdami paraišką nuspręskite, iš kur juos gausite: sumažinkite projektą, susitarkite su tiekėju mokėti dalimis arba pasitarkite su banku.</p>
                    : <p class="gerai">Savų pinigų užtenka visam laikotarpiui.</p>}
                <SrautoGrafikas s={s} />
              </>
            )}
      </div>
    </div>
  );
}
/** po 1 mėnesio, po 8 mėnesių, po 21 mėnesio */
const menesiuKilm = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? `${n} mėnesio` : `${menesiu(n).split(' ')[0]} mėnesių`);
