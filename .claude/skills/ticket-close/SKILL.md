---
name: ticket-close
description: Onaylanmış bir PR'ı kullanıcının açık merge onayından sonra squash merge eder, Jira ticket'ını Done yapar ve yerel main'i günceller. Kullanıcı "merge et", "/ticket-close 12", "ticket'ı kapat" dediğinde kullan; kullanıcının açık merge kararı (bu PR için ya da otomatik akış için genel talimat) olmadan asla çalıştırma.
argument-hint: <PR no>
---

# /ticket-close

CONTRIBUTING.md akışının 6. adımı. Argüman: PR numarası (yoksa mevcut branch'in açık PR'ı).

**Ön şart:** Ekip lideri (kullanıcı) merge kararını açıkça vermiş olmalı: ya bu PR için
("merge et" / "kapat"), ya da akışın otomatik ilerlemesi için genel bir talimatla
("akışı otomatik ilerlet" gibi). Genel talimat yoksa önceki bir PR için verilen onay bu PR'ı
kapsamaz. Emin değilsen sor.

## Sabitler

- Repo: `tarikbyk/saucedemo-playwright-typescript`; merge eden hesap `tarikbyk`
- Jira cloudId: `tarikbuyuk.atlassian.net`; geçiş `41` = Done
- Jira yorumu: `addOrEditJiraIssueComment` (Atlassian MCP V2)
- `gh` PATH'te yoksa: `"/c/Program Files/GitHub CLI/gh.exe"`

## Adımlar

1. **Durum kontrolü:** `gh pr view <no> --json state,reviewDecision,mergeable,mergeStateStatus,statusCheckRollup,title,url,headRefName`
   - `reviewDecision` `APPROVED` değilse, CI kırmızıysa ya da `mergeable` `CONFLICTING` ise dur ve sebebi söyle.
   - Aktif hesap `tarikbyk` olmalı (`gh auth switch --user tarikbyk`).
2. **Merge:** `gh pr merge <no> --squash --delete-branch`
   (Başlık ve gövde repo ayarı gereği PR başlığı/gövdesinden alınır.)
3. **Yerel temizlik:**
   ```bash
   git switch main && git pull --ff-only
   git branch --list <branch>   # gh merge --delete-branch yerel branch'i genelde siler;
   git branch -D <branch>       # hâlâ duruyorsa sil (squash sonrası -d reddeder)
   git fetch --prune
   ```
4. **Jira:**
   - `transitionJiraIssue` → `41` (Done)
   - Yorum: `Merge edildi: <PR linki> — main @ <kısa SHA>`
   - Ticket'a bağlı site Bug'ları (`known-bug`) **kapatılmaz**: onlar sitenin hatasıdır ve açık kalır.
   - Ticket'ın Epic'indeki tüm alt işler Done olduysa kullanıcıya Epic'i kapatmayı öner.
5. **Rapor:** merge commit'i, Jira durumu ve sıradaki ticket
   (`project = QA AND statusCategory = "To Do" AND issuetype != Epic ORDER BY key ASC` ilk sonuç).
