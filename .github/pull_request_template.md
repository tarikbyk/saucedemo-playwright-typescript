<!-- PR başlığı: <tür>(<alan>): QA-<no> <açıklama>  — bkz. CONTRIBUTING.md -->

## Jira

QA-<no>: https://tarikbuyuk.atlassian.net/browse/QA-<no>

## Ne değişti

<!-- Bu PR'ın yaptığı değişiklikler, madde madde. -->

-

## Nasıl test edildi

<!-- Çalıştırılan komutlar ve sonuçları. -->

- [ ] `npm run typecheck`
- [ ] `npx playwright test <ilgili dosya/klasör> --project=chromium`

## Kontrol listesi

- [ ] Branch adı ve PR başlığı CONTRIBUTING.md'deki biçimde
- [ ] Değişiklik yalnızca bu ticket'ın kapsamında
- [ ] Testler `fixtures` üzerinden ve Page Object'lerle yazıldı; gömülü kullanıcı/şifre/ürün/URL yok
- [ ] Bilinen site hatası varsa `@known-bug` etiketi, `annotation` ve `// Gözlem:` notu eklendi
- [ ] `.env` veya gizli bilgi eklenmedi

## Notlar

<!-- Reviewer'ın bilmesi gerekenler, planla farklılıklar, sonraya bırakılanlar. -->
