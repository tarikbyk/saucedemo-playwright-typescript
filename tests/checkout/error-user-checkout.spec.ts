// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { CUSTOMER } from '../../data/checkout';
import { USERS } from '../../data/users';
import { PRODUCTS, ALL_PRODUCTS, orderTotals } from '../../data/products';

const { backpack, bikeLight, onesie, boltTShirt, fleeceJacket } = PRODUCTS;

// loggedIn fixture'ı bu dosyada error_user ile giriş yapar.
test.use({ user: USERS.error });

test.describe('Ödeme (Checkout) Akışları', () => {
  test('error_user ile checkout (belgelenmiş hata davranışı)', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'error_user (kasıtlı demo hatası): bazı ürünler sepete eklenmiyor, Last Name boş kalıyor ama ilerleniyor, Finish çalışmıyor (Bug: QA-51).' },
  }, async ({
    loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage,
  }) => {
    // 1. error_user ile giriş yap; 6 ürün için 'Add to cart'e tıkla
    await inventoryPage.add(...ALL_PRODUCTS);
    // Gözlem: bazı ürünler sepete eklenmez (olası hata; error_user kasıtlı demo hatası)
    await inventoryPage.expectCartCount(3);
    await expect(inventoryPage.removeButton(backpack)).toBeVisible();
    await expect(inventoryPage.removeButton(bikeLight)).toBeVisible();
    await expect(inventoryPage.removeButton(onesie)).toBeVisible();
    await expect(inventoryPage.addButton(boltTShirt)).toBeVisible();
    await expect(inventoryPage.addButton(fleeceJacket)).toBeVisible();
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name, onesie.name]);

    // 2. Checkout'a tıkla; First Name Ali, Last Name Veli, Postal Code 12345 yaz
    await cartPage.checkout();
    await checkoutInfoPage.fillOnce(CUSTOMER);
    // Gözlem: Last Name alanı değeri kabul etmez, boş kalır (olası hata; error_user kasıtlı demo hatası)
    await expect(checkoutInfoPage.firstName).toHaveValue(CUSTOMER.firstName);
    await expect(checkoutInfoPage.lastName).toHaveValue('');
    await expect(checkoutInfoPage.postalCode).toHaveValue(CUSTOMER.postalCode);

    // 3. Continue'a tıkla
    await checkoutInfoPage.continueButton.click();
    // Gözlem: Last Name boş olmasına rağmen hata verilmez, step two açılır (olası hata; error_user kasıtlı demo hatası)
    await checkoutOverviewPage.expectLoaded();
    // Yalnızca sepete eklenebilen 3 ürünün tutarı
    const totals = orderTotals([backpack, bikeLight, onesie]);
    await checkoutOverviewPage.expectTotals(totals.subtotal, totals.tax, totals.total);

    // 4. Finish'e tıkla
    await checkoutOverviewPage.finishButton.click();
    // Gözlem: Finish çalışmaz, step two'da kalınır ve hata gösterilmez (olası hata; error_user kasıtlı demo hatası)
    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.error).toHaveCount(0);
    await expect(checkoutOverviewPage.finishButton).toBeVisible();
  });
});
