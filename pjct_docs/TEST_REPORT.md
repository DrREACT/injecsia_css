# TEST_REPORT.md — Mərhələ 8: Test Strategiyası, Əhatə və Nəticələr

**Tarix:** 2026-12-13  
**Layihə:** `!NJECS!A` (`injecsia`) v1.3.7 `"Delta"` build `3117`  
**Test Mühərriki:** Node.js `v22.23.5` native `node:test` + `node:assert/strict` (sıfır xarici asılılıq)

---

## 1. Test Dəstləri və Əhatə Dairəsi

| Test Faylı | Test / Subtest Sayı | Əhatə Edilən Sahələr | Status |
|---|---|---|---|
| `tools/audit.mjs` | 51 statik yoxlama | Bundle faylları, 11 `@layer` sırası, versiya/brend, reset spesifikliyi, responsiv breakpoint-lər, `107` keyframe + helper siniflər, RTL/print/forced-colors/reduced-motion, gzip büdcələri (`8.1 KB` core, `29.3 KB` full, `25.5 KB` core+utilities) | 51/51 KEÇDİ |
| `tests/smoke.test.mjs` | 13 test | `dist/` tamlığı, CSS mötərizə/sətir balansı, layer ardıcıllığı, 100+ animasiya və helper-lər, minifier `calc()` boşluğu, `--inj-*` istinad bütövlüyü, a11y qarantiyaları, docs səhifələri və link yoxlaması, brend/müəllif uyğunluğu, köhnə prefiks yoxluğu, `.inj-*` istifadə coverage | 13/13 KEÇDİ |
| `tests/security.test.mjs` | 9 (2 əsas + 7 HTTP subtest) | Real `serve.mjs` handler üzərində 200/302/404/405/400/403 yoxlamaları: raw, URL-encoded və double-encoded path traversal; temp symlink qaçış tələsi; qonşu prefiks toqquşması; directory listing/dotfile qadağası; HTTP metod məhdudiyyəti; malformed URL/null byte/backslash bloklaması; 6 HTML docs səhifəsində inline `<script>` / handler və XSS sink yoxlaması | 9/9 KEÇDİ |
| `tests/tokens-themes.test.mjs` | 4 test | `188` qlobal + `199` tam `--inj-*` token tamlığı, `100svh`/`oklch` `@supports`, bütün standalone paketlərdə unresolved token yoxluğu, 5 tema bərabərliyi (`auto` dark və `sepia` `on-*`), OKLCH→sRGB ekvivalentliyi, bütün 5 temada 37 WCAG 2.2 AA (`>= 4.5:1`) kontrast yoxlaması | 4/4 KEÇDİ |
| `tests/accessibility-animations.test.mjs` | 3 test | Bütün 6 docs səhifəsində tək `<h1>`, `<header>`, `<main id="main">`, `<footer>`, skip link, `img[alt]`, `button[type]`, `<svg>` etiketləməsi; 107 keyframe-də layout/reflow xassələrinin yoxluğu; fotosensitiv animasiyalarda `2s` qorunması; RTL güzgüləmə və reduced-motion; gzip büdcələri | 3/3 KEÇDİ |
| `tests/build-unit.test.mjs` | 3 test | `minify()` vahid testləri (sətirlər, `calc()`, descendant selector, şərh/nöqtəli vergül silinməsi); `generate.mjs` (`BREAKPOINTS`, `SPACES`, `extractKeyframeNames`, `generateAnimationUtilities`, `generateUtilities`); ardıcıl iki build-in bit-bə-bit SHA-256 bərabərliyi və müvəqqəti qovluq qalmaması | 3/3 KEÇDİ |

**Cəmi:** **51/51 audit yoxlaması** + **32/32 `node:test` nəticəsi (25 əsas test + 7 subtest)** — **100% UĞURLU (`0` uğursuz, `0` skipped)**.

---

## 2. Mühit Məhdudiyyəti və İcra Edilməyən Testlər

- **Brauzer E2E / Visual Regression / Live Axe-Core:** Bu sıfır-asılılıqlı Node.js konteynerində Chromium/Playwright binary və `@axe-core/playwright` paketi mövcud deyil. Bu səbəbdən real viewport renderi (`320px`–`1920px`), brauzer hesablanmış stilləri və klaviatura fokus keçidləri canlı brauzer mühitində icra edilməyib.
- Bütün deterministik statik, təhlükəsizlik, kontrast, build təkrarlanabilirliyi və CSS struktur yoxlamaları `npm run lint` və `npm run check --prefix INJECSIA_CSSFW` vasitəsilə tam icra olunub.
