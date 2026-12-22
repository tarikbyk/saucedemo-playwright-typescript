// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { CUSTOMER } from '../../data/checkout';
import { USERS } from '../../data/users';
import { PRODUCTS } from '../../data/products';

// loggedIn fixture'ı bu dosyada problem_user ile giriş yapar.
test.use({ user: USERS.problem });

test.describe('Ödeme (Checkout) Akışları', () => {
  test('problem_user ile checkout (belgelenmiş hata davranışı)', {
    tag: '@known-bug',
    annotation: { type: 'known-bug', description: 'problem_user (kasıtlı demo hatası): Last Name alanına yazılan metin First Name alanına gidiyor, ödeme ilerlemiyor (Bug: QA-50).' },
  }, async ({
    loggedIn: inventoryPage, cartPage, checkoutInfoPage,
  }) => {
    // 1. problem_user ile giriş yap; Backpack'i sepete ekle
    // Not: problem_user'ın sepet içeriği çalıştırmalar arasında tutarsız gözlendi; bu yüzden sepet satırları doğrulanmaz.
    await inventoryPage.add(PRODUCTS.backpack);
    await inventoryPage.expectCartCount(1);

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
