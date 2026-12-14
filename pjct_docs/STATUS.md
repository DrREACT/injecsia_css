# STATUS.md — Layihənin Cari Vəziyyəti

- **Tarix:** 2026-12-13
- **Mərhələ:** Mərhələ 0–12 Tamamlandı (Production-Hazır)
- **Tamamlanmış işlər:**
  - Kök `/package.json` adapteri və `INJECSIA_CSSFW/tools/serve.mjs` serverinin `0.0.0.0:3000` üzərində işə salınması.
  - Mərhələ 0: Tam repozitoriya inventarizasiyası və `pjct_docs/PROJECT_BASELINE.md`.
  - Mərhələ 1: `serve.mjs` path traversal / `realpath()` symlink mühafizəsi, HTTP metod/encoding nəzarəti, CSP başlıqları, inline `<script>` çıxarılması, `SECURITY.md`, `tests/security.test.mjs` (9/9) və `pjct_docs/SECURITY_REPORT.md`.
  - Mərhələ 2–3: `light` tema `--inj-color-fg-subtle` (`#5b687a` / `oklch(51.3% 0.033 256.6)`) WCAG 2.2 AA kontrast düzəlişi (`5.17:1` `bg-muted` üzərində), `auto` dark `--inj-color-secondary-hover` və `sepia` `--inj-color-on-*` bərabərliyi, `tests/tokens-themes.test.mjs` (4/4).
  - Mərhələ 4–6: `docs/index.html` və `docs/elements.html` tək `<h1>` düzəlişi, `demo.css` forced-colors dolğusu, 107 keyframe reflow/compositor/RTL/2s təhlükəsizlik auditi, `tests/accessibility-animations.test.mjs` (3/3), `ACCESSIBILITY_REPORT.md` və `PERFORMANCE_REPORT.md`.
  - Mərhələ 7–8: `tools/build.mjs` tək mənbə (`package.json`), atomik staging (`chmod 0755`), deterministik `stats.json` (`sha256` + `sha384` SRI `sri`/`minSri` hash-ləri ilə), `os.tmpdir()` sandbox-da paralel-təhlükəsiz `tests/build-unit.test.mjs` (3/3 bit-bə-bit təkrarlanabilirlik və `package.json` `exports` tamlığı) və `TEST_REPORT.md`.
  - Mərhələ 9–12: `.github/workflows/ci.yml` və təsdiq-qapılı `.github/workflows/release.yml`, `INJECSIA_CSSFW/package.json` `.min.css` exports və `DrREACT/INJECSIA_CSSFW` metadata uyğunlaşdırılması, `CHANGELOG.md` release linklərinin düzəldilməsi, `docs/themes.html` (`inj-shadow-xs` önizləməsinin) və `docs/assets/demo.js` (`aria-pressed` sinxronizasiyası) düzəlişləri, `README.md` / `CONTRIBUTING.md` (`3000` port), `MASTER_AUDIT.md`, `CHANGELOG_ENGINEERING.md` və `REFACTOR_ROADMAP.md`.
- **Açıq məhdudiyyət:**
  - Canlı Chromium/Playwright + `@axe-core/playwright` brauzer testi konteynerdə brauzer binary olmadığı üçün icra edilməyib (`TEST_REPORT.md` və `VERIFICATION.md`-də sənədləşdirilib); Git tag / npm publish isə icazəsiz icra olunmayıb.
