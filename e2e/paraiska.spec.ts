import { readFileSync } from 'node:fs';
import { expect, test } from './bendra';

test('juodraštis: nuo priemonės iki .docx ir PDF, tekstas lieka perkrovus', async ({ page }) => {
  await page.goto('./'); await page.getByRole('button', { name: 'Turiu MB' }).click();
  await page.goto('./#/priemone/demo-iranga-kaimo-meistrams');
  await page.getByRole('button', { name: 'Rengti paraiškos juodraštį' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kas esate');
  await page.getByLabel('Ką darote ir kam?').fill('gaminu baldus pagal užsakymą gyventojams ,daugiausia stalus ir virtuves mažiems butams');
  await expect(page.locator('.popierius')).toContainText('Gaminu baldus pagal užsakymą gyventojams, daugiausia');
  await page.getByRole('link', { name: 'Ką pirksite' }).click();
  await page.getByRole('button', { name: 'Pridėti pirkinį' }).click();
  await page.getByLabel('Ką pirksite?').fill('Staklės'); await page.getByLabel('Vieneto kaina').fill('10 000');
  await expect(page.locator('.popierius')).toContainText('Prašoma paramos – 6 000,00 €');
  await page.getByRole('link', { name: 'Kada', exact: true }).click();
  await page.getByRole('button', { name: 'Pasiūlyti įprastą grafiką' }).click();
  await expect(page.locator('.popierius')).toContainText('Visa trukmė – 5 mėn.');
  await page.getByRole('link', { name: 'Peržiūra' }).click();
  await page.getByLabel('Projekto pavadinimas').fill('Naujos staklės');
  await page.reload();
  await expect(page.locator('.popierius')).toContainText('Gaminu baldus');
  await expect(page.locator('.pastabos .svarbi').first()).toBeVisible();
  for (const [mygtukas, vardas, pradzia] of [['Atsisiųsti Word (.docx)', 'naujos-stakles.docx', 'PK'], ['Atsisiųsti PDF', 'naujos-stakles.pdf', '%P']] as const) {
    const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: mygtukas }).click()]);
    expect(f.suggestedFilename()).toBe(vardas);
    const t = readFileSync((await f.path())!); expect(t.subarray(0, 2).toString()).toBe(pradzia); expect(t.length).toBeGreaterThan(5000);
  }
  await page.goto('./#/paraiskos');
  await page.getByRole('button', { name: /Ištrinti juodraštį/ }).click(); await page.getByRole('button', { name: 'Ištrinti', exact: true }).click();
  await expect(page.getByText('Naujos staklės')).toHaveCount(0);
});
