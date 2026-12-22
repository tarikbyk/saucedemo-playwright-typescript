# Test planları

Testlerin dayandığı senaryolar: her senaryonun adımları ve beklenen sonuçları.

| Dosya | Kapsam | Testler |
|---|---|---|
| [saucedemo-login-and-cart.md](saucedemo-login-and-cart.md) | 1. Giriş (Login), 2. Sepet (Cart) | `tests/login/`, `tests/cart/` |
| [saucedemo-checkout.md](saucedemo-checkout.md) | 3. Ödeme (Checkout) | `tests/checkout/` |

- Her senaryo testi (`tests/seed.spec.ts` hariç) tek bir senaryoyu karşılar ve başında `// spec: specs/<dosya>.md`
  satırı bulunur.
- Planlarda şifre `<şifre>` olarak geçer; testler kullanıcı ve şifreyi `data/users.ts` üzerinden `.env`'den alır.
- Planlar Playwright planner agent'ıyla (`.claude/agents/playwright-test-planner.md`) üretildi; generator ve healer
  agent'ları testleri bu planlardan yazar/onarır, `qa-reviewer` testlerin planla uyumunu buradan kontrol eder.
- Planda "olası hata" olarak işaretlenen davranışlar `@known-bug` testleri olarak yazılır ve Jira'da Bug ticket'ına bağlanır.
- Bir senaryo değişirse plan ve test aynı PR'da güncellenir.
