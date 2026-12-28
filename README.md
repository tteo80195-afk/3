# Paramų radaras

Atsako mažoms įmonėms, meistrams, ūkininkams ir bendruomenėms: kokia parama tinka, kodėl, kiek ji kainuos laiko ir savų pinigų, ir ką daryti pirmą dieną.

Visi atsakymai lieka naršyklėje. Serverio, paskyrų ir mokėjimų nėra.

Duomenys – `data/priemones.json`. Jie suliejami iš dviejų vietų: projekto vadovo šakos `uzduotys` (`DUOMENYS/priemones.json`, šie laimi) ir mūsų surinktų `data/surinkta.json`, kur prie sumos ir termino pridėta šaltinio citata. Bandomieji įrašai (`testai/demo.json`) naudojami tik testams.

## Kas yra viduje

- Anketa ir rezultatai su paaiškinimu, priemonės puslapis su skaičiuokle, santrauka buhalterei (`#/santrauka/…`).
- Terminai (.ics), planas, paraiškos juodraštis (.docx, PDF), viešųjų pirkimų vedlys.
- `#/pokyciai` – kas pasikeitė nuo praėjusio karto; `#/deriniai` – ką galima imti kartu ir de minimis skaitiklis; `#/pinigai` – kada išleisite, kada grįš; `#/zemelapis` – savivaldybės.
- `#/klientai` – buhalteriams: klientų lentelė (.xlsx, .csv) ir kam ką siūlyti šį mėnesį. Pavyzdys – `data/klientai-pavyzdys.csv`.

## Paleidimas

```bash
npm ci
```
```bash
npm run dev
```

## Komandos

| Komanda | Ką daro |
|---|---|
| `npm test` | variklio testai |
| `npm run e2e` | naršyklės testai (reikia „Chromium“: `npx playwright install chromium`) |
| `npm run duomenys` | parsiunčia vadovo duomenis iš `origin/uzduotys`, sulieja su mūsų, patikrina pagal schemą; klaida – nenulinis išėjimo kodas |
| `npm run nuorodos` | **leisti kas savaitę**: atveria visus šaltinius, patikrina, ar citatos ir formos nepasikeitė, įrašo `data/patikra.json`. Trunka apie minutę. Po to surinkti iš naujo |
| `npm run build` | tipų patikra ir surinkimas į `dist/` |
| `npm run foto` | po surinkimo nufotografuoja visus ekranus 390x844 ir 1440x900 |

Planas – [PLANAS.md](PLANAS.md), eiga – [EIGA.md](EIGA.md), sprendimai – [SPRENDIMAI.md](SPRENDIMAI.md).
