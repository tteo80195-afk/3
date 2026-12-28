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

## Prašymas vadovui
Jei įmanoma, į schemą pridėkite nebūtinus laukus: `kontaktai`, `dokumentai`, `trukmes` (sprendimo ir išmokėjimo mėnesiai), `avansas` (procentais). Dabar vietoj jų rodomas bendras sąrašas ir aiškiai pažymėtos prielaidos.
