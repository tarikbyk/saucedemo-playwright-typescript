// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Giriş (Login) Akışları', () => {
  test('Boş kullanıcı adı', async ({ loginPage }) => {
    // 1. Alanları boş bırakıp Login'e tıkla
    await loginPage.goto();
    await loginPage.loginButton.click();
    await loginPage.expectError('Epic sadface: Username is required');

    // 2. Sadece Password alanına <şifre> yaz; Login'e tıkla
    // Önceki hata ekranda kalır; yeni denemenin hatası ayırt edilebilsin diye önce kapatılır
    await loginPage.errorButton.click();
    await expect(loginPage.error).toHaveCount(0);
    await loginPage.login('');
    await loginPage.expectError('Epic sadface: Username is required');
    await loginPage.expectOnLoginPage();
  });
});
