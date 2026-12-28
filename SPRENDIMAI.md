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

## Abejonės
- Ribos, nuo kurių pirkimą privaloma skelbti, nepatvirtintos (žr. `EIGA.md`), todėl programoje jų nėra.
- Ar `gyventojas` sąlygose apima ir žmogų su individualia veikla? Dabar neapima: tikrinama tiksliai tai, kas pažymėta. Turintis kelias formas gali pažymėti visas.
- `regionas`: sostinės regionui priskirtos 8 Vilniaus apskrities savivaldybės.
