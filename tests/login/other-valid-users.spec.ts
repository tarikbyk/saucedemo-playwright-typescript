// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';
import { ALL_PRODUCTS } from '../../data/products';

const users = [USERS.problem, USERS.performanceGlitch, USERS.error, USERS.visual];

test.describe('Giriş (Login) Akışları', () => {
  // Her kullanıcı ayrı bir test: kendi tarayıcı context'i (temiz oturum) ve raporda ayrı satır.
  for (const user of users) {
    test.describe(() => {
      test.use({ user });

      test(`Diğer geçerli kullanıcılarla giriş: ${user}`, async ({ loggedIn: inventoryPage }) => {
        // performance_glitch_user girişte kasıtlı olarak bekletir (loggedIn 30 sn bekler); test süresi de uzatılır
        if (user === USERS.performanceGlitch) test.slow();

        // 1. <şifre> ile giriş yap (loggedIn fixture'ı: /inventory.html ve 'Products' doğrulanır)
        await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);
      });
    });
  }
});
