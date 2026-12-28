# Savaitės atnaujinimas

Kartą per savaitę, apie 20 minučių, be programuotojo. Geriausia – pirmadienio rytą.

Reikia kompiuterio su šiuo aplanku, interneto ir „Node.js“ (nodejs.org, versija 22 ar naujesnė). Pirmą kartą aplanke parašykite `npm ci` ir palaukite minutę.

**Kaip atidaryti juodą langą šiame aplanke.** „Windows“: atverkite aplanką, adreso juostoje įrašykite `cmd` ir spauskite „Enter“. „Mac“: dešiniuoju pelės mygtuku spustelėkite aplanką, pasirinkite „New Terminal at Folder“.

## Žingsniai

| Minutės | Ką daryti |
|---|---|
| 0–3 | Juodame lange parašykite `npm run savaite` ir spauskite „Enter“. Kompiuteris pats atveria visus šaltinius ir palygina su mūsų duomenimis. Galite atsitraukti. |
| 3–17 | Dukart spustelėkite atsiradusį failą `savaite.html`. Jame – iki 12 įrašų, kuriuos reikia peržiūrėti akimis. Svarbiausi viršuje. Prie kiekvieno: atverkite šaltinį, palyginkite datą bei sumą ir pažymėkite vieną atsakymą. |
| 17–18 | Puslapio apačioje spauskite „Išsaugoti“. Failas `savininko-pataisos.csv` atsiras atsisiuntimuose. Jo niekur perkelti nereikia. |
| 18–19 | Juodame lange parašykite `npm run savaite -- baigta`. Turi pasirodyti „Baigta“ ir sąrašas, kas pasikeitė. |
| 19–20 | Atverkite `dist-vienas/index.html` ir pasižiūrėkite, ar pakeista data matoma. |

Jei programa skelbiama svetainėje, įkelkite aplanką `dist`. Jei dalijatės vienu failu, siųskite `dist-vienas/index.html`.

## Kurį atsakymą žymėti

| Ką matote | Atsakymas |
|---|---|
| Data ir suma tokios pačios | Viskas taip pat |
| Kita data ar suma | Pasikeitė data ar suma. Įrašykite tik tai, kas nauja, ir nukopijuokite sakinį iš šaltinio |
| Parašyta, kad kvietimas baigtas ar atšauktas | Kvietimas uždarytas |
| Puslapis neatsivėrė arba nesate tikri | Neatsivėrė, paliksiu kitai savaitei |

Trys taisyklės:

1. Datos ar sumos be šaltinio neįrašykite, net jei ją girdėjote. Programa be sakinio iš šaltinio pakeitimo nepriims.
2. Nesate tikri – palikite kitai savaitei. Nepatikrintas įrašas perspėja pats, o klaidinga data žmogui kainuoja paraišką.
3. Imkite tik skelbėjo puslapį, ne naujienų portalą.

## Jei kas nors nepavyko

Kol nematote žodžio „Baigta“, programa lieka tokia, kokia buvo.

| Pranešimas | Ką daryti |
|---|---|
| „Patikra nepavyko. Ar yra internetas?“ | Patikrinkite ryšį ir kartokite |
| „Neradau failo savininko-pataisos.csv“ | Grįžkite į `savaite.html` ir dar kartą spauskite „Išsaugoti“. Atsakymai ten likę |
| Nurodyta eilutė ir kas joje blogai | Pataisykite atsakymą puslapyje, vėl išsaugokite ir kartokite `baigta` |
| „Programos surinkti nepavyko“ | Nukopijuokite visą pranešimą programuotojui. Buvę duomenys grąžinti |

Suklydote? Kitą kartą prie to paties įrašo pažymėkite teisingą atsakymą arba „Užrašinėje“ (Notepad) atverkite `data/savininko-pataisos.csv`, ištrinkite blogą eilutę ir paleiskite `npm run duomenys`, tada `npm run build`.

## Kada vis dar reikia programuotojo

- **Naujas kvietimas.** Šis kelias tik atnaujina esamus įrašus. Radę naują, išsaugokite nuorodą ir perduokite: sąlygas reikia surašyti taisyklėmis, kitaip programa jį siūlytų netinkamiems.
- **Pasikeitė, kam skirta** ar kokių dokumentų reikia. Pažymėkite „paliksiu kitai savaitei“ ir perduokite nuorodą.
- **Pasikeitė savivaldybės forma.** Patikra apie tai praneša pati.

## Kada peržiūrėti dažniau

Sausį, vasarį ir kovą prasideda daugiausia kvietimų, todėl tada verta du kartus per savaitę. Įrašas, kurio niekas netikrino 45 dienas, programoje pats perspėja žmogų.
