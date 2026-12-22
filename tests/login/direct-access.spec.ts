// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test } from '../../fixtures';

test.describe('Giriş (Login) Akışları', () => {
  test("Giriş yapmadan /inventory.html'e doğrudan erişim", async ({ inventoryPage, cartPage, loginPage }) => {
    // 1. Temiz oturumda /inventory.html adresine git
    await inventoryPage.goto();
    await loginPage.expectLoginRequiredFor('/inventory.html');

    // 2. Aynı şekilde /cart.html adresini dene
    await cartPage.goto();
    await loginPage.expectLoginRequiredFor('/cart.html');
  });
});
