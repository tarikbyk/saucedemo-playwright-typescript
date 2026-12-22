// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';
import { PRODUCTS } from '../../data/products';

const { backpack } = PRODUCTS;

test.describe('Sepet (Cart) Akışları', () => {
  test('Sepetin logout/login sonrası kalıcılığı', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'Sepet kullanıcılar arasında paylaşılıyor; Reset App State sonrası ürün düğmeleri sayfa yenilenene kadar "Remove" kalıyor (Bug: QA-47).' },
  }, async ({ loggedIn: inventoryPage, loginPage, cartPage, page }) => {
    // 1. standard_user ile giriş yap, Backpack ekle
    await inventoryPage.add(backpack);
    await inventoryPage.expectCartCount(1);

    // 2. Burger menüden Logout yap; tekrar standard_user ile giriş yap
    await inventoryPage.logout();
    await loginPage.loginAs(USERS.standard);
    await inventoryPage.expectCartCount(1);
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText(backpack.name);

    // 3. Farklı kullanıcıyla (problem_user) giriş yap
    // Gözlem: sepet kullanıcıdan bağımsız, tarayıcı depolamasında paylaşılır (olası hata)
    await cartPage.logout();
    await loginPage.loginAs(USERS.problem);
    await inventoryPage.expectCartCount(1);
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();

    // 4. Burger menüden 'Reset App State' seç
    await inventoryPage.resetAppState();
    await inventoryPage.expectCartCount(0);
    // Gözlem: Reset sonrası envanterdeki butonlar yenilenene kadar 'Remove' olarak kalır (olası hata)
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();
    await page.reload();
    await expect(inventoryPage.addButton(backpack)).toBeVisible();
    await inventoryPage.expectCartCount(0);
  });
});
