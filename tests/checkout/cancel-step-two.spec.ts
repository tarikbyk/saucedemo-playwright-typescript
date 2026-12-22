// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

test.describe('Ödeme (Checkout) Akışları', () => {
  test("Step two'da Cancel", async ({ loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
    // 1. Bike Light ekle, step two'ya ilerle; Cancel'a tıkla
    await inventoryPage.add(PRODUCTS.bikeLight);
    await inventoryPage.expectCartCount(1);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.fillValidAndContinue();
    await checkoutOverviewPage.cancelButton.click();
    // Cancel sepete değil envantere döner
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.list).toBeVisible();
    await inventoryPage.expectCartCount(1);
    await expect(inventoryPage.removeButton(PRODUCTS.bikeLight)).toBeVisible();

    // 2. Sepet ikonuna tıkla
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText(PRODUCTS.bikeLight.name);
  });
});
