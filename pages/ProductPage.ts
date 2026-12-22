import { expect } from '@playwright/test';
import { Product } from '../data/products';
import { BasePage } from './BasePage';

// Ürün detay sayfası (/inventory-item.html?id=N)
export class ProductPage extends BasePage {
  readonly name = this.page.locator('[data-test="inventory-item-name"]');
  readonly description = this.page.locator('[data-test="inventory-item-desc"]');
  readonly price = this.page.locator('[data-test="inventory-item-price"]');
  readonly addButton = this.page.locator('[data-test="add-to-cart"]');
  readonly removeButton = this.page.locator('[data-test="remove"]');
  readonly backButton = this.page.locator('[data-test="back-to-products"]');

  async expectLoaded(product: Product) {
    await expect(this.page).toHaveURL(`/inventory-item.html?id=${product.id}`);
    await expect(this.backButton).toBeVisible();
    await expect(this.name).toHaveText(product.name);
  }

  async backToProducts() {
    await this.backButton.click();
    await expect(this.title).toHaveText('Products');
  }
}
