# UZDUOTYS – paramų ir viešųjų pirkimų radaras

Šį failą rašo projekto vadovas šakoje `uzduotys`. Code sesija jį skaito po kiekvieno darbo:
`git fetch origin && git show origin/uzduotys:UZDUOTYS.md`

**Produktas vienu sakiniu:** meistras telefone per 3 minutes sužino, kokius pinigus realiai gali gauti, kodėl tinka ar netinka ir ką daryti pirmą dieną.

**Bendros taisyklės Code sesijai**
- Dirbk savo šakoje `claude/...`. `main` ir `uzduotys` nekeisk.
- Imk pirmą neatliktą užduotį pagal svarbą (A → B → C). Baigęs įkelk ir eilutę įrašyk į `EIGA.md` savo šakoje: užduoties numeris, kas padaryta, kokia komanda patikrinta, kas NEpadaryta.
- Duomenys: `DUOMENYS/priemones.json`, schema `DUOMENYS/SCHEMA.md` (abu šakoje `uzduotys`). Priemonių pats nekurk ir sumų nespėliok. Kol failo nėra, testams naudok aiškiai pažymėtus išgalvotus įrašus, kurių galutinėje programoje negali likti.
- Repozicija vieša: jokių raktų, asmens duomenų, sekimo skriptų, išorinių užklausų vartotojo naršyklėje.
- Tekstai lietuviški, paprasti, be biurokratinės kalbos. Kiekviena suma ir terminas – su nuoroda į šaltinį ir patikrinimo data.
- Pirma veikianti funkcija, tada grožis.

Būsenos: `NEATLIKTA`, `TIKRINAMA` (Code sako, kad baigė), `PRIIMTA` (vadovas patikrino pats), `GRĄŽINTA` (su priežastimi).

---

## 1. Projekto karkasas ir vienos komandos paleidimas
- **Kodėl svarbu:** be to negaliu nieko patikrinti pats, o be automatinių testų kiekvienas ratas prasidės nuo spėliojimo.
- **Ką padaryti:** statinė svetainė (Vite + TypeScript, be serverio), veikianti ir iš poaplankio (GitHub Pages: santykiniai keliai). Skriptai: `npm run dev`, `npm run build`, `npm test`, `npm run e2e`. `README.md` su paleidimu. `EIGA.md`. Skriptas `npm run duomenys`, kuris parsiunčia `priemones.json` iš `origin/uzduotys` ir patikrina jį pagal schemą (klaida = nenulinis išėjimo kodas).
- **Kaip tikrinsiu:** švariame aplanke `npm ci && npm run build && npm test` praeina be klaidų; `dist/` atidarytas iš poaplankio `/3/` neduoda nė vienos 404; sugadinus vieną įrašo lauką `npm run duomenys` nutrūksta su įrašo `id`.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 2. Tinkamumo variklis
- **Kodėl svarbu:** tai visas produktas. Klaidingas „tinka“ kainuoja žmogui savaites darbo.
- **Ką padaryti:** gryna funkcija `vertink(profilis, priemone, siandien)` pagal `SCHEMA.md`: trireikšmė logika, penki verdiktai (`gali_dabar`, `ruoskis`, `patikslink`, `laukti`, `netinka`), visos priežastys su tekstu. Data visada perduodama parametru. Jokio atsitiktinumo, jokio DI.
- **Kaip tikrinsiu:** vienetų testai kiekvienam `op` su TAIP, NE ir NEŽINOMA; terminas šiandien = dar galima, vakar = `laukti`; `null` profilyje niekada neduoda `gali_dabar`, jei sąlyga kieta; paleisiu savo 10 profilių (`DUOMENYS/profiliai.json`, atsiras per pirmą ratą) ir lyginsiu su rankiniu atsakymu: tikslas 100 % sutapimas.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 3. Klausimynas telefonui, iki 3 minučių
- **Kodėl svarbu:** meistras pildo stovėdamas objekte. Jei klausimų per daug ar neaišku, ką spausti, jis išeis.
- **Ką padaryti:** vienas klausimas ekrane, dideli mygtukai, daugiausia 10 klausimų. Pirmi trys: kas esi (forma), kur (savivaldybė su paieška, visos 60), ko nori (tikslai, keli). Klausimai, kurių atsakymas nieko nebekeičia, praleidžiami (gyventojui be veiklos neklausti apyvartos). Visur „Nežinau“ ir „Atgal“. Prie sudėtingų – vieno sakinio paaiškinimas. Atsakymai išlieka perkrovus puslapį ir yra mygtukas juos ištrinti.
- **Kaip tikrinsiu:** Playwright 390×844: nuo pradžios iki rezultatų ne daugiau kaip 14 paspaudimų elektrikui su individualia veikla; visi mygtukai ≥ 44 px; nėra horizontalaus slinkimo ties 360 px; viskas pereinama klaviatūra; perkrovus atsakymai lieka.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 4. Rezultatų puslapis: pinigai, priežastis, pirma diena
- **Kodėl svarbu:** čia žmogus gauna atsakymą, dėl kurio atėjo.
- **Ką padaryti:** viršuje viena eilutė: kiek priemonių tinka dabar ir kuri realiausia (nesumuok visų maksimumų, tai melas). Tada grupės: Gali dabar, Ruoškis, Trūksta atsakymo, Laukti, Netinka (suskleista). Kortelėje: pavadinimas, tipas (dotacija ar paskola aiškiai atskirta), suma, savas įnašas, likusios dienos iki termino, kodėl tinka (sąrašas), ko pasitikrinti pačiam, pirmos dienos žingsniai, šaltinis ir patikrinimo data. „Trūksta atsakymo“ kortelėje klausimą galima atsakyti vietoje, ir rezultatas persiskaičiuoja.
- **Kaip tikrinsiu:** paskola niekur nevadinama parama be žodžio „paskola“; kiekviena kortelė turi veikiančią oficialią nuorodą ir datą; `patikimumas: dalinai` įrašai matomai pažymėti ir rodo `ko_nezinom`; atsakius trūkstamą klausimą kortelė persikelia be perkrovimo; tuščias rezultatas pasako, ką daryti, o ne tik „nerasta“.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 5. Savo įnašo ir pinigų srauto skaičiuotuvas
- **Kodėl svarbu:** dauguma dotacijų grąžina jau išleistus pinigus. Mažas verslas žlunga ne dėl atmetimo, o dėl to, kad neturi iš ko sumokėti pirma.
- **Ką padaryti:** kortelėje įvedus planuojamą projekto sumą parodyti: kiek duos (ne daugiau už ribą), kiek savų, kiek reikės sumokėti iš anksto. Jei nuosavų lėšų mažiau, aiškus įspėjimas. Kai intensyvumas ar riba nežinomi, nerodyti išgalvoto skaičiaus.
- **Kaip tikrinsiu:** projektas 10 000 €, intensyvumas 65 %, riba 5 000 € → duos 5 000, savų 5 000; be ribos → 6 500 ir 3 500; `intensyvumas.max: null` → parašyta „šaltinyje nenurodyta“.
- **Svarba:** B
- **Būsena:** NEATLIKTA

## 6. Pirmos dienos planas, kurį galima išsinešti
- **Kodėl svarbu:** nuo „gali gauti“ iki „padariau“ dauguma sustoja. Lapas rankoje tai pakeičia.
- **Ką padaryti:** mygtukas „Mano planas“: pasirinktos priemonės, žingsniai, dokumentai, kontaktai, terminai. Spausdinama į vieną–du A4 lapus; terminų `.ics` failas kalendoriui; nuoroda, kurioje atsakymai yra po `#` (nesiunčiami į serverį).
- **Kaip tikrinsiu:** Playwright PDF ≤ 2 puslapiai su 3 priemonėmis, tekstas nenukirptas; `.ics` importuojasi (RFC 5545, `\r\n`, datos teisingos); nuoroda naujame lange atkuria tą patį rezultatą.
- **Svarba:** B
- **Būsena:** NEATLIKTA
