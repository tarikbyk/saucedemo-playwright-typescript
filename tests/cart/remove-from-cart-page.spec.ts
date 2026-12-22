// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

const { backpack, onesie } = PRODUCTS;

test.describe('Sepet (Cart) Akışları', () => {
  test('Sepet sayfasından ürün çıkarma', async ({ loggedIn: inventoryPage, cartPage }) => {
    // 1. Backpack ve Onesie ekle; sepet sayfasını aç
    await inventoryPage.add(backpack, onesie);
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(2);

    // 2. Onesie için 'Remove'a tıkla
    await cartPage.remove(onesie);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.row(onesie)).toHaveCount(0);
    await cartPage.expectCartCount(1);

    // 3. Backpack'i de çıkar
    await cartPage.remove(backpack);
    await expect(cartPage.items).toHaveCount(0);
    await cartPage.expectCartCount(0);

    // 4. Continue Shopping ile envantere dön
    await cartPage.continueShopping();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.addButton(backpack)).toBeVisible();
    await expect(inventoryPage.addButton(onesie)).toBeVisible();
  });
});
