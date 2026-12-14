# CHANGELOG.md — Mühəndislik Dəyişiklik Tarixçəsi

## 2026-12-13 — Mərhələ 7–12: Build Sərtləşdirilməsi, Genişləndirilmiş Testlər, CI/CD və Sənəd Uyğunlaşdırılması
- **Dəyişdirildi:** `/INJECSIA_CSSFW/tools/build.mjs` — `package.json` single-source-of-truth oxunuşu, temp qovluqda atomik staging (`chmod 0755`) və rollback, `outDir`/`animJsPath` parametrləri, `SOURCE_DATE_EPOCH` / input-mtime deterministik `generatedAt` + `sha256` və `sha384` SRI (`sri`, `minSri`) digestləri, `minify` və `build` ixracı.
- **Dəyişdirildi:** `/INJECSIA_CSSFW/tests/build-unit.test.mjs` — `os.tmpdir()` sandbox-da paralel-təhlükəsiz build təkrarlanabilirliyi, `0755` icazə yoxlaması, `sha256`/`sri` formatı və `package.json` `exports` tamlığının yoxlanılması.
- **Dəyişdirildi:** `/INJECSIA_CSSFW/package.json` — `injecsia` meta bloku, `.min.css` `exports`, `SECURITY.md` fayl siyahısı, `DrREACT/INJECSIA_CSSFW` repository/homepage/bugs ünvanları, `test:build` skripti.
- **Dəyişdirildi:** `/INJECSIA_CSSFW/docs/themes.html` (`inj-shadow-xs` kölgə nümunəsi düzəlişi), `/INJECSIA_CSSFW/docs/assets/demo.js` (`[data-theme-set]` üçün `aria-pressed` sinxronizasiyası), `/INJECSIA_CSSFW/CHANGELOG.md` (`[Unreleased]` qeydləri və `DrREACT/INJECSIA_CSSFW` müqayisə linkləri).
- **Dəyişdirildi:** `/package.json`, `/README.md`, `/INJECSIA_CSSFW/README.md`, `/INJECSIA_CSSFW/CONTRIBUTING.md`, `/INJECSIA_CSSFW/tests/README.md` — `3000` port, cari `260.8 KB` / `218.1 KB` ölçülər və 5 test dəstinin sənədləşdirilməsi.
- **Yaradıldı:** `/.github/workflows/ci.yml`, `/.github/workflows/release.yml` (manual təsdiq qapılı release workflow), `/INJECSIA_CSSFW/tests/build-unit.test.mjs`, `/pjct_docs/TEST_REPORT.md`, `/pjct_docs/MASTER_AUDIT.md`, `/pjct_docs/CHANGELOG_ENGINEERING.md`, `/pjct_docs/REFACTOR_ROADMAP.md`.

## 2026-12-13 — Mərhələ 2–6: CSS Arxitektura, Token/Tema, Əlçatanlıq, Performans və Animasiya Auditi
- **Dəyişdirildi:** `/INJECSIA_CSSFW/src/00-tokens/_index.css` (`--inj-color-fg-subtle`: `#5b687a` / `oklch(51.3% 0.033 256.6)`), `/INJECSIA_CSSFW/src/09-themes/_index.css` (`auto` dark `--inj-color-secondary-hover`, `sepia` `--inj-color-on-*`).
- **Dəyişdirildi:** `/INJECSIA_CSSFW/docs/index.html`, `/INJECSIA_CSSFW/docs/elements.html`, `/INJECSIA_CSSFW/docs/assets/demo.css` — tək `<h1>` landmark qaydası (`.demo-h1-specimen`) və `.demo-gradient` forced-colors dolğusu.
- **Yaradıldı:** `/INJECSIA_CSSFW/tests/tokens-themes.test.mjs`, `/INJECSIA_CSSFW/tests/accessibility-animations.test.mjs`, `/pjct_docs/ACCESSIBILITY_REPORT.md`, `/pjct_docs/PERFORMANCE_REPORT.md`.

## 2026-12-13 — Mərhələ 1: Təhlükəsizlik Auditi və Düzəlişləri
- **Dəyişdirildi:** `/INJECSIA_CSSFW/tools/serve.mjs`, `/INJECSIA_CSSFW/docs/elements.html`, `/INJECSIA_CSSFW/docs/attributes.html`, `/INJECSIA_CSSFW/docs/assets/demo.js`.
- **Yaradıldı:** `/INJECSIA_CSSFW/tests/security.test.mjs`, `/INJECSIA_CSSFW/SECURITY.md`, `/pjct_docs/SECURITY_REPORT.md`.

## 2026-12-13 — AI Studio Miqrasiyası və Mərhələ 0
- **Yaradıldı:** `/package.json`, `/pjct_docs/*` (o cümlədən `/pjct_docs/PROJECT_BASELINE.md`).
- **Dəyişdirildi:** `/INJECSIA_CSSFW/tools/serve.mjs` (`0.0.0.0:3000`, `/docs/` yönləndirməsi).
