// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

test.describe('Sepet (Cart) Akışları', () => {
  test('Sepetin sayfa yenileme sonrası kalıcılığı', async ({ loggedIn: inventoryPage, cartPage, page }) => {
    // 1. Backpack ekle; envanter sayfasını yenile (F5)
    await inventoryPage.add(PRODUCTS.backpack);
    await page.reload();
    await inventoryPage.expectCartCount(1);
    await expect(inventoryPage.removeButton(PRODUCTS.backpack)).toBeVisible();

    // 2. Sepet sayfasında yenile
    await inventoryPage.openCart();
    await page.reload();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText(PRODUCTS.backpack.name);
    await cartPage.expectCartCount(1);
  });
});
