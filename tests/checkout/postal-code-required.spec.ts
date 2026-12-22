// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Postal Code zorunlu alan hatası ve hatayı X ile kapatma', async ({
    loggedIn: inventoryPage, checkoutInfoPage, checkoutOverviewPage,
  }) => {
    // 1. Bir ürün ekle, /checkout-step-one.html sayfasına git
    await inventoryPage.add(PRODUCTS.backpack);
    await inventoryPage.expectCartCount(1);
    await checkoutInfoPage.goto();
    await checkoutInfoPage.expectLoaded();
    await expect(checkoutInfoPage.firstName).toHaveValue('');
    await expect(checkoutInfoPage.lastName).toHaveValue('');
    await expect(checkoutInfoPage.postalCode).toHaveValue('');

    // 2. First Name: A, Last Name: B gir, Postal Code boş bırak; Continue'a tıkla
    await checkoutInfoPage.fill({ firstName: 'A', lastName: 'B' });
    await checkoutInfoPage.continueButton.click();
    await checkoutInfoPage.expectError('Error: Postal Code is required');
    await checkoutInfoPage.expectLoaded();
    await expect(checkoutInfoPage.firstName).toHaveValue('A');
    await expect(checkoutInfoPage.lastName).toHaveValue('B');

    // 3. Hata kutusundaki X butonuna tıkla
    await checkoutInfoPage.errorButton.click();
    await expect(checkoutInfoPage.error).toHaveCount(0);
    await expect(checkoutInfoPage.firstName).toHaveValue('A');
    await expect(checkoutInfoPage.lastName).toHaveValue('B');

    // 4. Postal Code'a 12345 yaz; Continue'a tıkla
    await checkoutInfoPage.fill({ postalCode: '12345' });
    await checkoutInfoPage.continueButton.click();
    await checkoutOverviewPage.expectLoaded();
  });
});
