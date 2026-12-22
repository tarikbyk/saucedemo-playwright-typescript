# Katkı Kuralları

Bu repoda her değişiklik bir Jira ticket'ı ile başlar ve bir pull request (PR) ile `main`'e girer.
`main`'e doğrudan push kapalıdır.

- **Jira projesi:** [SauceDemo QA (QA)](https://tarikbuyuk.atlassian.net/jira/software/projects/QA/boards/2)
- **Repo:** https://github.com/tarikbyk/saucedemo-playwright-typescript

## İş akışı

```
To Do ──► In Progress ──► In Review ──► Done
          branch açılır   PR açılır     PR merge edilir
```

| Adım | Ne yapılır | Jira durumu | Claude skill'i |
|---|---|---|---|
| 1. Başla | Ticket kişiye atanır, güncel `main`'den branch açılır | In Progress | `/ticket-start QA-<no>` |
| 2. Geliştir | Kod/test yazılır; tip kontrolü ve ilgili testler yerelde geçer | In Progress | — |
| 3. PR aç | Commit, push, PR şablonu doldurulur, reviewer atanır | In Review | `/ticket-pr` |
| 4. Review | Reviewer inceler; ya onaylar ya değişiklik ister | In Review | `/ticket-review <PR>` |
| 5. Düzelt | İstenen değişiklikler aynı branch'e push edilir, review tekrarlanır | In Review | — |
| 6. Merge | Onay + yeşil CI + ekip liderinin "merge" kararı sonrası squash merge | Done | `/ticket-close <PR>` |

Bir ticket = bir branch = bir PR. Kapsam dışı değişiklik aynı PR'a eklenmez; gerekiyorsa yeni ticket açılır.

## Branch adı

```
<tür>/QA-<no>-<kısa-açıklama>
```

- `<kısa-açıklama>`: küçük harf, Türkçe karakter yok, kelimeler `-` ile ayrılır, en fazla ~40 karakter.
- Örnekler: `test/QA-16-yanlis-sifre`, `feat/QA-9-page-objects`, `ci/QA-11-github-actions`

| Tür | Ne için | Tipik Jira türü |
|---|---|---|
| `test` | Yeni test veya mevcut testin değişmesi | Story |
| `feat` | Framework'e yeni yetenek (Page Object, fixture, yardımcı) | Task |
| `fix` | Kırık testin veya framework hatasının düzeltilmesi | Bug |
| `ci` | GitHub Actions, pipeline ayarları | Task |
| `docs` | Doküman, test planı, README | Task |
| `chore` | Bağımlılık, config, araç ayarı | Task |

## Commit mesajı ve PR başlığı

[Conventional Commits](https://www.conventionalcommits.org/) biçimi, ticket anahtarıyla:

```
<tür>(<alan>): QA-<no> <açıklama>
```

- `<alan>`: `login`, `cart`, `checkout`, `pages`, `fixtures`, `data`, `config`, `ci`, `docs`, `process`, `tooling`
- Açıklama Türkçe, küçük harfle başlar, sonunda nokta yok.
- Örnekler:
  - `test(login): QA-16 yanlış şifre ile giriş testi`
  - `feat(pages): QA-9 page object sınıfları`
  - `ci(ci): QA-11 playwright github actions pipeline`

PR'lar **squash merge** edilir: PR başlığı `main`'deki commit'in başlığı, PR açıklaması da gövdesi olur.
Bu yüzden PR başlığı da bu biçime uymak zorundadır; açıklama da şablona göre özenle doldurulur.

## Pull request

- PR açıklaması `.github/pull_request_template.md` şablonuyla gelir; tüm bölümler doldurulur.
- Jira ticket linki PR açıklamasında, PR linki Jira ticket'ında yorum olarak bulunur.
- Reviewer: **@tarikbuyuk**. PR'ı açan kişi kendi PR'ını onaylayamaz.
- Review'lar Claude Code'un `qa-reviewer` agent'ı tarafından reviewer hesabıyla yazılır ve bu, her
  review'un başında açıkça belirtilir. Merge kararı ekip liderindedir.

### Merge koşulları (`main` branch koruması)

- En az 1 onay; onaydan sonra yeni push gelirse onay düşer ve son push tekrar onaylanmalıdır.
- Tüm review yorumları (conversation) çözülmüş olmalı.
- CI (GitHub Actions, `test (chromium)` kontrolü) yeşil olmalı: PR'da tip kontrolü + chromium testleri çalışır;
  main'e merge sonrası ve elle tetiklemede 3 tarayıcı. HTML rapor ve (hata durumunda) trace'ler artifact olarak indirilebilir.
- Force push ve `main` silme kapalı; kurallar admin için de geçerli.

## Framework kuralları (review'da kontrol edilir)

- Testler `import { test, expect } from '../../fixtures'` ile yazılır, `@playwright/test`'ten değil.
- Giriş gereken testler `loggedIn` fixture'ını kullanır; başka kullanıcı için `test.use({ user: USERS.x })`.
- Seçiciler ve sayfa davranışları `pages/` altındaki Page Object'lerdedir; testte ham `page.locator(...)`
  yalnızca Page Object'te karşılığı yoksa ve gerekçesiyle kullanılır.
- Kullanıcı adı, şifre, ürün adı, fiyat ve tam URL testlere gömülmez: `data/` ve `baseURL` kullanılır.
- Sabit beklemeler (`waitForTimeout`) yerine web-first assertion'lar (`expect(...).toHaveText(...)` vb.).
- Her test bağımsızdır; testler arasında paylaşılan durum yoktur.
- Sitenin hatalı davranışını doğrulayan test `@known-bug` etiketi ve açıklamalı `annotation` alır,
  ilgili adımın üstünde `// Gözlem: ... (olası hata)` notu bulunur ve Jira'da bir Bug ticket'ına bağlanır.
  Annotation açıklaması Bug anahtarını içerir (ör. `(Bug: QA-47)`).
- `// Gözlem: ... (olası hata)` yalnızca `@known-bug` testlerinde, hatalı davranışı **assert eden** adımın üstünde
  kullanılır. Etiketsiz testlerde assert edilmeyen bir gözlem (ör. bir hatayı atlatmak için yapılan reload) `// Not:`
  ile yazılır ve ilgili Bug ticket'ına yorum olarak eklenir.
  Parametrik testlerde (birden çok girdi aynı test gövdesini paylaşıyorsa) etiket yalnızca hatalı girdilere verilir
  ve Gözlem notu hangi girdilere uygulandığını belirtir.
- Aynı senaryoda hatadan bağımsız beklenen davranışlar varsa iki teste ayrılır: beklenenler etiketsiz
  (`test:stable`'da da koşar), hatalılar `@known-bug`. Böylece hata düzeltildiğinde beklenen davranışlar doğrulanmaya
  devam eder. Hatalı davranışa ulaşmak için gereken ön koşul doğrulamaları `@known-bug` testinde kalabilir.
- Bir adımın sonucunu doğrulayan assertion, önceki adımdan ekranda kalan durumla geçmemelidir (ör. aynı hata mesajı
  ikinci denemeden önce kapatılır). Negatif assertion'lardan (`toHaveCount(0)`, `toBeHidden`) önce sayfanın
  yüklendiğini gösteren pozitif bir assertion bulunur (ör. `expectLoaded()`).
- `.env` ve gizli bilgiler repoya girmez.

## Definition of Done

Bir ticket ancak şunların hepsi sağlandığında **Done** olur:

- [ ] Ticket'ın kabul kriterleri karşılandı
- [ ] `npm run typecheck` hatasız
- [ ] İlgili testler yerelde geçti (en az chromium) ve CI yeşil
- [ ] Framework kurallarına uyuldu
- [ ] PR reviewer tarafından onaylandı, tüm yorumlar çözüldü
- [ ] PR `main`'e squash merge edildi ve branch silindi
- [ ] Jira ticket'ına PR linki ve merge bilgisi yorum olarak eklendi

## Yerel kurulum

```bash
npm ci
npx playwright install
cp .env.example .env   # değerleri doldurun
npm test
```
