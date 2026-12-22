import { test } from '../fixtures';

// Playwright agent'larının (planner, generator, healer) başlangıç noktası.
// Yeni testler de ../fixtures içindeki `test`i ve Page Object'leri kullanmalı.
test.describe('Test group', () => {
  test('seed', async ({ loginPage }) => {
    await loginPage.goto();
  });
});
