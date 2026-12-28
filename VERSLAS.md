# Verslo modelis (planas)

Šiandien viskas nemokama, mokėjimų nėra. Žemiau – **mūsų prielaidos, ne rinkos duomenys**: su klientais jos nepatikrintos.

## Kas ir už ką mokėtų

| Paslauga | Kaina | Kodėl |
|---|---|---|
| Patikra, skaičiuoklė, juodraštis, pirkimų paieška | 0 € | Tai priežastis ateiti. Veikia naršyklėje, todėl papildomas lankytojas beveik nieko nekainuoja |
| Paraiškos peržiūra | 149 € už paraišką | Žmogus sutikrina juodraštį su kvietimo aprašu ir raštu pasako, ką taisyti |
| **Klientų sąrašas buhalteriams ir konsultantams** | 29 € per mėnesį, iki 100 klientų | Vienas failas – ir matyti, kuriam klientui ką šį mėnesį siūlyti. Tikėtina, kad tai pirmasis tikras mokantis klientas |
| Priminimai | 4 € per mėnesį | Laiškas, kai atsiranda tinkama parama ar pasikeičia terminas |

Sėkmės mokesčio (procento nuo paramos) neimame: jis skatintų žadėti ir kelti sumas.

## Kodėl pirmas mokantis klientas – buhalterė

- Meistrui parama aktuali kartą per kelerius metus, buhalterei su 30 klientų – kas mėnesį. Prenumerata jai logiška, meistrui – ne.
- Ji jau turi duomenis: formą, savivaldybę, pajamas, darbuotojus. Meistras juos vestų pats.
- Ji pati uždirba: už paraiškos parengimą klientui sąskaitą išrašo ji, ne mes.

**Kas veikia dabar** (`#/klientai`): „Excel“ (.xlsx) arba CSV failas (kabliataškiai, kableliai, abi lietuviškos koduotės), nesuprastų langelių sąrašas su eilutės numeriu, klientai pagal skubumą, vaizdas pagal priemonę, laiškas klientui, žyma „pasiūlyta“, lentelė atgal į „Excel“. Pavyzdinis 30 išgalvotų klientų failas naršyklėje apdorojamas greičiau nei per sekundę; žmogaus laikas failui parengti nematuotas.

**Kas nemokama, kas mokama (planas).** Iki 5 klientų – nemokamai. 29 € per mėnesį – iki 100 klientų ir mėnesio pradžios laiškas „kas pasikeitė jūsų klientams“. Šiandien ribų nėra ir nieko neapmokestiname.

**Ar jai apsimoka.** Jei per metus bent vienas klientas užsako paraišką už 350 € (apie pusę rinkos vidurkio, prielaida), padengiama 29 × 12 = 348 € prenumerata.

**Rizikos.** Klientų duomenys lieka jos naršyklėje, todėl duomenų tvarkymo sutarties su mumis nereikia tik tol, kol nėra serverio. Priminimams laiškais jo reikėtų – tai kitas etapas, su teisininku. Rekomenduojame vietoj vardų naudoti kodus.

**Patikrinti pirmiausia:** 5 buhalterėms duoti savo tikrą lentelę (su kodais) ir pamatuoti, kiek laiko užtrunka iki sąrašo ir kiek pasiūlymų jos laiko vertais išsiųsti.

## Su kuo lygins

Iš projekto vadovo tyrimo `DUOMENYS/KONKURENTAI.md` (šaka `uzduotys`), viešos kainos, žiūrėta 2026-12-28; mes jų iš naujo netikrinome.

| Kas | Kaina | Mums |
|---|---|---|
| Paraiškų rengėjai (paslaugos.lt) | 290–1 000 € už projektą, vidurkis 590 € | Jie parašo už žmogų, mes tik peržiūrime. 149 € – ketvirtis vidurkio |
| kompensacijos.lt | atrodo nemokama | Todėl visa patikra turi likti nemokama |
| Tenderfy.lt, ManoPirkimai.lt | 23 € per mėnesį; 280 € per metus | Priminimai už 4 € pigesni, bet pirkimų skelbimų jie neapima |

**Riba:** 149 € neturi viršyti dešimtadalio paramos, todėl peržiūros nesiūlome, kai parama mažesnė nei 1 500 €. Tai atmeta dalį savivaldybių paramų meistrams – jiems lieka nemokamas juodraštis.

## Ar atsiperka

Prielaidos: vienai peržiūrai reikia 3,5 val., valanda kainuoja 20 €; duomenų priežiūrai reikia 20 val. per mėnesį (400 €); kitos pastovios išlaidos – 100 € per mėnesį. Mokesčiai ir mokėjimų įmonės mokestis neįskaičiuoti.

- Iš vienos peržiūros lieka 149 − 3,5 × 20 = **79 €**.
- Pastovios išlaidos: 400 + 100 = **500 € per mėnesį**.
- Atsipirkimas vien iš peržiūrų: 500 ÷ 79 ≈ **7 peržiūros per mėnesį**.
- Atsipirkimas vien iš priminimų: 500 ÷ 4 = **125 prenumeratoriai**.
- Atsipirkimas vien iš buhalterių: 500 ÷ 29 ≈ **18 prenumeratų**.
- Mišriai: 4 peržiūros (316 €) ir 46 prenumeratoriai (184 €) = 500 €.

Jei peržiūra užtruktų 6 val., liktų tik 29 € ir reikėtų 18 peržiūrų. Todėl laikas svarbiausias: jį mažina tvarkingas juodraštis.

## Ką patikrinti pirmiausia

1. Ar bent 3 iš 10 žmonių, baigusių juodraštį, sutiktų mokėti 149 €. Klausti, bet pinigų neimti.
2. Kiek iš tikrųjų trunka viena peržiūra (išbandyti su 3 tikrais juodraščiais).
3. Kiek laiko per savaitę užima duomenų atnaujinimas. Pasenę duomenys čia didžiausia rizika.

## Ko nedarysime

Nežadėsime paramos, neparduosime vietos rezultatų sąraše, nesiūlysime rengti paraiškos, kai patikra rodo „netinka“.
