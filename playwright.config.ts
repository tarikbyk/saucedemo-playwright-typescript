import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = !!process.env.CI;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  /* CI'da yanlışlıkla bırakılan test.only derlemeyi düşürür. */
  forbidOnly: isCI,
  /* Kalan test bir kez daha denenir (CI'da iki kez). Tekrarda geçen test raporda "flaky" olarak görünür,
     yani aralıklı hatalar gizlenmez ama tek seferlik bir ağ yavaşlığı da tüm çalıştırmayı düşürmez. */
  retries: isCI ? 2 : 1,
  workers: isCI ? 1 : undefined,
  /* Konsolda satır satır ilerleme, ayrıca playwright-report/ altında HTML rapor (otomatik açılmaz;
     açmak için: npm run report). */
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',

    /* Hata incelemesi: her çalıştırma kaydedilir, yalnızca kalan ya da tekrar denenen çalıştırmaların
       kaydı saklanır (test-results/ altında). Trace: npx playwright show-trace <dosya> veya HTML rapordan. */
    trace: 'retain-on-failure-and-retries',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
