// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { money, orderTotals, PRODUCTS } from '../../data/products';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Tek ürünle tam sipariş akışı (happy path)', async ({
    loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage,
  }) => {
    // 1. Backpack ekle; sepet ikonuna tıkla; Checkout'a tıkla
    await inventoryPage.add(PRODUCTS.backpack);
    await inventoryPage.expectCartCount(1);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.expectLoaded();
    await expect(checkoutInfoPage.firstName).toHaveAttribute('placeholder', 'First Name');
    await expect(checkoutInfoPage.lastName).toHaveAttribute('placeholder', 'Last Name');
    await expect(checkoutInfoPage.postalCode).toHaveAttribute('placeholder', 'Zip/Postal Code');
    await checkoutInfoPage.expectCartCount(1);

    // 2. Formu doldur; Continue'a tıkla
    await checkoutInfoPage.fillValidAndContinue();
    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.items).toHaveCount(1);
    await expect(checkoutOverviewPage.quantities).toHaveText('1');
    await expect(checkoutOverviewPage.itemNames).toHaveText(PRODUCTS.backpack.name);
    await expect(checkoutOverviewPage.itemPrices).toHaveText(money(PRODUCTS.backpack.priceCents));
    await expect(checkoutOverviewPage.paymentInfo).toHaveText('SauceCard #31337');
    await expect(checkoutOverviewPage.shippingInfo).toHaveText('Free Pony Express Delivery!');
    const totals = orderTotals([PRODUCTS.backpack]);
    await checkoutOverviewPage.expectTotals(totals.subtotal, totals.tax, totals.total);
    await expect(checkoutOverviewPage.cancelButton).toBeVisible();
    await expect(checkoutOverviewPage.finishButton).toBeVisible();
    await checkoutOverviewPage.expectCartCount(1);

    // 3. Finish'e tıkla
    await checkoutOverviewPage.finish();
    await checkoutCompletePage.expectLoaded();
    await expect(checkoutCompletePage.header).toHaveText('Thank you for your order!');
    await expect(checkoutCompletePage.text).toHaveText(
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!'
    );
    await expect(checkoutCompletePage.generatePdfButton).toBeVisible();
    await checkoutCompletePage.expectCartCount(0);

    // 4. Back Home'a tıkla
    await checkoutCompletePage.backHome();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
    await expect(inventoryPage.itemButtons).toHaveText(Array(6).fill('Add to cart'));
    await inventoryPage.expectCartCount(0);
  });
});
