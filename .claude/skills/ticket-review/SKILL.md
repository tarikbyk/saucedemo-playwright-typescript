---
name: ticket-review
description: Bir PR'ı qa-reviewer agent'ıyla inceler ve review'u reviewer hesabı (tarikbuyuk) ile GitHub'a gönderir - onay ya da değişiklik isteği, satır yorumlarıyla. Kullanıcı "/ticket-review 12", "PR'ı review et" dediğinde kullan.
argument-hint: <PR no>
---

# /ticket-review

CONTRIBUTING.md akışının 4. adımı. Argüman: PR numarası (yoksa mevcut branch'in açık PR'ı).

## Sabitler

- Repo: `tarikbyk/saucedemo-playwright-typescript`; yazar `tarikbyk`, reviewer `tarikbuyuk`
- `gh` PATH'te yoksa: `"/c/Program Files/GitHub CLI/gh.exe"`
- Jira cloudId: `tarikbuyuk.atlassian.net`
- Jira yorumu: `addOrEditJiraIssueComment` (Atlassian MCP V2)

## Adımlar

1. **PR bilgisi:** `gh pr view <no> --json number,title,headRefName,headRefOid,body,files,statusCheckRollup,reviews,url`
   - PR kapalı/merge edilmişse dur.
   - Başlıktan ticket anahtarını al; `getJiraIssue` ile kapsam ve kabul kriterlerini oku.
2. **İnceleme:** `qa-reviewer` agent'ını çalıştır. Prompt'a şunları ver: PR numarası, başlık, branch,
   head SHA, ticket anahtarı + kapsam + kabul kriterleri, CI durumu. Agent JSON döner (bkz. agent tanımı).
3. **Kararı doğrula:**
   - CI kontrolü varsa ve kırmızı/bekliyorsa `APPROVE` verilmez: kırmızıysa `REQUEST_CHANGES`,
     bekliyorsa bitmesini bekle (`gh pr checks <no> --watch`).
   - Agent'ın satır yorumları yalnızca PR diff'indeki satırlara olmalı; diff dışındakileri genel gövdeye taşı.
4. **Review'u gönder (reviewer hesabıyla):**
   ```bash
   gh auth switch --user tarikbuyuk
   gh api repos/tarikbyk/saucedemo-playwright-typescript/pulls/<no>/reviews --method POST --input <review.json>
   gh auth switch --user tarikbyk
   ```
   - `review.json`: `{"commit_id": "<head SHA>", "event": "APPROVE" | "REQUEST_CHANGES" | "COMMENT", "body": "...", "comments": [{"path": "...", "line": N, "side": "RIGHT", "body": "..."}]}`
   - `body` şu satırla başlar: `> 🤖 Bu review Claude Code (qa-reviewer agent) tarafından @tarikbuyuk hesabıyla yazılmıştır.`
     Sonra özet, kontrol listesi sonucu ve (varsa) bulgular.
   - **Hesabı her durumda `tarikbyk`'e geri çevir**, gönderim hata verse bile. Bitince `gh auth status` ile doğrula.
   - Geçici JSON'u scratchpad'e yaz, repoya değil.
5. **Jira:** yorum ekle: `Review: <ONAYLANDI | DEĞİŞİKLİK İSTENDİ> — <PR linki>` ve bulguların kısa listesi.
6. **Rapor:** karar, bulgular (önem sırasıyla), sonraki adım:
   - Onay → merge kararı bu PR için ya da genel bir talimatla ("akışı otomatik ilerlet") verilmişse
     `/ticket-close <no>`; verilmemişse kullanıcıdan merge kararı iste.
   - Değişiklik isteği → düzeltmeleri yap, push et, `/ticket-review <no>` tekrar.

## Kurallar

- Bulgu yoksa uydurma; temiz PR'ı onayla. Bulgu varsa onaylama: gerçek bir şirket review'u gibi davran.
- Kendi yazdığın kodu gözden geçirirken de aynı titizlik: "ben yazdım" gerekçesiyle bulgu atlanmaz.
- Bu skill merge yapmaz; merge `/ticket-close` ile, o skill'in ön şartındaki merge kararıyla yapılır.
