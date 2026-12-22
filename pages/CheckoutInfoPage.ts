import { expect, Locator } from '@playwright/test';
import { CUSTOMER } from '../data/checkout';
import { BasePage } from './BasePage';

// Ödeme 1. adım: /checkout-step-one.html ("Checkout: Your Information")
export class CheckoutInfoPage extends BasePage {
  readonly firstName = this.page.locator('[data-test="firstName"]');
  readonly lastName = this.page.locator('[data-test="lastName"]');
  readonly postalCode = this.page.locator('[data-test="postalCode"]');
  readonly continueButton = this.page.locator('[data-test="continue"]');
  readonly cancelButton = this.page.locator('[data-test="cancel"]');
  readonly error = this.page.locator('[data-test="error"]');
  readonly errorButton = this.page.locator('[data-test="error-button"]');

  async goto() {
    await this.page.goto('/checkout-step-one.html');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL('/checkout-step-one.html');
    await expect(this.title).toHaveText('Checkout: Your Information');
  }

  // Form açıldıktan hemen sonra yazılan değer bazen siliniyor (WebKit'te gözlendi: sayfa ilk
  // çizimden sonra formu bir kez daha çiziyor). Hangi alan önce yazılırsa yazılsın etkilenebildiği
  // için verilen her alan doğrulanarak yazılır. Değer boş bırakılmak istenen alanlara dokunulmaz.
  async fill(info: { firstName?: string; lastName?: string; postalCode?: string }) {
    if (info.firstName !== undefined) await this.fillAndVerify(this.firstName, info.firstName);
    if (info.lastName !== undefined) await this.fillAndVerify(this.lastName, info.lastName);
    if (info.postalCode !== undefined) await this.fillAndVerify(this.postalCode, info.postalCode);
  }

  // Değerleri doğrulamadan bir kez yazar. Yalnızca sitenin girdiyi bozduğu bilinen durumları
  // (problem_user, error_user) gözlemleyen testler içindir; diğer her yerde fill() kullanılır.
  async fillOnce(info: { firstName?: string; lastName?: string; postalCode?: string }) {
    if (info.firstName !== undefined) await this.firstName.fill(info.firstName);
    if (info.lastName !== undefined) await this.lastName.fill(info.lastName);
    if (info.postalCode !== undefined) await this.postalCode.fill(info.postalCode);
  }

  // Alanı doldurur ve değerin gerçekten yazıldığını görene kadar tekrar dener.
  private async fillAndVerify(field: Locator, value: string) {
    await expect(async () => {
      await field.fill(value);
      await expect(field).toHaveValue(value, { timeout: 1000 });
    }).toPass({ timeout: 10000 });
  }

  // Geçerli müşteri bilgileriyle (data/checkout.ts) formu doldurur ve özet sayfasına geçer.
  async fillValidAndContinue() {
    await this.fill(CUSTOMER);
    await this.continueButton.click();
    await expect(this.title).toHaveText('Checkout: Overview');
  }

  async expectError(text: string) {
    await expect(this.error).toHaveText(text);
  }
}
