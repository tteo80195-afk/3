import { expect, test as pagr } from '@playwright/test';

/** Kiekvienas testas krenta, jei puslapis išmeta klaidą, negauna failo ar kreipiasi į svetimą serverį. */
export const test = pagr.extend<{ sargas: void }>({
  sargas: [async ({ page }, use) => {
    const bedos: string[] = [];
    page.on('pageerror', (e) => bedos.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) bedos.push(`${r.status()} ${r.url()}`); });
    page.on('request', (r) => { if (!/^(http:\/\/localhost:\d+\/|data:|blob:)/.test(r.url())) bedos.push(`išorinė užklausa: ${r.url()}`); });
    await use();
    expect(bedos).toEqual([]);
  }, { auto: true }],
});
export { expect };
