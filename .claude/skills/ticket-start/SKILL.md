---
name: ticket-start
description: Bir Jira ticket'ı (QA-<no>) üzerinde çalışmaya başlar - ticket'ı okur, kişiye atar, In Progress yapar ve güncel main'den CONTRIBUTING.md'ye uygun branch açar. Kullanıcı "/ticket-start QA-12", "QA-12'ye başla", "sıradaki ticket'ı al" dediğinde kullan.
argument-hint: QA-<no>
---

# /ticket-start

Bir ticket'ı CONTRIBUTING.md'deki akışın 1. adımına göre başlatır. Argüman: ticket anahtarı (ör. `QA-12`).
Argüman yoksa "sıradaki" ticket'ı bul: `project = QA AND statusCategory = "To Do" AND issuetype != Epic ORDER BY key ASC`
sorgusunun ilk sonucunu kullanıcıya göster ve onay al.

## Sabitler

- Jira cloudId: `tarikbuyuk.atlassian.net`, proje: `QA`
- Jira yorumu: `addOrEditJiraIssueComment` (Atlassian MCP V2)
- Geçişler: `21` In Progress, `31` In Review, `41` Done
- Repo: `tarikbyk/saucedemo-playwright-typescript`
- `gh` PATH'te yoksa: `"/c/Program Files/GitHub CLI/gh.exe"`

## Adımlar

1. **Ön kontroller** (biri tutmazsa dur ve kullanıcıya söyle):
   - `git status --porcelain` içinde *takip edilen* dosyalarda commit'lenmemiş değişiklik yok.
     (Takip edilmeyen `??` dosyalar sonraki ticket'ların işi olabilir; onları ellemeden devam et.)
   - Başka bir ticket branch'i yarım değil: mevcut branch `main` değilse ve açık PR'ı yoksa kullanıcıya sor.
2. **Ticket'ı oku:** `getJiraIssue` ile summary, issuetype, labels, status, parent.
   - Epic ise dur: Epic'ler üzerinde doğrudan çalışılmaz.
   - Status `Done` ise dur. `In Progress` / `In Review` ise mevcut branch'i bul (`git branch -a --list "*QA-<no>-*"`), ona geç ve bitir.
3. **Branch türünü seç:**
   - Story + `test` label → `test`
   - Bug → `fix`
   - Task: label `ci` → `ci`, `docs` → `docs`, `process` veya `tooling` → `docs`/`chore` (içeriğe göre),
     yeni framework kodu (`pom`, `framework`) → `feat`, yalnızca config → `chore`
4. **Slug üret:** summary'den; `Login:` gibi önekleri at, Türkçe karakterleri sadeleştir
   (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u), küçük harf, harf/rakam dışını `-` yap, en fazla ~40 karakter,
   kelimenin ortasında kesme.
5. **Branch aç:**
   ```bash
   git switch main && git pull --ff-only
   git switch -c <tür>/QA-<no>-<slug>
   ```
6. **Jira'yı güncelle:**
   - `atlassianUserInfo` ile account_id al, ticket'ı ona ata (`editJiraIssue` → `assignee`).
   - `transitionJiraIssue` → `21` (In Progress).
   - Yorum: `Çalışma başladı. Branch: <branch-adı>`
7. **Rapor:** ticket linki, branch adı, ticket'ın kapsamı ve kabul kriterleri; ilgili test planı bölümü
   (açıklamada `specs/...` geçiyorsa) ve bir sonraki adım (`/ticket-pr`).

## Kurallar

- Ticket'ın kapsamını açıklamadan oku; kapsam dışı iş yapma.
- Hiçbir adımda `main`'e commit atma.
