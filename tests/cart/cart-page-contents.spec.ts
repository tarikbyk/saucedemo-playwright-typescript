// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { money, PRODUCTS } from '../../data/products';

const { backpack, bikeLight } = PRODUCTS;

test.describe('Sepet (Cart) Akışları', () => {
  test('Sepet sayfası içeriği (ad, fiyat, adet)', async ({ loggedIn: inventoryPage, cartPage, productPage }) => {
    // 1. Backpack ve Bike Light ekle; sepet ikonuna tıkla
    await inventoryPage.add(backpack, bikeLight);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.quantityLabel).toHaveText('QTY');
    await expect(cartPage.descriptionLabel).toHaveText('Description');

    // 2. Satırları kontrol et
    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.rowQuantity(backpack)).toHaveText('1');
    await expect(cartPage.rowPrice(backpack)).toHaveText(money(backpack.priceCents));
    await expect(cartPage.rowDescription(backpack)).not.toBeEmpty();
    await expect(cartPage.removeButton(backpack)).toBeVisible();
    await expect(cartPage.rowQuantity(bikeLight)).toHaveText('1');
    await expect(cartPage.rowPrice(bikeLight)).toHaveText(money(bikeLight.priceCents));
    await cartPage.expectCartCount(2);
    await expect(cartPage.continueShoppingButton).toBeVisible();
    await expect(cartPage.checkoutButton).toBeVisible();

    // 3. Sepetteki ürün adına tıkla
    await cartPage.openProduct(backpack);
    await productPage.expectLoaded(backpack);
  });
});
