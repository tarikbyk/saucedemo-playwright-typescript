// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';

// Tam sınıf adı eşleştirilir; alanlarda her zaman "input_error" sınıfı da bulunur.
const ERROR_CLASS = /(^|\s)error(\s|$)/;

test.describe('Giriş (Login) Akışları', () => {
  test('Yanlış şifre ile giriş', async ({ loginPage }) => {
    // 1. Username: standard_user, Password: wrong gir; Login'e tıkla
    await loginPage.goto();
    await loginPage.login(USERS.standard, 'wrong');

    await loginPage.expectError('Epic sadface: Username and password do not match any user in this service');
    await loginPage.expectOnLoginPage();
    await expect(loginPage.username).toHaveClass(ERROR_CLASS);
    await expect(loginPage.password).toHaveClass(ERROR_CLASS);
  });
});
