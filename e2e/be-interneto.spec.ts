import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });
const TIKRI = `http://localhost:${process.env.PRIEVADAS ?? '4188'}/tikri/`;
test('kartą atidaryta programa veikia be interneto ir pasako, kokios dienos duomenys', async ({ page, context }) => {
  await page.goto(TIKRI); await expect(page.locator('main h1')).toBeVisible(); await expect(page.locator('.senumas')).toHaveCount(0);
  await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; if (r.active?.state !== 'activated') await new Promise((t) => r.active!.addEventListener('statechange', t, { once: true })); });
  await context.setOffline(true); await page.goto('about:blank'); await page.goto(`${TIKRI}#/zemelapis`);
  await expect(page.locator('main h1')).toHaveText('Kas yra jūsų savivaldybėje'); await expect(page.locator('.senumas')).toContainText(/Nėra interneto\. Duomenys – 20\d\d\sm\. .*\sd\..*pasitikrinkite skelbime/);
  for (const [k, h] of [['pavyzdys', /iš 10 klientų/], ['priemone/svv-siauliu-r', /Smulkiojo/], ['forma/svv-vilniaus-r', /./], ['apsauga', /./]] as const) { await page.evaluate((x) => { location.hash = `#/${x}`; }, k); await expect(page.locator('main h1')).toHaveText(h); }
  await context.setOffline(false); await expect(page.locator('.senumas')).toHaveCount(0);
});
