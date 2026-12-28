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

## Abejonės
- Ar `gyventojas` sąlygose apima ir žmogų su individualia veikla? Dabar neapima: tikrinama tiksliai tai, kas pažymėta. Turintis kelias formas gali pažymėti visas.
- `regionas`: sostinės regionui priskirtos 8 Vilniaus apskrities savivaldybės.
