import { test as base, expect } from '@playwright/test';
import { USERS } from '../data/users';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};

type Options = {
  // loggedIn fixture'ının hangi kullanıcıyla giriş yapacağı.
  // Bir dosyada değiştirmek için: test.use({ user: USERS.problem })
  user: string;
};

type LoggedIn = {
  // Teste başlamadan önce `user` ile giriş yapar; test ürün sayfasında başlar.
  loggedIn: InventoryPage;
};

export const test = base.extend<Pages & Options & LoggedIn>({
  user: [USERS.standard, { option: true }],

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  loggedIn: async ({ loginPage, inventoryPage, user }, use) => {
    // performance_glitch_user girişte kasıtlı olarak birkaç saniye bekletir.
    const options = user === USERS.performanceGlitch ? { timeout: 30000 } : {};
    await loginPage.loginAs(user, options);
    await use(inventoryPage);
  },
});

export { expect };
