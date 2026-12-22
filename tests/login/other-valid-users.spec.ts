// spec: specs/saucedemo-login-and-cart.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../fixtures';
import { USERS } from '../../data/users';

test.describe('Giriş (Login) Akışları', () => {
  test('Diğer geçerli kullanıcılarla giriş (problem_user, performance_glitch_user, error_user, visual_user)', async ({ page, loginPage, inventoryPage }) => {
    // 1. Her kullanıcı için ayrı temiz oturumda <şifre> ile giriş yap
    for (const user of [USERS.problem, USERS.performanceGlitch, USERS.error, USERS.visual]) {
      await page.context().clearCookies();
      // performance_glitch_user kasıtlı olarak yavaş açılıyor
      const timeout = user === USERS.performanceGlitch ? 30000 : 10000;
      await loginPage.loginAs(user, { timeout });
      await expect(inventoryPage.items).toHaveCount(6, { timeout });
    }
  });
});
