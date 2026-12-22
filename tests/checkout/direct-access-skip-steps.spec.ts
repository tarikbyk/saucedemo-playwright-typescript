// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';
import { ALL_PRODUCTS, orderTotals } from '../../data/products';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CheckoutOverviewPage } from '../../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../../pages/CheckoutCompletePage';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Girişli kullanıcıda adımları atlayarak doğrudan erişim', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'Ödeme adımları atlanabiliyor: boş sepetle sipariş tamamlanıyor; doğrudan açılan complete sayfası sepeti temizlemiyor; "Item total: $0" kuruşsuz (Bug: QA-49).' },
  }, async ({
    browser, loggedIn: _inventoryPage, checkoutOverviewPage, checkoutCompletePage,
  }) => {
    // Birden fazla oturum ve 6 ürünlük sepet içerdiği için varsayılan 30 sn yetmiyor (özellikle Firefox).
    test.slow();

    // 1. standard_user ile giriş yap; sepeti boş bırak; /checkout-step-two.html adresine git
    await checkoutOverviewPage.goto();
    // Gözlem: Sayfa engellenmez, boş sepetle Overview açılır (olası hata)
    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.items).toHaveCount(0);
    // Boş sepet: site ara toplamı ondalıksız '$0' gösterir (orderTotals '$0.00' verirdi), bu yüzden sabit yazılır
    await checkoutOverviewPage.expectTotals('$0', '$0.00', '$0.00');
    await expect(checkoutOverviewPage.cancelButton).toBeVisible();
    await expect(checkoutOverviewPage.finishButton).toBeVisible();

    // 2. Finish'e tıkla
    await checkoutOverviewPage.finish();
    // Gözlem: Boş sepet ve bilgi formu atlanmasına rağmen sipariş tamamlanır (olası hata)
    await checkoutCompletePage.expectLoaded();

    // 3. Boş sepette doğrudan /checkout-complete.html adresine git
    await checkoutCompletePage.goto();
    // Gözlem: Sayfa yine açılır (olası hata); 'Generate PDF order' bu erişimde doğrulanmadığı için kontrol edilmez
    await checkoutCompletePage.expectLoaded();
    await expect(checkoutCompletePage.header).toHaveText('Thank you for your order!');

    // 4. Yeni temiz oturumda 6 ürünle doğrudan step two ve complete adreslerine git
    const context = await browser.newContext();
    const page2 = await context.newPage();
    const inventory2 = new InventoryPage(page2);
    const overview2 = new CheckoutOverviewPage(page2);
    const complete2 = new CheckoutCompletePage(page2);
    await new LoginPage(page2).loginAs(USERS.standard);
    await inventory2.add(...ALL_PRODUCTS);
    await inventory2.expectCartCount(6);
    await overview2.goto();
    await overview2.expectLoaded();
    await expect(overview2.items).toHaveCount(6);
    const totals = orderTotals(ALL_PRODUCTS);
    await overview2.expectTotals(totals.subtotal, totals.tax, totals.total);
    await complete2.goto();
    await complete2.expectLoaded();
    // Gözlem: Complete sayfasına doğrudan gidildiğinde sepet temizlenmez, rozet '6' kalır (olası hata)
    await complete2.expectCartCount(6);
    await context.close();
  });
});
