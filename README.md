# Paramų radaras

Atsako mažoms įmonėms, meistrams, ūkininkams ir bendruomenėms: kokia parama tinka, kodėl, kiek ji kainuos laiko ir savų pinigų, ir ką daryti pirmą dieną.

Visi atsakymai lieka naršyklėje. Serverio, paskyrų ir mokėjimų nėra.

Duomenys – `data/priemones.json`. Jie suliejami iš dviejų vietų: projekto vadovo šakos `uzduotys` (`DUOMENYS/priemones.json`, šie laimi) ir mūsų surinktų `data/surinkta.json`, kur prie sumos ir termino pridėta šaltinio citata. Vėliau rastos vadovo įrašų klaidos – `data/pataisos.json`, senesnio audito istorija – `data/audito-istorija.json`. Savininko savaitinės pataisos – `data/savininko-pataisos.csv`. Šiuo metu 205 įrašai, iš jų 100 kaimo (LEADER) kvietimų. Bandomieji įrašai (`testai/demo.json`) naudojami tik testams.

## Kas yra viduje

- Anketa ir rezultatai su paaiškinimu, priemonės puslapis su skaičiuokle, santrauka buhalterei (`#/santrauka/…`).
- Terminai (.ics), planas, paraiškos juodraštis (.docx, PDF), viešųjų pirkimų vedlys.
- `#/pokyciai` – kas pasikeitė nuo praėjusio karto; `#/deriniai` – ką galima imti kartu ir de minimis skaitiklis; `#/pinigai` – kada išleisite, kada grįš; `#/zemelapis` – savivaldybės.
- `#/klientai` – buhalteriams: klientų lentelė (.xlsx, .csv) ir kam ką siūlyti šį mėnesį. Pavyzdinė lentelė – `data/klientai-pavyzdys.csv`.
- `#/pavyzdys` – parodomasis kelias buhalterei per 2 minutes: 10 išgalvotų klientų, laiškas ir užpildyta tikra forma.
- `#/forma/…` – tikros savivaldybių paraiškos (.docx): Vilniaus r., Pasvalio r., Kauno r., Kaišiadorių r. (dvi).

## Paleidimas

Reikia „Node.js“ 22 ar naujesnės.

```bash
npm ci
```
```bash
npm run build
```
```bash
npx vite preview
```

Atsidaro adresu, kurį parodo paskutinė komanda. Kuriant patogiau `npm run dev`.

## Kas veikia, kas ne

| | |
|---|---|
| **Veikia** | Viskas, kas išvardyta aukščiau. Kartą atidaryta svetainė veikia ir be interneto; tada parašo, kurios dienos duomenys rodomi, o pasibaigę terminai pažymimi pagal šiandienos datą |
| **Neveikia arba nėra** | Laiškų ir pranešimų programa nesiunčia, priminimai – tik kalendoriaus faile. Mokėjimų nėra, kainos nepatvirtintos. Paraiškos niekur neteikiamos: pasirašo ir pateikia žmogus. Dalies savivaldybių verslo programų sąlygos neperskaitytos, ir programa tai pasako |
| **Neišbandyta** | Su tikra buhaltere, tikrame telefone, su ekrano skaitytuvu, tikroje „Microsoft Word“ (tikrinta „LibreOffice“), tikrame „Google“ ar „Apple“ kalendoriuje. Nė viena užpildyta forma savivaldybei neteikta |

## Komandos

| Komanda | Ką daro |
|---|---|
| `npm test` | variklio testai |
| `npm run e2e` | naršyklės testai (reikia „Chromium“: `npx playwright install chromium`). Jei 4188 prievadas užimtas: `PRIEVADAS=4210 npm run e2e` |
| `npm run duomenys` | parsiunčia vadovo duomenis iš `origin/uzduotys`, sulieja su mūsų, patikrina pagal schemą; klaida – nenulinis išėjimo kodas |
| `npm run savaite` | **savininko savaitė, apie 20 min.** – žr. [ATNAUJINIMAS.md](ATNAUJINIMAS.md) |
| `npm run nuorodos` | tik nuorodų patikra (įeina į `savaite`): atveria visus šaltinius, patikrina, ar citatos ir formos nepasikeitė, įrašo `data/patikra.json`. Trunka 2–3 minutes |
| `npm run build` | tipų patikra ir surinkimas į `dist/` |
| `VIENAS=1 npx vite build` | vienas failas `dist-vienas/index.html`, veikia be interneto |
| `npm run foto` | po surinkimo nufotografuoja visus ekranus 390x844 ir 1440x900 |

Planas – [PLANAS.md](PLANAS.md), eiga – [EIGA.md](EIGA.md), sprendimai – [SPRENDIMAI.md](SPRENDIMAI.md).
