import { createRequire } from 'node:module';
import { expect, test } from './bendra';
import { EKRANAI, BUSENA } from '../scripts/foto-ekranai.mjs';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
/** Tie patys ekranai kaip nuotraukose, tikrinami pagal WCAG 2.2 AA. */
for (const e of EKRANAI) {
  test(`prieinamumas: ${e.vardas}`, async ({ page }) => {
    await page.addInitScript((b) => { localStorage.setItem('paramu-radaras', JSON.stringify(b)); }, e.busena ?? BUSENA);
    await page.goto(`./#/${e.kelias}`); await expect(page.locator('main h1')).toBeVisible();
    await page.addScriptTag({ path: axe });
    const r = await page.evaluate(async () => (await (window as unknown as { axe: { run: (d: Document, o: object) => Promise<{ violations: { id: string; help: string; nodes: { target: unknown; failureSummary?: string }[] }[] }> } }).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id}: ${v.help} – ${v.nodes.slice(0, 3).map((n) => `${JSON.stringify(n.target)} ${n.failureSummary?.split('\n')[1] ?? ''}`).join(' | ')}`));
    expect(r).toEqual([]);
  });
}
