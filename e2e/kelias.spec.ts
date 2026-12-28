import { readFileSync } from 'node:fs';
import { expect, test as pagr, type Page } from '@playwright/test';

/** Kiekvienas testas krenta, jei puslapis išmeta klaidą, negauna failo ar kreipiasi į svetimą serverį. */
const test = pagr.extend<{ sargas: void }>({
  sargas: [async ({ page }, use) => {
    const bedos: string[] = [];
    page.on('pageerror', (e) => bedos.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) bedos.push(`${r.status()} ${r.url()}`); });
    page.on('request', (r) => { if (!/^(http:\/\/localhost:4188|data:|blob:)/.test(r.url())) bedos.push(`išorinė užklausa: ${r.url()}`); });
    await use();
    expect(bedos).toEqual([]);
  }, { auto: true }],
});

let spaudimai = 0;
const spausk = async (p: Page, t: string | RegExp) => { spaudimai++; await p.getByRole('button', { name: t }).first().click(); };

/** Elektrikas su individualia veikla iš Ukmergės: nuo pradžios iki rezultatų. */
async function elektrikas(p: Page) {
  spaudimai = 0;
  await p.goto('./');
  await spausk(p, 'Dirbu pagal individualią veiklą');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText('Kur veikiate?');
  spaudimai++; await p.getByLabel('Įrašykite savivaldybės pradžią').fill('ukmer');
  await spausk(p, 'Ukmergės r.');
  for (const t of ['Įranga ir įrankiai', 'Mokymai']) { spaudimai++; await p.getByLabel(t, { exact: true }).check(); }
  await spausk(p, 'Toliau');
  const ATS: Record<string, string | RegExp> = {
    'Kokia jūsų sritis?': /Statyba, remontas/, 'Kiek laiko veikiate?': '2–3 metus', 'Kiek turite darbuotojų?': 'Nė vieno', 'Ar turite skolų VMI arba „Sodrai“?': 'Neturiu',
    'Kiek savų pinigų galėtumėte įdėti?': '3–10 tūkst. €', 'Ar veikla vyksta kaime ar mažame miestelyje?': 'Taip', 'Kiek jums metų?': '30–40', 'Kiek pajamų gavote per metus?': '30–100 tūkst. €',
    'Ar esate registruoti Užimtumo tarnyboje?': /^Ne$/, 'Kiek valstybės paramos verslui gavote per 3 metus?': 'Nieko',
  };
  for (let i = 0; i < 10; i++) {
    await p.waitForTimeout(30);
    if (p.url().endsWith('#/rezultatai')) break;
    const h = await p.getByRole('heading', { level: 1 }).innerText();
    expect(Object.keys(ATS)).toContain(h);
    await spausk(p, ATS[h]!);
  }
  await expect(p).toHaveURL(/#\/rezultatai$/);
}

test('elektrikas pasiekia rezultatą per ≤ 14 paspaudimų, atsakymai lieka perkrovus', async ({ page }) => {
  await elektrikas(page);
  expect(spaudimai).toBeLessThanOrEqual(14);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Dabar jums tinka');
  await expect(page.locator('[data-id="demo-mokymai-meistrams"]')).toHaveAttribute('data-verdiktas', 'gali_dabar');
  await page.reload();
  await expect(page.locator('[data-id="demo-mokymai-meistrams"]')).toBeVisible();
});

test('mygtukai ≥ 44 px ir nėra horizontalaus slinkimo ties 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await elektrikas(page);
  for (const k of ['', 'anketa/savivaldybe', 'anketa/tikslai', 'anketa/skolos', 'rezultatai', 'priemone/demo-iranga-kaimo-meistrams', 'terminai', 'planas', 'apsauga', 'duomenys']) {
    await page.goto(`./#/${k}`);
    await page.locator('main h1').waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), k).toBeLessThanOrEqual(360);
    const mazi = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('button, .mygtukas, .variantas, nav a, summary, select, input:not([type=checkbox]):not([type=file])')]
      .filter((e) => e.offsetParent && !e.classList.contains('tik-skaitytuvui') && e.getBoundingClientRect().height < 43.5).map((e) => `${e.tagName} ${e.textContent!.slice(0, 40)} ${Math.round(e.getBoundingClientRect().height)}`));
    expect(mazi, k).toEqual([]);
  }
});

test('visa anketa įveikiama vien klaviatūra', async ({ page }) => {
  await page.goto('./');
  const iki = async (vardas: string | RegExp) => {
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const t = await page.evaluate(() => { const e = document.activeElement as HTMLElement; return (e.closest('label') ?? e).innerText || e.getAttribute('id') || ''; });
      if (typeof vardas === 'string' ? t.startsWith(vardas) : vardas.test(t)) return;
    }
    throw new Error(`Klaviatūra nepasiekia: ${vardas}`);
  };
  await iki('Turiu MB'); await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kur veikiate?');
  await iki(/^sav$/); await page.keyboard.type('siau'); await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kam reikia pinigų?');
  await iki('Įranga ir įrankiai'); await page.keyboard.press('Space');
  await iki('Toliau'); await page.keyboard.press('Enter');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).not.toHaveText('Kam reikia pinigų?');
  for (let i = 0; i < 9 && !page.url().endsWith('rezultatai'); i++) {
    const buvo = await h1.innerText();
    await iki('Nežinau'); await page.keyboard.press('Enter');
    await expect(h1).not.toHaveText(buvo); // laukiame, kol naujas klausimas matomas
  }
  await expect(page).toHaveURL(/rezultatai$/);
});

test('trūkstamą klausimą galima atsakyti kortelėje – ji persikelia be perkrovimo', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => { (window as never as { zyme: number }).zyme = 1; });
  await page.getByRole('button', { name: 'Turiu MB' }).click();
  await page.goto('./#/anketa/tikslai'); await page.getByLabel('Apyvartinės lėšos').check();
  await page.goto('./#/rezultatai');
  const k = page.locator('[data-id="demo-lengvatine-paskola"]');
  await expect(k).toHaveAttribute('data-verdiktas', 'patikslink');
  await k.getByRole('button', { name: '1–2 metus' }).click();
  await expect(k).toHaveAttribute('data-verdiktas', 'patikslink');
  await k.getByRole('button', { name: 'Neturiu' }).click();
  await expect(k).toHaveAttribute('data-verdiktas', 'gali_dabar');
  await expect(k).toContainText('Paskola – reikės grąžinti');
  expect(await page.evaluate(() => (window as never as { zyme?: number }).zyme)).toBe(1);
});

test('intervalas, apimantis ribą, paprašo tikslaus skaičiaus', async ({ page }) => {
  await page.goto('./'); await page.getByRole('button', { name: 'Turiu MB' }).click();
  await page.goto('./#/anketa/tikslai'); await page.getByLabel('Programos, e. parduotuvė').check();
  for (const [l, t] of [['veiklos_men', '2–3 metus'], ['apyvarta', '10–30 tūkst. €'], ['skolos', 'Neturiu']] as const) { await page.goto(`./#/anketa/${l}`); await page.getByRole('button', { name: t }).click(); }
  await page.goto('./#/rezultatai');
  const k = page.locator('[data-id="demo-skaitmeniniai-irankiai"]');
  await expect(k).toContainText('apima ribą');
  await k.getByLabel('Įrašykite tiksliai').fill('25 000'); await k.getByRole('button', { name: 'Išsaugoti' }).click();
  await expect(k).toHaveAttribute('data-verdiktas', 'gali_dabar');
});

test('skaičiuotuvas: riba, savų pinigų trūkumas, grafikas', async ({ page }) => {
  await elektrikas(page);
  await page.goto('./#/priemone/demo-iranga-kaimo-meistrams');
  await page.getByLabel('Viso projekto kaina').fill('100 000');
  await expect(page.locator('.sk-rezultatas .skaiciai')).toContainText('40 000');
  await expect(page.locator('.sk-rezultatas')).toContainText('Pinigų pritrūks');
  await page.getByLabel('Kiek savų pinigų turite').fill('100000');
  await expect(page.locator('.sk-rezultatas')).toContainText('Savų pinigų užtenka');
  await page.goto('./#/priemone/demo-jaunasis-ukininkas');
  await expect(page.locator('.sk-rezultatas')).toContainText('šaltinyje nenurodyta');
});

test('.ics failas atsisiunčiamas ir tvarkingas', async ({ page }) => {
  await elektrikas(page);
  await page.goto('./#/terminai');
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /kalendorių/ }).click()]);
  expect(f.suggestedFilename()).toBe('paramu-terminai.ics');
  const t = readFileSync((await f.path())!, 'utf8');
  expect(t).toMatch(/^BEGIN:VCALENDAR\r\nVERSION:2\.0\r\n/); expect(t).toContain('BEGIN:VEVENT\r\n');
});

test('mano planas su 3 priemonėmis telpa į 2 A4 lapus; nuoroda atkuria rezultatą', async ({ page, browser, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await elektrikas(page);
  await page.getByRole('button', { name: 'Į mano planą' }).nth(0).click();
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Į mano planą' }).nth(0).click();
  const antraste = await page.getByRole('heading', { level: 1 }).innerText();
  const verdiktai = await page.locator('.kortele').evaluateAll((e) => e.map((x) => [(x as HTMLElement).dataset.id, (x as HTMLElement).dataset.verdiktas]));
  await page.goto('./#/planas');
  await expect(page.locator('.pl-dalis')).toHaveCount(3);
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
  expect([...pdf.matchAll(/\/Type\s*\/Page[^s]/g)].length).toBeLessThanOrEqual(2);
  await page.getByRole('button', { name: 'Kopijuoti nuorodą' }).click();
  await expect(page.getByRole('status')).toHaveText('Nuoroda nukopijuota.');
  const nuoroda = await page.evaluate(() => navigator.clipboard.readText());
  const kitas = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await kitas.goto(nuoroda);
  await expect(kitas.getByRole('heading', { level: 1 })).toHaveText(antraste);
  expect(await kitas.locator('.kortele').evaluateAll((e) => e.map((x) => [(x as HTMLElement).dataset.id, (x as HTMLElement).dataset.verdiktas]))).toEqual(verdiktai);
});

test('svetima nuoroda neperrašo atsakymų be leidimo; duomenis galima ištrinti', async ({ page }) => {
  await elektrikas(page);
  const kodas = Buffer.from(JSON.stringify({ a: { formos: ['ukininkas'] }, n: [], e: ['formos'] })).toString('base64url');
  await page.goto(`./#/atidaryti/${kodas}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nuorodoje yra kiti atsakymai');
  await page.getByRole('link', { name: 'Palikti mano' }).click();
  await expect(page.locator('[data-id="demo-mokymai-meistrams"]')).toBeVisible();
  await page.goto('./#/duomenys');
  await page.getByRole('button', { name: /Ištrinti mano duomenis/ }).click(); await page.getByRole('button', { name: 'Ištrinti viską' }).click();
  await expect(page.getByRole('status')).toHaveText('Viskas ištrinta.');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});
