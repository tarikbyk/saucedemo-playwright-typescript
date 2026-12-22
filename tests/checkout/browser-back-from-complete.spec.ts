// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Complete sayfasından tarayıcı Geri (Back) / İleri davranışı', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'Sipariş sonrası geri gelince boş sepetle Finish tekrar çalışıyor (mükerrer sipariş) (Bug: QA-52).' },
  }, async ({
    page, loggedIn: inventoryPage, loginPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage,
  }) => {
    // 1. Bir ürünle siparişi tamamla; tarayıcıda geri git
    await inventoryPage.add(PRODUCTS.backpack);
    await inventoryPage.expectCartCount(1);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.fillValidAndContinue();
    await checkoutOverviewPage.finish();
    await checkoutCompletePage.expectLoaded();
    await page.goBack();
    await checkoutOverviewPage.expectLoaded();
    // Sepet temizlendiği için satır yok
    await expect(checkoutOverviewPage.items).toHaveCount(0);
    // Boş sepet: site ara toplamı ondalıksız '$0' gösterir (orderTotals '$0.00' verirdi), bu yüzden sabit yazılır
    await checkoutOverviewPage.expectTotals('$0', '$0.00', '$0.00');
    await expect(checkoutOverviewPage.cancelButton).toBeVisible();
    await expect(checkoutOverviewPage.finishButton).toBeVisible();

    // 2. Finish'e tekrar tıkla
    await checkoutOverviewPage.finish();
    // Gözlem: Boş sepetle mükerrer sipariş tamamlanabilir (olası hata)
    await checkoutCompletePage.expectLoaded();

    // 3. Geri git, sonra ileri git
    await page.goBack();
    await checkoutOverviewPage.expectLoaded();
    await page.goForward();
    await checkoutCompletePage.expectLoaded();
    // Oturum açık kalır
    await expect(loginPage.loginButton).toHaveCount(0);
  });
});
