# Sprendimai ir abejonės

| Nr. | Sprendimas | Kodėl |
|---|---|---|
| 1 | Preact + Vite + TypeScript, jokio serverio | Mažas kodas, viskas veikia naršyklėje, atsakymai niekur nesiunčiami |
| 2 | `data/priemones.json` įtraukiamas ir patikrinamas surinkimo metu | Blogas įrašas sustabdo surinkimą, o ne pasirodo žmogui. Kaina: atnaujinus duomenis reikia surinkti iš naujo |
| 3 | Duomenų formatas – vadovo `DUOMENYS/SCHEMA.md` (v1). Mano pirminė schema atmesta | Vienas tiesos šaltinis |
| 4 | DEMO įrašai atskirame `data/demo.json`. Atsiradus bent vienam tikram įrašui, į surinktą programą jie nebepatenka | Išgalvotų įrašų galutinėje programoje negali būti |
| 5 | Įrašas be oficialaus šaltinio arba patikrinimo datos rodomas grupėje „Nepatikrinta“, net jei jo statusas „atviras“ | Pirminė užduotis: be šaltinio nerodyti kaip atviro |
| 6 | Skaičiai anketoje laikomi intervalais („2–4 darbuotojai“). Jei sąlygos riba patenka į intervalo vidų, rezultatas NEŽINOMA ir paprašoma tikslaus skaičiaus | Vidurkio spėjimas galėtų duoti klaidingą „tinka“ |
| 7 | Planuojama priemonė, kurios pradžios data praėjo, lieka „ruoškitės“ su raginimu pasitikrinti | Atidarymą įrodo šaltinis, ne kalendorius |
| 8 | Tikimybė ir valandos – atskiras „mūsų įvertis“ su visa sudėtimi. Verdikto jis nekeičia | Statistikos neturime, o tikslus procentas būtų išgalvotas |
| 9 | Pinigų srauto trukmės ir „po išlaidų“ – matomos ir keičiamos prielaidos | Schemoje jų nėra |
| 10 | Nežinomas laukas duomenyse – perspėjimas, trūkstamas ar blogas – klaida | Vadovas gali papildyti schemą nesustabdydamas programos |
| 11 | Mokėjimų, paskyrų ir analitikos nėra | Užduoties ribos |
| 12 | Pirkimų paieška – nuorodos į CVP IS, o ne nukopijuotas sąrašas | Sąrašas pasentų kitą dieną, o be serverio jo neatnaujintume. Vartotojo naršyklė išorinių užklausų nedaro, kol žmogus pats nepaspaudžia |
| 13 | Pranešimams siūlome tik viršutinius kodus (45000000, ne 45310000) | CVP IS vadovas 3.9.2: skirtingi tos pačios šakos kodai tarpusavyje nesutampa, laiškas neateitų |
| 14 | Pirkėjui pasiūlyme savikainos, atsargos ir pelno nerodome | Tai tik meistro žinios |
| 15 | Kainos: patikra 0 €, paraiškos peržiūra 149 €, priminimai 4 € per mėnesį, visur pažymėta „svarstoma“ | Spėjimas pokalbiui su klientais, ne rinkos duomenys |
| 16 | Suliejant duomenis vadovo įrašas laimi visada; iš mūsų prijungiama tik citata, kurios reikšmė sutampa, trūkstama nuoroda ir oficialiai rasta papildoma sąlyga | Vadovo duomenys patikrinti ranka, o citata leidžia patikrinti per minutę |
| 17 | Savivaldybių darbuotojų vardinių el. paštų nerodome, paliekame bendrus ir telefonus | Repozicija vieša |
| 18 | Vietinė priemonė rikiuojant gauna dvigubą svorį, bet ne besąlygišką pirmenybę | Jaunam ūkininkui 60 000 € dotacija svarbesnė už 3 000 € rajono paramą; ši rodoma eilute „Kol laukiate“ |
| 19 | Išmoka, dengianti ne visus tikslus (pvz., stažuotė užsienyje), rikiuojama po paskolų | Stipendija kelionei nėra pinigai įrankiams |
| 20 | Dotacija, kuriai liko mažiau nei 7 dienos, nesiūloma pirma | Paraiškos nuo nulio nebespėtų |
| 21 | Priemonė, kuriai būtina jau turėti kitą (`reikia_pirma`), rodoma atskirai, ne kaip „Tinka“ | Kitaip atlyginimų kompensaciją žadėtume visiems darbdaviams |
| 22 | Sąraše kortelėmis rodomos visos dotacijos, bet tik po vieną geriausią paskolą, garantiją ir paslaugą, kitos suskleistos | Telefone sąrašas buvo 7 400 px |
| 23 | Siauros paskirties priemonė (`tik_jei`: gynyba, tautinis paveldas, ūkio perėmimas ir kt.) niekada nesiūloma pirma, bet sakinys apie ją rodomas viršuje | Anketa to patikrinti negali, o 4 mln. € gynybos dotacija kepyklai nėra atsakymas |
| 24 | Dotacija „per didelė“, kai jos riba viršija dešimt metų pajamų; dar neprasidėjusiai veiklai nelyginame | Prie penkerių metų ribos jaunajam ūkininkui dingdavo jam skirta 60 000 € dotacija |
| 25 | „Pirma pirkite“ rašome tik kai tai aiškiai sako vadovo laukas arba šaltinio sakinys; visur kitur – „prieš pirkdami paklauskite“ | Klaidingas patarimas pirkti kainuotų žmogui visą sumą |
| 26 | Mūsų papildomi laukai laikomi atskirai, `data/papildymai.json`; vadovo reikšmė visada laimi | Atnaujinus vadovo duomenis jie nedingsta ir jo neperrašo |

## Abejonės
- Ribos, nuo kurių pirkimą privaloma skelbti, nepatvirtintos (žr. `EIGA.md`), todėl programoje jų nėra.
- Ar `gyventojas` sąlygose apima ir žmogų su individualia veikla? Dabar neapima: tikrinama tiksliai tai, kas pažymėta. Turintis kelias formas gali pažymėti visas.
- `regionas`: sostinės regionui priskirtos 8 Vilniaus apskrities savivaldybės.

## Patikra 14:40: nauji sprendimai
- **Statusas `patvirtintas`** – datos paskelbtos, priėmimas neprasidėjo. Atėjus datai elgiamės kaip su `atviras`.
- **`tiketina`, `dalis_is`** – siauros paskirties priemonė antraštėje tik ten, kur ji įprasta; kvietimo dalis rikiuojama po viso kvietimo.
- **Savivaldybių sąrašas:** vadovo įrašas laimi; mūsų radinys pakeičia tik „netikrinta“, jei pranešimą perskaitėme.
- **Žemėlapis:** ribos iš OpenStreetMap per geoBoundaries (ODbL), todėl po žemėlapiu yra priskyrimas. Failas mūsų repozicijoje, naršyklė į išorę nesikreipia.
- **De minimis skaičiuojame atsargiai:** suma nustojama skaičiuoti dieną po trejų metų. Paskolos nauda – pagal reglamento 4 str. 3 d. b punktą, su prierašu, kad skolintojas gali skaičiuoti kitaip.
- **Deriniai:** kai šaltinis tyli, rašome „šaltinis nepasako“ ir ko klausti. „Galima“ rodome tik su citata.
- **Grynieji:** paskolų į juostą nededame, nes nežinome grąžinimo grafiko; rodome jas kaip tiltą. Palūkanų normą įrašo žmogus.
- **Klientai:** saugomi atskirai nuo žmogaus atsakymų; nežinomų stulpelių (el. pašto, telefono) neįrašome. „Kauno“ be „m.“ ar „r.“ nespėjame – paprašome patikslinti, „Kaunas“ laikome miestu.
- **Klientų sąraše** siauros paskirties priemonės rodomos atskirai ir į skaičių „siūlykite“ neįeina.

## Patikra 15:30: nauji sprendimai
- **Audito pataisos – atskirame faile**, taikomos paskutinės, bet tik kol vadovo įrašas nepakito: jo vėlesnis pakeitimas laimi.
- **Kai šaltinis neatsivėrė, nieko nekeičiame** ir patikros datos neatnaujiname.
- **Kai šaltinis nepasako, ar gali kooperatyvas**, jo nepridedame.
- **Pakopos:** kol žmogus neatsakė apie daikto kainą, rodome mažesnę sumą..
- **Pirkimo data:** jei sąskaitų galiojimo nežinome, perkama tik tais metais, kuriais teikiama.
- **Klientų sąrašo suma** – po vieną didžiausią galimybę klientui; paskolų ir „tik jei“ neįtraukiame.
- **Formų failai** – savivaldybės originalai; pašalinti tik autorių vardai iš failo savybių. Jei originalas puslapyje pasikeis, `npm run nuorodos` tai parodys.
- **Kainos** iš programos išimtos, nes savininkas dėl jų nesprendė.

| Abejonė | Ką darome |
|---|---|
| 34 įrašų nepavyko atverti iš naujo | Rodome su sena patikros data; po 45 d. atsiras įspėjimas |
| Ar pirma pirkti Šiaulių r. | Vadovo įrašas sako taip; „ko nežinome“ rodo, kad tvarkos puslapis nepaaiškina. Todėl plane pirmas žingsnis – paklausti skelbėjo |
