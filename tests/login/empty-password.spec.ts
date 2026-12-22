// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';

test.describe('Giriş (Login) Akışları', () => {
  test('Boş şifre', async ({ loginPage, inventoryPage }) => {
    // 1. Username: standard_user gir, Password boş bırak; Login'e tıkla
    await loginPage.goto();
    await loginPage.login(USERS.standard, '');

    await loginPage.expectError('Epic sadface: Password is required');
    await loginPage.expectOnLoginPage();
    await expect(inventoryPage.items).toHaveCount(0);
  });
});
