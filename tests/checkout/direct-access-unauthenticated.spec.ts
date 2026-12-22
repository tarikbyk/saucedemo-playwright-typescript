// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Giriş yapmadan checkout sayfalarına doğrudan erişim (negatif)', async ({ page, loginPage, checkoutOverviewPage }) => {
    // 1. Temiz oturumda sırayla üç checkout adresine git
    for (const path of ['/checkout-step-one.html', '/checkout-step-two.html', '/checkout-complete.html']) {
      await page.goto(path);
      await loginPage.expectLoginRequiredFor(path);
      // Checkout sayfalarının hiçbir öğesi gösterilmez
      await expect(checkoutOverviewPage.title).toHaveCount(0);
      await expect(checkoutOverviewPage.finishButton).toHaveCount(0);
    }
  });
});
