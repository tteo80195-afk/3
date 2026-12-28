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
- **Būsena:** PRIIMTA (12-28 15:36: 1155 iš 1155 verdiktų sutapo su rankiniais)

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
- **Būsena:** PRIIMTA (per 8–10 užduotis)

## 5. Savo įnašo ir pinigų srauto skaičiuotuvas
- **Kodėl svarbu:** dauguma dotacijų grąžina jau išleistus pinigus. Mažas verslas žlunga ne dėl atmetimo, o dėl to, kad neturi iš ko sumokėti pirma.
- **Ką padaryti:** kortelėje įvedus planuojamą projekto sumą parodyti: kiek duos (ne daugiau už ribą), kiek savų, kiek reikės sumokėti iš anksto. Jei nuosavų lėšų mažiau, aiškus įspėjimas. Kai intensyvumas ar riba nežinomi, nerodyti išgalvoto skaičiaus.
- **Kaip tikrinsiu:** projektas 10 000 €, intensyvumas 65 %, riba 5 000 € → duos 5 000, savų 5 000; be ribos → 6 500 ir 3 500; `intensyvumas.max: null` → parašyta „šaltinyje nenurodyta“.
- **Svarba:** B
- **Būsena:** PRIIMTA (per 15 užduotį)

## 6. Pirmos dienos planas, kurį galima išsinešti
- **Kodėl svarbu:** nuo „gali gauti“ iki „padariau“ dauguma sustoja. Lapas rankoje tai pakeičia.
- **Ką padaryti:** mygtukas „Mano planas“: pasirinktos priemonės, žingsniai, dokumentai, kontaktai, terminai. Spausdinama į vieną–du A4 lapus; terminų `.ics` failas kalendoriui; nuoroda, kurioje atsakymai yra po `#` (nesiunčiami į serverį).
- **Kaip tikrinsiu:** Playwright PDF ≤ 2 puslapiai su 3 priemonėmis, tekstas nenukirptas; `.ics` importuojasi (RFC 5545, `\r\n`, datos teisingos); nuoroda naujame lange atkuria tą patį rezultatą.
- **Svarba:** B
- **Būsena:** PRIIMTA (per 14 užduotį); liko 23 ir 24

---

# Po 1 rato (12-28 14:00)

**Bendras įspūdis:** pagrindas stiprus, variklis tikslus, dizainas tvarkingas. Bet paleidus su tikrais duomenimis pirmas patarimas žmogui yra klaidingas. Tai svarbiau už visa kita, todėl 7–10 daryk pirmiausia ir naujų dalių nepradėk.

## 7. Būsimus kvietimus vertinti pagal jų pradžios dieną
- **Kodėl svarbu:** ūkininkui, kurio ūkiui 10 mėnesių, programa sako „netinka“ kvietimui, kuris atsidaro 2027-09-01 ir reikalauja 12 mėnesių. Rugsėjį jam bus 18 mėnesių. Dėl tokios klaidos žmogus nepasiruoš ir praras iki 25 000 €.
- **Ką padaryti:** jei `terminas.nuo` ateityje, `veiklos_men` prieš lyginant padidinti mėnesiais nuo šiandien iki `nuo`. Taikyti ir `ne_maziau`, ir `ne_daugiau`. Intervalams pridėti prie abiejų galų. Kai rezultatas pasikeitė dėl to, parašyti: „Dabar per anksti, bet kvietimo pradžioje jau tiks“ arba „Dabar tiktų, bet iki kvietimo pradžios peraugsite ribą“. `gyventojas` su 0 mėnesių lieka 0. `amzius` keisti negalime (gimtadienio nežinome), todėl jei iki kvietimo pradžios žmogus gali peržengti ribą, rodyti įspėjimą.
- **Kaip tikrinsiu:** `DUOMENYS/profiliai.json` prieš `DUOMENYS/priemones.json` – 100 % sutapimas. Pridėk šį palyginimą į `npm test`, kad skaitytų abu failus.
- **Svarba:** A
- **Būsena:** PRIIMTA

## 8. „Realiausia“ turi būti realiausia: dotacija prieš paskolą
- **Kodėl svarbu:** elektrikui su 22 000 € apyvarta, norinčiam įrankių, programa viršuje siūlo „Paskola iki 3 000 000 €“. Tikras atsakymas – jo rajono savivaldybės 3 000 € dotacija, kuri atsidaro po 35 dienų, bet ji paslėpta apačioje. Tai pagrindinio pažado sulaužymas.
- **Ką padaryti:** rikiavimas: 1) negrąžinami pinigai (`dotacija`, `subsidija`, `ismoka`) prieš `paskola`, tada `garantija`; 2) vietinė priemonė prieš bendrą; 3) sumos dydžio atitikimas: jei `suma.max` daugiau nei 20 kartų viršija apyvartą ar projekto sumą, žemyn. Antraštės sakinys turi du variantus: „Dabar galite kreiptis dėl X“ ir „Realiausi pinigai atsidaro vasario 1 d.: X“. Jei tinka tik paskolos ar garantijos, taip ir parašyti: „Negrąžinamos paramos dabar neradome. Yra paskolos.“ Skaičius antraštėje neturi sudėti dotacijų su garantijomis. Paskoloms ir garantijoms stambiai nerodyti „iki 3 000 000 €“, rodyti `suma.tekstas` paprastu šriftu.
- **Kaip tikrinsiu:** profiliui `elektrikas` pirmas sakinys mini Šiaulių rajono programą ir datą; `kirpeja-liudijimas` – Radviliškio programą; `mb-3-zmones` – aiškiai pasakyta, kad tai paskolos, jei dotacijos įrangai nėra.
- **Svarba:** A
- **Būsena:** PRIIMTA (antraštė 15 iš 15)

## 9. Išimti išgalvotus tikimybės procentus
- **Kodėl svarbu:** „Tikimybė 35–65 %“ paremta ne duomenimis, o mūsų pačių parinktais koeficientais. Užrašas „mūsų įvertis“ to neišgelbsti: žmogus skaičiumi patikės ir pagal jį rinksis. Produktas parduoda sąžiningumą, todėl išgalvotas skaičius jam pavojingesnis nei jokio.
- **Ką padaryti:** procentų niekur nerodyti. Vietoj jų „Kas padidina šansus“ ir „Kas mažina šansus“ sąrašai iš tų pačių dedamųjų, be skaičių. Jei duomenyse atsiras laukas `konkurencija` (tikri skaičiai, pvz. „2026 m. 568 paraiškos“), rodyti jį su šaltiniu. Darbo valandas galima palikti kaip „apie 1–2 dienas“, be tikslių „13–27 valandos“.
- **Kaip tikrinsiu:** programos tekste nėra nė vieno tikimybės procento; `grep -rn "Tikimybė"` ekranuose tuščias.
- **Svarba:** A
- **Būsena:** PRIIMTA (tikimybių tekste nėra)

## 10. Skola VMI ar „Sodrai“: vienas įspėjimas viršuje
- **Kodėl svarbu:** IT įmonei su skola programa viršuje siūlo 138 000 € dotaciją, tarsi viskas gerai. Su skola beveik visur atmeta.
- **Ką padaryti:** jei `skolos: true`, virš rezultatų aiškus blokas: „Pirma sutvarkykite skolą. Su skola VMI ar „Sodrai“ dauguma skelbėjų paraišką atmeta. Dėl mokėjimo dalimis kreipkitės į VMI ar „Sodrą“.“ Prie kiekvienos `gali_dabar` kortelės – trumpa pastaba, jei priemonės sąlygose apie skolas nieko nepasakyta: „Ar skola leidžiama, pasitikslinkite“.
- **Kaip tikrinsiu:** profilis `it-su-skola`: blokas matomas nepaslinkus ekrano telefone.
- **Svarba:** A
- **Būsena:** PRIIMTA (blokas 220 px nuo viršaus); antraštei žr. 25

## 11. Priemonės puslapis: pirma atsakymas, tada sąlygos
- **Kodėl svarbu:** telefone puslapis yra 5 200 px, o pirmos dienos žingsniai prasideda maždaug ketvirtame ekrane. Meistras iki jų neprislinks.
- **Ką padaryti:** tvarka: pavadinimas ir skelbėjas, suma ir terminas, „Ką daryti pirmą dieną“, pinigų skaičiuotuvas, „Kodėl tinka“, „Pasitikrinkite patys“, „Dėl ko atmeta“, dokumentai, terminų planas. Antra pusė suskleista. Kai `patikimumas: patvirtinta`, bet yra `ko_nezinom`, antraštė „Ko dar nežinome“, o ne „Patikrinta tik iš dalies“ (tas tekstas tik `dalinai`). Sakinio pradžia didžiąja raide („Iki 3 000 € per metus“). Tenkinamos minkštos sąlygos (`ispeja` + TAIP) kortelėje nerodyti: dabar 18 mėnesių veikiančiam rodoma varnelė prie „Ilgiau nei 3 metus veikiantiems tinka tik išimtys“.
- **Kaip tikrinsiu:** 390×844: pirmas žingsnis matomas ne žemiau kaip per 1,5 ekrano; puslapis ≤ 3 000 px, kol nieko neišskleista.
- **Svarba:** B
- **Būsena:** PRIIMTA (puslapis 2 959 px)

## 12. Nauji nebūtini laukai: `kontaktai`, `dokumentai`, `avansas`, `trukmes`, `konkurencija`
- **Kodėl svarbu:** prašei jų EIGA.md, sprendimas – taip. Tikras telefono numeris pirmą dieną naudingesnis už bet kokį patarimą.
- **Ką padaryti:** priimti schemoje (aprašas `SCHEMA.md`). `kontaktai` rodyti prie pirmo žingsnio, telefoną kaip `tel:` nuorodą. `dokumentai` pakeičia bendrą sąrašą, jei yra. `avansas: 0` reiškia, kad pinigai grąžinami tik po išlaidų: skaičiuotuve visa projekto suma tampa „reikės sumokėti iš anksto“.
- **Kaip tikrinsiu:** Šiaulių rajono įrašas: telefonas paspaudžiamas, 6 dokumentai iš duomenų, 5 000 € projektas rodo 5 000 € iš anksto.
- **Svarba:** B
- **Būsena:** PRIIMTA (`tel:` veikia, 5 000 € iš anksto)

## 13. Neskelbiamos apklausos riba meistrams
- **Kodėl svarbu:** iki tos ribos įstaiga gali paklausti vieno tiekėjo be skelbimo. Tai greičiausias kelias į pirmą viešąjį užsakymą.
- **Ką padaryti:** atsakymas į tavo prašymą: Viešųjų pirkimų tarnyba nurodo, kad neskelbiama apklausa bendruoju atveju galima, kai numatoma sutarties vertė neviršija 15 000 € be PVM, ir tada galima kreiptis ir į vieną tiekėją. Šaltinis: `https://klausk.vpt.lt/hc/lt/articles/115005398229`. Parodyti pirkimų puslapyje su nuoroda ir laišku įstaigai („Dirbu rajone, galiu pateikti kainą darbams iki 15 000 €“). Išsami medžiaga bus `DUOMENYS/VIESIEJI-PIRKIMAI.md`.
- **Kaip tikrinsiu:** riba, „be PVM“ ir nuoroda matomi; tekste nėra pažado, kad įstaiga privalo atsakyti.
- **Svarba:** B
- **Būsena:** PRIIMTA

---

# Tarp 1 ir 2 rato (12-28 14:25)

**Duomenys atnaujinti:** `priemones.json` dabar 77 įrašai, 33 savivaldybės; `profiliai.json` 15 profilių, variklis sutampa 1154 iš 1155 (likęs – 7 užduotis). Paleisk `npm run duomenys`. Nauja medžiaga: `VIESIEJI-PIRKIMAI.md`, `ATMETIMO-PRIEZASTYS.md`, `KONKURENTAI.md`, `NEITRAUKTA.md`.

## 14. Plano datos: teikti pradžioje, o ne paskutinę savaitę
- **Kodėl svarbu:** elektriko plane parašyta „rugsėjo 25 d. Pateikti paraišką“, nors savivaldybės priėmimas prasideda vasario 1 d. ir pinigai gali baigtis anksčiau. Telšiuose 2026 m. jie baigėsi balandžio 15 d. Žmogus, paklausęs mūsų plano, liks be pinigų. Tai žalingas patarimas.
- **Ką padaryti:** `grafikas()` skaičiuoti nuo pradžios, kai `terminas.nuo` ateityje: „Pateikti paraišką“ = `nuo` (jei savaitgalis – kita darbo diena), o pasiruošimo darbai atgal nuo jos. Jei iki pradžios liko mažiau nei reikia darbams, suspausti, bet ne ankstesnė kaip šiandien. Kai priemonė jau atvira ar nuolatinė: pateikti per 3 savaites nuo šiandien, bet ne vėliau kaip 5 dienos iki `iki`. Paskutinę dieną rodyti atskirai kaip ribą. Konkursams su balais (`tipas: dotacija` ir terminas ilgesnis nei 0, bet trumpesnis nei 60 dienų) galima palikti skaičiavimą nuo galo.
- **Kaip tikrinsiu:** `elektrikas` + `svv-siauliu-r`: „Pateikti paraišką“ 2027-02-01, visi darbai iki tos dienos, `.ics` tas pats. `sodyba-moletai` + `vvg-moletu-turizmas` (sausio 11 – vasario 22 d.): lieka nuo galo. Nė viena data ne praeityje.
- **Svarba:** A
- **Būsena:** PRIIMTA (Šiaulių r. vasario 1 d.); pirkimo žingsnio trūksta, žr. 23

## 15. Projekto sumą taikyti tik priemonėms, kurių tikslas sutampa
- **Kodėl svarbu:** elektrikas įrašo 5 000 € įrankiams, o planas rodo: prekių ženklų fondas „duotų 700 €, jūsų dalis 4 300 €“, darbuotojo subsidija „duotų 3 750 €“. Įrankių nei vienas, nei kitas nefinansuoja. Tai klaidingi skaičiai prie teisingų priemonių. Jaunajam ūkininkui rodoma „jūsų dalis 0 €“, nes 100 % galioja ne visoms išlaidoms.
- **Ką padaryti:** jei `tikslasSutampa === false`, sumos neskaičiuoti, rodyti `suma.tekstas` ir „Šiai priemonei reikia atskiro projekto“. Jei `intensyvumas.max` yra 100, bet `intensyvumas.tekstas` mini ir mažesnį procentą, rodyti „nuo mažesnio iki didesnio“ arba leisti pasirinkti, o „jūsų dalis 0 €“ nerodyti be paaiškinimo. Rezultatuose priemones, kurių tikslas nesutampa, rodyti atskirai po „Kitos galimybės, ne jūsų pirkiniui“.
- **Kaip tikrinsiu:** `elektrikas`, 5 000 €: `sme-fund-2027` ir `uzt-subsidija` kortelėse ir PDF nėra „jūsų dalis“; `svv-siauliu-r` lieka 3 000 ir 2 000.
- **Svarba:** A
- **Būsena:** PRIIMTA

## 16. „Pirma pirkite“ arba „pirma teikite“
- **Kodėl svarbu:** savivaldybės dažnai grąžina tik už jau nupirktą daiktą, o kitur nupirkus anksčiau parama prarandama. Tai dažniausia brangi klaida, ir nė vienas konkurentas jos aiškiai neparodo.
- **Ką padaryti:** naujas nebūtinas laukas `tvarka` (17 įrašų jau turi). Kortelėje ir plane iškart po sumos viena eilutė: „Pirma nusipirkite ir apmokėkite, tada prašykite“ arba „Nepirkite, kol negavote patvirtinimo“. Kai lauko nėra: „Prieš pirkdami paklauskite, ar išlaidos turi būti patirtos iki ar po paraiškos“.
- **Kaip tikrinsiu:** `svv-marijampoles` rodo pirmą variantą, `sme-fund-2027` antrą, `svv-siauliu-r` trečią; matoma ir PDF.
- **Svarba:** A
- **Būsena:** PRIIMTA

## 17. Planuotas kvietimas, kurio pradžia jau atėjo
- **Kodėl svarbu:** sausio 12 d. Molėtų sodybos savininkui 60 000 € kvietimas vis dar bus tarp „Ruoškitės“, nors jis veikiausiai jau atviras ir baigsis po šešių savaičių. (Tai mano schemos spraga, ne tavo klaida.)
- **Ką padaryti:** kai `planuojamas` ir `nuo <= šiandien <= iki`, verdiktas lieka `ruoskis`, bet kortelė rodoma pačiame viršuje su užrašu „Turėjo prasidėti sausio 11 d. Pasitikrinkite šiandien“, mygtuku į šaltinį ir likusiomis dienomis. Terminų puslapyje tas pats.
- **Kaip tikrinsiu:** testas su data 2027-01-12, profilis `sodyba-moletai`: `vvg-moletu-turizmas` pirmas sąraše.
- **Svarba:** B
- **Būsena:** PRIIMTA (tikrinta su 2027-01-12); tekstui žr. 26

## 18. Smulkmenos, kurios gadina pasitikėjimą
- **Kodėl svarbu:** skaičius, perskeltas per dvi eilutes, telefone skaitomas klaidingai: „nuo 3“ ir kitoje eilutėje „000 €“.
- **Ką padaryti:** visuose iš duomenų rodomuose tekstuose tarp skaičiaus grupių ir prieš `€`, `%`, `d.`, `m.` dėti nelaužomą tarpą. PDF eilutė „Skelbia ir į klausimus atsako“ dabar stambesnė už pagrindinį tekstą, turi būti smulkesnė. Dokumentų sąrašas neturi likti vienas antrame lape, jei telpa pirmame.
- **Kaip tikrinsiu:** 390 px ir PDF: nė viena suma neperskelta; `elektrikas` su 3 priemonėmis telpa į vieną lapą arba antrame lape yra daugiau nei dokumentai.
- **Svarba:** B
- **Būsena:** PRIIMTA (PDF 2 lapai, antrame yra ir priemonė)

---

# Po 2 rato (12-28 14:50)

**Pataisymas (15:36): čia buvo parašyta, kad naujo kodo nuo 13:49 nėra. Tai buvo mano klaida.** Mano kopija siuntėsi tik `main`, todėl 15 tavo įkėlimų (14:11–15:16) nemačiau. 2 rato kritika buvo apie seną 960b4be.

## 19. Antraštė visiems profiliams
- **Kodėl svarbu:** patikrinau antraštę visiems profiliams. Kirpėjai, bedarbei kepėjai ir sodybos kūrėjui „realiausia“ yra „Erasmus jauniesiems verslininkams“ (stažuotė užsienyje), nors jie nori įrangos. Ūkininkui siūlomas kvietimas, kuriam liko 2 dienos ir reikia partnerių. Teisinga antraštė buvo tik 2 profiliams iš 13.
- **Ką padaryti:** papildyti 8 užduoties rikiavimą: 1) tikslas turi sutapti, kitaip priemonė niekada nebūna antraštėje; 2) jei iki termino liko mažiau dienų nei mūsų pačių vertinamas darbas (arba mažiau nei 7), į antraštę netinka, kortelėje „Liko 2 dienos, greičiausiai nebespėsite“; 3) `ruoskis` dotacija, prasidedanti per 6 mėnesius ir tinkanti tikslui, yra prieš `gali_dabar` paskolą; 4) jei nėra nieko – sąžiningas sakinys, o ne artimiausias atsitiktinis variantas.
- **Kaip tikrinsiu:** `profiliai.json` naujas laukas `pirmoji`: 15 iš 15 sutampa; `null` reiškia, kad antraštėje pasakyta, jog negrąžinamų pinigų šiam tikslui neradome arba trūksta atsakymo. Įdėk tai į `npm test`.
- **Svarba:** A
- **Būsena:** PRIIMTA

## 20. Tikri duomenys šakoje ir testai su jais
- **Kodėl svarbu:** šakoje vis dar 12 DEMO įrašų. Atsidaręs programą žmogus mato išgalvotas priemones, o testai tikrina ne tai, ką jis matys.
- **Ką padaryti:** `npm run duomenys`, įkelti `data/priemones.json`. DEMO palikti tik testų aplanke. Naršyklės testas pereina visų priemonių puslapius 360 px pločiu: nėra horizontalaus slinkimo ir žodžių `undefined`, `NaN`, `null`. Dabar lūžta `zaliasis-eksperimentas` (401 px): ilgas el. pašto adresas neperkeliamas, reikia `overflow-wrap: anywhere`.
- **Kaip tikrinsiu:** `grep -ri demo data/ dist/` tuščias; testas eina per visus įrašus, 0 perpildymų.
- **Svarba:** A
- **Būsena:** PRIIMTA (77 mano įrašų puslapiai 360 px pločiu be klaidų)

## 21. Skelbėjas šalia pavadinimo
- **Kodėl svarbu:** keliolika savivaldybių programų vadinasi beveik vienodai: „Smulkiojo ir vidutinio verslo rėmimas“. Terminų sąraše, plane ir kortelėje nesimato, kieno ji.
- **Ką padaryti:** po pavadinimu visur rodyti `skelbia`. Pradžios ekrane „53 iš 53 galimybių“ paaiškinti: kiek dar priemonių yra uždarytos ir laukia kito kvietimo.
- **Kaip tikrinsiu:** terminų puslapyje `elektrikas`: matoma „Šiaulių rajono savivaldybė“; `.ics` įvykio pavadinime taip pat.
- **Svarba:** B
- **Būsena:** PRIIMTA

## 22. Pasakyti, ką žinome apie žmogaus savivaldybę
- **Kodėl svarbu:** vilnietis ar panevėžietis dabar negauna jokio ženklo, ar jo savivaldybė nieko neduoda, ar mes jos nepatikrinome. Tyla čia yra melas: Vilniuje, Kaune, Klaipėdoje ir Panevėžyje gyvena didelė dalis vartotojų.
- **Ką padaryti:** naujas failas `DUOMENYS/savivaldybes.json` (aprašas `SCHEMA.md`). Rezultatuose viena eilutė pagal `verslo_programa`: `yra` – nieko papildomo; `yra_be_salygu` – „Jūsų savivaldybė turi programą, bet sąlygų dar nepatikrinome“ ir `pastaba`; `nerasta` – `pastaba`; `netikrinta` – sąžiningai pasakyti. `npm run duomenys` parsiunčia ir šį failą.
- **Kaip tikrinsiu:** `mb-3-zmones` (Kaunas), `bedarbis-pradeda` (Utena) ir Visaginas: trys skirtingi sakiniai; `elektrikas`: eilutės nėra.
- **Svarba:** A
- **Būsena:** PRIIMTA (Kaunas, Utena, Visaginas – skirtingi sakiniai)

---

# Po 3 rato (12-28 15:36), tikrintas b8f416e

**Įspūdis:** didelis šuolis. 2–22 užduotys priimtos po mano paties patikros. Praėjo build, 229 testai, 89 iš 90 naršyklės testų (vienas – 30), antraštės 15 iš 15, 77 priemonių puslapiai. Dabar svarbiausia nebe naujos dalys, o skaičių teisingumas ir trumpumas. **Naujų ekranų nepradėk, kol 23–27 nebaigtos.** Aš dar netikrinau `deriniai`, `pinigai` ir `klientai` skaičių, tai darysiu 4 rate.

**Atsakymai į tavo pranešimus:** `patvirtintas` priimtas į schemą ir duomenis. Kelmė, Šiaulių m. konkursai (`gyventojas`), `invest-mtep` 1 800 000 €, `di-vystymas-2` (tik IT), `ilte-verslumas3`, `tvarka` penkioms savivaldybėms, 30 % taisyklė ir 70 000 / 174 000 € ribos – pataisyta. `zaliasis-eksperimentas` reikalavimai jau buvo. `uzt-*` de minimis: šaltiniai skiriasi, todėl tekstas dabar siunčia pasiklausti. „Iniciatyvos Kaunui“: palik mano įrašą, savo du išimk. `jaunuju-ukininku-paskola`: lieka mano terminas, nes paraiška teikiama per kvietimą. Savivaldybes iš `savivaldybiu-zinios.json` tikrinsiu tarp ratų.

## 23. „Pirma pirkti“ planas turi turėti pirkimą
- **Kodėl svarbu:** elektriko plane parašyta: sausio 9 d. turėti kainas, vasario 1 d. pateikti paraišką. Bet savivaldybė grąžina už jau sumokėtas išlaidas. Žmogus ateis vasario 1 d. be sąskaitos ir prašymas kris. Planas šiuo metu veda į atmetimą.
- **Ką padaryti:** kai `tvarka: pirma_pirkti`, planas: gauti kainas → nusipirkti ir apmokėti banko pavedimu (tais metais, kuriuos leidžia `saskaita`) → susirinkti sąskaitą ir banko išrašą → pateikti. Pirkti siūlyti sausį, kad spėtų į pirmą priėmimo dieną; jei nespės, teikti iškart sumokėjus. Prieš pirkimo žingsnį vienas sakinys: „Pirkite tik tai, ką pirktumėte ir be paramos: grąžinimas negarantuotas“. Darbo datų nedėti savaitgaliais (sausio 9 d. – šeštadienis).
- **Kaip tikrinsiu:** `elektrikas` + `svv-siauliu-r`: ekrane, PDF ir `.ics` yra pirkimo ir apmokėjimo žingsnis 2027 m. ir prieš pateikimą; nė viena darbo data ne šeštadienį ar sekmadienį; `sme-fund-2027` pirkimo žingsnio prieš paraišką neturi.
- **Svarba:** A
- **Būsena:** PRIIMTA (planas: sausio 12 d. pirkti ir apmokėti, vasario 1 d. prašymas)

## 24. Pakopos: procentas pagal daikto kainą ir žmogų
- **Kodėl svarbu:** elektrikui už 5 000 € įrankių rodome „duotų iki 3 000 €“. Šiaulių r. 80 % grąžina tik už daiktą nuo 3 000 € ir kai veikla iki 2 metų. Už keletą smulkių įrankių tikras atsakymas – 1 500 €. Suklydome dvigubai, ir klaida buvo mano duomenyse.
- **Ką padaryti:** palaikyti lauką `pakopos` (`SCHEMA.md`). Atmesti pakopas, kurių sąlygos netenkinamos arba projekto suma mažesnė už `vienetas_nuo`. Jei lieka kelios ir jos skiriasi tik daikto kaina, klausti vietoje: „Ar bent vienas daiktas kainuoja 3 000 € ar daugiau?“ Kol neatsakyta, rodyti mažesnę sumą ir „gali būti iki 3 000 €, jei…“. Lauką turi 2 įrašai; tavo `dalys` ten, kur `pakopos` yra, nebenaudoti.
- **Kaip tikrinsiu:** `elektrikas`, įranga, 5 000 €: neatsakius 1 500 €, „ne“ 1 500 €, „taip“ 3 000 €; 2 000 € projektas: 1 000 €. Tas pats su 30 mėnesių veikla: 1 500 €. `kirpeja-liudijimas`: matomas procentas, ne „šaltinyje nenurodyta“.
- **Svarba:** A
- **Būsena:** PRIIMTA (1 500 / 3 000 / 1 000 €); tuščioms pakopoms žr. 34

## 25. Su skola antraštė negali kviesti teikti paraiškos
- **Kodėl svarbu:** profiliui su skola didžiausiomis raidėmis parašyta „Dabar galite kreiptis“, o po ja geltoname langelyje „Pirma sutvarkykite skolą“. Žmogus perskaitys tik pirmą.
- **Ką padaryti:** kai `skolos: true`, antraštė „Pirma sutvarkykite skolą“, toliau „Sutvarkius realiausia: X“. Ženklas „Tinka“ prie kortelių, kuriose skolos sąlyga nežinoma, keičiamas į „Tiktų be skolos“.
- **Kaip tikrinsiu:** `it-su-skola`: pirmame ekrane nėra „Dabar galite kreiptis“ ir nė vieno žalio „Tinka“ prie dotacijos be skolos sąlygos; `pirmoji` lieka tas pats.
- **Svarba:** A
- **Būsena:** PRIIMTA

## 26. Turėjusio prasidėti kvietimo tekstai sau neprieštarauja
- **Kodėl svarbu:** 2027-01-12 antraštė sako „Pasitikrinkite šiandien“, o žemiau „paraiškų dar nepriima“ ir „Kol laukiate“. Žmogus nesupras, ar skubėti.
- **Ką padaryti:** tokiems įrašams atskira grupė „Pasitikrinkite šiandien“ be „dar nepriima“. Antraštės pastraipą suskaidyti į trumpus sakinius: dabar vienas sakinys jungia keturias mintis ir gramatiškai lūžta („…atitinkate, ji skirta būtent tokiems kaip jūs, pinigų grąžinti nereikia ir…“).
- **Kaip tikrinsiu:** data 2027-01-12, `sodyba-moletai`: puslapyje nėra „dar nepriima“ ir „Kol laukiate“ prie šios priemonės; nė vienas antraštės sakinys neilgesnis kaip 14 žodžių.
- **Svarba:** B
- **Būsena:** PRIIMTA (testas su 2027-01-12)

## 27. Rezultatai per tris ekranus, ne per septyniasdešimt
- **Kodėl svarbu:** rezultatų puslapio aukštis 390 px pločiu: elektrikas 4 128 px, sodyba 6 480 px, kooperatyvas 8 109 px, o atsakiusiam „nežinau“ – 57 457 px. Tai 68 telefono ekranai. Kas mažiausiai žino, gauna daugiausia teksto.
- **Ką padaryti:** pilna kortelė tik pirmoms dviem kiekvienos grupės priemonėms, kitos – viena eilutė (pavadinimas, skelbėjas, suma, data), išskleidžiama paspaudus. Kai trūksta daug atsakymų, vietoj sąrašo – 1–3 klausimai, kurie labiausiai sumažina neaiškumą, ir mygtukas „Rodyti visas“.
- **Kaip tikrinsiu:** nieko neišskleidus visi 15 profilių ≤ 4 000 px, `nezino` ≤ 2 500 px ir jame matomas klausimas be slinkimo.
- **Svarba:** A
- **Būsena:** PRIIMTA (ilgiausias 3 783 px, `nezino` 2 441 px)

## 28. Kainų puslapį paslėpti
- **Kodėl svarbu:** rodome 149 €, 29 € ir 4 € kainas paslaugoms, kurių nėra. Savininkas dėl jų nesprendė, o programa, kuri įspėja apie sukčius, neturi pati rodyti neegzistuojančių pasiūlymų.
- **Ką padaryti:** nuorodą „Kainos“ išimti iš viso meniu ir poraštės, `#/kainos` nukreipti į pradžią. Medžiagą perkelti į `EIGA.md` kaip pasiūlymą savininkui.
- **Kaip tikrinsiu:** programoje nėra „149 €“, „svarstoma kaina“ ir nuorodos į `kainos`.
- **Svarba:** B
- **Būsena:** PRIIMTA

## 29. Nauji duomenys
- **Kodėl svarbu:** pasikeitė 5 savivaldybių tvarka, statusai ir reikalavimai; sena versija dar rodo netikslias sumas.
- **Ką padaryti:** `npm run duomenys`; išimti `nvo-kauno-m-paslaugos` ir `nvo-kauno-m-kultura`; peržiūrėti `papildymai.json`, kad neliktų laukų, kuriuos jau turi vadovo įrašai (`tvarka`, `dalys` prie `pakopos`).
- **Kaip tikrinsiu:** `kauno-asociacija` mato vieną „Iniciatyvos Kaunui“; antraštės 15 iš 15; `npm run duomenys` nerašo „laukas schemoje neaprašytas“.
- **Svarba:** A
- **Būsena:** PRIIMTA; naujas failas – 35

## 30. Naršyklės testas, kuris kartais krinta
- **Kodėl svarbu:** `e2e/tikri.spec.ts:75` pas mane krito po 20 s bendrame paleidime, o vienas praėjo per 8 s. Testas, kuris krinta be priežasties, išmoko nekreipti dėmesio į raudoną.
- **Ką padaryti:** suskaidyti pagal ekranus arba duoti jam `test.setTimeout(60_000)`.
- **Kaip tikrinsiu:** `npm run e2e` tris kartus iš eilės be klaidų dviejų branduolių kompiuteryje.
- **Svarba:** C
- **Būsena:** PRIIMTA (147 iš 147 vienu paleidimu)

---

# Po 4 rato (12-28 16:19), tikrintas 056c105

**Įspūdis:** 23–30 priimtos. Build, 265 testai ir 147 naršyklės testai praėjo, išorinių užklausų iš programos nėra. Faktų auditas buvo naudingiausias šios dienos darbas: 33 iš 71 atverto įrašo buvo klaidingi, ir dauguma klaidų mano. Pataisas priėmiau. Iš 34 tavo neatvertų įrašų 23 perskaičiau pats.

**Eilė: 35, 31, 33, 34, 32, 36, 37.** Naujų ekranų nepradėk.

## 31. Atlyginimo subsidija skaičiuojama nuo projekto kainos
- **Kodėl svarbu:** klientų sąraše stogdengiams rodoma „Įdarbinimas subsidijuojant, iki 30 000 €“. Tai 75 % nuo 40 000 € projekto. Iš tikrųjų mokama 50–75 % vieno darbuotojo atlyginimo, ne daugiau kaip 1,5 minimalios algos per mėnesį, dažniausiai iki 6 mėnesių. Suma kelis kartus per didelė, o buhalterė ją parodys klientui.
- **Ką padaryti:** laukas `pagrindas: "atlyginimas"`. Tokiai priemonei iš projekto kainos nieko neskaičiuoti nei kortelėje, nei plane, nei klientų sąraše, CSV ar laiške; rodyti `suma.tekstas`. Į bendrą klientų sumą neįtraukti ir tai pasakyti.
- **Kaip tikrinsiu:** programoje, laiške ir CSV nėra „30 000 €“ prie `uzt-subsidija`; testas visoms priemonėms su `pagrindas`.
- **Svarba:** A
- **Būsena:** PRIIMTA

## 32. Klientų suma turi sutapti su sąrašu
- **Kodėl svarbu:** viršuje parašyta 161 400 €, o sudėjus 15 rodomų eilučių išeina 159 000 €. Buhalterė sudės pirmiausia tai. Vienas nesutapimas, ir ji nebetikės kitais skaičiais.
- **Ką padaryti:** viršuje rodyti lygiai tų sumų, kurios matomos, sumą (po vieną iš kliento). CSV pabaigoje – ta pati suma.
- **Kaip tikrinsiu:** testas: antraštės suma = eilučių suma, su 30 pavyzdinių klientų ir su atsitiktiniais.
- **Svarba:** A
- **Būsena:** PRIIMTA (29 850 € = 7 eilučių suma, sudėjau pats)

## 33. Projektas mažesnis už mažiausią sumą
- **Kodėl svarbu:** IT įmonei su 5 000 € projektu antraštėje siūlomas DI kvietimas, kortelėje geltonai pažymėta „Duotų iki 4 000 €“, o žemiau – „Mažiausia galima suma 40 000 €, jūsų projektas per mažas“. Trys teiginiai, kurių du neteisingi.
- **Ką padaryti:** kai parama nuo projekto sumos mažesnė už `suma.min`: „Duotų iki“ nerodyti, antraštėje ir klientų sąraše nesiūlyti, kortelę perkelti į „Kitos galimybės“ su sakiniu „Reikia didesnio projekto: bent N €“. N skaičiuoti pagal procentą. Kol projekto kaina neįrašyta, viskas lieka kaip dabar.
- **Kaip tikrinsiu:** `it-su-skola` su 5 000 € ir su 100 000 €; `pirmoji` testas be projekto kainos lieka 15 iš 15.
- **Svarba:** A
- **Būsena:** PRIIMTA (5 000 € ir 100 000 €)

## 34. Kai tikslui netinka nė viena pakopa
- **Kodėl svarbu:** Kėdainiuose įrangai pinigus duoda tik pirmaisiais veiklos metais. Trejų metų grožio salonui programa dabar rodytų „Tinka“ ir „šaltinyje nenurodyta“. Teisingas atsakymas – įrangai nebeduoda.
- **Ką padaryti:** jei pasirinktam tikslui visos pakopos NE, tikslas laikomas nesutampančiu: priemonė eina į „Kitos galimybės“ su priežastimi iš pakopos teksto („Įranga – tik pirmaisiais veiklos metais“). Jei nežinoma, klausti.
- **Kaip tikrinsiu:** Kėdainių r., įranga, 30 mėn. – ne tarp „Gali dabar“ savo tikslui, priežastis matoma; 8 mėn. – 60 %, iki 3 000 €. `kirpeja-liudijimas`: 20 %, iki 2 000 € (50 % Radviliškyje – tik naujai jaunimo įmonei, ne verslo liudijimui).
- **Svarba:** A
- **Būsena:** PRIIMTA (Kėdainiai 8 ir 30 mėn.; `kirpeja-liudijimas` 20 %)

## 35. Vadovo failas po audito
- **Kodėl svarbu:** pataisos dabar yra mano faile. Du to paties fakto šaltiniai vėl išsiskirs.
- **Ką padaryti:** `npm run duomenys`. Iš `data/pataisos.json` ir `data/papildymai.json` išimti mano 79 priemones (audito istoriją palikti atskirame faile, jei reikia), `PO_AUDITO` išvalyti: tris pataisytus atsakymus įrašiau į `profiliai.json`. Išbandžiau atskiroje kopijoje: krinta 4 testai, visi dėl pasenusių laukiamų reikšmių.
- **Kaip tikrinsiu:** `npm run duomenys` be įspėjimų; mano įrašuose tavo pataisų 0; `npm test` žalias; antraštės 15 iš 15.
- **Svarba:** A
- **Būsena:** PRIIMTA; 38 naujas pataisas priėmiau, žr. 40

## 36. Pinigų grafikas ir planas turi sakyti tą patį
- **Kodėl svarbu:** plane pirkti liepiama sausio 12 d., o „Kada išleisite, kada grįš“ skaičiuoja nuo vasario. Lentelėje liepą „Gaunate 1 500 €“, bet „Lieka −3 000 €“, o skaičiuoklėje tą patį mėnesį −1 500 €. Atrodo kaip aritmetikos klaida.
- **Ką padaryti:** pradinis pirkimo mėnuo iš plano datų. Lentelėje stulpelis „Mėnesio gale“ abiejuose ekranuose, mažiausia mėnesio suma – tik kai skiriasi, atskirai parašyta.
- **Kaip tikrinsiu:** `elektrikas`, 5 000 €, savų 2 000 €: abiejuose ekranuose pirkimas sausį, gavus 1 500 € lieka −1 500 €.
- **Svarba:** B
- **Būsena:** PRIIMTA

## 37. „Verslumo skatinimo 3“ atlyginimo kompensacijos riba
- **Kodėl svarbu:** tavo įraše `esfa-darbo-uzmokestis` parašyta „iki 25 000 €“, o audite pats radai, kad iš didžiausios 25 000 € paskolos išeina iki 12 500 €. Žmogui rodomas dvigubai didesnis skaičius, kurio gauti neįmanoma.
- **Ką padaryti:** `suma.max` 12 500 ir tekstas „iki pusės panaudotos paskolos, taigi iki 12 500 €“. Taip pat peržiūrėti savo 27 įrašus: ar nėra ribų, kurias kita sąlyga daro nepasiekiamas.
- **Kaip tikrinsiu:** programoje prie šios priemonės nėra „25 000 €“ kaip gaunamos sumos.
- **Svarba:** B
- **Būsena:** PRIIMTA

---

# Po 5 rato (12-28 17:07), tikrintas 3025b5c

**Praėjo:** build, 349 testai, 157 naršyklės testai, antraštės 15 iš 15, 20 ekranų telefone be nė vieno prieinamumo pažeidimo (axe, WCAG 2.2 AA), išorinių užklausų nėra. Iš 7 atsitiktinių LEADER įrašų dviejų datas (Jonavos ir Zarasų) patvirtinau oficialiuose puslapiuose, kitų penkių patikrinti nespėjau. Tavo Kupiškio r. sumos ir Visagino terminas sutampa su oficialiais puslapiais.

**NUO DABAR TIK TAISYMAI. Naujų ekranų, priemonių ir funkcijų nepradėk. Paskutinis įkėlimas iki 17:35, kad spėčiau patikrinti.** Eilė: 38, 39, 40, 41, 43, 42.

## 38. Antraštė neturi liepti pirkti
- **Kodėl svarbu:** kirpėjai su 800 € santaupų didžiausiomis raidėmis parašyta „Pirma nusipirkite (jums trūks 4 200 €), tada prašykite“. Ji išleistų 5 000 €, o gautų daugiausia 1 000 €, ir tai negarantuota. Žmogus antraštę supras kaip patarimą. Tai pavojingiausias sakinys programoje.
- **Ką padaryti:** `pirma_pirkti` antraštė: „Grąžina dalį už pirkinį: X“. Po ja pirmas sakinys: „Prieš pirkdami paskambinkite ir paklauskite, ar pirkinys tinka ir ar dar yra pinigų.“ Trūkstamą sumą rodyti kitame sakinyje kaip įspėjimą, ne kaip veiksmą. Kai savų pinigų trūksta: „Pirkti skolintais pinigais dėl paramos neverta: grąžintų tik iki N €“. Kortelėje ir plane tvarka „pirma pirkite“ lieka.
- **Kaip tikrinsiu:** nė vienos antraštės (15 profilių, su projekto kaina ir be jos) nėra žodžio „nusipirkite“; `kirpeja-liudijimas` su 5 000 € pirmame ekrane mato raginimą paskambinti; `pirmoji` 15 iš 15.
- **Svarba:** A
- **Būsena:** PRIIMTA (12-28 17:46, 65f17a3): 15 profilių, nė vienoje antraštėje nėra „nusipirkite“

## 39. Kai žmogus nepasakė, ko nori
- **Kodėl svarbu:** į viską atsakius „Nežinau“ antraštė sako „Dabar galite kreiptis: Įdarbinimas subsidijuojant“, o elektrikui be tikslo – „Erasmus jauniesiems verslininkams. Skirta būtent tokiems kaip jūs“. Nei vienas to neprašė.
- **Ką padaryti:** kai tikslas nežinomas, antraštė – klausimas „Kam reikia pinigų?“ su pasirinkimais vietoje, o ne priemonė. „Skirta būtent tokiems kaip jūs“ rodyti tik kai tikslas pasirinktas ir sutampa. `erasmus-verslininkams` mano faile gavo `tik_jei`.
- **Kaip tikrinsiu:** 10 kartų „Nežinau“ nuo pradžios: antraštėje nėra „Dabar galite kreiptis“; `elektrikas` be tikslo – klausimas; `nezino` ir kiti 14 profilių nepasikeitė.
- **Svarba:** A
- **Būsena:** PRIIMTA (12-28 17:46, 65f17a3): „Nežinau“ kelias baigiasi klausimu „Kam reikia pinigų?“

## 40. Paskutinis duomenų suliejimas
- **Kodėl svarbu:** visas 38 tavo pataisas perkėliau į savo failą. Pridėjau Jurbarko r. fondą (oficialus nuostatų PDF): dabar 80 įrašų.
- **Ką padaryti:** `npm run duomenys`, iš `pataisos.json` išimti mano priemones. Mano `jaunuju-ukininku-dotacija` ir `labai-smulkiu-ukiu` turi po kelias papildomas sąlygas, jos lieka. Savivaldybių žemėlapyje Jurbarkas – „sąlygas patikrinome“.
- **Kaip tikrinsiu:** `npm test` žalias, `npm run duomenys` be klaidų, Jurbarko r. įrankiams 5 000 € → 2 490 €.
- **Svarba:** A
- **Būsena:** PRIIMTA (12-28 17:46, 65f17a3): suliejimas be klaidų; Jurbarko r. įrankiams 2 490 €, iš viso iki 3 735 €

## 41. Laiške klientui – pirkimo tvarka
- **Kodėl svarbu:** buhalterės laiške apie Vilniaus r. fondą nieko nepasakyta, ar pirkti prieš prašymą, ar po jo. Klientas nupirks ne tada ir kaltins ją. Tai brangiausia paraiškų klaida.
- **Ką padaryti:** prie kiekvienos priemonės laiške viena eilutė iš `tvarka`: „Pirmiausia perkama, tada prašoma. Prieš pirkdami pasitarkite su manimi“ arba „Nieko nepirkite, kol negautas patvirtinimas“, arba „Prieš pirkdami paklauskite“. Tas pats CSV stulpelyje.
- **Kaip tikrinsiu:** `#/pavyzdys` laiške ir kliento puslapio laiške eilutė yra; testas visoms trims reikšmėms.
- **Svarba:** A
- **Būsena:** PRIIMTA (12-28 17:46, 65f17a3): laiške ir CSV stulpelyje „Pirkimo tvarka“ yra

## 42. Pradžios ekrano sąrašas
- **Kodėl svarbu:** pradžioje po klausimu rodoma „180 iš 180“ ir 12 eilučių „dar tikriname“, kai žmogus dar nieko neatsakė. Tai tik ilgina puslapį.
- **Ką padaryti:** iki pirmo atsakymo rodyti vieną eilutę: „Tikriname N galimybių: dotacijos, paskolos, nemokama pagalba“. Sąrašas – tik po atsakymo.
- **Kaip tikrinsiu:** pradžia 390 px pločiu ≤ 1 400 px.
- **Svarba:** C
- **Būsena:** PRIIMTA (12-28 17:46, 65f17a3): pagrindinė dalis 1 385 px, sąrašas tik po pirmo atsakymo

## 43. Švari pabaiga
- **Kodėl svarbu:** savininkas atsidarys šaką be mūsų.
- **Ką padaryti:** `README.md`: paleidimas trimis komandomis, kas veikia, kas ne, kas neišbandyta. `EIGA.md` skaičiai sutampa su tikrove (įrašų, testų, savivaldybių). Darbo medis švarus, visi įkėlimai šakoje.
- **Kaip tikrinsiu:** švari kopija: `npm ci && npm run build && npm test && npm run e2e`; `README.md` skaičiai lygūs mano suskaičiuotiems.
- **Svarba:** A
- **Būsena:** PRIIMTA (12-28 17:46, 65f17a3): švarioje kopijoje `npm ci`, surinkimas, 376 testai praėjo; naršyklės 158 iš 159, žr. 44 ir 45

# Po galutinio rato (12-28 17:47), tikrintas 65f17a3

Šie darbai lieka po 17:50. Pirmi du – programai, kiti – žmogui su naršykle ar telefonu.

## 44. Be interneto puslapis kartais tuščias
- **Kodėl svarbu:** paleidus taip, kaip rašo README (`npx vite preview`), ir išjungus internetą, perkrautas puslapis visiškai tuščias. Priežastis: serveris siunčia `Vary: Origin`, `<script crossorigin>` siunčia `Origin`, o talpykla pildoma be jo, todėl `caches.match` neranda. Serveryje be `Vary` veikia. Code testas to nemato, nes jo serveris tos antraštės nesiunčia.
- **Ką padaryti:** `src/sw/sw.js` ieškoti su `{ ignoreVary: true }`.
- **Kaip tikrinsiu:** `vite preview`, atidaryti, palaukti 3 s, išjungti internetą, perkrauti: matyti antraštė ir „Nėra interneto“. Naršyklės testas su serveriu, kuris siunčia `Vary: Origin`.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 45. Testas „klientų lentelė įkeliama išjungus internetą“ krinta apkrautame kompiuteryje
- **Kodėl svarbu:** pilname paleidime krito (20 s), atskirai 3 iš 3 praėjo. Kartais krentančiu testu nustojama tikėti.
- **Ką padaryti:** prieš išjungiant internetą sulaukti, kol puslapio „Klientai“ failai tikrai atsisiųsti.
- **Kaip tikrinsiu:** trys pilni `npm run e2e` iš eilės be klaidų.
- **Svarba:** B
- **Būsena:** NEATLIKTA

## 46. Paskutinės vadovo pataisos
- **Kodėl svarbu:** Šiaulių r. kortelė sako ir „pirma nusipirkite“, ir „nežinome“. Sprendimas: `pirma_pirkti` teisinga – siauliurajonas.lt rašo, kad grąžinamos einamaisiais metais patirtos išlaidos. Neaiškumas iš įrašo išimtas, 10 jūsų pataisų priimta.
- **Ką padaryti:** `npm run duomenys`, iš `pataisos.json` išimti mano priimtus įrašus.
- **Kaip tikrinsiu:** Šiaulių r. kortelėje nebėra „nežinome“ apie pirkimo tvarką; visi testai praeina.
- **Svarba:** B
- **Būsena:** NEATLIKTA

## 47. 15 savivaldybių sąlygos (žmogui su naršykle)
- **Kodėl svarbu:** jų programos yra, bet svetainės mūsų įrankių neįsileidžia (403), todėl vietos žmogus gauna „sąlygų nežinome“.
- **Ką padaryti:** atverti puslapius iš `data/savivaldybiu-zinios.json` ir surašyti sumą, procentą, terminą, kam skirta.
- **Kaip tikrinsiu:** kiekvienas naujas įrašas su nuoroda ir data praeina `npm run duomenys`.
- **Svarba:** A
- **Būsena:** NEATLIKTA

## 48. Tikras žmogus ir tikras telefonas
- **Kodėl svarbu:** visi „žmonės“ iki šiol išgalvoti.
- **Ką padaryti:** viena buhalterė su savo klientų lentele (be pavardžių) ir vienas meistras pereina programą savo telefone; užpildyta forma atverta „Word“; kalendoriaus failas įkeltas į „Google“ kalendorių.
- **Kaip tikrinsiu:** užrašyta, kur sustojo ir ko nesuprato.
- **Svarba:** A
- **Būsena:** NEATLIKTA
