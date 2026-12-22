// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { money, PRODUCTS } from '../../data/products';

const { backpack } = PRODUCTS;

test.describe('Sepet (Cart) Akışları', () => {
  test('Ürün detay sayfasından ekleme ve çıkarma', async ({ loggedIn: inventoryPage, productPage }) => {
    // 1. Sauce Labs Backpack adına tıkla
    await inventoryPage.openProduct(backpack);
    await productPage.expectLoaded(backpack);
    await expect(productPage.description).toBeVisible();
    await expect(productPage.price).toHaveText(money(backpack.priceCents));
    await expect(productPage.addButton).toBeVisible();

    // 2. 'Add to cart' butonuna tıkla
    await productPage.addButton.click();
    await expect(productPage.removeButton).toBeVisible();
    await productPage.expectCartCount(1);

    // 3. 'Back to products' butonuna tıkla
    await productPage.backToProducts();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();
    await inventoryPage.expectCartCount(1);

    // 4. Tekrar ürün detayına gir ve 'Remove'a tıkla
    await inventoryPage.openProduct(backpack);
    await productPage.removeButton.click();
    await expect(productPage.addButton).toBeVisible();
    await productPage.expectCartCount(0);
  });
});
