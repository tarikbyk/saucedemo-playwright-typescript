// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

test.describe('Sepet (Cart) Akışları', () => {
  test('Envanterden tek ürün ekleme', async ({ loggedIn: inventoryPage }) => {
    // 1. standard_user ile giriş yap (sepet boş)
    await inventoryPage.expectCartCount(0);

    // 2. Sauce Labs Backpack için 'Add to cart' butonuna tıkla
    await inventoryPage.add(PRODUCTS.backpack);
    await expect(inventoryPage.removeButton(PRODUCTS.backpack)).toBeVisible();
    await expect(inventoryPage.addButton(PRODUCTS.backpack)).toHaveCount(0);
    await inventoryPage.expectCartCount(1);
  });
});
