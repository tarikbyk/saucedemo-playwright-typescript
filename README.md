# saucedemo-playwright-typescript

[![Playwright Tests](https://github.com/tarikbyk/saucedemo-playwright-typescript/actions/workflows/playwright.yml/badge.svg)](https://github.com/tarikbyk/saucedemo-playwright-typescript/actions/workflows/playwright.yml)

[saucedemo.com](https://www.saucedemo.com) için Playwright + TypeScript ile yazılmış uçtan uca test framework'ü.
Page Object Model, Playwright fixture'ları ve ortamdan okunan test verisi üzerine kurulu; chromium, firefox ve
webkit'te çalışır.

Proje bir şirket QA ekibi gibi yürütülür: her değişiklik bir Jira ticket'ı, bir branch, bir pull request ve bir
review ile `main`'e girer. Ayrıntılar: [CONTRIBUTING.md](CONTRIBUTING.md).

## Kurulum

Gereksinim: Node.js (LTS) ve npm.

```bash
npm ci
npx playwright install          # tarayıcılar (Linux'ta: npx playwright install --with-deps)
cp .env.example .env            # sonra SAUCE_PASSWORD'u doldurun (aşağıya bakın)
npm test                        # tip kontrolü + testler
```

`.env` dosyası saucedemo kullanıcılarını ve şifreyi tutar. `.env.example`'da kullanıcı adları dolu gelir, yalnızca
`SAUCE_PASSWORD` boştur: [saucedemo.com](https://www.saucedemo.com) giriş sayfasında yazan şifreyi buraya yazın.
`.env` git'e eklenmez; eksik bir değişken olursa testler başlamadan açıklayıcı bir hatayla durur.
Testleri başka bir ortama yöneltmek için `.env`'de `BASE_URL` tanımlanabilir (varsayılan `https://www.saucedemo.com`).

## Testleri çalıştırma

| Komut | Ne yapar |
|---|---|
| `npm test` | Tip kontrolü + tüm testler (3 tarayıcı) |
| `npm run typecheck` | Yalnızca tip kontrolü |
| `npm run test:login` / `test:cart` / `test:checkout` | Tek bir alanın testleri |
| `npm run test:chromium` / `test:firefox` / `test:webkit` | Tek tarayıcı |
| `npm run test:stable` | `@known-bug` dışındaki testler |
| `npm run test:known-bugs` | Yalnızca sitenin bilinen hatalarını doğrulayan testler |
| `npm run test:headed` | Chromium, tarayıcı görünür |
| `npm run test:ui` / `test:debug` | Playwright UI modu / debugger |
| `npm run report` | Son koşunun HTML raporunu açar |

Kalan ya da tekrar denenen testlerin trace, ekran görüntüsü ve videosu `test-results/` altında saklanır
(`npx playwright show-trace <dosya>` veya HTML rapor üzerinden).

## Klasör yapısı

```
data/        Test verisi: kullanıcılar (.env'den), ürünler ve fiyatlar, müşteri bilgileri
pages/       Page Object'ler: seçiciler ve sayfa davranışları (sitenin bilinen tuhaflıkları burada ele alınır)
fixtures/    Playwright fixture'ları: Page Object'ler, loggedIn, test.use({ user })
tests/       login/, cart/, checkout/ — her senaryo ayrı bir dosya; seed.spec.ts agent'ların başlangıç testi
specs/       Test planları (senaryolar, adımlar, beklenen sonuçlar)
.claude/     Claude Code skill'leri (ticket akışı, playwright-cli) ve agent'ları (qa-reviewer, Playwright planner/generator/healer)
.github/     CI workflow'u, PR şablonu, Copilot agent'ları
```

Yeni bir test şöyle başlar:

```ts
import { test, expect } from '../../fixtures';
import { PRODUCTS } from '../../data/products';

test('ürün sepete eklenir', async ({ loggedIn: inventoryPage }) => {
  await inventoryPage.add(PRODUCTS.backpack);
  await inventoryPage.expectCartCount(1);
});
```

## `@known-bug` testleri

saucedemo bazı hataları kasıtlı olarak barındırır (ör. `problem_user`, `error_user`) ve bazı akışlarda beklenmedik
davranır. Bu durumları doğrulayan testler `@known-bug` etiketi ve açıklamalı bir annotation taşır; sitenin
**bugünkü** davranışını doğrular, hata düzelirse kalarak haber verir. Her biri Jira'da bir Bug ticket'ına bağlıdır.
Yalnızca kararlı testleri çalıştırmak için: `npm run test:stable`.

## CI

[GitHub Actions](.github/workflows/playwright.yml): her PR'da tip kontrolü + chromium testleri (`test (chromium)`,
merge için zorunlu); `main`'e merge sonrası ve elle tetiklemede 3 tarayıcı. HTML rapor ve (hata durumunda)
trace'ler koşunun artifact'larından indirilebilir. Kullanıcı bilgileri repo secret'larından okunur.

## Süreç

- Jira: [QA projesi](https://tarikbuyuk.atlassian.net/jira/software/projects/QA/boards/2) (Epic'ler: Framework ve Süreç, Login, Cart, Checkout testleri; site hataları Bug olarak)
- Akış: ticket → branch → PR → review → squash merge → Done ([CONTRIBUTING.md](CONTRIBUTING.md))
- Review'lar ikinci bir GitHub hesabıyla, Claude Code'un `qa-reviewer` agent'ı tarafından yazılır ve bu her
  review'un başında belirtilir.
