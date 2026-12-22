// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { ALL_PRODUCTS, orderTotals } from '../../data/products';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Birden fazla ürünle sipariş tamamlama', async ({
    loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage,
  }) => {
    // 1. 6 ürünü ekle; sepet > Checkout; formu doldur; Continue
    await inventoryPage.add(...ALL_PRODUCTS);
    await inventoryPage.expectCartCount(6);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.fillValidAndContinue();
    await expect(checkoutOverviewPage.items).toHaveCount(6);
    await expect(checkoutOverviewPage.quantities).toHaveText(Array(6).fill('1'));
    const totals = orderTotals(ALL_PRODUCTS);
    await checkoutOverviewPage.expectTotals(totals.subtotal, totals.tax, totals.total);

    // 2. Finish'e tıkla
    await checkoutOverviewPage.finish();
    await checkoutCompletePage.expectLoaded();
    await checkoutCompletePage.expectCartCount(0);
    await checkoutCompletePage.backHome();
    await expect(inventoryPage.itemButtons).toHaveText(Array(6).fill('Add to cart'));
  });
});
