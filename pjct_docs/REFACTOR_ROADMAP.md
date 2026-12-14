# REFACTOR_ROADMAP.md — Sonrakı Mühəndislik Yol Xəritəsi

**Tarix:** 2026-12-13  
**Cari Baza:** `injecsia` v1.3.7 `"Delta"` build `3117`

1. **Brauzer Matrisi (Playwright + axe-core):**
   - CI daxilində opsional brauzer job-u əlavə edərək `docs/*.html` səhifələrini `320px`, `375px`, `768px`, `1024px`, `1440px`, `1920px` ekranlarda, `light/dark/hc/sepia/auto` temalarında, `[dir="rtl"]`, `forced-colors` və `prefers-reduced-motion: reduce` rejimlərində canlı Chromium/Firefox/WebKit renderində yoxlamaq.
2. **CDN / SRI Sənədləşdirməsi (Qismən tamamlandı):**
   - `tools/build.mjs` artıq `dist/stats.json` daxilində hər əsas və minified paket üçün `sha256`/`minSha256` ilə yanaşı `sri` və `minSri` (`sha384-*`) dəyərlərini generasiya edir. Növbəti addım kimi CDN istifadə nümunələrində (`README.md` / `docs/`) hazır `integrity="sha384-..."` snippet-ləri əks etdirilə bilər.
3. **Növbəti Minor Buraxılış (Yalnız İstifadəçi İcazəsi ilə):**
   - `.github/workflows/release.yml` hazırlanıb (`workflow_dispatch`, `environment: production` təsdiqi və `secrets.NPM_TOKEN` tələbi ilə). İstifadəçi/Release Manager təsdiqi olduqda Git tag (`v1.3.8` və ya `v1.4.0`) və manual publish icra oluna bilər.
