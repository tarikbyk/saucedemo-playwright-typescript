import { expect, Locator } from '@playwright/test';
import { Product } from '../data/products';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  readonly list = this.page.locator('[data-test="inventory-list"]');
  readonly items = this.page.locator('[data-test="inventory-item"]');
  readonly itemButtons = this.page.locator('.inventory_item button');

  async goto() {
    await this.page.goto('/inventory.html');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL('/inventory.html');
    await expect(this.title).toHaveText('Products');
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
    await this.page.locator('[data-test="inventory-item-name"]', { hasText: product.name }).click();
    await expect(this.page).toHaveURL(`/inventory-item.html?id=${product.id}`);
    await expect(this.page.locator('[data-test="back-to-products"]')).toBeVisible();
  }
}
