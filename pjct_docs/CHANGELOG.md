# CHANGELOG.md — Mühəndislik Dəyişiklik Tarixçəsi

## 2026-12-13 — AI Studio Miqrasiyası və Dev Server Düzəlişi
- **Yaradıldı:** `/package.json` — kök səviyyədən `INJECSIA_CSSFW` alətlərini (`dev`, `start`, `build`, `test`, `lint`) birbaşa `node` ilə işə salır.
- **Yaradıldı:** `/pjct_docs/*` — məcburi layihə sənədləşdirmə faylları.
- **Dəyişdirildi:** `/INJECSIA_CSSFW/tools/serve.mjs` — default port `4173` → `3000` (`process.env.PORT` dəstəyi ilə), host `127.0.0.1` → `0.0.0.0`, `/docs` → `/docs/` yönləndirməsi və `SIGINT`/`SIGTERM` təmiz bağlanma əlavə edildi.
