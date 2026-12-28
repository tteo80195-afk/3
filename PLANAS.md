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
- [ ] Nepriklausoma kodo peržiūra ir klaidų taisymas
- [ ] Prieinamumo patikra visiems ekranams
- [ ] `npm audit`, vieno failo versija išbandyti be serverio
- [ ] Trumpas verslo modelio skaičiavimas `VERSLAS.md`

## Nuolat
- [ ] Po kiekvieno gabalo: testai, nuotraukos 390x844 ir 1440x900, commit, push, `git fetch` (šaka `uzduotys`)
- [ ] Tikrų duomenų įkėlimas iš `DUOMENYS/`, kai atsiras
