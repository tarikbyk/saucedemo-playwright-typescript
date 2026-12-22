// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Giriş yapmadan checkout sayfalarına doğrudan erişim (negatif)', async ({
    loginPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage,
  }) => {
    const pages = [
      { path: '/checkout-step-one.html', open: () => checkoutInfoPage.goto() },
      { path: '/checkout-step-two.html', open: () => checkoutOverviewPage.goto() },
      { path: '/checkout-complete.html', open: () => checkoutCompletePage.goto() },
    ];
    // 1. Temiz oturumda sırayla üç checkout adresine git
    for (const { path, open } of pages) {
      await open();
      await loginPage.expectLoginRequiredFor(path);
      // Checkout sayfalarının hiçbir öğesi gösterilmez
      await expect(checkoutOverviewPage.title).toHaveCount(0);
      await expect(checkoutOverviewPage.finishButton).toHaveCount(0);
    }
  });
});
