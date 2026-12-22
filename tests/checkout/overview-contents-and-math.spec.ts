// spec: specs/saucedemo-checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { PRODUCTS, ALL_PRODUCTS, Product, money, orderTotals } from '../../data/products';

const { bikeLight, fleeceJacket, onesie, backpack } = PRODUCTS;

const cases: { name: string; items: readonly Product[]; subtotal: string; tax: string; total: string }[] = [
  { name: 'Bike Light', items: [bikeLight], subtotal: '$9.99', tax: '$0.80', total: '$10.79' },
  { name: 'Fleece Jacket', items: [fleeceJacket], subtotal: '$49.99', tax: '$4.00', total: '$53.99' },
  { name: 'Onesie', items: [onesie], subtotal: '$7.99', tax: '$0.64', total: '$8.63' },
  { name: 'Backpack + Bike Light', items: [backpack, bikeLight], subtotal: '$39.98', tax: '$3.20', total: '$43.18' },
  { name: 'tüm 6 ürün', items: ALL_PRODUCTS, subtotal: '$129.94', tax: '$10.40', total: '$140.34' },
];

test.describe('Ödeme (Checkout) Akışları', () => {
  // Her sepet ayrı bir test: paralel çalışır, kendi zaman aşımı olur, raporda hangi sepetin kaldığı görünür.
  for (const c of cases) {
    test(`Overview (step two) içeriği ve vergi/toplam hesabı: ${c.name}`, async ({
      loggedIn: inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage,
    }) => {
      // 1-2. Verilen ürünlerle step two'ya ilerle
      await inventoryPage.add(...c.items);
      await inventoryPage.expectCartCount(c.items.length);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutInfoPage.fillValidAndContinue();

      await expect(checkoutOverviewPage.items).toHaveCount(c.items.length);
      await expect(checkoutOverviewPage.quantities).toHaveText(c.items.map(() => '1'));
      await expect(checkoutOverviewPage.itemNames).toHaveText(c.items.map((p) => p.name));
      // Her satırın açıklaması boş değil
      await expect(checkoutOverviewPage.itemDescriptions).toHaveText(c.items.map(() => /\S/));
      await expect(checkoutOverviewPage.itemPrices).toHaveText(c.items.map((p) => money(p.priceCents)));

      // Planın tablosundaki somut değerler: orderTotals'tan bağımsız çapa (hesap yardımcısı yanlışlansa da yakalanır)
      await checkoutOverviewPage.expectTotals(c.subtotal, c.tax, c.total);

      // 3. data/products.ts fiyatlarından hesaplanan değerler: Tax = Item total x 0.08 (sente yuvarlanmış), Total = Item total + Tax
      const totals = orderTotals(c.items);
      await checkoutOverviewPage.expectTotals(totals.subtotal, totals.tax, totals.total);

      await expect(checkoutOverviewPage.paymentInfo).toHaveText('SauceCard #31337');
      await expect(checkoutOverviewPage.shippingInfo).toHaveText('Free Pony Express Delivery!');
    });
  }
});
