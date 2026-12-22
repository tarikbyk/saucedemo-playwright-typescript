// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { ALL_PRODUCTS, orderTotals } from '../../data/products';

test.describe('Ödeme (Checkout) Akışları', () => {
  test('Girişli kullanıcıda adımları atlayarak doğrudan erişim', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'Ödeme adımları atlanabiliyor: boş sepetle sipariş tamamlanıyor; "Item total: $0" kuruşsuz (Bug: QA-49).' },
  }, async ({
    loggedIn: _inventoryPage, checkoutOverviewPage, checkoutCompletePage,
  }) => {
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
  });

  // Plan 3.8 / 4. adım: yeni temiz oturum (ayrı test; kendi tarayıcı bağlamı, trace ve videosu olur)
  test('Girişli kullanıcıda adımları atlayarak doğrudan erişim: dolu sepetle complete', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'Doğrudan açılan complete sayfası sepeti temizlemiyor (Bug: QA-49).' },
  }, async ({ loggedIn: inventoryPage, checkoutOverviewPage, checkoutCompletePage }) => {
    // 4. 6 ürünle doğrudan step two ve complete adreslerine git
    await inventoryPage.add(...ALL_PRODUCTS);
    await inventoryPage.expectCartCount(ALL_PRODUCTS.length);
    await checkoutOverviewPage.goto();
    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.itemNames).toHaveText(ALL_PRODUCTS.map((p) => p.name));
    const totals = orderTotals(ALL_PRODUCTS);
    await checkoutOverviewPage.expectTotals(totals.subtotal, totals.tax, totals.total);
    await checkoutCompletePage.goto();
    await checkoutCompletePage.expectLoaded();
    // Gözlem: Complete sayfasına doğrudan gidildiğinde sepet temizlenmez, rozet kalır (olası hata)
    await checkoutCompletePage.expectCartCount(ALL_PRODUCTS.length);
  });
});
