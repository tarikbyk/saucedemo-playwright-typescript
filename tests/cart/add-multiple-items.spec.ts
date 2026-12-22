// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { ALL_PRODUCTS, PRODUCTS } from '../../data/products';

const { backpack, bikeLight, onesie, boltTShirt, fleeceJacket, redTShirt } = PRODUCTS;

test.describe('Sepet (Cart) Akışları', () => {
  test('Birden fazla ürün ekleme ve rozet sayısı', async ({ loggedIn: inventoryPage }) => {
    // 1. Backpack, Bike Light ve Onesie ürünlerini sırayla ekle
    await inventoryPage.add(backpack);
    await inventoryPage.expectCartCount(1);
    await inventoryPage.add(bikeLight);
    await inventoryPage.expectCartCount(2);
    await inventoryPage.add(onesie);
    await inventoryPage.expectCartCount(3);
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();
    await expect(inventoryPage.removeButton(bikeLight)).toBeVisible();
    await expect(inventoryPage.removeButton(onesie)).toBeVisible();

    // 2. Kalan ürünleri de ekle (tüm katalog)
    await inventoryPage.add(boltTShirt, fleeceJacket, redTShirt);
    await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);
    await expect(inventoryPage.itemButtons).toHaveText(Array(ALL_PRODUCTS.length).fill('Remove'));
    await inventoryPage.expectCartCount(ALL_PRODUCTS.length);
  });
});
