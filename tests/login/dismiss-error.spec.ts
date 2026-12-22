// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';

// Hata durumunda alanlara eklenen "error" sınıfı. Alanlarda her zaman bulunan
// "input_error" sınıfıyla karışmaması için tam sınıf adı eşleştirilir.
const ERROR_CLASS = /(^|\s)error(\s|$)/;

test.describe('Giriş (Login) Akışları', () => {
  test('Hata mesajını X butonuyla kapatma', async ({ loginPage, inventoryPage }) => {
    // 1. Boş alanlarla Login'e tıkla (hata görünür)
    await loginPage.goto();
    await loginPage.loginButton.click();
    await expect(loginPage.error).toBeVisible();
    await expect(loginPage.errorButton).toBeVisible();
    await expect(loginPage.username).toHaveClass(ERROR_CLASS);
    await expect(loginPage.password).toHaveClass(ERROR_CLASS);

    // 2. X butonuna tıkla
    await loginPage.errorButton.click();
    await expect(loginPage.error).toHaveCount(0);
    await expect(loginPage.username).not.toHaveClass(ERROR_CLASS);
    await expect(loginPage.password).not.toHaveClass(ERROR_CLASS);

    // 3. Geçerli bilgilerle giriş yap
    await loginPage.login(USERS.standard);
    await inventoryPage.expectLoaded();
  });
});
