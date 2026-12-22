// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test } from '../../fixtures';
import { USERS } from '../../data/users';

test.describe('Giriş (Login) Akışları', () => {
  test('Geçersiz kullanıcı adı ile giriş (negatif)', async ({ loginPage }) => {
    const errorText = 'Epic sadface: Username and password do not match any user in this service';

    // 1. Username: nonexistent_user, Password: <şifre> gir; Login'e tıkla
    await loginPage.goto();
    await loginPage.login('nonexistent_user');
    await loginPage.expectError(errorText);

    // 2. Username: STANDARD_USER (büyük harf) ile dene
    await loginPage.login(USERS.standard.toUpperCase());
    await loginPage.expectError(errorText);
    await loginPage.expectOnLoginPage();
  });
});
