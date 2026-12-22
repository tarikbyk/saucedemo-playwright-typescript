// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { CUSTOMER } from '../../data/checkout';
import { USERS } from '../../data/users';
import { PRODUCTS, ALL_PRODUCTS, Product, orderTotals } from '../../data/products';

const { backpack, bikeLight, onesie } = PRODUCTS;
// error_user'ın sepete ekleyebildiği ürünler; diğerleri 'Add to cart' durumunda kalır
const addable: Product[] = [backpack, bikeLight, onesie];
const notAddable = ALL_PRODUCTS.filter((p) => !addable.includes(p));

// loggedIn fixture'ı bu dosyada error_user ile giriş yapar.
test.use({ user: USERS.error });

test.describe('Ödeme (Checkout) Akışları', () => {
  test('error_user ile checkout (belgelenmiş hata davranışı)', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'error_user (kasıtlı demo hatası): bazı ürünler sepete eklenmiyor, Last Name boş kalıyor ama ilerleniyor, Finish çalışmıyor (Bug: QA-51).' },
  }, async ({
    page, loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage,
  }) => {
    // 1. error_user ile giriş yap; 6 ürün için 'Add to cart'e tıkla
    await inventoryPage.add(...ALL_PRODUCTS);
    // Gözlem: bazı ürünler sepete eklenmez (olası hata; error_user kasıtlı demo hatası)
    await inventoryPage.expectCartCount(addable.length);
    for (const p of addable) await expect(inventoryPage.removeButton(p)).toBeVisible();
    for (const p of notAddable) await expect(inventoryPage.addButton(p)).toBeVisible();
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText(addable.map((p) => p.name));

    // 2. Checkout'a tıkla; müşteri bilgilerini yaz (data/checkout.ts)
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
    // Yalnızca sepete eklenebilen ürünlerin tutarı
    const totals = orderTotals(addable);
    await checkoutOverviewPage.expectTotals(totals.subtotal, totals.tax, totals.total);

    // 4. Finish'e tıkla (tıklamanın işlendiğinin pozitif kanıtı: site bir sayfa hatası fırlatır; mesaj doğrulanmaz)
    const pageError = page.waitForEvent('pageerror');
    await checkoutOverviewPage.finishButton.click();
    await pageError;
    // Gözlem: Finish çalışmaz, step two'da kalınır ve hata gösterilmez (olası hata; error_user kasıtlı demo hatası)
    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.error).toHaveCount(0);
    await expect(checkoutOverviewPage.finishButton).toBeVisible();
  });
});
