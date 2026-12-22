// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS, PASSWORD } from '../../data/users';
import { ALL_PRODUCTS } from '../../data/products';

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
    // Şifre değeri karşılaştırılmaz: hata durumunda rapora/loga yazılmasın
    await expect(loginPage.password).not.toBeEmpty();

    // 3. Login butonuna tıkla
    await loginPage.loginButton.click();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);
    await expect(loginPage.error).toHaveCount(0);
    await inventoryPage.expectCartCount(0);
  });
});
