// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

test.describe('Sepet (Cart) Akışları', () => {
  test('Continue Shopping', async ({ loggedIn: inventoryPage, cartPage }) => {
    // 1. Bir ürün ekle, sepet sayfasına git, 'Continue Shopping'e tıkla
    await inventoryPage.add(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.continueShopping();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.removeButton(PRODUCTS.backpack)).toBeVisible();
    await inventoryPage.expectCartCount(1);
  });
});
