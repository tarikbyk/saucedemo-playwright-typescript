// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

const inputs: { name: string; firstName: string; lastName: string; postalCode: string }[] = [
  { name: 'yalnızca boşluk', firstName: '   ', lastName: '   ', postalCode: '   ' },
  { name: 'script ve özel karakter', firstName: '<script>alert(1)</script>', lastName: "O'Brien-Çelik", postalCode: '!@#$%^&*()' },
  { name: '300 karakter', firstName: 'a'.repeat(300), lastName: 'b', postalCode: 'c' },
  { name: 'Türkçe karakter', firstName: 'Ömer', lastName: 'Şahin', postalCode: '34000' },
  { name: 'rakam ve harf', firstName: '123', lastName: '456', postalCode: 'abc' },
  { name: 'tek boşluk', firstName: ' ', lastName: 'B', postalCode: '1' },
];

test.describe('Ödeme (Checkout) Akışları', () => {
  // Her girdi ayrı bir test: paralel çalışır, kendi zaman aşımı olur, raporda hangi girdinin kaldığı görünür.
  for (const input of inputs) {
    test(`Boşluk ve özel karakterli form girdileri (sitenin kabul ettiği davranış): ${input.name}`, {
      tag: '@known-bug',
      annotation: { type: 'known-bug', description: 'Ödeme formu yalnızca boşluk, script ve 300 karakterlik girdileri kabul ediyor; sadece boş alan hata veriyor (Bug: QA-48).' },
    }, async ({ page, loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
      const dialogs: string[] = [];
      page.on('dialog', async (dialog) => {
        dialogs.push(dialog.message());
        await dialog.dismiss();
      });

      // 1. Sepette ürün varken Checkout ile formu aç ve girdiyi dene
      await inventoryPage.add(PRODUCTS.backpack);
      await inventoryPage.expectCartCount(1);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutInfoPage.fill(input);
      await checkoutInfoPage.continueButton.click();
      // Gözlem: boşluk-only dahil tüm girdiler kabul edilir, hata çıkmaz (olası hata)
      await checkoutOverviewPage.expectLoaded();
      await expect(checkoutInfoPage.error).toHaveCount(0);

      // Script içeren girdi çalıştırılmadı (alert/diyalog yok)
      expect(dialogs).toEqual([]);
    });
  }
});
