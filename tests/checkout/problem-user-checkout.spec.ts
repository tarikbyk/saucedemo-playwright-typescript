// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { CUSTOMER } from '../../data/checkout';
import { USERS } from '../../data/users';
import { PRODUCTS, ALL_PRODUCTS, Product } from '../../data/products';

// loggedIn fixture'ı bu dosyada problem_user ile giriş yapar.
test.use({ user: USERS.problem });

test.describe('Ödeme (Checkout) Akışları', () => {
  test('problem_user ile checkout (belgelenmiş hata davranışı)', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'problem_user (kasıtlı demo hatası): yalnızca bazı ürünler sepete eklenebiliyor; Last Name alanına yazılan metin First Name alanına gidiyor, ödeme ilerlemiyor (Bug: QA-50).' },
  }, async ({
    loggedIn: inventoryPage, cartPage, checkoutInfoPage,
  }) => {
    const { backpack, bikeLight, onesie } = PRODUCTS;
    const addable: Product[] = [backpack, bikeLight, onesie];
    const notAddable = ALL_PRODUCTS.filter((p) => !addable.includes(p));

    // 1. problem_user ile giriş yap; 6 ürün için 'Add to cart'e tıkla
    await inventoryPage.add(...ALL_PRODUCTS);
    // Gözlem: yalnızca 3 ürün eklenir, diğerlerinin düğmesi 'Add to cart' kalır (olası hata; problem_user kasıtlı demo hatası)
    await inventoryPage.expectCartCount(addable.length);
    for (const p of addable) await expect(inventoryPage.removeButton(p)).toBeVisible();
    for (const p of notAddable) await expect(inventoryPage.addButton(p)).toBeVisible();
    // Not: problem_user'ın sepet sayfası içeriği çalıştırmalar arasında tutarsız gözlendi (planda DOĞRULANMADI);
    // bu yüzden sepet satırları doğrulanmaz.

    // 2. Checkout'a tıkla; First Name, Last Name, Postal Code yaz
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.fillOnce(CUSTOMER);
    // Gözlem: Last Name'e yazılan değer First Name alanına gider (olası hata; problem_user kasıtlı demo hatası)
    await expect(checkoutInfoPage.firstName).toHaveValue(CUSTOMER.lastName);
    await expect(checkoutInfoPage.lastName).toHaveValue('');
    await expect(checkoutInfoPage.postalCode).toHaveValue(CUSTOMER.postalCode);

    // 3. Continue'a tıkla
    await checkoutInfoPage.continueButton.click();
    await checkoutInfoPage.expectError('Error: Last Name is required');
    await checkoutInfoPage.expectLoaded();
  });
});
