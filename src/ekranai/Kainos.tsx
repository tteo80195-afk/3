const PLANAI = [
  { pav: 'Patikra', kaina: '0 €', kam: 'visada', kas: ['Kas jums tinka ir kodėl', 'Skaičiuoklė ir pinigų grafikas', 'Dokumentų sąrašas ir terminai', 'Viešųjų pirkimų paieška'], dabar: 'Veikia jau dabar.', nuoroda: ['#/', 'Pradėti patikrą'] },
  { pav: 'Paraiškos rengimas', kaina: '149 €', kam: 'už vieną paraišką', kas: ['Žmogus perskaito jūsų juodraštį', 'Sutikrina jį su kvietimo aprašu', 'Raštu pasako, ką taisyti', 'Antra peržiūra po pataisymų'], dabar: 'Kol kas tokios paslaugos nėra. Juodraštį galite parengti patys nemokamai.', nuoroda: ['#/paraiskos', 'Rengti patiems'] },
  { pav: 'Buhalteriams', kaina: '29 €', kam: 'per mėnesį, iki 100 klientų', kas: ['Klientų lentelė iš „Excel“', 'Kam ką siūlyti šį mėnesį ir iki kada', 'Paruoštas laiškas klientui', 'Mėnesio pradžioje – kas pasikeitė'], dabar: 'Sąrašas veikia jau dabar ir nemokamas. Mėnesio laiško dar nėra.', nuoroda: ['#/klientai', 'Įkelti klientus'] },
  { pav: 'Priminimai', kaina: '4 €', kam: 'per mėnesį', kas: ['Laiškas, kai atsiranda jums tinkama parama', 'Laiškas, kai pasikeičia terminas ar sąlygos', 'Priminimas prieš terminą'], dabar: 'Kol kas laiškų nesiunčiame. Terminus galite įsidėti į savo kalendorių nemokamai.', nuoroda: ['#/terminai', 'Terminai kalendoriui'] },
] as const;

export function Kainos() {
  return (
    <div class="kainos">
      <h1 tabIndex={-1}>Kiek tai kainuos</h1>
      <p class="ispejimas"><strong>Tai planas, ne pardavimas.</strong> Šiandien viskas, kas čia veikia, nemokama. Sumokėti niekur negalima, o jei kas nors mūsų vardu prašo pinigų, tai apgavystė.</p>
      <div class="planai">
        {PLANAI.map((p, i) => (
          <section key={p.pav} class={i ? 'busimas' : ''}>
            <h2>{p.pav}</h2>
            <p class="pl-kaina"><b>{p.kaina}</b> {p.kam}{i > 0 && <span> – svarstoma kaina</span>}</p>
            <ul class="varneles">{p.kas.map((x) => <li key={x}>{x}</li>)}</ul>
            <p>{p.dabar}</p>
            <p><a class={`mygtukas${i ? ' antras' : ''}`} href={p.nuoroda[0]}>{p.nuoroda[1]}</a></p>
          </section>
        ))}
      </div>
      <div class="siauras platesnis">
        <h2>Kaip elgsimės, jei imsime pinigus</h2>
        <ul>
          <li>Kaina bus žinoma iš anksto ir nepriklausys nuo to, ar paramą gausite.</li>
          <li>Paramos negarantuosime: sprendžia tik skelbėjas.</li>
          <li>Jei parama mažesnė nei 1{'\u00a0'}500{'\u00a0'}€, rengimo nesiūlysime: 149{'\u00a0'}€ suvalgytų per didelę jos dalį.</li>
          <li>Jei patikra rodo „netinka“, paraiškos rengimo nesiūlysime.</li>
          <li>Už vietą rezultatų sąraše skelbėjai mokėti negalės.</li>
        </ul>
        <p><a href="#/apsauga">Kaip atpažinti sukčius</a></p>
      </div>
    </div>
  );
}
