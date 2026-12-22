// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';

// Plan 2.11 iki teste ayrılmıştır: boş sepet görünümü (beklenen davranış) etiketsiz, boş sepetle checkout'un
// engellenmemesi (hatalı davranış) @known-bug testindedir.
test.describe('Sepet (Cart) Akışları', () => {
  test('Boş sepet durumu', async ({ loggedIn: inventoryPage, cartPage }) => {
    // 1. Yeni oturumda giriş yap; sepet ikonuna tıkla
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(0);
    await cartPage.expectCartCount(0);
    await expect(cartPage.continueShoppingButton).toBeVisible();
    await expect(cartPage.checkoutButton).toBeVisible();
  });

  test('Boş sepet durumu: boş sepetle Checkout', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'Boş sepetle Checkout engellenmiyor; ödeme formu açılıyor (Bug: QA-46).' },
  }, async ({ loggedIn: inventoryPage, cartPage, checkoutInfoPage }) => {
    // 1. Boş sepetle sepet sayfasını aç (ön koşul)
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(0);

    // 2. Boş sepetle 'Checkout'a tıkla
    // Gözlem: site boş sepetle checkout'u engellemez (olası hata)
    await cartPage.checkout();
    await checkoutInfoPage.expectLoaded();
  });
});
