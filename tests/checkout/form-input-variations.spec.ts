// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

// bug: bu girdinin kabul edilmesi olası doğrulama eksikliği mi (QA-48)? undefined = geçerli girdi, kabul edilmesi doğru.
const inputs: { name: string; firstName: string; lastName: string; postalCode: string; bug?: string }[] = [
  { name: 'yalnızca boşluk', firstName: '   ', lastName: '   ', postalCode: '   ', bug: 'yalnızca boşluktan oluşan alanlar kabul ediliyor' },
  { name: 'script ve özel karakter', firstName: '<script>alert(1)</script>', lastName: "O'Brien-Çelik", postalCode: '!@#$%^&*()', bug: 'posta kodu özel karakterlerle kabul ediliyor' },
  { name: '300 karakter', firstName: 'a'.repeat(300), lastName: 'b', postalCode: 'c', bug: 'alanlarda uzunluk sınırı yok' },
  { name: 'Türkçe karakter', firstName: 'Ömer', lastName: 'Şahin', postalCode: '34000' },
  { name: 'rakam ve harf', firstName: '123', lastName: '456', postalCode: 'abc', bug: 'adda yalnızca rakam, posta kodunda harf kabul ediliyor' },
  { name: 'tek boşluk', firstName: ' ', lastName: 'B', postalCode: '1', bug: 'yalnızca boşluktan oluşan ad kabul ediliyor' },
];

test.describe('Ödeme (Checkout) Akışları', () => {
  // Her girdi ayrı bir test: paralel çalışır, kendi zaman aşımı olur, raporda hangi girdinin kaldığı görünür.
  for (const input of inputs) {
    // Yalnızca hatalı kabul edilen girdiler @known-bug; geçerli girdi (Türkçe karakter) etiketsiz normal testtir.
    const details = input.bug
      ? { tag: '@known-bug', annotation: { type: 'known-bug', description: `Ödeme formu doğrulaması eksik: ${input.bug} (Bug: QA-48).` } }
      : {};
    test(`Boşluk ve özel karakterli form girdileri (sitenin kabul ettiği davranış): ${input.name}`, details, async ({ page, loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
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
      // Girdi kabul edilir, hata çıkmaz ve step two açılır.
      // Gözlem (yalnızca `bug` alanı olan, @known-bug etiketli girdiler): geçersiz girdi doğrulanmadan kabul edilir
      // (olası hata; ayrıntı annotation'da). Geçerli girdi (Türkçe karakter) için bu beklenen davranıştır.
      await checkoutOverviewPage.expectLoaded();
      await expect(checkoutInfoPage.error).toHaveCount(0);

      // Script içeren girdi çalıştırılmadı (alert/diyalog yok)
      expect(dialogs).toEqual([]);
    });
  }
});
