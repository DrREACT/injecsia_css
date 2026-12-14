# ACCESSIBILITY_REPORT.md — Mərhələ 4–5: Əlçatanlıq (WCAG 2.2 AA) və Responsivlik Hesabatı

**Tarix:** 2026-12-13  
**Layihə:** `!NJECS!A` (`injecsia`) v1.3.7 `"Delta"` build `3117`

---

## 1. İcra Edilmiş Düzəlişlər

1. **`light` tema kontrastının düzəldilməsi (`src/00-tokens/_index.css`):**
   - `--inj-color-fg-subtle` rəngi `#64748b`-dən `#5b687a` (və `@supports (color: oklch(0 0 0))` blokunda `oklch(51.3% 0.033 256.6)`) dəyərinə yeniləndi.
   - Bu dəyişikliklə `--inj-color-fg-subtle` rənginin `--inj-color-bg-muted` (`#f1f5f9`) üzərində kontrastı **4.34:1 → 5.17:1**, `--inj-color-bg-subtle` (`#f8fafc`) üzərində **4.55:1 → 5.42:1**, `--inj-color-bg` (`#ffffff`) üzərində **4.76:1 → 5.67:1** səviyyəsinə yüksəldi.
2. **`auto` (`prefers-color-scheme: dark`) və `sepia` tema token bərabərliyi (`src/09-themes/_index.css`):**
   - `auto` qaranlıq rejimə çatışmayan `--inj-color-secondary-hover: #cbd5e1` əlavə edildi.
   - `sepia` blokuna `--inj-color-on-success/warning/danger/info: #ffffff` dəyərləri açıq şəkildə əlavə edildi ki, qaranlıq tema içində iç-içə (`nested`) `data-theme="sepia"` konteyneri açıq düymə mətnini itirməsin.
3. **Sənədləşdirmə səhifələrində tək `<h1>` və Landmark iyerarxiyası (`docs/index.html`, `docs/elements.html`, `docs/assets/demo.css`):**
   - `docs/index.html` (tipografiya nümunəsi) və `docs/elements.html` (başlıqlar nümunəsi) daxilindəki ikinci `<h1>` elementləri vizual olaraq eyni `.demo-h1-specimen` sinifli `<p>` ilə əvəz edildi — bütün 6 sənəd səhifəsində artıq yalnız 1 ədəd əsas `<h1>` mövcuddur.
   - `docs/assets/demo.css` içində `@media (forced-colors: active)` rejimində `.demo-gradient` üçün `-webkit-text-fill-color: CanvasText;` əlavə olundu.

---

## 2. Faktiki Kontrast Matrisi (WCAG 2.2 AA — ≥ 4.5:1)

`INJECSIA_CSSFW/tests/tokens-themes.test.mjs` vasitəsilə bütün 5 tema (`light` + `light-oklch`, `dark`, `auto`, `hc`, `sepia`) üzrə 37 əsas mətn/fon cütlüyü avtomatik yoxlanılır:
- **Light:** `fg/bg` = 17.85:1, `fg-muted/bg-muted` = 6.92:1, `fg-subtle/bg-muted` = 5.17:1, `on-primary/primary` = 6.29:1, `on-warning/warning` = 5.02:1.
- **Dark & Auto:** `fg/bg` = 18.00:1, `fg-muted/bg-muted` = 9.85:1, `fg-subtle/bg-muted` = 5.71:1, `on-primary/primary` = 5.36:1, `on-warning/warning` = 8.73:1.
- **High Contrast (`hc`):** `fg/bg` = 21.00:1, `fg-muted/bg-muted` = 15.12:1, `fg-subtle/bg-muted` = 11.12:1, `on-primary/primary` = 14.88:1.
- **Sepia:** `fg/bg` = 11.93:1, `fg-muted/bg-muted` = 6.55:1, `fg-subtle/bg-muted` = 4.55:1, `on-primary/primary` = 7.31:1.

---

## 3. Avtomatlaşdırılmış Yoxlamalar vs Məhdudiyyətlər

- **İcra edildi (`tests/accessibility-animations.test.mjs` & `tests/tokens-themes.test.mjs`):**
  - Bütün 6 HTML səhifəsində tək `<h1>`, `<header>`, `<main id="main">`, `<footer>`, `.inj-skip-link`, `img[alt]`, `button[type]`, əlçatan `<svg>` etiketləməsi.
  - Bütün 5 temada 37 kontrast cütlüyü (≥ 4.5:1), `44px` (`--inj-target-size: 2.75rem`) toxunma hədəfi, `:focus-visible`, `forced-colors`, `prefers-contrast: more`, `prefers-reduced-motion: reduce`, `[dir="rtl"]` və 5 responsiv breakpoint (`640px`–`1536px`) statik yoxlamaları.
- **İcra edilmədi (Mühit məhdudiyyəti):**
  - Real Chromium/Playwright + `@axe-core/playwright` brauzer DOM/viewport render testi (320px/375px/768px/1024px/1440px/1920px `scrollWidth` və canlı tab fokus sırası) bu sıfır-asılılıqlı konteynerdə Chromium/Playwright binary olmadığı üçün icra edilməyib; CI workflow-da optional və ya ayrıca brauzer mühitində çalışdırılması tövsiyə olunur.
