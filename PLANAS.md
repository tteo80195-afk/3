# Planas – Paramų radaras

Tikslas: per 3 minutes žmogus sužino, kokius pinigus realiai gali gauti, kiek tai kainuos laiko ir ką daryti pirmą dieną.

## 1. Veikiantis kelias (iki ~14:05)
- [x] Griežta duomenų schema ir jos tikrintuvas (`npm run duomenys`)
- [x] 10+ DEMO įrašų `data/priemones.json`
- [x] Taisyklių variklis pagal vadovo schemą: penki verdiktai, su paaiškinimu kiekvienai sąlygai
- [x] Automatinė būsena pagal terminą (Vilniaus laiku)
- [x] Tikimybės ir darbo valandų įvertis su matoma sudėtimi
- [x] Anketa (telefone – po vieną klausimą), atsakymai lieka įrenginyje
- [x] Rezultatai su „nes...“, įspėjimas dėl sukčių

## 2. Priemonės puslapis (iki ~14:45)
- [x] Skaičiuoklė: parama, savas indėlis, pinigų srautas pamėnesiui, kada grįš pinigai
- [x] Pirmos dienos planas ir atbulinis darbų grafikas
- [x] Dokumentų sąrašas su pažyma „jau turiu“
- [x] Terminų kalendorius ir `.ics` eksportas

## 3. Paraiškos juodraščio vedlys (iki ~15:35)
- [x] Paprasti klausimai → tvarkingas tekstas
- [x] Trūkumų patikra (sumos, skaičiai, terminai)
- [x] Eksportas į `.docx` ir PDF su lietuviškomis raidėmis

## 4. Viešieji pirkimai (iki ~16:30)
- [x] Kaip mažam meistrui dalyvauti – su oficialių šaltinių nuorodomis
- [x] Mažos vertės pirkimų paieškos vedlys
- [x] Pasiūlymo kainos skaičiuoklė ir pasiūlymo juodraštis

## 5. Verslo modelis (iki ~16:50)
- [x] Kainodaros puslapis kaip PLANAS, be mokėjimų

## 6. Kokybė ir branda (iki 17:55)
- [x] Nepriklausoma kodo peržiūra ir klaidų taisymas
- [x] Prieinamumo patikra visiems ekranams
- [x] `npm audit`, vieno failo versija išbandyti be serverio
- [x] Trumpas verslo modelio skaičiavimas `VERSLAS.md`

## 7. Tikri duomenys (vadovo užduotis 13:50)
- [x] A. Bent 20 tikrų priemonių su citata, nuoroda ir data; sulieta su vadovo failu (jo įrašai laimi)
- [x] B. 10 profilių su rankiniu atsakymu ir svarbiausia priemone
- [x] C. Kai niekas netinka – ko trūksta iki artimiausios ir ką daryti
- [x] D. Vieno puslapio santrauka buhalterei
- [x] Nuotraukos ir e2e su tikrais duomenimis

## 8. Vadovo 7–13 užduotys (po 1 rato)
- [x] 7. Būsimi kvietimai vertinami pagal jų pradžios dieną
- [x] 8. Pirma negrąžinami pinigai, tada paskolos ir garantijos; antraštė – vienas aiškus sakinys
- [x] 9. Tikimybės procentų nebėra, vietoj jų – kas šansus didina ir mažina
- [x] 10. Skolos įspėjimas viršuje
- [x] 11. Priemonės puslapis: pirma veiksmai, tada sąlygos
- [x] 12. Laukai `kontaktai`, `dokumentai`, `avansas`, `trukmes`, `konkurencija`
- [x] 13. Neskelbiamos apklausos riba 15 000 € be PVM

## 9. Vadovo 14–18 užduotys
- [x] 14. Plano datos nuo priėmimo pradžios
- [x] 15. Suma tik sutampančiam tikslui
- [x] 16. Pirma pirkti ar pirma teikti
- [x] 17. Planuotas kvietimas, kurio pradžia atėjo
- [x] 18. Nelaužomi tarpai, PDF smulkmenos

## 10. Patikra 14:40
- [x] ILTE žemės ūkio apyvartinių paskolų 1 000 000 € grupės riba ir 300 000 € bendra riba
- [x] Statusas „patvirtintas“ ir testas, kad statusas ir datos nesikirstų
- [x] Neoficiali data pažymėta prie paties termino
- [x] A. Kas pasikeitė nuo praėjusio karto
- [x] B. Deriniai ir de minimis skaitiklis
- [x] C. Grynieji: kada išleidžiu, kada grįžta, tiltas
- [x] D. Savivaldybių žemėlapis
- [x] E. Konsultanto režimas: 30 klientų iš CSV per 2 min.

## 11. Vadovo 19–22 užduotys
- [x] 19. Antraštė visiems 15 vadovo profilių
- [x] 20. DEMO tik testuose, visi priemonių puslapiai 360 px
- [x] 21. Skelbėjas prie pavadinimo, uždarytų skaičius pradžioje
- [x] 22. Ką žinome apie žmogaus savivaldybę

## 12. Patikra 15:30
- [x] 1. Klientams be pasiūlymo – kodėl ir ką vieną dalyką sužinoti
- [x] 2. Rikiavimas pagal pinigus ir laiką, „iš viso galima kreiptis dėl iki X €“
- [x] 3. Faktų auditas: visi 105 įrašai, pataisos `data/pataisos.json`
- [x] 4. Senatis 45 d. ir savaitinė `npm run nuorodos`
- [x] 5. Tikrų formų vedlys: Vilniaus r. ir Pasvalio r.
- [x] 6. `PARDAVIMAS.md`

## 13. Vadovo 23–30 užduotys
- [x] 23. Pirkimo žingsnis, kai pirma perkama
- [x] 24. Procento pakopos ir klausimas apie daikto kainą
- [x] 25. Skola antraštėje
- [x] 26. „Pasitikrinkite šiandien“
- [x] 27. Rezultatai ≤ 4 000 px, `nezino` ≤ 2 500 px
- [x] 28. Kainų puslapis išimtas
- [x] 29. Nauji duomenys
- [x] 30. Naršyklės testas suskaidytas pagal ekranus

## 14. Patikra 16:15
- [x] Mygtukai ≥ 44 px, pirmas vaizdas ≤ 1,5 s, žemėlapis nuslenka prie atsakymo
- [x] Parodomasis kelias buhalterei `#/pavyzdys`
- [x] Dar trys tikros formos: Kauno r. ir dvi Kaišiadorių r.
- [x] Savivaldybės be sąlygų: 8 naujos programos ir 91 LEADER kvietimas
- [ ] 16 savivaldybių verslo programų sąlygos: reikia žmogaus su naršykle (403)

## 15. Vadovo 31–37 užduotys
- [x] 31–37, žr. `EIGA.md`

## 16. Patikra 16:55, naujausia užduotis ir 38–43
- [x] Kvietimo biudžetas projektais, veikimas be interneto, pasiruošimo laikas, priminimai prieš 30, 14 ir 5 dienas
- [x] 28 atviri kvietimai: du nepriklausomi tikrintojai
- [x] Parodomasis kelias be „o kas čia?“
- [x] Savaitės vadovas `ATNAUJINIMAS.md`
- [x] Vadovo 38–43
- [ ] 15 savivaldybių verslo programų sąlygos: reikia žmogaus su naršykle (403)
- [ ] Pokalbis su tikra buhaltere

## Nuolat
- [ ] Po kiekvieno gabalo: testai, nuotraukos 390x844 ir 1440x900, commit, push, `git fetch` (šaka `uzduotys`)
- [x] Tikrų duomenų įkėlimas iš `DUOMENYS/`: `npm run duomenys` sulieja, `npm run nuorodos` patikrina citatas
