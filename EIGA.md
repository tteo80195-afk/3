# Eiga

Žymėjimas: užduočių numeriai – iš `UZDUOTYS.md` (šaka `uzduotys`).

| Užduotis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 1. Karkasas | Vite + TypeScript, santykiniai keliai, `dev`, `build`, `test`, `e2e`, `duomenys`, README | `npm run build`, `npm test`; `npm run e2e` veikia iš poaplankio `/3/` ir krenta nuo bet kokios 404 ar išorinės užklausos; `testai/schema.test.ts` ištrina kiekvieną privalomą lauką ir tikrina, kad klaidoje būtų `id` | Šakoje dar nėra `DUOMENYS/priemones.json`, todėl rodomi 12 DEMO įrašų |
| 2. Variklis | `src/variklis/vertink.ts`: trireikšmė logika, 5 verdiktai, visos priežastys | `testai/vertink.test.ts` | `DUOMENYS/profiliai.json` dar nėra, rankinio palyginimo nedaryta |
| 3. Klausimynas | Iki 10 klausimų; rodomi tik tie, kurių atsakymas dar gali pakeisti verdiktą; „Nežinau“, „Atgal“, savivaldybių paieška | e2e 390x844 ir 360 px, klaviatūra, ≤ 14 paspaudimų, perkrovimas | |
| 4. Rezultatai | Grupės, atsakymas kortelėje, paskola visur vadinama paskola, `ko_nezinom` matomas | e2e + nuotraukos | Su tikrais šaltiniais dar nematyta |
| 5. Skaičiuotuvas | Riba, sava dalis, išankstinis mokėjimas, mėnesių grafikas ir lentelė | `testai/kita.test.ts` (jūsų trys pavyzdžiai), e2e | Vertinimo ir išmokėjimo trukmės – mūsų prielaidos (3, 3 ir 2 mėn.), nes schemoje jų nėra |
| 6. Mano planas | Spausdinimas, `.ics`, nuoroda su atsakymais po `#` | e2e: PDF ≤ 2 lapai su 3 priemonėmis, `.ics` struktūra, nuoroda naujame lange duoda tą patį | `.ics` neįkeltas į tikrą „Google“ ar „Apple“ kalendorių. Kontaktų lauko schemoje nėra – rodomas skelbėjas ir nuoroda |

## Papildomai iš pirminės užduoties (`PLANAS.md`)

| Dalis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| Paraiškos juodraščio vedlys | 8 skyriai paprastais klausimais, tekstas šalia matomas iš karto, sutvarkoma rašyba ir skyryba, skaičiuojama sąmata, rodoma, ko trūksta; `.docx` ir PDF | `testai/juodrastis.test.ts`, `e2e/paraiska.spec.ts`; abu failai atidaryti ir peržiūrėti akimis | Vedlys bendras, o ne pagal konkrečios priemonės formą: formų duomenyse nėra. Tekstą tvarko taisyklės, ne dirbtinis intelektas – prasmės jis nepataiso |
| Viešieji pirkimai | Paieškos vedlys 15 amatų: tiesioginės nuorodos į CVP IS (atviri ir buvę pirkimai), kodai pranešimams, laiškas įstaigai; vadovas meistrui; pasiūlymas – kaina, atsakymas „verta / neverta, nes...“, `.docx`, PDF, terminas kalendoriuje | `testai/pirkimai.test.ts`, `e2e/pirkimai.spec.ts`. Visi 44 paieškos žodžiai 2026-12-28 patikrinti tikroje CVP IS: kiekvienas randa pirkimų. Kodų pavadinimai – iš CVP IS žinyno, registracijos faktai – iš jos dokumentų | **Neskelbiamo pirkimo ribų nerodome**: e-seimas ir VPT svetainės automatinių užklausų nepriima, todėl aprašo neperskaitėme. BVPŽ kodo per nuorodą CVP IS nepriima, jį reikia įrašyti ranka. Pati registracija nebandyta (paskyrų nekūrėme) |
| Kainos (planas) | Puslapis `#/kainos`, mokėjimų nėra | nuotraukos, e2e 360 px | 149 € ir 4 € – mūsų spėjimas, su klientais nepatikrinta |
| Prieinamumas | Automatinė `axe` patikra 22 ekranams | `e2e/prieinamumas.spec.ts` | Su tikru ekrano skaitytuvu (NVDA, VoiceOver) nebandyta |
| Kodo peržiūra | Peržiūrėtas visas `src/`, ištaisytos rastos klaidos: „10.000“ buvo suprantama kaip 10, pasiūlyme sugadinamas el. paštas, uždarytam kvietimui siūlomos datos ir kt. | `testai/perziura.test.ts`, `e2e/perziura.spec.ts` | Peržiūrą darė tas pats, kas rašė kodą – kito žmogaus akių dar nebuvo |
| Vieno failo versija | `VIENAS=1 npx vite build` → `dist-vienas/index.html` (2,5 MB), atsidaro be interneto ir serverio | Atverta per `file://`: anketa, `.docx`, PDF, jokių išorinių užklausų | Tikrame telefone nebandyta |
| Verslo modelis | `VERSLAS.md` | skaičiai perskaičiuoti | Visos prielaidos nepatikrintos su klientais |

## Prašymas vadovui
- Gal galite ranka atverti [mažos vertės pirkimų tvarkos aprašą](https://e-seimas.lrs.lt/portal/legalAct/lt/TAD/a5a0b8525d0611e7a53b83ca0142260e/asr) ir atsiųsti neskelbiamos apklausos ribas su punktais? Tada jas parodysime meistrams.

Jei įmanoma, į schemą pridėkite nebūtinus laukus: `kontaktai`, `dokumentai`, `trukmes` (sprendimo ir išmokėjimo mėnesiai), `avansas` (procentais). Dabar vietoj jų rodomas bendras sąrašas ir aiškiai pažymėtos prielaidos.
