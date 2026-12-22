// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

test.describe('Giriş (Login) Akışları', () => {
  test('Burger menüden çıkış (Logout)', async ({ loggedIn: inventoryPage, loginPage }) => {
    // 1. standard_user ile giriş yap (loggedIn fixture'ı)

    // 2. Sol üstteki burger menüyü (Open Menu) aç
    await inventoryPage.openMenu();
    await expect(inventoryPage.allItemsLink).toBeVisible();
    await expect(inventoryPage.dynamicCatalogLink).toBeVisible();
    await expect(inventoryPage.aboutLink).toBeVisible();
    await expect(inventoryPage.logoutLink).toBeVisible();
    await expect(inventoryPage.resetAppStateLink).toBeVisible();

    // 3. Logout bağlantısına tıkla
    await inventoryPage.logoutLink.click();
    await loginPage.expectOnLoginPage();
    await expect(loginPage.username).toHaveValue('');
    await expect(loginPage.password).toHaveValue('');

    // 4. Tarayıcıda geri (back) git
    await inventoryPage.page.goBack();
    await loginPage.expectError("Epic sadface: You can only access '/inventory.html' when you are logged in.");
    await expect(inventoryPage.items).toHaveCount(0);
  });
});
