import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

// Surinktą programą tikriname iš poaplankio /3/, kaip ji veiktų „GitHub Pages“.
// Keli paleidimai vienu metu: PRIEVADAS=4190 npm run e2e
const PRIEVADAS = process.env.PRIEVADAS ?? '4188';
const vietine = '/opt/pw-browsers/chromium';
export default defineConfig({
  testDir: 'e2e', timeout: 20_000, fullyParallel: true, workers: 4, reporter: 'list',
  use: {
    baseURL: `http://localhost:${PRIEVADAS}/3/`, viewport: { width: 390, height: 844 }, locale: 'lt-LT', serviceWorkers: 'block', timezoneId: 'Europe/Vilnius', trace: 'retain-on-failure',
    launchOptions: existsSync(vietine) ? { executablePath: vietine } : {},
  },
  webServer: { command: 'npx tsx e2e/serveris.ts', url: `http://localhost:${PRIEVADAS}/3/`, reuseExistingServer: false, env: { DEMO: '1', ISVESTIS: 'dist-e2e' } },
});
