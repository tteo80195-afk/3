# Sprendimai ir abejonės

| Nr. | Sprendimas | Kodėl |
|---|---|---|
| 1 | Preact + Vite + TypeScript, jokio serverio | Mažas kodas, viskas veikia naršyklėje, atsakymai niekur nesiunčiami |
| 2 | `data/priemones.json` įtraukiamas ir patikrinamas surinkimo metu | Blogas įrašas sustabdo surinkimą, o ne pasirodo žmogui. Kaina: atnaujinus duomenis reikia surinkti iš naujo |
| 3 | DEMO įrašų būsena visada `nepatikrinta`; jų elgesį bandymui valdo atskiras laukas `demoBusena` | Schema neleidžia nei DEMO, nei įrašui be šaltinio vadintis „atvira“ |
| 4 | Pasibaigęs terminas → „uždaryta“. Planuojama priemonė, kurios pradžia jau praėjo → „nepatikrinta“, ne „atvira“ | Atidarymą turi patvirtinti šaltinis, kalendorius jo neįrodo |
| 5 | Tikimybė rodoma kaip rėžis su sudėtimi ir užrašu „mūsų įvertis“ | Tikslus procentas be statistikos būtų išgalvotas faktas |
| 6 | Neatsakytas klausimas duoda „trūksta atsakymo“, o ne „netinka“ | Žmogus neturi prarasti galimybės dėl „nežinau“ |
| 7 | Mokėjimų, paskyrų ir analitikos nėra | Užduoties ribos |

## Abejonės
