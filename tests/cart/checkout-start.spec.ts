// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';
import { CUSTOMER } from '../../data/checkout';

test.describe('Sepet (Cart) Akışları', () => {
  test('Checkout başlatma (bilgi adımına geçiş)', async ({ loggedIn: inventoryPage, cartPage, checkoutInfoPage }) => {
    // 1. Bir ürün ekle, sepete git, 'Checkout'a tıkla
    await inventoryPage.add(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.expectLoaded();
    await expect(checkoutInfoPage.firstName).toBeVisible();
    await expect(checkoutInfoPage.lastName).toBeVisible();
    await expect(checkoutInfoPage.postalCode).toBeVisible();
    await expect(checkoutInfoPage.cancelButton).toBeVisible();
    await expect(checkoutInfoPage.continueButton).toBeVisible();

    // 2. Alanları boş bırakıp 'Continue'a tıkla
    await checkoutInfoPage.continueButton.click();
    await checkoutInfoPage.expectError('Error: First Name is required');

    // 3. Sadece First Name doldur, Continue
    await checkoutInfoPage.fill({ firstName: CUSTOMER.firstName });
    await checkoutInfoPage.continueButton.click();
    await checkoutInfoPage.expectError('Error: Last Name is required');

    // 4. Cancel'a tıkla
    await checkoutInfoPage.cancelButton.click();
    await cartPage.expectLoaded();
    await expect(cartPage.itemNames).toHaveText(PRODUCTS.backpack.name);
  });
});
