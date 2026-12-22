import { expect, Locator } from '@playwright/test';
import { Product } from '../data/products';
import { BasePage } from './BasePage';
import { ProductPage } from './ProductPage';

export class InventoryPage extends BasePage {
  readonly list = this.page.locator('[data-test="inventory-list"]');
  readonly items = this.page.locator('[data-test="inventory-item"]');
  readonly itemButtons = this.items.locator('button');

  async goto() {
    await this.page.goto('/inventory.html');
  }

  // timeout: yavaş kullanıcılar (performance_glitch_user) için uzatılabilir.
  async expectLoaded(options: { timeout?: number } = {}) {
    await expect(this.page).toHaveURL('/inventory.html', options);
    await expect(this.title).toHaveText('Products', options);
  }

  addButton(product: Product): Locator {
    return this.page.locator(`[data-test="add-to-cart-${product.slug}"]`);
  }

  removeButton(product: Product): Locator {
    return this.page.locator(`[data-test="remove-${product.slug}"]`);
  }

  async add(...products: Product[]) {
    for (const product of products) await this.addButton(product).click();
  }

  async remove(...products: Product[]) {
    for (const product of products) await this.removeButton(product).click();
  }

  // Ürün adına tıklayıp detay sayfasının çizilmesini bekler.
  async openProduct(product: Product) {
    await this.items.getByText(product.name, { exact: true }).click();
    await new ProductPage(this.page).expectLoaded(product);
  }
}
