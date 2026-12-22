// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS, PASSWORD } from '../../data/users';

test.describe('Giriş (Login) Akışları', () => {
  test('Başarılı giriş (standard_user)', async ({ loginPage, inventoryPage }) => {
    // 1. Giriş sayfasına git. Başlangıç: giriş yapılmamış.
    await loginPage.goto();
    await expect(loginPage.username).toBeVisible();
    await expect(loginPage.password).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();

    // 2. Username alanına standard_user, Password alanına <şifre> yaz
    await loginPage.username.fill(USERS.standard);
    await loginPage.password.fill(PASSWORD);
    await expect(loginPage.username).toHaveValue(USERS.standard);
    await expect(loginPage.password).toHaveValue(PASSWORD);

    // 3. Login butonuna tıkla
    await loginPage.loginButton.click();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
    await expect(loginPage.error).toHaveCount(0);
    await inventoryPage.expectCartCount(0);
  });
});
