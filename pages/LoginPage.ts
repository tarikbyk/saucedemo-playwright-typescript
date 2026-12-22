import { expect, Locator, Page } from '@playwright/test';
import { PASSWORD } from '../data/users';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;
  readonly errorButton: Locator;

  constructor(readonly page: Page) {
    this.username = page.locator('[data-test="username"]');
    this.password = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.error = page.locator('[data-test="error"]');
    this.errorButton = page.locator('[data-test="error-button"]');
  }

  async goto() {
    await this.page.goto('/');
  }

  // Formu doldurup Login'e basar; sonucu kontrol etmez (hatalı girişler için de kullanılır).
  async login(username: string, password: string = PASSWORD) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  // Giriş sayfasını açar, giriş yapar ve ürün sayfasının açıldığını doğrular.
  async loginAs(username: string, options: { timeout?: number } = {}) {
    await this.goto();
    await this.login(username);
    await expect(this.page).toHaveURL('/inventory.html', options);
    await expect(this.page.locator('[data-test="title"]')).toHaveText('Products', options);
  }

  async expectOnLoginPage() {
    await expect(this.page).toHaveURL('/');
    await expect(this.loginButton).toBeVisible();
  }

  async expectError(text: string) {
    await expect(this.error).toHaveText(text);
  }

  // Giriş yapmadan korunan bir sayfa açıldığında gösterilen hata.
  async expectLoginRequiredFor(path: string) {
    await this.expectOnLoginPage();
    await this.expectError(`Epic sadface: You can only access '${path}' when you are logged in.`);
  }
}
