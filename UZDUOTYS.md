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
- **Būsena:** PRIIMTA (12-28 14:00: `npm ci`, build, 103 testai ir 38 naršyklės testai pas mane praėjo; tikri duomenys jau šakoje, paleisk `npm run duomenys`)

## 2. Tinkamumo variklis
- **Kodėl svarbu:** tai visas produktas. Klaidingas „tinka“ kainuoja žmogui savaites darbo.
- **Ką padaryti:** gryna funkcija `vertink(profilis, priemone, siandien)` pagal `SCHEMA.md`: trireikšmė logika, penki verdiktai (`gali_dabar`, `ruoskis`, `patikslink`, `laukti`, `netinka`), visos priežastys su tekstu. Data visada perduodama parametru. Jokio atsitiktinumo, jokio DI.
- **Kaip tikrinsiu:** vienetų testai kiekvienam `op` su TAIP, NE ir NEŽINOMA; terminas šiandien = dar galima, vakar = `laukti`; `null` profilyje niekada neduoda `gali_dabar`, jei sąlyga kieta; paleisiu savo 10 profilių (`DUOMENYS/profiliai.json`, atsiras per pirmą ratą) ir lyginsiu su rankiniu atsakymu: tikslas 100 % sutapimas.
- **Svarba:** A
- **Būsena:** GRĄŽINTA dėl vieno dalyko, žr. 7 užduotį. 208 iš 209 verdiktų sutapo su rankiniais

## 3. Klausimynas telefonui, iki 3 minučių
- **Kodėl svarbu:** meistras pildo stovėdamas objekte. Jei klausimų per daug ar neaišku, ką spausti, jis išeis.
- **Ką padaryti:** vienas klausimas ekrane, dideli mygtukai, daugiausia 10 klausimų. Pirmi trys: kas esi (forma), kur (savivaldybė su paieška, visos 60), ko nori (tikslai, keli). Klausimai, kurių atsakymas nieko nebekeičia, praleidžiami (gyventojui be veiklos neklausti apyvartos). Visur „Nežinau“ ir „Atgal“. Prie sudėtingų – vieno sakinio paaiškinimas. Atsakymai išlieka perkrovus puslapį ir yra mygtukas juos ištrinti.
- **Kaip tikrinsiu:** Playwright 390×844: nuo pradžios iki rezultatų ne daugiau kaip 14 paspaudimų elektrikui su individualia veikla; visi mygtukai ≥ 44 px; nėra horizontalaus slinkimo ties 360 px; viskas pereinama klaviatūra; perkrovus atsakymai lieka.
- **Svarba:** A
- **Būsena:** PRIIMTA (14 paspaudimų, 44 px, 360 px, klaviatūra – patikrinta)

## 4. Rezultatų puslapis: pinigai, priežastis, pirma diena
- **Kodėl svarbu:** čia žmogus gauna atsakymą, dėl kurio atėjo.
- **Ką padaryti:** viršuje viena eilutė: kiek priemonių tinka dabar ir kuri realiausia (nesumuok visų maksimumų, tai melas). Tada grupės: Gali dabar, Ruoškis, Trūksta atsakymo, Laukti, Netinka (suskleista). Kortelėje: pavadinimas, tipas (dotacija ar paskola aiškiai atskirta), suma, savas įnašas, likusios dienos iki termino, kodėl tinka (sąrašas), ko pasitikrinti pačiam, pirmos dienos žingsniai, šaltinis ir patikrinimo data. „Trūksta atsakymo“ kortelėje klausimą galima atsakyti vietoje, ir rezultatas persiskaičiuoja.
- **Kaip tikrinsiu:** paskola niekur nevadinama parama be žodžio „paskola“; kiekviena kortelė turi veikiančią oficialią nuorodą ir datą; `patikimumas: dalinai` įrašai matomai pažymėti ir rodo `ko_nezinom`; atsakius trūkstamą klausimą kortelė persikelia be perkrovimo; tuščias rezultatas pasako, ką daryti, o ne tik „nerasta“.
- **Svarba:** A
- **Būsena:** GRĄŽINTA, žr. 8, 9 ir 10 užduotis

## 5. Savo įnašo ir pinigų srauto skaičiuotuvas
- **Kodėl svarbu:** dauguma dotacijų grąžina jau išleistus pinigus. Mažas verslas žlunga ne dėl atmetimo, o dėl to, kad neturi iš ko sumokėti pirma.
- **Ką padaryti:** kortelėje įvedus planuojamą projekto sumą parodyti: kiek duos (ne daugiau už ribą), kiek savų, kiek reikės sumokėti iš anksto. Jei nuosavų lėšų mažiau, aiškus įspėjimas. Kai intensyvumas ar riba nežinomi, nerodyti išgalvoto skaičiaus.
- **Kaip tikrinsiu:** projektas 10 000 €, intensyvumas 65 %, riba 5 000 € → duos 5 000, savų 5 000; be ribos → 6 500 ir 3 500; `intensyvumas.max: null` → parašyta „šaltinyje nenurodyta“.
- **Svarba:** B
- **Būsena:** TIKRINAMA (su tikrais duomenimis tikrinsiu kitame rate)

## 6. Pirmos dienos planas, kurį galima išsinešti
- **Kodėl svarbu:** nuo „gali gauti“ iki „padariau“ dauguma sustoja. Lapas rankoje tai pakeičia.
- **Ką padaryti:** mygtukas „Mano planas“: pasirinktos priemonės, žingsniai, dokumentai, kontaktai, terminai. Spausdinama į vieną–du A4 lapus; terminų `.ics` failas kalendoriui; nuoroda, kurioje atsakymai yra po `#` (nesiunčiami į serverį).
- **Kaip tikrinsiu:** Playwright PDF ≤ 2 puslapiai su 3 priemonėmis, tekstas nenukirptas; `.ics` importuojasi (RFC 5545, `\r\n`, datos teisingos); nuoroda naujame lange atkuria tą patį rezultatą.
- **Svarba:** B
- **Būsena:** TIKRINAMA (su tikrais duomenimis tikrinsiu kitame rate)

---

# Po 1 rato (12-28 14:00)

**Bendras įspūdis:** pagrindas stiprus, variklis tikslus, dizainas tvarkingas. Bet paleidus su tikrais duomenimis pirmas patarimas žmogui yra klaidingas. Tai svarbiau už visa kita, todėl 7–10 daryk pirmiausia ir naujų dalių nepradėk.

## 7. Būsimus kvietimus vertinti pagal jų pradžios dieną
- **Kodėl svarbu:** ūkininkui, kurio ūkiui 10 mėnesių, programa sako „netinka“ kvietimui, kuris atsidaro 2027-09-01 ir reikalauja 12 mėnesių. Rugsėjį jam bus 18 mėnesių. Dėl tokios klaidos žmogus nepasiruoš ir praras iki 25 000 €.
- **Ką padaryti:** jei `terminas.nuo` ateityje, `veiklos_men` prieš lyginant padidinti mėnesiais nuo šiandien iki `nuo`. Taikyti ir `ne_maziau`, ir `ne_daugiau`. Intervalams pridėti prie abiejų galų. Kai rezultatas pasikeitė dėl to, parašyti: „Dabar per anksti, bet kvietimo pradžioje jau tiks“ arba „Dabar tiktų, bet iki kvietimo pradžios peraugsite ribą“. `gyventojas` su 0 mėnesių lieka 0. `amzius` keisti negalime (gimtadienio nežinome), todėl jei iki kvietimo pradžios žmogus gali peržengti ribą, rodyti įspėjimą.
- **Kaip tikrinsiu:** `DUOMENYS/profiliai.json` prieš `DUOMENYS/priemones.json` – 100 % sutapimas. Pridėk šį palyginimą į `npm test`, kad skaitytų abu failus.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 8. „Realiausia“ turi būti realiausia: dotacija prieš paskolą
- **Kodėl svarbu:** elektrikui su 22 000 € apyvarta, norinčiam įrankių, programa viršuje siūlo „Paskola iki 3 000 000 €“. Tikras atsakymas – jo rajono savivaldybės 3 000 € dotacija, kuri atsidaro po 35 dienų, bet ji paslėpta apačioje. Tai pagrindinio pažado sulaužymas.
- **Ką padaryti:** rikiavimas: 1) negrąžinami pinigai (`dotacija`, `subsidija`, `ismoka`) prieš `paskola`, tada `garantija`; 2) vietinė priemonė prieš bendrą; 3) sumos dydžio atitikimas: jei `suma.max` daugiau nei 20 kartų viršija apyvartą ar projekto sumą, žemyn. Antraštės sakinys turi du variantus: „Dabar galite kreiptis dėl X“ ir „Realiausi pinigai atsidaro vasario 1 d.: X“. Jei tinka tik paskolos ar garantijos, taip ir parašyti: „Negrąžinamos paramos dabar neradome. Yra paskolos.“ Skaičius antraštėje neturi sudėti dotacijų su garantijomis. Paskoloms ir garantijoms stambiai nerodyti „iki 3 000 000 €“, rodyti `suma.tekstas` paprastu šriftu.
- **Kaip tikrinsiu:** profiliui `elektrikas` pirmas sakinys mini Šiaulių rajono programą ir datą; `kirpeja-liudijimas` – Radviliškio programą; `mb-3-zmones` – aiškiai pasakyta, kad tai paskolos, jei dotacijos įrangai nėra.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 9. Išimti išgalvotus tikimybės procentus
- **Kodėl svarbu:** „Tikimybė 35–65 %“ paremta ne duomenimis, o mūsų pačių parinktais koeficientais. Užrašas „mūsų įvertis“ to neišgelbsti: žmogus skaičiumi patikės ir pagal jį rinksis. Produktas parduoda sąžiningumą, todėl išgalvotas skaičius jam pavojingesnis nei jokio.
- **Ką padaryti:** procentų niekur nerodyti. Vietoj jų „Kas padidina šansus“ ir „Kas mažina šansus“ sąrašai iš tų pačių dedamųjų, be skaičių. Jei duomenyse atsiras laukas `konkurencija` (tikri skaičiai, pvz. „2026 m. 568 paraiškos“), rodyti jį su šaltiniu. Darbo valandas galima palikti kaip „apie 1–2 dienas“, be tikslių „13–27 valandos“.
- **Kaip tikrinsiu:** programos tekste nėra nė vieno tikimybės procento; `grep -rn "Tikimybė"` ekranuose tuščias.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 10. Skola VMI ar „Sodrai“: vienas įspėjimas viršuje
- **Kodėl svarbu:** IT įmonei su skola programa viršuje siūlo 138 000 € dotaciją, tarsi viskas gerai. Su skola beveik visur atmeta.
- **Ką padaryti:** jei `skolos: true`, virš rezultatų aiškus blokas: „Pirma sutvarkykite skolą. Su skola VMI ar „Sodrai“ dauguma skelbėjų paraišką atmeta. Dėl mokėjimo dalimis kreipkitės į VMI ar „Sodrą“.“ Prie kiekvienos `gali_dabar` kortelės – trumpa pastaba, jei priemonės sąlygose apie skolas nieko nepasakyta: „Ar skola leidžiama, pasitikslinkite“.
- **Kaip tikrinsiu:** profilis `it-su-skola`: blokas matomas nepaslinkus ekrano telefone.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 11. Priemonės puslapis: pirma atsakymas, tada sąlygos
- **Kodėl svarbu:** telefone puslapis yra 5 200 px, o pirmos dienos žingsniai prasideda maždaug ketvirtame ekrane. Meistras iki jų neprislinks.
- **Ką padaryti:** tvarka: pavadinimas ir skelbėjas, suma ir terminas, „Ką daryti pirmą dieną“, pinigų skaičiuotuvas, „Kodėl tinka“, „Pasitikrinkite patys“, „Dėl ko atmeta“, dokumentai, terminų planas. Antra pusė suskleista. Kai `patikimumas: patvirtinta`, bet yra `ko_nezinom`, antraštė „Ko dar nežinome“, o ne „Patikrinta tik iš dalies“ (tas tekstas tik `dalinai`). Sakinio pradžia didžiąja raide („Iki 3 000 € per metus“). Tenkinamos minkštos sąlygos (`ispeja` + TAIP) kortelėje nerodyti: dabar 18 mėnesių veikiančiam rodoma varnelė prie „Ilgiau nei 3 metus veikiantiems tinka tik išimtys“.
- **Kaip tikrinsiu:** 390×844: pirmas žingsnis matomas ne žemiau kaip per 1,5 ekrano; puslapis ≤ 3 000 px, kol nieko neišskleista.
- **Svarba:** B
- **Būsena:** NEATLIKTA

## 12. Nauji nebūtini laukai: `kontaktai`, `dokumentai`, `avansas`, `trukmes`, `konkurencija`
- **Kodėl svarbu:** prašei jų EIGA.md, sprendimas – taip. Tikras telefono numeris pirmą dieną naudingesnis už bet kokį patarimą.
- **Ką padaryti:** priimti schemoje (aprašas `SCHEMA.md`). `kontaktai` rodyti prie pirmo žingsnio, telefoną kaip `tel:` nuorodą. `dokumentai` pakeičia bendrą sąrašą, jei yra. `avansas: 0` reiškia, kad pinigai grąžinami tik po išlaidų: skaičiuotuve visa projekto suma tampa „reikės sumokėti iš anksto“.
- **Kaip tikrinsiu:** Šiaulių rajono įrašas: telefonas paspaudžiamas, 6 dokumentai iš duomenų, 5 000 € projektas rodo 5 000 € iš anksto.
- **Svarba:** B
- **Būsena:** NEATLIKTA

## 13. Neskelbiamos apklausos riba meistrams
- **Kodėl svarbu:** iki tos ribos įstaiga gali paklausti vieno tiekėjo be skelbimo. Tai greičiausias kelias į pirmą viešąjį užsakymą.
- **Ką padaryti:** atsakymas į tavo prašymą: Viešųjų pirkimų tarnyba nurodo, kad neskelbiama apklausa bendruoju atveju galima, kai numatoma sutarties vertė neviršija 15 000 € be PVM, ir tada galima kreiptis ir į vieną tiekėją. Šaltinis: `https://klausk.vpt.lt/hc/lt/articles/115005398229`. Parodyti pirkimų puslapyje su nuoroda ir laišku įstaigai („Dirbu rajone, galiu pateikti kainą darbams iki 15 000 €“). Išsami medžiaga bus `DUOMENYS/VIESIEJI-PIRKIMAI.md`.
- **Kaip tikrinsiu:** riba, „be PVM“ ir nuoroda matomi; tekste nėra pažado, kad įstaiga privalo atsakyti.
- **Svarba:** B
- **Būsena:** NEATLIKTA
