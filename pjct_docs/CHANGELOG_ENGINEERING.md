# CHANGELOG_ENGINEERING.md — Mühəndislik Refactoring Jurnalı

**Dövr:** 2026-12-13 · **Baza Versiya:** `v1.3.7 "Delta" build 3117`

| Mərhələ | Dəyişdirilən / Yaradılan Fayllar | Texniki Səbəb |
|---|---|---|
| Miqrasiya | `/package.json`, `/INJECSIA_CSSFW/tools/serve.mjs` | AI Studio kök skript adapteri (`node`) və `0.0.0.0:3000` dinləməsi |
| Mərhələ 0 | `/pjct_docs/PROJECT_BASELINE.md` | Repozitoriya inventarizasiyası və geriyə uyğunluq sərhədi |
| Mərhələ 1 | `tools/serve.mjs`, `docs/elements.html`, `docs/attributes.html`, `docs/assets/demo.js`, `tests/security.test.mjs`, `SECURITY.md` | `realpath()` symlink + traversal mühafizəsi, HTTP metod/encoding nəzarəti, CSP + inline `<script>` çıxarılması |
| Mərhələ 2–3 | `src/00-tokens/_index.css`, `src/09-themes/_index.css`, `tests/tokens-themes.test.mjs` | `fg-subtle` AA kontrastı (`5.17:1`), `auto` dark və `sepia` token bərabərliyi |
| Mərhələ 4–6 | `docs/index.html`, `docs/elements.html`, `docs/assets/demo.css`, `tests/accessibility-animations.test.mjs`, `ACCESSIBILITY_REPORT.md`, `PERFORMANCE_REPORT.md` | Tək `<h1>` landmark qaydası, `forced-colors` mətn dolğusu, 107 keyframe reflow/RTL/photosensitive audit |
| Mərhələ 7–8 | `tools/build.mjs`, `tests/build-unit.test.mjs`, `TEST_REPORT.md` | Atomik staging (`chmod 0755`), `os.tmpdir()` sandbox test izolyasiyası, `package.json` single source of truth, deterministik `stats.json` (`sha256` + `sha384` SRI) |
| Mərhələ 9–12 | `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `INJECSIA_CSSFW/package.json`, `CHANGELOG.md`, `docs/themes.html`, `docs/assets/demo.js`, `README.md`, `CONTRIBUTING.md`, `pjct_docs/*` | Node 20/22 CI və təsdiq-qapılı release pipeline, `.min.css` exports, `DrREACT/INJECSIA_CSSFW` linkləri, `inj-shadow-xs` + `aria-pressed` UX düzəlişi, `3000` port uyğunlaşdırılması |
