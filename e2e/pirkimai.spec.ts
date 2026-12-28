import { expect, test } from './bendra';

test('pirkimai: paieškos nuorodos, kaina, atsakymas „verta“ ir pasiūlymas', async ({ page }) => {
  await page.goto('./#/pirkimai');
  await page.getByRole('button', { name: 'Elektra' }).click();
  await page.getByLabel(/Didžiausia pirkimo vertė/).fill('20 000');
  const nuoroda = page.getByRole('link', { name: /^elektros…/ });
  await expect(nuoroda).toHaveAttribute('href', /^https:\/\/viesiejipirkimai\.lt\/.*status=cft\.status\.tender\.submission.*title=elektros.*estimatedValueMax=20000/);
  await expect(nuoroda).toHaveAttribute('rel', /noopener/);

  await page.getByRole('link', { name: 'Pasiūlymai', exact: true }).click();
  await page.getByRole('button', { name: 'Skaičiuoti naują pasiūlymą' }).click();
  await expect(page.locator('.verta .antspaudas')).toHaveText('Reikia atsakymo');
  await page.getByLabel('Pirkimo pavadinimas').fill('Mokyklos šviestuvai');
  const po20 = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
  await page.getByLabel('Teikti iki').fill(po20);
  await page.getByLabel('Numatoma vertė').fill('3000');
  for (const q of ['reikalavimus tiekėjui', 'per nurodytą laiką', 'prašomus dokumentus']) await page.getByRole('group', { name: new RegExp(q) }).getByRole('button', { name: 'Taip' }).click();
  await page.getByRole('link', { name: 'Toliau: kaina' }).click();
  await page.getByLabel('Medžiagos ir detalės').fill('1000'); await page.getByLabel('Darbo valandos').fill('20');
  await page.getByText('Nežinau savo valandos kainos').click();
  await page.getByLabel(/norite gauti prieš mokesčius/).fill('2000'); await page.getByLabel(/išlaidos, kurios yra/).fill('400'); await page.getByLabel(/parduotos valandos/).fill('100');
  await page.getByRole('button', { name: 'Naudoti' }).click();
  // 1000 + 20×24 + 4×24 = 1576; ×1,1×1,1 = 1906,96
  await expect(page.locator('.kaina-didele')).toContainText('1 906,96 €');
  await expect(page.locator('.verta .antspaudas')).toHaveText('Verta');
  await page.getByLabel('Darbo valandos').fill('200');
  await expect(page.locator('.verta .antspaudas')).toHaveText('Neverta');
  await expect(page.locator('.verta')).toContainText('Dirbtumėte nuostolingai');
  await page.getByLabel('Darbo valandos').fill('20');
  await page.getByRole('link', { name: 'Toliau: pasiūlymas' }).click();
  await page.getByLabel(/Jūsų vardas, pavardė/).fill('Vardenis'); await page.getByLabel(/Ką tiksliai/).fill('sumontuosiu 12 šviestuvų');
  await page.reload();
  await expect(page.locator('.popierius')).toContainText('Sumontuosiu 12 šviestuvų.');
  await expect(page.locator('.popierius')).not.toContainText(/savikaina|pelnas/i);
  const [f] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Atsisiųsti PDF' }).click()]);
  expect(f.suggestedFilename()).toBe('pasiulymas-mokyklos-sviestuvai.pdf');
  await page.goto('./#/terminai');
  await expect(page.getByRole('link', { name: 'Mokyklos šviestuvai' })).toBeVisible();
  // Kitas pasiūlymas perima vardą ir valandos kainą, bet ne medžiagas.
  await page.goto('./#/pirkimai/pasiulymai'); await page.getByRole('button', { name: 'Skaičiuoti naują pasiūlymą' }).click();
  await page.getByRole('link', { name: 'Kaina', exact: true }).click();
  await expect(page.getByLabel('Valandos kaina', { exact: true })).toHaveValue('24'); await expect(page.getByLabel('Medžiagos ir detalės')).toHaveValue('');
});
