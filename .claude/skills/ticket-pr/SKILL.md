---
name: ticket-pr
description: Mevcut ticket branch'indeki işi CONTRIBUTING.md'ye göre commit'ler, push eder, şablonlu PR açar, reviewer atar ve Jira ticket'ını In Review yapar. Kullanıcı "/ticket-pr", "PR aç", "bunu review'a gönder" dediğinde kullan.
argument-hint: "[ek not]"
---

# /ticket-pr

CONTRIBUTING.md akışının 2-3. adımı. Branch adından ticket anahtarını alır (`<tür>/QA-<no>-<slug>`).

## Sabitler

- Jira cloudId: `tarikbuyuk.atlassian.net`; geçiş `31` = In Review
- Jira yorumu: `addOrEditJiraIssueComment` (Atlassian MCP V2)
- Repo: `tarikbyk/saucedemo-playwright-typescript`; yazar hesabı `tarikbyk`, reviewer `tarikbuyuk`
- `gh` PATH'te yoksa: `"/c/Program Files/GitHub CLI/gh.exe"`
- Push takılırsa (gizli kimlik penceresi): `GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never git push ...`

## Adımlar

1. **Branch kontrolü:** `git branch --show-current` biçime uymuyorsa veya `main` ise dur.
   `gh auth status` aktif hesap `tarikbyk` değilse `gh auth switch --user tarikbyk`.
2. **Ticket'ı oku** (`getJiraIssue`): kapsam ve kabul kriterleri.
3. **Dosyaları seç:**
   - `git status --porcelain` çıktısını ticket kapsamıyla karşılaştır. Yalnızca kapsamdaki dosyaları
     **tek tek** stage et (`git add <dosya>`). `git add -A` / `git add .` kullanma.
   - Asla stage etme: `.env`, `.claude/settings.local.json`, `test-results/`, `playwright-report/`, `.playwright-mcp/`.
   - Kapsam dışı ama değişmiş dosya varsa listele ve kullanıcıya söyle; PR'a ekleme.
4. **Yerel kontroller** (proje bu aşamaya geldiyse):
   - `package.json` varsa: `npm run typecheck`
   - PR test dosyası içeriyorsa: `npx playwright test <dosyalar> --project=chromium`
   - Framework dosyası değiştiyse (`pages/`, `fixtures/`, `data/`, config): mevcut testlerin hepsi chromium'da.
   - Başarısız kontrol varsa dur, sebebi raporla; kırmızı kontrolle PR açma.
5. **Commit:** mesaj `<tür>(<alan>): QA-<no> <açıklama>` (bkz. CONTRIBUTING.md). Gövdede kısa madde
   listesi, en sonda oturumun attribution satırı (`Co-Authored-By: ...`) varsa o.
   Mesajı heredoc ile ver.
6. **Push:** `git push -u origin <branch>`
7. **PR aç:** başlık commit başlığıyla aynı. Gövde `.github/pull_request_template.md` yapısında,
   tüm bölümler doldurulmuş, Jira linki gerçek anahtarla, çalıştırılan kontroller işaretli ve sonuçlarıyla.
   Oturumun PR attribution satırı varsa gövdenin sonuna ekle.
   ```bash
   gh pr create --base main --head <branch> --title "<başlık>" --body-file <geçici-dosya> --reviewer tarikbuyuk --assignee tarikbyk
   ```
   Geçici dosyayı scratchpad'e yaz, repoya değil.
8. **Jira'yı güncelle:** `transitionJiraIssue` → `31`; yorum: `PR açıldı: <PR linki>`
9. **Rapor:** PR linki, commit'lenen dosyalar, kontrol sonuçları, dışarıda bırakılan dosyalar,
   sonraki adım (`/ticket-review <PR no>`).

## Review sonrası düzeltme

Reviewer değişiklik istediyse (ya da onaylı bir PR'daki minor yorum düzeltilecekse):

1. Aynı branch'te düzelt, yeni bir commit at. Tür branch'in türüyle aynı
   (`<tür>(<alan>): QA-<no> review düzeltmeleri`); `fix` yalnızca Bug ticket'ları içindir. Force push yapma.
2. Push et.
3. Her satır yorumuna düzeltme commit'ini belirten bir cevap yaz ve konuşmayı çöz (branch koruması
   çözülmemiş konuşmayla merge'e izin vermez):
   ```bash
   gh api repos/tarikbyk/saucedemo-playwright-typescript/pulls/<no>/comments/<yorum-id>/replies -f body="<sha> ile düzeltildi: ..."
   gh api graphql -f query='query{repository(owner:"tarikbyk",name:"saucedemo-playwright-typescript"){pullRequest(number:<no>){reviewThreads(first:50){nodes{id isResolved comments(first:1){nodes{databaseId}}}}}}}'
   gh api graphql -f query='mutation{resolveReviewThread(input:{threadId:"<thread-id>"}){thread{isResolved}}}'
   ```
4. Yeni push önceki onayı düşürür: `/ticket-review <PR>` ile tekrar review iste.
