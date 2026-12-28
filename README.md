# Paramų radaras

Atsako mažoms įmonėms, meistrams, ūkininkams ir bendruomenėms: kokia parama tinka, kodėl, kiek ji kainuos laiko ir savų pinigų, ir ką daryti pirmą dieną.

Visi atsakymai lieka naršyklėje. Serverio, paskyrų ir mokėjimų nėra.

Duomenys – `data/priemones.json`. Jie suliejami iš dviejų vietų: projekto vadovo šakos `uzduotys` (`DUOMENYS/priemones.json`, šie laimi) ir mūsų surinktų `data/surinkta.json`, kur prie sumos ir termino pridėta šaltinio citata. Bandomieji įrašai (`data/demo.json`) naudojami tik testams.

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
| `npm run saltiniai` | iš naujo atsiunčia oficialius puslapius ir patikrina, ar citatos dar ten |
| `npm run build` | tipų patikra ir surinkimas į `dist/` |
| `npm run foto` | po surinkimo nufotografuoja visus ekranus 390x844 ir 1440x900 |

Planas – [PLANAS.md](PLANAS.md), eiga – [EIGA.md](EIGA.md), sprendimai – [SPRENDIMAI.md](SPRENDIMAI.md).
