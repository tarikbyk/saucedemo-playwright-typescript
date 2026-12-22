// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';

test.describe('Giriş (Login) Akışları', () => {
  test('locked_out_user hata mesajı', async ({ loginPage, inventoryPage }) => {
    // 1. Login sayfasını aç; locked_out_user / <şifre> gir; Login'e tıkla
    await loginPage.goto();
    await loginPage.login(USERS.lockedOut);

    await loginPage.expectError('Epic sadface: Sorry, this user has been locked out.');
    await loginPage.expectOnLoginPage();
    await expect(inventoryPage.items).toHaveCount(0);
  });
});
