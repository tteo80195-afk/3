import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test } from './bendra';
import { TIKRI, ZMONES } from '../scripts/foto-ekranai.mjs';
import type { Page } from '@playwright/test';

// Tikri duomenys, tikrinami jų patikrinimo dieną.
const T = '/tikri/';
const atverk = async (page: Page, busena: object, kelias = 'rezultatai', diena = '2026-12-28') => {
  await page.clock.setFixedTime(new Date(`${diena}T12:00:00+02:00`));
  await page.addInitScript((b) => { localStorage.setItem('paramu-radaras', JSON.stringify(b)); }, busena);
  await page.goto(`${T}#/${kelias}`); await expect(page.locator('main h1')).toBeVisible();
};
const h1 = (page: Page) => page.getByRole('heading', { level: 1 });

test('elektrikui pirmas sakinys – savo rajono dotacija ir data, ne paskola', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas);
  await expect(h1(page)).toContainText('vasario 1 d.'); await expect(h1(page)).toContainText(/Šiaulių\sr\./);
  await expect(page.locator('.kortele').first()).toHaveAttribute('data-id', 'svv-siauliu-r');
});
test('kirpėjai – Radviliškio programa', async ({ page }) => { await atverk(page, ZMONES.kirpeja); await expect(h1(page)).toContainText(/Radviliškio\sr\./); });
test('kai yra tik paskolos, taip ir sakome', async ({ page }) => { await atverk(page, ZMONES.mb); await expect(h1(page)).toHaveText('Negrąžinamos paramos dabar neradome. Yra paskolos.'); });
test('skolos įspėjimas matomas nepaslinkus', async ({ page }) => {
  await atverk(page, ZMONES.itSkola); await expect(page.getByRole('heading', { name: 'Pirma sutvarkykite skolą' })).toBeInViewport({ ratio: 1 });
});
test('kai niekas netinka – artimiausia, ko trūksta ir ką daryti', async ({ page }) => {
  await atverk(page, ZMONES.niekas);
  await expect(h1(page)).toHaveText('Dabar tinkamų galimybių neradome');
  const a = page.locator('.artima'); await expect(a).toHaveCount(1); await expect(a).toContainText('Ko trūksta'); await expect(a).toContainText('Įregistruokite veiklą');
  expect(await page.locator('.toliau > li').count()).toBeGreaterThanOrEqual(3);
  await page.getByRole('link', { name: /Pakeisti, kam reikia/ }).click(); await expect(page).toHaveURL(/anketa\/tikslai/);
});
test('priemonės puslapis: pirmas žingsnis netoli, telefonas paspaudžiamas, puslapis neilgas', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas, 'priemone/svv-siauliu-r');
  const y = (await page.locator('.pirma-diena li').first().boundingBox())!.y; expect(y).toBeLessThan(844 * 1.5);
  await expect(page.locator('.kontaktai .tel')).toHaveAttribute('href', 'tel:+37041596668');
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(3000);
  await page.getByText('Dokumentai, kurių prašo skelbėjas (6)').click();
  await expect(page.locator('.sk-rezultatas dl')).toContainText(/Sumokėti iš anksto5\s000\s€/);
});
test('kai tikslui netinka nė viena pakopa, programa tarp kitų galimybių ir priežastis matoma', async ({ page }) => {
  const el = ZMONES.elektrikas as { atsakymai: object }; const z = (veiklos_men: number) => ({ ...el, atsakymai: { ...el.atsakymai, savivaldybe: 'Kėdainių r.', tikslai: ['iranga'], veiklos_men } });
  await atverk(page, z(30)); await page.getByText('Kitos galimybės, ne jūsų pirkiniui').click();
  const e = page.locator('.trumpos li', { has: page.locator('a[href="#/priemone/svv-kedainiu-r"]') }); await expect(e).toContainText('„Įranga pirmaisiais veiklos metais“. Jūsų atsakymai to neatitinka.');
  if (process.env.FOTO) await e.screenshot({ path: `${process.env.FOTO}/a.png` });
  await e.locator('a').first().click(); await expect(page.locator('.p-virsus .ispejimas')).toContainText('Įranga pirmaisiais veiklos metais'); await expect(page.locator('.skaiciuokle')).not.toContainText('Duotų iki'); await expect(page.locator('.p-pav .antspaudas')).toHaveText('Ne šiam tikslui');
  if (process.env.FOTO) await page.screenshot({ path: `${process.env.FOTO}/b.png`, fullPage: true });
});
test('pirma pirkti: sąskaitos data pasako, iki kada prašyti', async ({ page }) => {
  await atverk(page, ZMONES.siauliai, 'priemone/siauliu-m-iranga');
  await expect(page.getByRole('heading', { name: 'Pirma nusipirkite ir apmokėkite, tada prašykite' })).toBeVisible();
  const d = page.getByLabel('Jau pirkote? Sąskaitos data');
  await d.fill('2026-04-01'); await expect(page.locator('.saskaitos-data')).toContainText('Nespėsite');
  await d.fill('2026-10-15'); await expect(page.locator('.saskaitos-data')).toContainText(/Tinka\. Prašymą teikite nuo 2027\sm\. sausio 2\sd\. iki 2027\sm\. liepos 15\sd\.Įsidėti/);
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Įsidėti į kalendorių/ }).click()]);
  expect(f.suggestedFilename()).toMatch(/saskaita\.ics$/);
  await expect(page.locator('.sk-rezultatas')).toContainText(/4\s000\s€ liktų jūsų išlaida/);
});
test('kvietimas, kurio pradžia atėjo, – pirmas, su nuoroda ir likusiomis dienomis', async ({ page }) => {
  await atverk(page, ZMONES.sodyba, 'rezultatai', '2027-01-12');
  const k = page.locator('.kortele').first(); await expect(k).toHaveAttribute('data-id', 'vvg-moletu-turizmas');
  await expect(k).toContainText(/Turėjo prasidėti sausio 11\sd\. Pasitikrinkite šiandien\. Iki termino liko 41 diena\./);
  await expect(k.getByRole('link', { name: 'Atidaryti skelbimą' })).toHaveAttribute('href', /moletuvvg\.lt/);
  await page.goto(`${T}#/terminai`); await expect(page.getByRole('heading', { name: 'Pasitikrinkite šiandien' })).toBeVisible();
});
test('planas: teikti pirmą dieną, svetimiems tikslams sumų nėra, spausdinta vienodai', async ({ page }) => {
  await atverk(page, { ...ZMONES.elektrikas, planas: ['svv-siauliu-r', 'sme-fund-2027', 'uzt-subsidija'] }, 'planas');
  const d = page.locator('.pl-dalis');
  await expect(d.nth(0)).toContainText(/vasario 1\sd\. Pateikti prašymą/); await expect(d.nth(0)).toContainText(/Duotų iki 1\s500\s€, jūsų dalis 3\s500\s€/); await expect(d.nth(0)).toContainText('Prieš pirkdami paklauskite');
  for (const i of [1, 2]) { await expect(d.nth(i)).not.toContainText('jūsų dalis'); await expect(d.nth(i)).toContainText('reikia atskiro projekto'); }
  await expect(d.nth(1)).toContainText('Nepirkite, kol negavote patvirtinimo');
  await page.emulateMedia({ media: 'print' });
  const dydis = (s: string) => page.locator(s).first().evaluate((x) => parseFloat(getComputedStyle(x).fontSize));
  expect(await dydis('.pl-kontaktai')).toBeLessThan(await dydis('.pl-dalis li'));
});
test('santrauka buhalterei telpa į vieną A4 lapą', async ({ page }) => {
  for (const [z, id] of [['elektrikas', 'svv-siauliu-r'], ['kirpeja', 'svv-radviliskio-r'], ['itSkola', 'di-vystymas-2'], ['mb', 'ilte-startuok'], ['mb', 'zaliasis-eksperimentas'], ['elektrikas', 'svv-druskininku']] as const) {
    const p = await page.context().newPage(); await atverk(p, ZMONES[z], `santrauka/${id}`);
    await expect(p.getByRole('heading', { name: 'Klausimai jums' })).toBeVisible();
    const pdf = (await p.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
    expect([...pdf.matchAll(/\/Type\s*\/Page[^s]/g)].length, id).toBe(1); await p.close();
  }
});
for (const e of TIKRI) test(`be DEMO ir tikimybės procentų: ${e.vardas}`, async ({ page }) => {
  await atverk(page, e.busena, e.kelias); expect(await page.locator('body').innerText()).not.toMatch(/demo|tikimybė|149\s€|svarstoma kaina/i); await expect(page.locator('a[href="#/kainos"]')).toHaveCount(0);
});

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
for (const e of TIKRI) test(`prieinamumas, tikri duomenys: ${e.vardas}`, async ({ page }) => {
  await atverk(page, e.busena, e.kelias); await (e as { veiksmas?: (p: Page) => Promise<void> }).veiksmas?.(page); await page.addScriptTag({ path: axe });
  const r = await page.evaluate(async () => (await (window as unknown as { axe: { run: (d: Document, o: object) => Promise<{ violations: { id: string; nodes: { target: unknown }[] }[] }> } }).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id} ${JSON.stringify(v.nodes[0]!.target)}`));
  expect(r).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('pirkimai: pretenzijos data ir patikros sąrašas išlieka', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas, 'pirkimai/dalyvauti');
  await page.getByText('Manote, kad sprendė neteisingai?').click();
  await page.getByLabel('Kada sužinojote sprendimą').fill('2026-12-28');
  await expect(page.locator('.pretenzija')).toContainText(/Pateikite iki 2027\sm\. sausio 5\sd\./);
  await page.goto(`${T}#/pirkimai/pasiulymai`); await page.getByRole('button', { name: 'Skaičiuoti naują pasiūlymą' }).click();
  await page.getByLabel('Teikti iki').fill('2027-01-15'); await expect(page.getByText(/klauskite iki 2027\sm\. sausio 13\sd\./)).toBeVisible();
  await page.locator('.zingsniu-juosta').getByRole('link', { name: 'Pasiūlymas' }).click();
  await page.getByLabel(/CVP IS rodo, kad pasiūlymas pateiktas/).check(); await expect(page.getByText('Pažymėta 1 iš 7.')).toBeVisible();
  const kitas = await page.context().newPage(); await kitas.goto(page.url()); // ne reload: jis vėl įrašytų pradinę būseną
  await expect(kitas.getByLabel(/CVP IS rodo, kad pasiūlymas pateiktas/)).toBeChecked();
});
test('savivaldybė be patikrintos programos: ką žinome, šaltinis ir laiškas', async ({ page }) => {
  await atverk(page, ZMONES.joniskis);
  await expect(page.locator('.sav-zinia')).toContainText('turi programą verslui, bet jos sąlygų dar nepatikrinome'); await page.locator('.sav-zinia a').click();
  await expect(h1(page)).toHaveText('Joniškio r. savivaldybės parama verslui');
  await expect(page.locator('main')).toContainText('(neoficialus)'); await expect(page.locator('main')).toContainText(/paskyrė 29 paramas.*ne programos riba/); await expect(page.locator('.laiskas')).toContainText('pirkti įrangą ar įrankius');
  await expect(page.getByRole('link', { name: 'Atverti savivaldybės puslapį' })).toHaveAttribute('href', 'https://joniskis.lt/verslininkui/informacija/173');
});
test('neoficiali data pažymėta prie paties termino', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas, 'priemone/labai-smulkiu-ukiu');
  await expect(page.locator('.zymos').first()).toContainText('(data iš pienoukis.lt, neoficialu)');
});
test('kas pasikeitė: po mėnesio – tik elektrikui tinkamos naujienos, peržiūrėjus dingsta', async ({ page, context }) => {
  await atverk(page, ZMONES.elektrikas); await expect(page.locator('.pokyciu-juosta')).toHaveCount(0);
  const busena = JSON.parse((await page.evaluate(() => localStorage.getItem('paramu-radaras')))!); expect(busena.matyta.data).toBe('2026-12-28');
  const p2 = await context.newPage();
  await p2.clock.setFixedTime(new Date('2027-02-03T12:00:00+02:00'));
  await p2.goto(`${T}#/`); await expect(p2.locator('.pokyciu-juosta')).toContainText('Nuo gruodžio 28 d.'); await p2.locator('.pokyciu-juosta a').click();
  await expect(p2.locator('.pokyciai')).toContainText('Šiaulių r.'); await expect(p2.locator('.pokyciai')).toContainText('Jau priima paraiškas'); await expect(p2.locator('.pokyciai')).not.toContainText('Marijampolės');
  await expect(p2.locator('.pokyciai')).toContainText('sąrašo neatnaujinome');
  await p2.getByRole('button', { name: /Peržiūrėjau/ }).click(); await expect(p2).toHaveURL(/rezultatai/); await expect(p2.locator('.pokyciu-juosta')).toHaveCount(0);
});
test('trims savivaldybėms – trys skirtingi sakiniai, savo rajono programą turinčiam – jokio', async ({ page }) => {
  const s: string[] = [];
  for (const sav of ['Kauno m.', 'Utenos r.', 'Širvintų r.']) {
    const p = await page.context().newPage(); await atverk(p, { ...ZMONES.mb, atsakymai: { ...(ZMONES.mb as { atsakymai: object }).atsakymai, savivaldybe: sav } }); s.push(await p.locator('.sav-zinia').innerText()); await p.close();
  }
  expect(new Set(s).size).toBe(3);
  await atverk(page, ZMONES.elektrikas); await expect(page.locator('.sav-zinia')).toHaveCount(0);
});
test('skelbėjas matomas terminuose ir kalendoriaus faile', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas, 'terminai'); await expect(page.locator('main')).toContainText('Šiaulių rajono savivaldybė');
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Įsidėti visas datas/ }).click()]);
  expect(readFileSync((await f.path())!, 'utf8').replace(/\r\n /g, '')).toMatch(/SUMMARY:[^\r]*Šiaulių rajono savivaldybė/);
});
for (const rusis of ['priemone', 'santrauka']) test(`visi puslapiai „${rusis}“ 360 px: telpa, be „undefined“, „NaN“ ir „null“`, async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 360, height: 780 }); await atverk(page, ZMONES.elektrikas, 'priemone/svv-siauliu-r');
  const id = (createRequire(import.meta.url)('../data/priemones.json') as { id: string }[]).map((p) => p.id); expect(id.length).toBeGreaterThan(100);
  const blogi = await page.evaluate(async ([visi, k]) => {
    const r: string[] = [];
    for (const x of visi) {
      location.hash = `#/${k}/${x}`; await new Promise((t) => { requestAnimationFrame(() => requestAnimationFrame(t)); });
      for (const iki = Date.now() + 3000; !document.querySelector('main h1') && Date.now() < iki;) await new Promise((t) => { requestAnimationFrame(t); }); // puslapio dalis dar kraunama
      document.querySelectorAll('details').forEach((d) => { d.open = true; });
      const w = document.documentElement.scrollWidth; const t = document.body.innerText;
      if (w > 360) r.push(`${k}/${x}: ${w} px`); if (/undefined|NaN|\bnull\b/.test(t)) r.push(`${k}/${x}: ${/.{0,30}(undefined|NaN|\bnull\b).{0,30}/.exec(t)![0]}`); if (!document.querySelector('main h1')) r.push(`${k}/${x}: tuščia`);
    }
    return r;
  }, [id, rusis] as const);
  expect(blogi).toEqual([]);
});
test('žemėlapis: paspaudus rajoną matyti jo programa, kur neturime – pasakyta, pasirinkus įrašoma į anketą', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas, 'zemelapis'); await expect(page.getByRole('heading', { level: 2 })).toHaveText('Šiaulių r. savivaldybė'); await expect(page.locator('.z-rajonas .antspaudas')).toHaveText('Ruoškitės');
  await page.locator('path[data-sav="Raseinių r."]').click({ position: { x: 20, y: 15 } }); await expect(page.getByRole('heading', { level: 2 })).toHaveText('Raseinių r. savivaldybė'); await expect(page.locator('.z-rajonas li').first()).toBeVisible();
  await page.getByLabel(/pasirinkite iš sąrašo/).selectOption('Šalčininkų r.'); await expect(page.locator('.z-rajonas')).toContainText('dar nepatikrinome');
  await page.getByRole('button', { name: /Dirbu čia/ }).click(); await expect(page).toHaveURL(/rezultatai/); await expect(page.locator('.sav-zinia')).toContainText('Šalčininkų r.');
});
test('30 klientų CSV: įkeliama, sąrašas atsiranda greitai, pažymima, atsisiunčiama, išlieka perkrovus', async ({ page }) => {
  await atverk(page, {}, 'klientai'); const t = Date.now();
  await page.locator('input[type=file]').setInputFiles('data/klientai-pavyzdys.csv');
  await expect(h1(page)).toHaveText(/Šį mėnesį siūlykite \d+ iš 30 klientų/); const s = (Date.now() - t) / 1000; console.log(`30 klientų: ${s} s`); expect(s).toBeLessThan(10);
  await expect(page.locator('.kl-eilutes > li').filter({ hasText: '01 elektrikas' })).toContainText(/vasario/);
  await page.locator('.kl-eilutes input').first().check(); await expect(page.locator('.ivadas')).toContainText('Jau pasiūlyta: 1');
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Atsisiųsti lentelę/ }).click()]); expect(f.suggestedFilename()).toBe('kam-siulyti-2026-12.csv');
  await page.reload(); await expect(page.locator('.ivadas')).toContainText('Jau pasiūlyta: 1');
  await page.getByRole('link', { name: 'Pvz. 01 elektrikas' }).first().click(); await expect(h1(page)).toHaveText('Pvz. 01 elektrikas'); await expect(page.getByLabel('Galite pataisyti')).toHaveValue(/pažadėti negaliu/);
});
test('klientų CSV su klaidomis: eilutė įvardijama, nežinomi stulpeliai neįrašomi, ištrinama', async ({ page }) => {
  await atverk(page, {}, 'klientai');
  const ikelk = (t: string) => page.locator('input[type=file]').setInputFiles({ name: 'k.csv', mimeType: 'text/csv', buffer: Buffer.from(t) });
  await ikelk('a;b\n1;2'); await expect(page.getByRole('alert')).toContainText('Neradome stulpelių');
  await ikelk('Klientas;Forma;Savivaldybė;El. paštas\nK-1;MB;Vilniaus;x@y.lt\nK-2;UAB;Trakų r.;'); await expect(page.locator('.ikelimas')).toContainText('2 eilutė, K-1'); await expect(page.locator('.ikelimas')).toContainText('El. paštas');
  await page.getByRole('button', { name: 'Tęsti' }).click(); await expect(h1(page)).toContainText('Pirma pasitikslinkite'); await expect(page.locator('.kl-eilutes > li').first()).toContainText('Sužinokite');
  expect(await page.evaluate(() => localStorage.getItem('paramu-radaras-klientai'))).not.toContain('x@y.lt');
  await page.getByRole('button', { name: 'Keisti klientus' }).click(); await page.getByRole('button', { name: /Ištrinti klientų sąrašą/ }).click(); await page.getByRole('button', { name: 'Ištrinti klientus' }).click(); await expect(h1(page)).toContainText('Kam iš klientų');
});
test('deriniai: poros su šaltiniu, skaitiklis skaičiuoja ir išlieka, suma pereina į atsakymus', async ({ page }) => {
  await atverk(page, { ...ZMONES.siauliai, planas: ['esfa-darbo-uzmokestis', 'ilte-verslumas3'] }, 'planas'); await page.getByRole('link', { name: /galima imti kartu/ }).click(); await expect(h1(page)).toHaveText('Ką galima imti kartu');
  await expect(page.locator('.poros > li')).toHaveCount(1); await expect(page.locator('.poros')).toContainText('Viena po kitos'); await expect(page.locator('.poros .saltinis a')).toHaveAttribute('href', /ilte\.lt/);
  await page.getByRole('button', { name: 'Pridėti', exact: true }).click(); await expect(page.getByRole('alert')).toContainText('Nurodykite dieną');
  await page.getByLabel('Kada skyrė').fill('2024-03-10'); await page.getByLabel('Kiek', { exact: true }).fill('290 000'); await page.getByRole('button', { name: 'Pridėti', exact: true }).click();
  await expect(page.locator('.sk-liko')).toContainText(/Liko 10\s000\s€/); await expect(page.locator('.laisveja')).toContainText(/2027\sm\. kovo 11\sd\./);
  await page.getByRole('button', { name: /į mano atsakymus/ }).click(); await page.goto(`${T}#/duomenys`); await expect(page.locator('main')).toContainText(/290\s000\s€/);
});
test('grynieji: didžiausia trūkstama suma, mėnuo, paskolos ir palūkanos', async ({ page }) => {
  await atverk(page, { ...ZMONES.elektrikas, planas: ['svv-siauliu-r'], atsakymai: { ...(ZMONES.elektrikas as unknown as { atsakymai: object }).atsakymai, nuosavos_lesos: 1000 } }, 'pinigai');
  await expect(page.locator('mark')).toHaveText(/^\d\s\d{3}\s€$/); await expect(page.locator('.laiko-juosta li').first()).toContainText('2027 m. sausis'); await expect(page.locator('.tiltas .trumpos li').first()).toBeVisible();
  await page.getByLabel(/metines palūkanas/).fill('9'); await expect(page.locator('.tiltas')).toContainText(/Palūkanos kainuotų apie/);
  await page.getByLabel(/Kada (teiksite|pirksite)/).selectOption('2027-05'); await expect(page.locator('.laiko-juosta li').first()).toContainText('2027 m. gegužė');
  await page.getByLabel('Kiek savų pinigų turite').fill('9000'); await expect(page.getByRole('heading', { name: 'Savų pinigų užteks' })).toBeVisible(); await expect(page.locator('.tiltas')).toHaveCount(0);
});
test('klientai iš „Excel“ failo naršyklėje', async ({ page }) => {
  await atverk(page, {}, 'klientai'); await page.locator('input[type=file]').setInputFiles('testai/klientai.xlsx'); await expect(h1(page)).toHaveText(/iš 30 klientų/);
  await page.getByRole('button', { name: 'Keisti klientus' }).click(); await page.locator('input[type=file]').setInputFiles({ name: 'k.xlsx', mimeType: 'application/zip', buffer: Buffer.from('PK\u0003\u0004sugadinta') }); await expect(page.getByRole('alert')).toContainText('perskaityti nepavyko');
});
test('kopija: klientai atsisiunčiami ir atkuriami kartu', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas, 'klientai'); await page.locator('input[type=file]').setInputFiles('data/klientai-pavyzdys.csv'); await page.locator('.kl-eilutes input').first().check(); await page.goto(`${T}#/duomenys`);
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Atsisiųsti kopiją' }).click()]); const kelias = await f.path();
  await page.getByRole('button', { name: /Ištrinti mano duomenis/ }).click(); await expect(page.locator('main')).toContainText('klientų sąrašas (30)'); await page.getByRole('button', { name: 'Ištrinti viską' }).click();
  await page.locator('input[type=file]').setInputFiles(kelias); await expect(page.locator('main')).toContainText('Kopija įkelta'); await page.goto(`${T}#/klientai`); await expect(page.locator('.ivadas')).toContainText('Jau pasiūlyta: 1');
});
test('grynieji: rašant kainą eilutė nedingsta, pirkti pavėlavus – įspėjimas', async ({ page }) => {
  await atverk(page, { ...ZMONES.siauliai, planas: ['siauliu-m-iranga'] }, 'pinigai'); await expect(page.locator('.laiko-juosta li').first()).toContainText(/2027 m\. sausis.*Sumokate/s); await expect(page.getByLabel('Kada pirksite')).toHaveValue('2027-01');
  await atverk(page, { ...ZMONES.sodyba }, 'pinigai'); const n = await page.locator('.gr-dalys > li').count(); const l = page.getByLabel('Kiek kainuos pirkinys').first(); await l.fill('8'); await l.pressSequentially('0000'); await expect(l).toHaveValue(/80\s?000/); await expect(page.locator('.gr-dalys > li')).toHaveCount(n);
});

test('tikra forma: atsakymai atsiduria savivaldybės .docx faile, asmens kodas neišsaugomas', async ({ page }) => {
  await page.goto(`${T}#/forma/svv-vilniaus-r/jus`);
  await page.getByLabel('Kas teikia prašymą?').fill('Vardenis Pavardenis'); await page.getByLabel('Asmens kodas').fill('00000000000');
  await page.getByRole('link', { name: 'Toliau: už ką prašote' }).click();
  await page.getByLabel('Įranga ir įrankiai').first().check(); await page.getByLabel('Kiek sumokėjote: įranga ir įrankiai').fill('2600');
  await expect(page.getByText('Pagal ribas galima prašyti iki 2 600 €')).toBeVisible();
  for (const x of ['Reklama', 'Patalpų nuoma']) await page.getByLabel(x).first().check();
  await expect(page.getByText('Pažymėjote 3.')).toBeVisible();
  await page.getByRole('navigation', { name: 'Formos dalys' }).getByRole('link', { name: 'Priedai ir failas' }).click();
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Atsisiųsti nebaigtą formą/ }).click()]);
  expect(f.suggestedFilename()).toBe('paraiska-vilniaus-r.docx'); const kelias = await f.path(); const b = readFileSync(kelias).toString('utf8');
  expect(b).toContain('Vardenis Pavardenis'); expect(b).toContain('00000000000'); expect(b).toContain('2 600,00');
  expect(await page.evaluate(() => localStorage.getItem('paramu-radaras'))).not.toContain('00000000000');
});

const VP: { id: string; profilis: Record<string, unknown> }[] = (() => { const x = JSON.parse(readFileSync('testai/vadovo-profiliai.json', 'utf8')); return Array.isArray(x) ? x : x.profiliai; })();
const profilis = (id: string, kita = {}) => { const a = VP.find((x) => x.id === id)!.profilis; return { ...ZMONES.elektrikas, projektoSuma: null, planas: [], atsakymai: a, eile: Object.keys(a), ...kita }; };
for (const x of VP) test(`rezultatai telefone neilgi: ${x.id}`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await atverk(page, profilis(x.id));
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(x.id === 'nezino' ? 2600 : 4100);
  if (x.id === 'nezino') { const y = await page.locator('.dar-klausimas').boundingBox(); expect(y!.y + 200).toBeLessThan(700); await page.getByRole('button', { name: 'Rodyti visas' }).click(); expect(await page.locator('.viena').count()).toBeGreaterThan(20); }
  if (x.id === 'it-su-skola') { await expect(page.locator('main h1')).toHaveText('Pirma sutvarkykite skolą'); await expect(page.locator('main')).not.toContainText('Dabar galite kreiptis'); await expect(page.locator('.kortele .antspaudas').first()).toHaveText('Tiktų be skolos'); }
});
test('turėjęs prasidėti kvietimas: be „dar nepriima“ ir „Kol laukiate“', async ({ page }) => {
  await atverk(page, profilis('sodyba-moletai'), 'rezultatai', '2027-01-12'); const g = page.locator('.grupe', { has: page.getByRole('heading', { name: /^Pasitikrinkite šiandien/ }) });
  await expect(g.locator('.kortele').first()).toHaveAttribute('data-id', 'vvg-moletu-turizmas'); await expect(g).not.toContainText('dar nepriima'); await expect(page.locator('main')).not.toContainText('Kol laukiate');
});
test('daikto kaina: neatsakius 1 500 €, „Taip“ – 3 000 €, „Ne“ – 1 500 €; plane yra pirkimas', async ({ page }) => {
  await atverk(page, profilis('elektrikas', { projektoSuma: 5000, planas: ['svv-siauliu-r'] })); const k = page.locator('.kortele[data-id="svv-siauliu-r"]'); await expect(k.locator('mark')).toHaveText(/^1\s500\s€$/);
  await k.getByRole('button', { name: 'Taip', exact: true }).click(); await expect(k.locator('mark')).toHaveText(/^3\s000\s€$/); await k.getByRole('button', { name: 'Keisti' }).click(); await k.getByRole('button', { name: 'Ne', exact: true }).click(); await expect(k.locator('mark')).toHaveText(/^1\s500\s€$/);
  await page.goto(`${T}#/planas`); await expect(page.locator('main')).toContainText('Nusipirkti ir apmokėti banko pavedimu'); await expect(page.locator('main')).toContainText('grąžinimas negarantuotas');
});

test('buhalterė pildo formą už klientą: duomenys iš lentelės, savi atsakymai nepaliesti, ištrynus klientus dingsta', async ({ page }) => {
  await atverk(page, ZMONES.elektrikas, 'klientai'); await page.locator('input[type=file]').setInputFiles('data/klientai-pavyzdys.csv'); await page.getByRole('link', { name: 'Pvz. 08 metalo gaminiai' }).click();
  await page.getByRole('link', { name: 'Pildyti savivaldybės formą' }).click(); await expect(page.locator('main')).toContainText('Pildote klientui Pvz. 08 metalo gaminiai');
  await page.getByLabel('Kas teikia prašymą?').fill('UAB Pavyzdys'); await page.getByRole('navigation', { name: 'Formos dalys' }).getByRole('link', { name: 'Priedai ir failas' }).click(); await expect(page.locator('main')).toContainText('Pvz. 08 metalo gaminiai');
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Atsisiųsti nebaigtą formą/ }).click()]); expect(f.suggestedFilename()).toBe('paraiska-vilniaus-r-pvz-08-metalo-gaminiai.docx'); expect(readFileSync(await f.path()).toString('utf8')).toContain('UAB Pavyzdys');
  const s = await page.evaluate(() => [localStorage.getItem('paramu-radaras'), localStorage.getItem('paramu-radaras-klientai')]); expect(s[0]).not.toContain('UAB Pavyzdys'); expect(s[1]).toContain('UAB Pavyzdys');
  await page.reload(); await page.getByRole('navigation', { name: 'Formos dalys' }).getByRole('link').first().click(); await expect(page.getByLabel('Kas teikia prašymą?')).toHaveValue('UAB Pavyzdys');
});

test('pakeitus sąrašą klientais be vardų, sena forma nepereina kitam žmogui', async ({ page }) => {
  const eil = ['UAB;Vilniaus r.;įranga;3', 'UAB;Pasvalio r.;įranga;3'];
  await atverk(page, ZMONES.elektrikas, 'klientai'); const imk = (e: string[]) => page.locator('input[type=file]').setInputFiles({ name: 'k.csv', mimeType: 'text/csv', buffer: Buffer.from(['Forma;Savivaldybė;Tikslas;Darbuotojai', ...e].join('\n')) });
  await imk(eil); await page.getByRole('button', { name: 'Tęsti' }).or(page.locator('.klientai h1')).first().waitFor(); if (await page.getByRole('button', { name: 'Tęsti' }).isVisible()) await page.getByRole('button', { name: 'Tęsti' }).click(); await expect(page.locator('h1')).toContainText('iš 2');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('paramu-radaras-klientai')!); s.formos = { 'klientas-1|svv-vilniaus-r': { t: { vardas: 'UAB Senoji' } } }; s.pasiulyta = { 'klientas-1|svv-vilniaus-r': '2026-12-28' }; localStorage.setItem('paramu-radaras-klientai', JSON.stringify(s)); });
  await page.reload(); expect(await page.evaluate(() => localStorage.getItem('paramu-radaras-klientai'))).toContain('UAB Senoji');
  await page.getByRole('button', { name: 'Keisti klientus' }).click(); await imk([...eil].reverse()); await page.getByRole('button', { name: 'Pakeisti visą sąrašą' }).click(); await expect(page.locator('.ikelimas')).toContainText('1 pradėta forma'); await page.getByRole('button', { name: 'Taip, pakeisti' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('paramu-radaras-klientai'))).not.toContain('UAB Senoji'); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('paramu-radaras-klientai')!).pasiulyta)).toEqual({});
});

test('visi mygtukai visuose ekranuose bent 44×44 px', async ({ browser }) => {
  test.setTimeout(60_000); const mazi: string[] = [];
  await Promise.all([0, 1, 2, 3].map(async (n) => {
    for (const e of TIKRI.filter((_, i) => i % 4 === n)) {
      const c = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage(); await atverk(p, e.busena, e.kelias); await (e as { veiksmas?: (p: Page) => Promise<void> }).veiksmas?.(p);
      mazi.push(...(await p.evaluate(() => [...document.querySelectorAll<HTMLElement>('main button, a.mygtukas, a.tylus')].filter((x) => x.checkVisibility()).map((x) => ({ r: x.getBoundingClientRect(), t: x.innerText })).filter(({ r }) => r.width && (r.height < 43.5 || r.width < 43.5)).map(({ r, t }) => `${t} ${Math.round(r.width)}×${Math.round(r.height)}`))).map((t) => `${e.vardas}: ${t}`)); await c.close();
    }
  }));
  expect(mazi).toEqual([]);
});
test('žemėlapis telefone: pasirinkus puslapis nuslenka prie atsakymo', async ({ page }) => {
  await atverk(page, {}, 'zemelapis'); await page.getByLabel('Arba pasirinkite iš sąrašo').selectOption('Varėnos r.');
  await expect(page.getByRole('heading', { name: 'Varėnos r. savivaldybė' })).toBeInViewport();
  await expect.poll(() => page.locator('.z-rajonas').evaluate((x) => Math.round(x.getBoundingClientRect().top))).toBeLessThan(200);
});
test('pirmam vaizdui nereikia nei priemonių sąrašo, nei PDF kroviklių', async ({ page }) => {
  await page.route(/duomenys-|pdfmake|vfs_fonts/, () => new Promise(() => {})); await page.goto(T);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('realiai'); await expect(page.getByRole('button', { name: 'Turiu MB' })).toBeVisible();
});
test('parodomasis kelias: nuo buhalterių puslapio iki tikros užpildytos formos, savo sąrašas nepaliestas', async ({ page }) => {
  await atverk(page, {}, 'klientai'); await page.getByRole('link', { name: 'Pažiūrėkite su 10 pavyzdinių klientų' }).click();
  await expect(h1(page)).toContainText('iš 10 klientų'); await expect(page.locator('.pvz-juosta')).toContainText('PAVYZDYS'); await expect(page.locator('.pvz-klientai li')).toHaveCount(10);
  // Forma: savivaldybės tekstas ir mūsų įrašai jos vietose.
  const forma = page.getByRole('region', { name: /Užpildyta forma/ }); await expect(forma).toContainText('PARAIŠKA SKIRTI PARAMĄ IŠ VILNIAUS RAJONO SAVIVALDYBĖS'); await expect(forma.locator('tr', { hasText: 'Pareiškėjo pavadinimas' }).locator('mark')).toContainText('PAVYZDYS');
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Atsisiųsti pavyzdį' }).click()]); expect(f.suggestedFilename()).toBe('PAVYZDYS-vilniaus-r.docx');
  await page.getByRole('button', { name: /09 keramikė/ }).click(); await expect(page.getByRole('heading', { name: '2. Ką parašyti: Pvz. 09 keramikė' })).toBeInViewport(); await expect(page.locator('.pvz-laiskas')).toContainText('Varėnos'); await expect(page.getByText('LEADER – ES parama kaimo vietovėms')).toBeVisible();
  await page.getByRole('button', { name: 'Kitas: Pvz. 04 kepykla' }).click(); await expect(page.getByRole('heading', { name: '2. Ką parašyti: Pvz. 04 kepykla' })).toBeInViewport();
  await page.getByRole('button', { name: /28 vežėjas/ }).click(); await expect(page.locator('.kl-paaiskinimas')).toContainText('Sužinokite');
  expect(await page.evaluate(() => localStorage.getItem('paramu-radaras-klientai'))).toBeNull();
  // Kitas žingsnis: šablonas atsisiunčiamas, jo eilutės su kodu vietoj vardo įklijuojamos ir perskaitomos.
  const [sab] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Atsisiųsti šabloną' }).click()]); expect(sab.suggestedFilename()).toBe('klientu-sablonas.csv');
  const eil = readFileSync((await sab.path())!, 'utf8').replace('\ufeff', '').trim().split(/\r?\n/); expect(eil).toHaveLength(3);
  await page.getByRole('link', { name: 'Įkelti savo lentelę' }).click(); await page.getByText('Arba nukopijuokite lentelę').click(); await page.getByLabel('Lentelė su antrašte').fill([eil[0]!, eil[1]!.replace(/^[^;]*/, 'K-001')].join('\n').replaceAll(';', '\t')); await page.getByRole('button', { name: 'Skaityti lentelę' }).click();
  await expect(page.getByRole('link', { name: 'K-001' })).toBeVisible(); await page.goto(`${T}#/pavyzdys`); await expect(page.getByRole('link', { name: 'Atidaryti savo sąrašą' })).toBeVisible();
});
test('klientų lentelė įkeliama išjungus internetą', async ({ page, context }) => {
  await atverk(page, {}, 'pavyzdys'); await expect(page.locator('.formos-vaizdas mark').first()).toBeVisible(); await page.waitForLoadState('networkidle'); await context.setOffline(true);
  await page.getByRole('link', { name: 'Įkelti savo lentelę' }).click(); await page.locator('input[type=file]').setInputFiles('data/klientai-pavyzdys.csv'); await expect(h1(page)).toContainText('iš 30 klientų');
});
test('pataisytas laiškas klientui išlieka, pradinį galima grąžinti', async ({ page }) => {
  await atverk(page, {}, 'klientai'); await page.locator('input[type=file]').setInputFiles('data/klientai-pavyzdys.csv'); await page.getByRole('link', { name: 'Pvz. 09 keramikė' }).click();
  const l = page.getByLabel('Galite pataisyti'); await expect(l).toHaveValue(/Laba diena/); await l.fill('Sveiki, turiu gerų žinių.'); await page.reload(); await expect(l).toHaveValue('Sveiki, turiu gerų žinių.');
  await expect(page.locator('.suvestine')).toContainText('Projekto suma'); await page.getByRole('button', { name: 'Grąžinti pradinį tekstą' }).click(); await expect(l).toHaveValue(/Laba diena/);
});
test('elektrikas su 5 000 €: skaičiuoklėje ir grafike pirkimas sausį, gavus 1 500 € lieka −1 500 €; klaidinga kaina lauke lieka', async ({ page }) => {
  await atverk(page, profilis('elektrikas', { projektoSuma: 5000, planas: ['svv-siauliu-r'] }), 'pinigai'); await expect(page.getByLabel('Kada pirksite')).toHaveValue('2027-01'); await page.getByText('Visi mėnesiai lentelėje').click();
  const gauna = () => page.locator('.grafikas tbody tr').filter({ hasText: 'Gaunate paramą' }); await expect(gauna()).toContainText(/1\s500\s€.*[−-]1\s500\s€$/); expect(await page.locator('.slenka').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  await page.goto(`${T}#/priemone/svv-siauliu-r`); await expect(page.locator('.sk-rezultatas')).toContainText('po 6 mėnesių'); await page.getByText('Pinigai kiekvieną mėnesį').click(); await page.getByText('Visi mėnesiai lentelėje').click(); await expect(gauna()).toContainText(/1\s500\s€.*[−-]1\s500\s€$/);
  await page.goto(`${T}#/rezultatai`); const l = page.getByLabel('Kiek iš viso kainuotų'); await l.fill('0'); await l.blur(); await expect(l).toHaveValue('0'); await expect(page.getByText('Įrašykite daugiau nei 0')).toBeVisible();
});
test('į viską „Nežinau“: antraštė klausia, kam reikia pinigų, o atsakius iškart rodo, nuo ko pradėti', async ({ page }) => {
  await page.goto('/tikri/#/'); await expect(page.locator('.tikriname')).toContainText(/Tikriname \d+ galimyb/); await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.querySelector('main')!.getBoundingClientRect().height)).toBeLessThanOrEqual(1400);
  for (let i = 0; i < 14 && !page.url().includes('rezultatai'); i++) { const u = page.url(); await page.getByRole('button', { name: 'Nežinau' }).click(); await expect(page).not.toHaveURL(u); }
  await expect(h1(page)).toHaveText('Kam reikia pinigų?'); await expect(page.locator('main')).not.toContainText('Dabar galite kreiptis'); await page.locator('.dar-klausimas').getByText('Įrang').first().click();
  await expect(h1(page)).not.toHaveText('Kam reikia pinigų?');
});
