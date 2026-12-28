# Duomenų schema (v1)

Vienintelis tiesos šaltinis: `DUOMENYS/priemones.json` šakoje `uzduotys`. Jį keičia tik projekto vadovas.
Code jo netaiso ranka, o pasiima: `git fetch origin && git show origin/uzduotys:DUOMENYS/priemones.json > <programos duomenų vieta>`.

## Priemonė

| Laukas | Reikšmė |
|---|---|
| `id` | pastovus trumpas kodas |
| `pavadinimas`, `skelbia` | kaip oficialiame šaltinyje |
| `tipas` | `dotacija`, `subsidija`, `paskola`, `garantija`, `investicija`, `ismoka`, `paslauga` (pinigų neduoda) |
| `statusas` | `atviras` (priimama dabar), `patvirtintas` (datos paskelbtos ar nustatytos tvarkoje, priėmimas dar neprasidėjo; nuo `nuo` dienos tampa atviras), `nuolatinis`, `planuojamas` (datos preliminarios arba nežinomos), `uzdarytas`, `sustabdytas` |
| `suma` | `{min, max, tekstas}` eurais; `null` = šaltinyje nenurodyta |
| `intensyvumas` | `{max, tekstas}`; `max` procentais; `null` = nenurodyta |
| `terminas` | `{nuo, iki, tekstas}`; datos `YYYY-MM-DD` arba `null` |
| `tikslai` | kam galima naudoti pinigus (reikšmės žemiau) |
| `salygos` | mašininės sąlygos (žemiau) |
| `rankines_salygos` | sakiniai, kurių variklis patikrinti negali; rodomi kaip „pasitikrink pats“ |
| `pirma_diena` | 1–5 konkretūs žingsniai |
| `atmetimo_rizika` | dėl ko šitą priemonę realiausiai prarastum |
| `saltiniai` | `[{pavadinimas, url, oficialus}]`. `oficialus: true` – valstybės, savivaldybės ar ES institucija, jos įstaiga arba vietos veiklos grupė. Jei institucija ne pati skelbia priemonę, tai parašyta `ko_nezinom` |
| `patikrinta` | data, kada vadovas pats atidarė šaltinį |
| `patikimumas` | `patvirtinta` (sąlygos perskaitytos oficialiame šaltinyje) arba `dalinai` (dalis laukų nepatikrinta; `ko_nezinom` sako kurie) |
| `ko_nezinom` | sąrašas; rodomas vartotojui, neslepiamas |

### Nebūtini laukai (nuo 14:00)

| Laukas | Reikšmė |
|---|---|
| `kontaktai` | tekstas: el. paštas ir telefonas |
| `dokumentai` | sąrašas tekstų |
| `avansas` | procentai, išmokami prieš išlaidas; `0` = grąžinama tik už jau sumokėtas išlaidas; lauko nėra = nežinoma |
| `trukmes` | `{sprendimas_men, ismokejimas_men}`, kiekvienas gali būti `null` |
| `pagrindas` | `"atlyginimas"` – parama skaičiuojama nuo darbuotojo atlyginimo, ne nuo projekto kainos. Sumos iš projekto neskaičiuoti, rodyti `suma.tekstas` |
| `dalys`, `saskaita`, `fiksuota`, `tik_jei`, `tiketina`, `irodymai` | Code sesijos laukai (aprašas `src/tipai.ts`), nuo 4 rato yra ir vadovo faile. Vienam įrašui – arba `dalys`, arba `pakopos` |
| `pakopos` | skirtingi procentai skirtingiems pirkiniams: `[{tikslai, procentai, riba, tekstas, vienetas_nuo?, salygos?}]`. `vienetas_nuo` – mažiausia vieno daikto kaina be PVM. Tinka tik pakopos, kurių `salygos` nėra NE. Jei tikslui visos pakopos NE, tam tikslui priemonė pinigų neduoda. Turi pirmenybę prieš `suma.max` ir `intensyvumas.max` |
| `tvarka` | `pirma_pirkti` (pinigai grąžinami tik už jau patirtas išlaidas) arba `pirma_teikti` (pirkus ar įdarbinus anksčiau, parama prarandama). Jei lauko nėra, šaltinyje nerasta: rodyti „pasitikslinkite“ |
| `konkurencija` | tekstas su tikrais skaičiais, pvz. „2026 m. gautos 568 paraiškos“ |

## Sąlyga

`{"laukas": "formos", "op": "bent_viena", "reiksme": ["mb","uab"], "jei_ne": "netinka", "tekstas": "Tik juridiniams asmenims"}`

- `op`: `bent_viena` (masyvų sankirta), `yra` (reikšmė sąraše), `lygu`, `ne_maziau`, `ne_daugiau`
- `jei_ne`: `netinka` (kieta) arba `ispeja` (minkšta, neatmeta)
- Rezultatas trireikšmis: TAIP / NE / NEŽINOMA. Jei profilyje laukas `null` arba neatsakytas, rezultatas NEŽINOMA. **Niekada netylėti ir nelaikyti „tinka“.**

## Verdiktas

1. Bent viena kieta NE → `netinka` (rodyti visas NE priežastis, ne tik pirmą)
2. Kitaip bent viena kieta NEŽINOMA → `patikslink` (rodyti, kurio atsakymo trūksta)
3. Kitaip pagal statusą ir terminą šiandien: `atviras`/`nuolatinis` ir terminas nepraėjęs → `gali_dabar`; `planuojamas` arba `nuo` ateityje → `ruoskis`; `patvirtintas` nuo `nuo` iki `iki` → `gali_dabar`; `uzdarytas`, `sustabdytas` ar praėjęs terminas → `laukti`
4. Jei `tikslai` nesikerta su vartotojo tikslais, priemonė ne atmetama, o rodoma atskirai („tinka tau, bet ne šiam tikslui“).

`atviras` su praėjusiu `terminas.iki` visada tampa `laukti`, kad pasenę duomenys nemeluotų.

5. Jei `terminas.nuo` ateityje, `veiklos_men` skaičiuojamas kvietimo pradžios dienai, o ne šiandienai.

## Profilis

| Laukas | Tipas |
|---|---|
| `formos` | masyvas: `gyventojas`, `individuali_veikla`, `verslo_liudijimas`, `mb`, `uab`, `ii`, `kooperatyvas`, `asociacija`, `bendruomene`, `vsi`, `ukininkas` |
| `veiklos_men` | mėnesiai nuo įregistravimo; 0 = dar nepradėta |
| `darbuotojai` | skaičius |
| `apyvarta` | € per paskutinius metus |
| `savivaldybe` | oficialus pavadinimas, pvz. `Kauno m.`, `Šiaulių r.` |
| `regionas` | išvedamas: Vilniaus apskritis → `sostines`, kita → `vvl` |
| `kaimo_vietove` | taip / ne |
| `amzius` | asmens metai |
| `uzt_registruotas` | registruotas Užimtumo tarnyboje |
| `sektorius` | `statyba`, `gamyba`, `paslaugos`, `prekyba`, `it`, `zemes_ukis`, `maistas`, `turizmas`, `kultura`, `socialine`, `sveikata`, `gynyba`, `transportas`, `kita` |
| `tikslai` | masyvas: `steigimas`, `iranga`, `skaitmeninimas`, `di`, `mtep`, `eksportas`, `idarbinimas`, `mokymai`, `energetika`, `patalpos`, `apyvartines`, `intelektine_nuosavybe`, `rinkodara`, `bendruomenes_veikla`, `ukio_modernizavimas`, `transportas` |
| `skolos` | skola VMI ar Sodrai |
| `de_minimis_3m` | € gauta per 3 metus |
| `nuosavos_lesos` | € kiek gali įdėti pats |

## `savivaldybes.json`

Visos 60 savivaldybių. `verslo_programa`: `yra` (sąlygos `priemones.json`), `yra_be_salygu` (programa yra, bet oficialių sąlygų neperskaitėme), `nerasta` (ieškojome ir neradome), `netikrinta`. `pastaba` rodoma žmogui, `priemones` – susijusių įrašų `id`.
