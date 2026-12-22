// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

const { backpack, bikeLight } = PRODUCTS;

test.describe('Sepet (Cart) Akışları', () => {
  test('Envanter sayfasından ürün çıkarma', async ({ loggedIn: inventoryPage }) => {
    // 1. İki ürün ekle (Backpack, Bike Light); rozet '2'
    await inventoryPage.add(backpack, bikeLight);
    await inventoryPage.expectCartCount(2);

    // 2. Bike Light için 'Remove' butonuna tıkla
    await inventoryPage.remove(bikeLight);
    await expect(inventoryPage.addButton(bikeLight)).toBeVisible();
    await inventoryPage.expectCartCount(1);

    // 3. Kalan ürünü de çıkar
    await inventoryPage.remove(backpack);
    await expect(inventoryPage.addButton(backpack)).toBeVisible();
    await inventoryPage.expectCartCount(0);
  });
});
