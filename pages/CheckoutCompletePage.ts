import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

// Ödeme tamamlandı: /checkout-complete.html ("Checkout: Complete!")
export class CheckoutCompletePage extends BasePage {
  readonly header = this.page.locator('[data-test="complete-header"]');
  readonly text = this.page.locator('[data-test="complete-text"]');
  readonly backHomeButton = this.page.locator('[data-test="back-to-products"]');
  readonly generatePdfButton = this.page.locator('[data-test="generate-pdf-order"]');

  async goto() {
    await this.page.goto('/checkout-complete.html');
  }

  async expectLoaded() {
    await expect(this.backHomeButton).toBeVisible();
    await expect(this.page).toHaveURL('/checkout-complete.html');
    await expect(this.title).toHaveText('Checkout: Complete!');
  }

  async backHome() {
    await this.backHomeButton.click();
    await expect(this.title).toHaveText('Products');
  }
}
