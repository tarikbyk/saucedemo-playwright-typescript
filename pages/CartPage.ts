import { expect, Locator } from '@playwright/test';
import { Product } from '../data/products';
import { BasePage } from './BasePage';
import { ProductPage } from './ProductPage';

export class CartPage extends BasePage {
  readonly list = this.page.locator('[data-test="cart-list"]');
  readonly items = this.page.locator('[data-test="inventory-item"]');
  readonly itemNames = this.page.locator('[data-test="inventory-item-name"]');
  readonly quantityLabel = this.page.locator('[data-test="cart-quantity-label"]');
  readonly descriptionLabel = this.page.locator('[data-test="cart-desc-label"]');
  readonly continueShoppingButton = this.page.locator('[data-test="continue-shopping"]');
  readonly checkoutButton = this.page.locator('[data-test="checkout"]');

  async goto() {
    await this.page.goto('/cart.html');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL('/cart.html');
    await expect(this.title).toHaveText('Your Cart');
  }

  // Sepetteki bir ürünün satırı. Ad tam eşleşmeyle aranır (bir ürün adı başka bir adın parçası olsa da
  // yanlış satır seçilmez).
  row(product: Product): Locator {
    return this.items.filter({ has: this.page.getByText(product.name, { exact: true }) });
  }

  rowQuantity(product: Product): Locator {
    return this.row(product).locator('[data-test="item-quantity"]');
  }

  rowPrice(product: Product): Locator {
    return this.row(product).locator('[data-test="inventory-item-price"]');
  }

  rowDescription(product: Product): Locator {
    return this.row(product).locator('[data-test="inventory-item-desc"]');
  }

  removeButton(product: Product): Locator {
    return this.page.locator(`[data-test="remove-${product.slug}"]`);
  }

  async remove(product: Product) {
    await this.removeButton(product).click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
    await expect(this.title).toHaveText('Products');
  }

  async checkout() {
    await this.checkoutButton.click();
    await expect(this.title).toHaveText('Checkout: Your Information');
  }

  async openProduct(product: Product) {
    await this.items.getByText(product.name, { exact: true }).click();
    await new ProductPage(this.page).expectLoaded(product);
  }
}
