# REQUIREMENTS.md — Tələblər və Qəbul Meyarları

## Mənbə Tələblər

1. **GitHub Import Miqrasiyası:**
   - Layihə AI Studio mühitində (`0.0.0.0:3000`, Node.js 22, root `package.json` əmrləri) problemsiz işə düşməlidir.
   - Mövcud CSS framework dizaynı, funksionallığı, HTML sənəd səhifələri və `INJECSIA_CSSFW/package.json` identifikasiyası dəyişdirilmədən qorunmalıdır.
2. **Dev Server-in İşə Düşməsi ("The dev server didn't start, please fix it"):**
   - `npm run dev` (və ya `bun run dev`) kök kataloqda icra edildikdə statik sənəd/demo serverini başlatmalıdır.
   - Server `127.0.0.1:4173` əvəzinə `0.0.0.0:3000` (və ya `process.env.PORT` / `--port`) üzərində işləməlidir.
   - `/` və `/docs` sorğuları `/docs/` ünvanına yönləndirilməlidir ki, nisbi CSS/JS yolları (`../dist/injecsia.css`, `assets/*`) düzgün işləsin.
3. **Keyfiyyət və Sənədləşdirmə (`KRİTİK TƏLİMAT KİTABI`):**
   - `pjct_docs/` altındakı 8 məcburi sənəd faylı yaradılmalı və real kodla uyğun olmalıdır.
   - Build, audit və testlər icra edilərək real nəticələr `VERIFICATION.md`-də sənədləşdirilməlidir.

## Qəbul Meyarları

- Kök `/package.json` mövcuddur və `dev`, `start`, `build`, `test`, `lint` skriptləri `node` ilə birbaşa işləyir.
- `npm run build` (`INJECSIA_CSSFW/tools/build.mjs`) xətasız tamamlanır.
- `npm run lint` (`audit.mjs` + `smoke.test.mjs`) bütün yoxlamaları keçir (51/51 audit, 13/13 test).
- `restart_dev_server` / dev server port `3000` (`0.0.0.0`) üzərində xətasız başlayır.
