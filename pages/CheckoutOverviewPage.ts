import { expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { CheckoutCompletePage } from './CheckoutCompletePage';

// Ödeme 2. adım: /checkout-step-two.html ("Checkout: Overview")
export class CheckoutOverviewPage extends BasePage {
  readonly items = this.page.locator('[data-test="inventory-item"]');
  readonly quantities = this.page.locator('[data-test="item-quantity"]');
  readonly itemNames = this.page.locator('[data-test="inventory-item-name"]');
  readonly itemDescriptions = this.page.locator('[data-test="inventory-item-desc"]');
  readonly itemPrices = this.page.locator('[data-test="inventory-item-price"]');
  readonly paymentInfo = this.page.locator('[data-test="payment-info-value"]');
  readonly shippingInfo = this.page.locator('[data-test="shipping-info-value"]');
  readonly subtotal = this.page.locator('[data-test="subtotal-label"]');
  readonly tax = this.page.locator('[data-test="tax-label"]');
  readonly total = this.page.locator('[data-test="total-label"]');
  readonly finishButton = this.page.locator('[data-test="finish"]');
  readonly cancelButton = this.page.locator('[data-test="cancel"]');
  readonly error = this.page.locator('[data-test="error"]');

  async goto() {
    await this.page.goto('/checkout-step-two.html');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL('/checkout-step-two.html');
    await expect(this.title).toHaveText('Checkout: Overview');
  }

  // Tutarlar sitede yazıldığı gibi verilir, ör. ('$29.99', '$2.40', '$32.39').
  async expectTotals(subtotal: string, tax: string, total: string) {
    await expect(this.subtotal).toHaveText(`Item total: ${subtotal}`);
    await expect(this.tax).toHaveText(`Tax: ${tax}`);
    await expect(this.total).toHaveText(`Total: ${total}`);
  }

  async finish() {
    await this.finishButton.click();
    await new CheckoutCompletePage(this.page).expectLoaded();
  }
}
