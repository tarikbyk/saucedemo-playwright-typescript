// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Sepet (Cart) Akışları', () => {
  test('Giriş yapmadan sepete doğrudan erişim (negatif)', async ({ cartPage, loginPage }) => {
    // 1. Temiz oturumda /cart.html adresine git
    await cartPage.goto();
    await loginPage.expectLoginRequiredFor('/cart.html');
    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.list).toHaveCount(0);
  });
});
