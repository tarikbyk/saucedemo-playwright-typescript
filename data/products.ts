// Ürün kataloğu. slug, sitedeki data-test değerlerinde kullanılır
// (ör. add-to-cart-sauce-labs-backpack); id, ürün detay sayfasının adresindeki numaradır.
export type Product = {
  readonly name: string;
  readonly slug: string;
  readonly id: number;
  readonly priceCents: number;
};

export const PRODUCTS = {
  backpack: { name: 'Sauce Labs Backpack', slug: 'sauce-labs-backpack', id: 4, priceCents: 2999 },
  bikeLight: { name: 'Sauce Labs Bike Light', slug: 'sauce-labs-bike-light', id: 0, priceCents: 999 },
  boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', slug: 'sauce-labs-bolt-t-shirt', id: 1, priceCents: 1599 },
  fleeceJacket: { name: 'Sauce Labs Fleece Jacket', slug: 'sauce-labs-fleece-jacket', id: 5, priceCents: 4999 },
  onesie: { name: 'Sauce Labs Onesie', slug: 'sauce-labs-onesie', id: 2, priceCents: 799 },
  redTShirt: { name: 'Test.allTheThings() T-Shirt (Red)', slug: 'test.allthethings()-t-shirt-(red)', id: 3, priceCents: 1599 },
} as const satisfies Record<string, Product>;

// Envanter sayfasındaki sırayla (Name A to Z) tüm ürünler.
export const ALL_PRODUCTS: readonly Product[] = [
  PRODUCTS.backpack,
  PRODUCTS.bikeLight,
  PRODUCTS.boltTShirt,
  PRODUCTS.fleeceJacket,
  PRODUCTS.onesie,
  PRODUCTS.redTShirt,
];

export const TAX_RATE = 0.08;

// 2999 -> "$29.99"
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// Bir siparişin özet sayfasında görünmesi beklenen tutarlar, sitedeki biçimde:
// orderTotals([PRODUCTS.backpack]) -> { subtotal: '$29.99', tax: '$2.40', total: '$32.39' }.
// Vergi sente yuvarlanır (29.99 × 0.08 = 2.3992 -> 2.40).
export function orderTotals(products: readonly Product[]) {
  const subtotalCents = products.reduce((sum, product) => sum + product.priceCents, 0);
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  return { subtotal: money(subtotalCents), tax: money(taxCents), total: money(subtotalCents + taxCents) };
}
