# Eiga

## Trumpai savininkui (2026-12-28, 17:45)

**Kas yra.** Veikianti programa žmogui ir buhalterei. Duomenyse 205 įrašai: 28 atviri kvietimai, 36 su paskelbta būsima data, 37 nuolatiniai, 81 planuojamas, 23 uždaryti ar sustabdyti.

**Kiek patikrinta**

| | Įrašų |
|---|---|
| Šaltinis perskaitytas 2026-12-28 | 204 iš 205. Nepatikrintas vienas – `uzt-savarankiskas`, žmogui jis nerodomas kaip atviras |
| Iš jų kompiuteris vėliau pats rado tą pačią citatą šaltinyje | 166 |
| Šaltinis atsiveria, bet palyginti turi žmogus | 14 |
| Šaltinis kompiuteriui neatsiveria (dažniausiai 403) | 24. Kas savaitę juos pertikrinti gali tik žmogus naršykle |
| Atviri kvietimai, sutikrinti dviejų nepriklausomų tikrintojų | 26 iš 28, du neatsivėrė |

„Patikrinta“ reiškia, kad suma, terminas ir kam skirta sulyginti su šaltiniu tą dieną. Tai nėra garantija: per dvigubą patikrą 12 iš 28 atvirų kvietimų radome klaidą, dažniausiai sąlygose. Kitiems įrašams dviejų nepriklausomų tikrintojų neskyrėme: LEADER kvietimus peržiūrėjo vienas papildomas tikrintojas, dalį kitų – faktų auditas (žr. toliau).

**Savivaldybės.** 36 iš 60 verslo programų sąlygos perskaitytos. **15 – „yra, bet sąlygų nepatikrinome“:** Akmenės r., Birštono, Elektrėnų, Ignalinos r., Jonavos r., Joniškio r., Kalvarijos, Kretingos r., Pagėgių, Pakruojo r., Rietavo, Rokiškio r., Šilalės r., Tauragės r., Utenos r. 5 programų neradome, 4 savivaldybių dar netikrinome.

**Kada pasens**

| Data | Kas nutiks |
|---|---|
| Gruodžio 29–30 d. | Baigiasi 6 iš 28 atvirų kvietimų. Programa juos uždarys pati |
| Sausio 2–4 d. | Turi prasidėti 11 kvietimų. Programa parašys „Pasitikrinkite šiandien“ arba parodys kaip atvirus, bet ar tikrai prasidėjo, turi pažiūrėti žmogus |
| Sausio 12 d. | Praėjus daugiau nei 14 dienų nuo atnaujinimo, programa perspėja, kad duomenys seni |
| Vasario 12 d. | Praėjus daugiau nei 45 dienoms, kiekvienas nepertikrintas įrašas perspėja atskirai |

Datos keičiasi pačios, o sumos ir sąlygos – ne. Jei skelbėjas jas pakeis, be savaitės patikros programa rodys senas.

**Ką savininkas turi padaryti pirmą savaitę**

1. **Sausio 4 d., pirmadienį:** pereiti `ATNAUJINIMAS.md` (apie 20 min.). Pirmą kartą skirti 40 min. ir turėti šalia žmogų, kuris yra naudojęs juodą langą: „Windows“ ir „Mac“ kompiuteriuose to dar nebandėme.
2. **Atverti 15 savivaldybių puslapių** paprasta naršykle ir išsaugoti tvarkos aprašus PDF failais. Nuorodos – `data/savivaldybiu-zinios.json`. Pradėti nuo Elektrėnų, Rokiškio r., Tauragės r., Joniškio r., Kretingos r. ir Jonavos r.: jos 2026 m. tikrai skyrė paramą.
3. **Parodyti programą vienai buhalterei** pagal `PARDAVIMAS.md` ir užsirašyti jos klausimus. Kainos nežadėti: ji nepatvirtinta.
4. **Atverti vieną užpildytą formą tikroje „Word“** ir palyginti su savivaldybės forma prieš ką nors teikiant.
5. **Nuspręsti, kur programa bus pasiekiama.** Kol kas ji niekur nepaskelbta: yra tik failai.

**5 svarbiausi kiti darbai**

1. 15 savivaldybių sąlygos – didžiausia duomenų spraga.
2. Tikros buhalterės pokalbis: visi buhalterės klausimai programoje kol kas yra mūsų spėjimas.
3. Tokia pati dviguba patikra 36 kvietimams su paskelbta data, dar prieš jiems atsidarant. Atviruose klaidų sąlygose buvo daug, todėl tikėtina, kad jų yra ir čia.
4. Kelias naujam kvietimui įrašyti be programuotojo. Dabar savininkas gali tik atnaujinti esamus.
5. Daugiau savivaldybių formų: dabar pildomos keturių savivaldybių.

**Neišbandyta:** su tikra buhaltere, tikrame telefone, su ekrano skaitytuvu, tikroje „Word“, tikrame „Google“ ar „Apple“ kalendoriuje. Nė viena forma niekur neteikta.

**Švari kopija iš „GitHub“ (17:41):** `npm ci`, 376 programos testai, `npm run build`, 159 naršyklės testai praeina. Vieno failo versija (3,4 MB) atsidaro išjungus internetą, `#/pavyzdys` joje veikia, pavyzdinė forma atsisiunčia, klaidų ir išorinių užklausų nėra.

## Užduotys

Žymėjimas: užduočių numeriai – iš `UZDUOTYS.md` (šaka `uzduotys`).

| Užduotis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 1. Karkasas | Vite + TypeScript, santykiniai keliai, `dev`, `build`, `test`, `e2e`, `duomenys`, README | `npm run build`, `npm test`; `npm run e2e` veikia iš poaplankio `/3/` ir krenta nuo bet kokios 404 ar išorinės užklausos; `testai/schema.test.ts` ištrina kiekvieną privalomą lauką ir tikrina, kad klaidoje būtų `id` | DEMO įrašai liko tik e2e testams, į surinktą programą nepatenka |
| 2. Variklis | `src/variklis/vertink.ts`: trireikšmė logika, 5 verdiktai, visos priežastys | `testai/vertink.test.ts` |  |
| 3. Klausimynas | Iki 10 klausimų; rodomi tik tie, kurių atsakymas dar gali pakeisti verdiktą; „Nežinau“, „Atgal“, savivaldybių paieška | e2e 390x844 ir 360 px, klaviatūra, ≤ 14 paspaudimų, perkrovimas | |
| 4. Rezultatai | Grupės, atsakymas kortelėje, paskola visur vadinama paskola, `ko_nezinom` matomas | e2e + nuotraukos |  |
| 5. Skaičiuotuvas | Riba, sava dalis, išankstinis mokėjimas, mėnesių grafikas ir lentelė | `testai/kita.test.ts` (jūsų trys pavyzdžiai), e2e | Vertinimo ir išmokėjimo trukmės – mūsų prielaidos (3, 3 ir 2 mėn.), nes schemoje jų nėra |
| 6. Mano planas | Spausdinimas, `.ics`, nuoroda su atsakymais po `#` | e2e: PDF ≤ 2 lapai su 3 priemonėmis, `.ics` struktūra, nuoroda naujame lange duoda tą patį | `.ics` neįkeltas į tikrą „Google“ ar „Apple“ kalendorių.  |

## Papildomai iš pirminės užduoties (`PLANAS.md`)

| Dalis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| Paraiškos juodraščio vedlys | 8 skyriai paprastais klausimais, tekstas šalia matomas iš karto, sutvarkoma rašyba ir skyryba, skaičiuojama sąmata, rodoma, ko trūksta; `.docx` ir PDF | `testai/juodrastis.test.ts`, `e2e/paraiska.spec.ts`; abu failai atidaryti ir peržiūrėti akimis | Vedlys bendras, o ne pagal konkrečios priemonės formą: formų duomenyse nėra. Tekstą tvarko taisyklės, ne dirbtinis intelektas – prasmės jis nepataiso |
| Viešieji pirkimai | Paieškos vedlys 15 amatų: tiesioginės nuorodos į CVP IS (atviri ir buvę pirkimai), kodai pranešimams, laiškas įstaigai; vadovas meistrui; pasiūlymas – kaina, atsakymas „verta / neverta, nes...“, `.docx`, PDF, terminas kalendoriuje | `testai/pirkimai.test.ts`, `e2e/pirkimai.spec.ts`. Visi 44 paieškos žodžiai 2026-12-28 patikrinti tikroje CVP IS: kiekvienas randa pirkimų. Kodų pavadinimai – iš CVP IS žinyno, registracijos faktai – iš jos dokumentų | **Neskelbiamo pirkimo ribų nerodome**: e-seimas ir VPT svetainės automatinių užklausų nepriima, todėl aprašo neperskaitėme. BVPŽ kodo per nuorodą CVP IS nepriima, jį reikia įrašyti ranka. Pati registracija nebandyta (paskyrų nekūrėme) |
| Kainos (planas) | Puslapis `#/kainos`, mokėjimų nėra | nuotraukos, e2e 360 px | 149 € ir 4 € – mūsų spėjimas, su klientais nepatikrinta |
| Prieinamumas | Automatinė `axe` patikra 22 ekranams | `e2e/prieinamumas.spec.ts` | Su tikru ekrano skaitytuvu (NVDA, VoiceOver) nebandyta |
| Kodo peržiūra | Peržiūrėtas visas `src/`, ištaisytos rastos klaidos: „10.000“ buvo suprantama kaip 10, pasiūlyme sugadinamas el. paštas, uždarytam kvietimui siūlomos datos ir kt. | `testai/perziura.test.ts`, `e2e/perziura.spec.ts` | Peržiūrą darė tas pats, kas rašė kodą – kito žmogaus akių dar nebuvo |
| Vieno failo versija | `VIENAS=1 npx vite build` → `dist-vienas/index.html` (3,4 MB), atsidaro be interneto ir serverio | Atverta per `file://`: anketa, `.docx`, PDF, jokių išorinių užklausų | Tikrame telefone nebandyta |
| Verslo modelis | `VERSLAS.md` | skaičiai perskaičiuoti | Visos prielaidos nepatikrintos su klientais |

## Tikri duomenys ir 7–13 užduotys

| Užduotis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| A. Tikros priemonės | 205 įrašai, 204 su patikros data. Mūsų surinkti – `data/surinkta.json`, kiekvienas su citata iki 15 žodžių | `npm run nuorodos` iš naujo atsiunčia puslapius ir ieško citatų | `uzt-savarankiskas` neatvertas – „nepatikrinta“, be sumų. Kazlų Rūdos PDF skaitytas ranka, ne programa |
| B. Profiliai | 13 vadovo profilių ir 10 mūsų su rankiniu atsakymu bei svarbiausia priemone | `testai/tikri.test.ts`, 100 % sutampa. Papildžius duomenis, dalį mūsų atsakymų peržiūrėjome iš naujo pagal naujų priemonių sąlygas | Mūsų atsakymus rašė ir tikrino tas pats autorius |
| C. Niekas netinka | Artimiausia priemonė, ko trūksta, kiek laukti, kiti žingsniai | `testai/tikri.test.ts`, e2e, nuotraukos | „Artimumas“ – mūsų taisyklės, ne statistika |
| D. Santrauka buhalterei | `#/santrauka/<id>`: suma, terminas, pinigai iš anksto, klausimai, dokumentai | e2e: 6 priemonės, kiekviena 1 A4 lapas | Tikram buhalteriui nerodyta |
| 7. Pradžios diena | Veiklos mėnesiai skaičiuojami kvietimo pradžiai, paaiškinama; dėl amžiaus įspėjame | testai | |
| 8. Realiausia | Antraštė: „Dabar galite kreiptis: X“, „Realiausi pinigai atsidaro vasario 1 d.: X“ arba „Negrąžinamos paramos dabar neradome. Yra paskolos.“ | e2e: elektrikas, kirpėja, MB | Vietinė prieš bendrą – ne besąlygiškai, žr. 18 sprendimą |
| 9. Tikimybė | Procentų nėra, darbas – dienomis | e2e tikrina visų tikrų duomenų ekranų tekstą | Darbo dienos – mūsų spėjimas, taip ir parašyta |
| 10. Skola | Blokas viršuje, pastaba prie kortelių | e2e: matomas nepaslinkus 390x844 | |
| 11. Priemonės puslapis | Pirma diena, pinigai, kodėl tinka; kita suskleista | e2e: ≤ 3 000 px, žingsnis ≤ 1,5 ekrano (Šiaulių r. įrašas) | Ilgesnio aprašo priemonės gali viršyti 3 000 px |
| 12. Nauji laukai | Visi penki rodomi, telefonas paspaudžiamas | e2e su Šiaulių r. | |
| 13. 15 000 € riba | Pirkimų puslapyje ir laiške, su šaltiniu | nuotrauka | Iš šios aplinkos VPT puslapis neatsidarė (403), remiamės vadovo patikra |
| 14. Plano datos | „Pateikti paraišką“ – pirmą priėmimo darbo dieną; atvirai ar nuolatinei – per 3 savaites; trumpam konkursui – nuo galo. Lietuvos šventės praleidžiamos | `testai/eiga.test.ts`: visos 100 priemonių 4 datomis, nė viena data ne praeityje ir ne po termino; e2e | Velykų antroji diena įrašyta tik 2027–2029 m. |
| 15. Suma tik savo tikslui | Kitam tikslui – „reikia atskiro projekto“, galima įrašyti atskirą kainą. Kai programa skirtingoms išlaidoms duoda skirtingai, imama jūsų tikslo dalis ir riba (`dalys`, 22 įrašai), pvz., Raseiniuose įrankiams 50 % ir 500 €, ne 100 % ir 1 000 € | testai, e2e | `dalys` surašytos iš jūsų tekstų – prašome peržvelgti `data/papildymai.json` |
| 16. Kas pirma | Jūsų `tvarka` kortelėje, plane, santraukoje ir PDF. Papildomai – įrašius sąskaitos datą pasakoma, iki kada prašyti, ir duodamas `.ics`. Pinigų grafikas kompensacijoms prasideda nuo pirkimo | testai, e2e | Keturiems įrašams `tvarka` pridėta mūsų, žr. pranešimus |
| 17. Turėjo prasidėti | Pirmas sąraše, likusios dienos, mygtukas į skelbimą, tas pats terminuose | testas ir e2e su 2027-01-12 | |
| 18. Smulkmenos | Nelaužomi tarpai prieš €, %, d., m., mln.; PDF kontaktų eilutė smulkesnė | nuotraukos, e2e lygina šrifto dydį | Trijų priemonių PDF – 2 lapai, antrame trečia priemonė ir dokumentai |
| Tyrimų panaudojimas | Pirkimų vadove – ribos, apmokėjimo laikas, atmetimo priežastys, pretenzijos datos skaičiuoklė. Pasiūlymo ir paraiškos gale – sąrašas „prieš siunčiant“, paraiškoje pritaikytas pagal teikėją ir priemonę. `VERSLAS.md` – konkurentų kainos | testai, e2e, nuotraukos | 102 str. puslapio mums atverti nepavyko (403), remiamės jūsų patikra |

## Patikra 14:40

| Radinys | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 1. ILTE ribos | 1 000 000 € grupei – prie sąlygų; 50 % vidutinių metinių pajamų – taip pat. 300 000 € riba – prie „ko nežinome“ | ILTE puslapis perskaitytas iš naujo | Puslapis nepaaiškina, kam 300 000 € galioja, kai vienai paskolai leidžiama 500 000 €. Reikia paklausti ILTE |
| 2. Statusas ir datos | Naujas statusas `patvirtintas`: datos paskelbtos, priėmimas dar neprasidėjo. `npm run duomenys` jūsų „atviras“ su būsima pradžia pervadina pats; schema tokio prieštaravimo neįleidžia | `testai/tikri.test.ts` | Jūsų `SCHEMA.md` jo dar neturi, žr. pranešimą |
| 3. Neoficiali data | Prie datos parašyta „(data iš pienoukis.lt, neoficialu)“ – kortelėje, plane, santraukoje, terminuose, kalendoriaus faile; 8 priemonės | testai, e2e | |
| A. Kas pasikeitė | Pirmą kartą pamačius rezultatus įsimenama, kokios buvo datos, sumos ir statusai. Grįžus kitą dieną ar vėliau pradžioje ir rezultatuose – viena eilutė, `#/pokyciai` – tik žmogui tinkamos: naujos, artėja ar prasidėjo, pasikeitė, baigėsi. Jei sąrašo nuo to laiko neatnaujinome, taip ir parašyta | `testai/pokyciai.test.ts`, e2e: gruodžio 28 → vasario 3 d., nuotrauka | Pranešimo žmogus negauna, turi pats atsidaryti programą: serverio nėra |
| B. Deriniai | `#/deriniai`: pasirinktų galimybių poros – galima kartu, viena po kitos, tik skirtingoms išlaidoms, negalima, šaltinis nepasako. Skaitiklis: gautos sumos su datomis, kiek liko iš 300 000 €, kada atsilaisvins, atskira 50 000 € žemės ūkio riba, apytikslė paskolos nauda | testai, e2e; citatos perskaitytos reglamentuose (2023/2831, 2024/3118, 2024/2509), ILTE, ESFA kvietime, Kazlų Rūdos ir Plungės aprašuose | Daugumai porų „dotacija ir paskola“ šaltinis nieko nesako, todėl rodome „paklauskite“. eur-lex nuorodų pačių neatvėrėme, tekstą skaitėme Leidinių biuro serveryje |
| C. Grynieji | `#/pinigai`: tikri kalendoriaus mėnesiai, kelios paramos vienoje juostoje, didžiausia trūkstama suma ir mėnuo, tinkamos paskolos ir palūkanų kaina pagal žmogaus įrašytą procentą | testai, e2e, nuotraukos | Palūkanų normų neturime, todėl jų nerodome. Sprendimo ir išmokos trukmė dažniausiai – mūsų prielaida |
| D. Žemėlapis | `#/zemelapis`: tikros 60 savivaldybių ribos, 4 būsenos (programa patikrinta / yra, sąlygų nepatikrinome / neradome / dar nepatikrinta), paspaudus – vietinės priemonės ir verdiktas, jei anketa pildyta. Tas pats – iš sąrašo klaviatūra | testas: visos 60; e2e: paspaudimas, sąrašas, įrašymas į anketą; nuotraukos | Ribos supaprastintos, 2017 m. OpenStreetMap duomenys (ODbL) |
| E. Konsultanto režimas | `#/klientai`: klientų .xlsx ar CSV įkėlimas arba įklijavimas, šablonas, 30 išgalvotų klientų pavyzdys, sąrašas pagal skubumą arba pagal priemonę, kliento puslapis su priežastimis ir laišku, žyma „pasiūlyta“, CSV ir terminų kalendorius (.ics) atgal. Siauros paskirties priemonės – atskirai, į „siūlykite“ skaičių neįeina | testai (koduotės, skirtukai, 60 savivaldybių rašyba, klaidos), e2e: 30 klientų nuo failo iki sąrašo – apie 0,1 s | Seno .xls ir slaptažodžiu apsaugoto failo neskaito – pasako, ką daryti. Su tikra buhalterės lentele nebandyta |

Nepriklausoma naujo kodo peržiūra rado 10 klaidų (klientų lentelės skaitymas – 8, grynųjų juosta – 2); visos pataisytos, kiekvienai yra testas. Svarbiausios: „25 tūkstančių“ buvo skaitoma kaip 25 €, stulpelis „Miestas“ nustelbdavo „Savivaldybę“, „baldų prekyba“ laikyta gamyba, antra lentelė ištrindavo pirmos atsakymus, o kai pirma perkama, juosta rodė prašymą vėliau, nei pasirinkta.

## 19–22 užduotys

| Užduotis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 19. Antraštė | 15 iš 15 jūsų profilių. Kvietimas be datos nebeaplenkia dabar atviro; siauros paskirties priemonė antraštėje tik ten, kur ji įprasta (`tiketina`), ir su „Tinka tik jei“; kai laiko mažiau nei darbo – „Liko 2 dienos, greičiausiai nebespėsite“ | `testai/tikri.test.ts` lygina su `pirmoji` | |
| 20. Tikri duomenys | DEMO įrašai – `testai/demo.json`, jų kodas į surinktą programą nepatenka. Naršyklės testas atveria visų priemonių puslapį ir santrauką 360 px pločiu | e2e: 0 perpildymų, nėra `undefined`, `NaN`, `null` | `grep -ri demo dist/` randa vieną vietą: raides „DEMO“ koduotoje eilutėje iš `.docx` bibliotekos, ne mūsų tekste |
| 21. Skelbėjas | Kortelėse, sąrašuose, terminuose, plane, pokyčiuose ir `.ics` pavadinime. Pradžioje: „Dar 23 priemonės uždarytos ir laukia kito kvietimo“ | e2e | |
| 22. Savivaldybė | Jūsų `savivaldybes.json` parsiunčia `npm run duomenys`; jūsų statusas ir pastaba laimi. Kur jūs „netikrinta“, o mes pranešimą perskaitėme (Birštonas, Kalvarija, Pagėgiai, Prienai), rodome „yra, sąlygų nepatikrinome“ su šaltiniu. Papildomai – puslapis su šaltiniu ir paruoštu laišku savivaldybei | testas ir e2e: Kaunas, Utena, Visaginas – trys skirtingi sakiniai, Šiaulių r. – jokio | Beveik visų savivaldybių oficialūs puslapiai mums atsako 403 |

## Patikra 15:30

### Faktų audito klaidų dažnis

Klaida – žmogui rodyta neteisinga suma, procentas, terminas arba kam skirta. „Nepilna“ – rodyta teisingai, bet trūko svarbios sąlygos.

| | Tikrinta | Atsivėrė | Klaida | Nepilna | Gerai | Neatsivėrė |
|---|---|---|---|---|---|---|
| Atsitiktinė imtis | 25 | 16 | **5 (31 %)** | 7 | 4 | 9 |
| Visi patikrinti įrašai | 105 | 71 | **33 (46 %)** | 25 | 13 | 34 |

- Klaidų buvo daugiau nei 1, todėl tikrinti visi. **Pataisyta viskas, ką atvėrėme**; kiekviena pataisa su šaltiniu – `data/pataisos.json`.
- Dauguma klaidų slypėjo nuostatuose (PDF), o ne puslapio santraukoje: atskirų pirkinių ribos, pajamų ir veiklos trukmės reikalavimai.
- **34 įrašų iš naujo patikrinti nepavyko**: puslapiai mums atsako 403 (dažniausiai savivaldybės). Pagal klaidų dažnį kituose, juose taip pat greičiausiai yra klaidų. Reikia žmogaus su naršykle.
- **Mano ankstesnio teiginio pataisymas.** Buvau parašęs, kad citatos palygintos visuose 105 įrašuose. Iš tikrųjų tikrinti tik 46, kurie turėjo citatą. Nauja komanda aiškiai išvardija, kas nepatikrinta.

### Darbai

| Darbas | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 1. Kiti klientai | Visi 15 iš 30 be pasiūlymo turi priežastį (trūksta duomenų, kitas tikslas, uždaryta, dar ne laikas, savivaldybė nepatikrinta) ir vieną klausimą; tas pats lentelėje ir laiške. Kur užtenka kliento atsakymo – atskira grupė | `testai/klientai.test.ts`, nuotraukos | |
| 2. Rikiavimas | Pagal sumą ir laiką iki datos. Viršuje „Iš viso galima kreiptis dėl iki 161 400 €“ su paaiškinimu, kad tai ne laukiama suma. Iš kliento skaičiuojama viena – didžiausia – galimybė | testai, nuotraukos | Kaip sverti sumą prieš laiką – mūsų taisyklė |
| 4. Senatis | Po 45 d. prie šaltinio: „Tikrinta prieš N d. Pasitikrinkite šaltinyje.“ Pasikeitus šaltiniui – įspėjimas iškart. `npm run nuorodos` šiandien: 72 sutampa, 0 pasikeitė, 7 atsiveria, bet be citatos, 26 neatsiveria (403) | `testai/patikra.test.ts` | Komandą kas savaitę turi paleisti žmogus ir po to surinkti programą iš naujo. 33 įrašų ji nepatvirtina |
| 5. Tikra forma | `#/forma/svv-vilniaus-r` ir `#/forma/svv-pasvalio-r`: klausimai paprastai, atsakymai įrašomi į savivaldybės .docx, tikrinamos ribos, trūkstami laukai išvardijami. Asmens kodas ir sąskaita neišsaugomi. Buhalterė formą pildo iš kliento puslapio: lentelės duomenys persikelia, atsakymai laikomi prie to kliento | `testai/formos.test.ts`, e2e atsisiunčia ir patikrina failą, abi formos peržiūrėtos akimis | Nė viena forma tikrai savivaldybei neteikta. Vilniaus r. nuostatų e-seime atverti nepavyko, ribos – iš savivaldybės puslapio. Pasvalio r. priėmimą pasitikrinkite skambučiu |
| 6. Pardavimas | `PARDAVIMAS.md`, vienas lapas | | Niekam nerodyta ir nesiųsta |

### 23–30 užduotys

| Užduotis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 23. Pirkimas plane | Šiaulių r.: sausio 4 d. kainos, 12 d. nusipirkti ir apmokėti, 20 d. sąskaita ir išrašas, vasario 1 d. prašymas. Su sakiniu „Pirkite tik tai, ką pirktumėte ir be paramos“. Darbų savaitgaliais nėra. Nespėjus – teikti per savaitę po pirkimo | `testai/eiga.test.ts` visoms priemonėms 4 datomis, e2e, `.ics` | Diegimo laiko (pvz., šildymo katilo) neskaičiuojame |
| 24. Pakopos | Elektrikas 5 000 €: neatsakius ir „ne“ – 1 500 €, „taip“ – 3 000 €; 2 000 € – 1 000 €; 30 mėn. veikla – 1 500 €. Kirpėjai – iki 50 % | testai, e2e | Klientų sąraše klausimo nėra, rodoma mažesnė suma |
| 25. Skola | „Pirma sutvarkykite skolą“, „Sutvarkius realiausia: X“, ženklas „Tiktų be skolos“ | e2e `it-su-skola` | |
| 26. Turėjo prasidėti | Atskira grupė „Pasitikrinkite šiandien“; sakiniai iki 14 žodžių | testas visiems profiliams, e2e 2027-01-12 | |
| 27. Trumpi rezultatai | Ilgiausias profilis 3 918 px, `nezino` 2 441 px (buvo 57 457 px); viršuje vienas klausimas, kuris išspręstų daugiausia | e2e visiems 15 profilių | Matuota neįrašius projekto kainos |
| 28. Kainos | Puslapis ištrintas, `#/kainos` atveria pradžią | e2e visuose ekranuose | |
| 29. Duomenys | 106 įrašai, `nvo-kauno-m-*` išimti | `npm run duomenys` be perspėjimų | |
| 30. Testas | Suskaidytas po vieną ekraną | `npm run e2e` tris kartus iš eilės dviem branduoliais: 143 iš 143 kiekvieną kartą | |

### Nepriklausoma kodo peržiūra (16:00): 9 klaidos, visos ištaisytos

| Kas buvo negerai | Kaip dabar |
|---|---|
| Klientui (sąraše, laiške, CSV) kai kur rodyta visos programos riba, o ne jo tikslo: Pasvalio r. patalpoms „iki 3 000 €“, nors riba 500 € | Rodoma tikslo riba; testas tikrina visas pinigus duodančias priemones ir visus jų tikslus |
| Pasvalio r. formoje pusiau užpildytoje išlaidų eilutėje likdavo savivaldybės pavyzdys (300 €, „Reklaminio stendo gamyba“) | Pavyzdys ištrinamas visada, o neužpildyta eilutė pranešama |
| Pasvalio r. formoje anketos projekto suma klaidingai ribojo prašomą sumą | Riboja tik programos ribos ir surašytos išlaidos |
| Paraiškos juodraštis ėmė didžiausią programos procentą (80 %), nors priemonės puslapis rodė 50 % | Naujas juodraštis pradeda nuo tos pačios dalies. Anksčiau sukurti juodraščiai nepakeisti |
| Didesnė dalis jaunam verslui skaičiuota šiandienai, o ne priėmimo pradžiai | Skaičiuojama priėmimo pradžiai, kaip ir kitos sąlygos |
| Perjungus „Žmogus / Įmonė“ į failą patekdavo paslėpti seni atsakymai | Į failą patenka tik matomi atsakymai |
| Savaitinėje patikroje „pasikeitė“ dingdavo, jei kitą savaitę puslapis neatsivėrė | Lieka, kol įrašas peržiūrimas arba citata vėl randama |
| 6 000 ir daugiau ženklų atsakymas formoje dingdavo | Lieka (iki 50 000 ženklų) |
| Pakeitus klientų be vardų sąrašą, pradėta forma galėjo atitekti kitam klientui | Tokiems klientams senos formos ir žymos neperkeliamos |

Patikrinta: 264 variklio ir 147 naršyklės testai. Pasvalio r. ir Vilniaus r. failai atverti programiškai, pačioje „Word“ programoje – ne.

## Patikra 16:15

| Radinys | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 1. Maži mygtukai | „Išimti“, „Nežinau“ ir visi kiti mygtukai bei nuorodos-mygtukai – bent 44 px | e2e matuoja kiekvieną mygtuką visuose ekranuose | |
| 2. Lėtas telefonas | Priemonių duomenys, PDF ir .docx dalys kraunamos po pirmo vaizdo. Pradžios antraštė lėtame 4G su 4 kartus lėtesniu procesoriumi – 0,7–0,8 s (buvo 1,5 s ir daugiau) | matuota tris kartus; e2e: pradžia atsiranda net kai duomenys nepasiekiami | Atvėrus tiesiai `#/klientai`, `#/rezultatai` ar `#/pavyzdys`, vaizdas „Kraunama…“ – po 0,6 s, turinys – po 2,1–2,6 s. Tikrame telefone nematuota |
| 3. Žemėlapis | Pasirinkus rajoną žemėlapyje ar sąraše, puslapis nuslenka prie atsakymo | e2e | |
| Parodomasis kelias | `#/pavyzdys`, mygtukas „Pažiūrėkite su 10 pavyzdinių klientų“: kam ką siūlyti (7 iš 10, iki 29 850 €), laiškas klientui, užpildyta tikra Vilniaus r. paraiška, atsakymai į klausimus. Visur „PAVYZDYS“, savo sąrašas nepaliečiamas | e2e, nuotraukos | Su tikra buhaltere neišbandyta: klausimai „per pirmas 30 sekundžių“ – mūsų spėjimas |
| 18 savivaldybių | Rasta ir įrašyta 8 programos: Prienų, Šakių (3), Visagino, Kupiškio (2) ir Šalčininkų kaimo kvietimas. Papildomai – 91 kaimo (LEADER) kvietimas. Vietinę galimybę dabar turi 52 iš 60 savivaldybių | žr. toliau | 16 savivaldybių **verslo programos** sąlygos vis dar neperskaitytos (sąrašas – pranešimuose vadovui), dar 4 netikrintos: Neringa, Palanga, Šalčininkai, Širvintos. Dauguma puslapių mums atsako 403 – jų neapeiname |

Formų dabar penkios, keturiose savivaldybėse: Vilniaus r., Pasvalio r., Kauno r. ir dvi Kaišiadorių r. (išlaidos ir verslo idėja). Užpildytą formą galima perskaityti ekrane neatsisiuntus.

### LEADER kvietimai: kaip tikrinta

Vienas surinko, kitas, nematęs pirmojo išrašų, iš naujo atvėrė visus šaltinius ir palygino.

| Tikrinta | Gerai | Klaida | Nepilna |
|---|---|---|---|
| 93 (po to 2 pasikartoję sujungti) | 61 | 9 (10 %) | 23 |

- Sumose, procentuose ir datose klaidų nerasta. Visos 9 klaidos – kam skirta: pavyzdžiui, įmonės dydžio riba atmesdavo ir gyventoją. Viskas pataisyta.
- Dauguma 2027 m. kvietimų dar tik grafike. Tada sąlygos imtos iš 2025 ar 2026 m. kvietimo ir taip pažymėtos.
- „Ne žemės ūkio“ kvietimus ūkio veiklai ir verslo kvietimus miestui rodome kaip netinkamus – taip, kaip jūsų įrašuose.
- **Neatsivėrė:** Rokiškio (429) ir Vilkaviškio (403) grupės. Zarasų ir Akmenės bei Anykščių kvietimai baigiasi gruodžio 30 d., Alytaus r. – 29 d.

### Savaitinė patikra

`npm run nuorodos` dabar perskaito ir „Google“ bei „Excel“ dokumentus. Šiandien iš 203 įrašų: 166 citatos sutampa, 14 atsiveria, bet palyginti reikia akimis (paveikslėliai arba nėra citatos), 23 neatsiveria (403).

### 31–37 užduotys

| Užduotis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 31. Atlyginimo parama | `pagrindas: "atlyginimas"` – iš projekto kainos nieko neskaičiuojama kortelėje, plane, sąraše, CSV ir laiške. Į bendrą sumą neįtraukiama, ir tai parašyta | `testai/klientu-isvestis.test.ts` | |
| 32. Klientų suma | Viršuje – lygiai matomų eilučių suma, CSV gale – ta pati | testas: 30 pavyzdinių ir 300 atsitiktinių klientų | |
| 33. Per mažas projektas | „Reikia didesnio projekto: bent N €“, tik „Kitose galimybėse“ | `it-su-skola` 5 000 € ir 100 000 €; antraštės 15 iš 15 | |
| 34. Netinka nė viena pakopa | „Kitos galimybės“ su priežastimi, ženklas „Ne šiam tikslui“; nežinant – klausiama | Kėdainiai 30 mėn. ir 8 mėn. (60 %, iki 3 000 €); `kirpeja-liudijimas` – 20 %, iki 2 000 € | |
| 35. Jūsų failas po audito | Senos pataisos išimtos, istorija – `data/audito-istorija.json`, `PO_AUDITO` nebėra | `npm run duomenys`, antraštės 15 iš 15 | **Pataisų jūsų įrašuose ne 0, o 38**: tai nauji radiniai po jūsų failo, žr. pranešimą. Lieka vienas įspėjimas – `uzt-savarankiskas` be oficialaus šaltinio |
| 36. Grafikas ir planas | Pirkimas abiejuose ekranuose sausį, gavus 1 500 € lieka −1 500 €; stulpelis „Mėnesio gale“ | testas ir e2e su `elektrikas` | „Sumokate“ ir „Gaunate“ sujungta į „Pokytis“, nes lentelė netilpo telefone |
| 37. `esfa-darbo-uzmokestis` | Iki 12 500 €. Kiti mūsų įrašai peržiūrėti, tokių ribų nerasta | testas | ILTE leidžia dvi paskolas po 25 000 €, tad su dviem galėtų išeiti daugiau – įraše parašyta pasitikrinti |

Taip pat ištaisyti trijų bandymų radiniai (išgalvoti žmonės, skubanti buhalterė, klientų lentelės iš skirtingų programų): eilutė „Iš viso“ nebelaikoma klientu, skolų įspėjimas – prie kliento, laiške ir CSV, prieš pakeičiant sąrašą pasakoma, kas dings, bendruomenių parama rodoma pagal kryptį (turtui iki 3 500 €, ne 5 500 €).

### Bandymas su 24 išgalvotais žmonėmis po LEADER įkėlimo: 11 radinių

| Kas buvo negerai | Kaip dabar |
|---|---|
| Statybininkui siūlyti Šalčininkų ir Kazlų Rūdos kvietimai, kurie statybos neremia; ūkininkui – Varėnos, Ukmergės ir Pakruojo „ne žemės ūkio“ kvietimai | Netinka, su priežastimi |
| Įmonei su 60 darbuotojų rašyta „Visas sąlygas atitinkate“, nors kvietimas mažoms įmonėms | „Neatitinkate: … Paklauskite skelbėjo“; į antraštę nekeliama |
| Griežtas draudimas vadintas „pageidavimu“ | „Gali būti išimčių: paklauskite skelbėjo“ |
| Klientui rodyta 62 222 €, nors projektas kainuoja 30 000 € | Ne daugiau, nei kainuoja projektas |
| Klientui sakyta „pinigų nėra“, nors tinkamas kvietimas baigiasi rytoj | „Baigiasi“ su data, suma ir pastaba, kad greičiausiai nebespės |
| Įspėjimas „greičiausiai nebespėsite“ buvo tik kortelėje | Ir priemonės puslapyje, plane, sąrašuose; planas nebesiūlo rengti paraiškos per dieną |
| Bendruomenei parama laikyta „per didele“ dėl mažų jos pajamų | Organizacijoms pajamų nebelyginame |

**Nepataisyta:** Akmenės, Jonavos, Biržų ir Kazlų Rūdos verslo kvietimuose nenurodyta, ar tinka vien įrangos pirkimas, todėl norinčiam tik įrangos juos rodome „Kitose galimybėse“.

Per vieną iš keturių pilnų paleidimų vienas naršyklės testas krito ir nepasikartojo; tikėtina priežastis – per trumpas laukimas, testas dabar laukia ilgiau.

## Patikra 16:55 ir užduotis „kad buhalterei būtų gėda nesinaudoti“

| Punktas | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| Kvietimo biudžetas | „Visam kvietimui – 145 189 €: užteks maždaug 3 projektams po 50 000 €“ – 77 įrašuose | kiekviena suma sulyginta su šaltiniu, klaidingų 0 | Kitų kvietimų biudžeto šaltinyje neradome – nieko nerodome |
| Be interneto | Kartą atidaryta svetainė veikia išjungus internetą, parašo, kurios dienos duomenys | e2e | Tikrame telefone nebandyta |
| Kvietimas baigiasi | „Greičiausiai nebespėsite, ruoškitės kitam“, kai lieka mažiau, nei reikia pasiruošti | e2e, testas | |
| Per kiek pasiruošiu | Kiekvienai priemonei – darbo dienos pagal dokumentus ir prašymo formą | testai | Dienos – mūsų vertinimas, ne statistika |
| Priminimai | Klientų ir savo kalendoriuje – prieš 30, 14 ir 5 dienas | testas | Į tikrą „Google“ kalendorių neįkelta |
| A. Savivaldybės be sąlygų | Ieškota visoms 16. Jurbarko r. sąlygas davė vadovas. Šešioms parodoma, kiek jos realiai paskyrė 2026 m. (valstybės pagalbos registras KOTIS): Elektrėnų, Jonavos r., Joniškio r., Kretingos r., Rokiškio r., Tauragės r. | registro įrašai atverti | **15 savivaldybių sąlygos neperskaitytos.** Jų svetainės, e-seimas ir e-tar mums atsako 403, neapeidinėjome. Reikia žmogaus su naršykle |
| B. 28 atviri kvietimai | Du tikrintojai, nematę vienas kito išvadų, iš naujo atvėrė šaltinius | lentelė žemiau | 2 neatsivėrė (403), 1 perskaitytas tik konsultanto puslapyje |
| C. Parodomasis kelias | Matyti, iš kokios lentelės padarytas atsakymas, kiek stulpelių užtenka, kas siunčia laišką ir kas teikia formą, ir trys žingsniai savo klientams. Nuoroda buhalterei – pradžios ekrane | e2e, nuotraukos | Su tikra buhaltere neišbandyta |
| D. Savaitės vadovas | `ATNAUJINIMAS.md` ir `npm run savaite`: kompiuteris patikrina nuorodas ir paruošia puslapį su iki 12 įrašų; savininkas pažymi, kas pasikeitė; `npm run savaite -- baigta` surenka programą, o klaidos atveju viską grąžina | testai; visas kelias pereitas naršyklėje | Naujo kvietimo taip įrašyti negalima, tik atnaujinti esamą. „Windows“ ir „Mac“ kompiuteriuose nebandyta |

### 28 atviri kvietimai: dviguba patikra

| | Kvietimų |
|---|---|
| Viskas sutapo | 7 |
| Klaida | 12 |
| Trūko sąlygos ar kitos informacijos | 7 |
| Neatsivėrė: `trumpos-grandines-2026`, `kam-nvo-2027` | 2 |

- Terminuose klaidų nerasta. Klaidos dažniausiai buvo sąlygose: kokios sritys neremiamos, kiek etatų reikia, kiek laiko turi veikti. Pataisyta.
- Sumų klaida viena: `invest-mtep` – iki 1 500 000 €, ne 1 800 000 € (300 000 € priedas tik Baltijos jūros regiono projektams).
- `esfa-darbo-uzmokestis`: abu tikrintojai rado ribą 25 000 €, bet ją pasiektų tik žmogus su dviem paskolomis. Pagal 37 užduotį rodome 12 500 €, apie dvi paskolas parašyta įraše.
- `iniciatyvos-kaunui`: 80 % tikrintojams rasti nepavyko (403). Skaičius – vadovo skaitymas.
- `eurostars-12`: sutikrinta tik su konsultanto puslapiu.
- Zarasų, `trumpos-grandines-2026` kvietimai baigiasi gruodžio 30 d., Alytaus r. – 29 d.

### 38–43 užduotys

| Užduotis | Padaryta | Kaip patikrinta | Kas NEpadaryta |
|---|---|---|---|
| 38. Antraštė neliepia pirkti | „Grąžina dalį už pirkinį: X“, pirmas sakinys – „Prieš pirkdami paskambinkite…“, trūkstant pinigų – „Pirkti skolintais pinigais dėl paramos neverta: grąžintų tik iki N €“ | visi vadovo profiliai su keturiomis kainomis: nė vienoje antraštėje nėra „nusipirkite“ | |
| 39. Tikslas nežinomas | Antraštė – „Kam reikia pinigų?“ su pasirinkimais vietoje. „Skirta būtent tokiems kaip jūs“ – tik kai tikslas pasirinktas ir sutampa | testas; e2e: į viską „Nežinau“, tada pasirinkus tikslą | |
| 40. Duomenų suliejimas | Jūsų priimtos pataisos išimtos iš `pataisos.json`; liko naujos, rastos per dvigubą patikrą. Jurbarko r. žemėlapyje – „sąlygas patikrinome“ | `npm run duomenys` be klaidų | |
| 41. Laiškas ir CSV | Prie kiekvienos priemonės – kada pirkti; tas pats CSV stulpelyje „Pirkimo tvarka“ | testas visoms trims reikšmėms | |
| 42. Pradžia | Viena eilutė „Tikriname N galimybių“, sąrašas tik po pirmo atsakymo | e2e: ne daugiau 1 400 px (390 px pločio telefone, be poraštės) | |
| 43. Švari pabaiga | README, šis failas, darbo medis švarus | švari kopija: `npm ci`, `npm run build`, 376 variklio ir 159 naršyklės testai praeina | |

**Iš antro bandymo su išgalvotais žmonėmis ištaisyta:** miesto verslui nebesiūlomi kaimo kvietimai, per jauna veikla įvardijama, pinigų ekranas ima tuos pačius savus pinigus kaip skaičiuoklė, formoje neleidžiama prašyti daugiau, nei kainuoja.

### Bandymas „skubanti buhalterė“ (17:25): 9 radiniai

Pagalbininkas, nematęs kodo, perėjo visą kelią su savo išgalvota 12 klientų lentele.

| Kas buvo negerai | Kaip dabar |
|---|---|
| „Automašina“ suprasta kaip įranga, „apmokyti darbuotojus“ – kaip įdarbinimas | Transportas ir mokymai |
| Kliento puslapyje „tinka, baigiasi gruodžio 30 d.“, laiške „tinkamos paramos neradau“ | Laiške klausiama, ar dokumentai paruošti ir ar pirkinys gali palaukti |
| Nesupratus, ko klientui reikia, laiške vis tiek siūlytos trys priemonės | Laiške tik klausimas |
| Klientui laiške „Kas esate?“ | „Kokia jūsų veiklos forma: UAB, MB…?“ |
| Ekrane „nieko“, CSV faile „Pasitikslinti“ | Sutampa |
| Parašius „Šiaulių“ patarta rašyti „Kauno r.“, o kliento puslapyje rodytos svetimų rajonų programos | „Šiaulių m.“ arba „Šiaulių r.“; svetimos nerodomos |
| Neatpažinta forma (ŽŪB) nutylėta | Pasakoma, kad jos neatpažinome |
| „Savivaldybė nepatikrinta… ieškojome ir neradome“ ir kiti netikslūs sakiniai | Pataisyta |
| Vilniaus r. formoje iš 6 darbuotojų 1 200 galėjo gyventi rajone | Klaida prie laukelio |

Palikta: CSV stulpelyje „Pirkimo tvarka“ – tie patys žodžiai kaip laiške klientui („pasitarkite su manimi“), nes taip prašyta 41 užduotyje.

### Ribų matematika (17:28): viena tikra klaida, 17 programų

Kai žmogus pažymėdavo du tikslus, programa imdavo didžiausią procentą iš vieno ir didžiausią ribą iš kito. Šiaulių r. steigimui duoda 100 % iki 150 €, įrangai – 80 % iki 3 000 €, o ekranas rodydavo 100 % iki 3 000 €. Tai galėjo nutikti 17 programų, kuriose skirtingiems tikslams skiriasi ir procentas, ir riba (pvz., Šiaulių r., Vilniaus r., Kėdainių r., Zarasų r.). Dabar procentas ir riba visada imami iš to paties tikslo – to, kuris duoda daugiausia.

`testai/ribos.test.ts` tikrina kiekvieną priemonę su visais vadovo profiliais, visomis tikslų poromis ir 13 kainų nuo 1 € iki 90 mln. €: parama neviršija ribos, procento ir kainos, su sava dalimi sudaro visą kainą, o brangesniam projektui neduodama mažiau.

### Du paskutiniai bandymai (17:31)

- **Formos ir failai.** Ištaisyta: klaidingas skaičius („5000-60000“) į formą patekdavo nukirptas; riba 470,50 € ekrane buvo 471 €; Kaišiadorių idėjos formoje du pranešimai prieštaravo vienas kitam; neperskaitytas „Excel“ „Unicode tekstas“. Keturių formų atsakymai atsiduria savo vietose, CSV suma sutampa su ekranu.
- **12 naujų žmonių.** Ištaisyta: skolininkui siūlyta kreiptis „jau dabar“ ir sakyta „visas sąlygas atitinkate“; „mūsų sąraše jos nėra“ rašyta, nors dotacija tik laukė atsakymo; derinių ekrane pažymėta nepasirinkta parama; „priimkite naujų dar sausį“ rodyta ir birželį.
- **Palikta – reikia vadovo sprendimo.** Šiaulių r. įraše parašyta `pirma_pirkti`, bet prie „ko nežinome“ – kad tvarka puslapyje nepaaiškinta. Kortelė todėl sako ir „pirma nusipirkite“, ir „nežinome“. Antraštėje ir pirmame sakinyje liepiame pirma paskambinti.

**Dėl `svv-anyksciu-r`:** vienas pagalbininkas užblokuotą Anykščių puslapį buvo atvėręs per kopiją kitu adresu. To turinio nenaudojome: programoje rodomas jūsų pačių įrašas be mūsų pataisų.

## Pasiūlymas savininkui dėl kainų (programoje nerodoma)

Paraiškos peržiūra – 149 € (tik kai parama nuo 1 500 €), klientų sąrašas buhalteriams – 29 € per mėnesį, priminimai – 4 € per mėnesį. Tai mūsų prielaidos, skaičiavimai – `VERSLAS.md`. Tokių paslaugų dar nėra; reikia jūsų sprendimo.

## Pranešimai vadovui
- **38 ankstesnes pataisas priėmėte, ačiū.** Po dvigubos patikros `data/pataisos.json` yra 36 naujos, kiekviena su pagrindu; svarbiausia – `invest-mtep` 1 500 000 €. Ankstesnės buvo: `ilte-portfelines3` ūkininkams 468 750 €, ne 2 812 500 €; `ukio-peremimas` 70 000 € perėmimui ir 200 000 € investicijoms, ne 270 000 €; `erasmus-verslininkams` 1 200 € ir `kulturos-stipendija` 800 € – per mėnesį; `kaimo-bendruomenes` turtui 3 500 €. Neteisinga būsena: `vvg-salcininku-verslas` priima iki 2027-02-15, `svv-svencioniu-r` – kasmet kovo 1 – gegužės 15 d.
- **`esfa-darbo-uzmokestis`:** „gauti neįmanoma“ nevisiškai tikslu – ILTE atsakymuose leidžiamos dvi paskolos po 25 000 €.
- **Jūsų įrašų pataisos** – `data/pataisos.json`. Jei įrašą pakeisite, mūsų pataisa jam nustoja galioti ir `npm run duomenys` tai pasako.
- **`di-vystymas-2`:** nuostatai reikalauja bent 145 000 € pajamų kasmet, todėl mažesnei IT įmonei dabar rodome „netinka“.
- **Užimtumo tarnybos subsidijos ir de minimis:** jūsų įrašuose `uzt-subsidija` ir `uzt-pameistryste` parašyta „Tai de minimis pagalba“. KOTIS registre visi keturi atversti Užimtumo tarnybos įrašai pažymėti „Valstybės pagalba“ ([pavyzdys](https://kotis.kt.gov.lt/paraiskos/view_item/id.2529128?export=pdf)), o tarnybos apraše minimi abu reglamentai. Prašome patikrinti. Kol kas skaitiklyje laikomės jūsų įrašo – tai atsargesnis variantas.
- **Kelmės r.:** paieškos santrauka teigia, kad verslo rėmimo programa panaikinta 2025 m. balandžio 24 d. (T-155), o šaltinis – [savivaldybės 2025 m. veiklos ataskaita](https://www.kelme.lt/wp-content/uploads/2026/05/Is-vedejos-Direktoriaus-2025-m.-ataskaita-2026-04-16.pdf). Pats dokumentas mums neatsidarė (403), todėl žmogui to nerašome. Prašome patikrinti.
- **„Iniciatyvos Kaunui“:** jūsų vienas įrašas ir mūsų du (socialinių paslaugų iki 80 %, kultūros iki 90 %) yra to paties kvietimo dalys. Palikome visus, jūsų rodomas pirmas.
- **Kaišiadorys:** mūsų du įrašus išėmėme, palikome jūsų.
- **Vienas statuso pavadinimas:** siūlau `patvirtintas` – „datos paskelbtos, priėmimas dar neprasidėjo“. Jei pakeisite `SCHEMA.md` ir savo failą, sulieti nieko perrašyti nereikės; jei ne – pervadinsime patys, kaip dabar.
- **Savivaldybės, kurių verslo programa yra, bet sąlygų neperskaitėme:** Akmenės r., Birštono, Elektrėnų, Ignalinos r., Jonavos r., Joniškio r., Kalvarijos, Kretingos r., Pagėgių, Pakruojo r., Rietavo, Rokiškio r., Šilalės r., Tauragės r., Utenos r. Nuorodos ir ištraukos – `data/savivaldybiu-zinios.json`. Atvėrę oficialų puslapį naršyklėje galėtumėte jas paversti tikrais įrašais.
- **Pirkimų tyrimas:** pirkimai.lt rašo, kad mažos vertės pirkime 30 % „neįprastai mažos kainos“ riba pirkėjui neprivaloma. Jūsų sąraše to nėra; programoje 30 % nerodome. Tas pats puslapis patvirtina, kad 70 000 ir 174 000 € ribos galioja ir 2027 m.
- **`tvarka`:** jos neturite, bet šaltinis pasako aiškiai: Raseiniai („išlaidoms, patirtoms per einamuosius ir už vienerius ankstesnius metus iki prašymo pateikimo“), Molėtai („patirtos vieneri metai iki paraiškos pateikimo dienos“), Radviliškis ir Šilutė (jūsų pačių sąlygos apie 12 mėnesių senumo išlaidas). Pažymėjome „pirma pirkti“. Jei nesutinkate – parašykite `pirma_teikti` arba pasakykite išimti.
- **Šiaulių r.:** jūsų `atmetimo_rizika` sako „grąžinami tik už tais pačiais metais jau sumokėtas išlaidas“. Panašu į „pirma pirkti“, bet pagal 16 užduotį rodome „paklauskite“.
- **Šiaulių m. konkursas vyresniems nei 45 m.:** gali dalyvauti ir dar neturintys veiklos. [Savivaldybės puslapyje](https://www.siauliai.lt/list/view/verslo-remimas) parašyta: „jei jis dalyvavo kaip fizinis asmuo, iki paramos teikimo sutarties pasirašymo dienos, turi įsteigti įmonę“. Jūsų įraše `gyventojas` neįtrauktas, todėl bedarbiui rodome „netinka“. Prašome pasitikrinti.
- **`di-vystymas-2`:** oficialiai pagrindinė veikla turi būti IT ir įmonė – mažoji ar vidutinė. Rodome kaip „pasitikrinkite patys“.
- **`zaliasis-eksperimentas`:** oficialiai dar reikia 3 metų veiklos, vidutinių pajamų nuo 145 000 € ir 51 % pajamų iš savo produkcijos.
- **`ilte-verslumas3`:** [oficialus puslapis](https://ilte.lt/visi-finansavimo-sprendimai/paskolos-verslumo-skatinimas-3-199) atsidaro, suma ir terminas patvirtinti – galima keisti iš „dalinai“.
- **`jaunuju-ukininku-paskola`:** ILTE nurodo sutartis iki 2029-12-31, jūsų kvietimo pabaiga 2027-05-28. Palikta jūsų.
