import { expect, test } from './bendra';
import type { Page } from '@playwright/test';

const irasyk = (p: Page, x: object) => p.addInitScript((b) => { if (!localStorage.getItem('paramu-radaras')) localStorage.setItem('paramu-radaras', b); }, JSON.stringify({ v: 2, atsakymai: {}, nezinau: {}, eile: [], projektoSuma: null, patirtis: null, turimiDokumentai: [], skaiciuokles: {}, planas: [], atlikta: [], juodrasciai: {}, pirkimai: {}, ...x }));
const UAB = { atsakymai: { formos: ['uab'], savivaldybe: 'Vilniaus m.', tikslai: ['iranga'] }, eile: ['formos', 'savivaldybe', 'tikslai'] };

test('sugadinta nuoroda programos nesustabdo', async ({ page }) => {
  await page.goto('./#/atidaryti/abc%');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nuoroda sugadinta');
});

test('„Atsakyti“ prie sąlygos atveria būtent tą klausimą', async ({ page }) => {
  await irasyk(page, UAB);
  await page.goto('./#/priemone/demo-mokymai-meistrams');
  await page.locator('.salygos a[href="#/anketa/sektorius"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kokia jūsų sritis?');
  await expect(page).toHaveURL(/anketa\/sektorius$/);
});

test('pažymėjus darbą fokusas lieka vietoje', async ({ page }) => {
  await page.goto('./#/priemone/demo-mokymai-meistrams');
  const x = page.locator('ol.zymimi input').first();
  await x.focus(); await page.keyboard.press('Space');
  await expect(x).toBeChecked(); await expect(x).toBeFocused();
});

test('svetima nuoroda plano be klausimo nepakeičia', async ({ page }) => {
  await irasyk(page, { planas: ['demo-mokymai-meistrams'] });
  const kodas = Buffer.from(JSON.stringify({ a: UAB.atsakymai, n: [], e: UAB.eile, s: null, t: null, d: [], p: [] })).toString('base64url');
  await page.goto(`./#/atidaryti/${kodas}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nuorodoje yra kiti atsakymai');
  await page.getByRole('link', { name: 'Palikti mano' }).click();
  await page.goto('./#/planas');
  await expect(page.locator('.pl-dalis')).toHaveCount(1);
});

test('kopijos įkėlimas prieš pakeisdamas paklausia', async ({ page }) => {
  await irasyk(page, UAB);
  await page.goto('./#/duomenys');
  const kopija = { name: 'k.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ v: 2, atsakymai: { formos: ['mb'] }, eile: ['formos'] })) };
  await page.locator('input[type=file]').setInputFiles(kopija);
  await page.getByRole('button', { name: 'Palikti dabartinius' }).click();
  await expect(page.locator('.suvestine')).toContainText('Turiu UAB');
  await page.locator('input[type=file]').setInputFiles(kopija);
  await page.getByRole('button', { name: 'Pakeisti kopija' }).click();
  await expect(page.locator('.suvestine')).toContainText('Turiu MB');
});
