# PERFORMANCE_REPORT.md — Mərhələ 5–6: Performans, Paket Büdcələri və Animasiya Mühərriki Auditi

**Tarix:** 2026-12-13  
**Layihə:** `!NJECS!A` (`injecsia`) v1.3.7 `"Delta"` build `3117`

---

## 1. Paket Ölçüləri və Büdcə Müqayisəsi

| Paket | Raw (KB) | Minified (KB) | Gzip (KB) | Büdcə (Gzip) | Status |
|---|---|---|---|---|---|
| `injecsia.css` (tam) | 260.8 KB | 218.1 KB | 29.3 KB | ≤ 50.0 KB | KEÇDİ (58.6% istifadə) |
| `injecsia.core.css` | 55.4 KB | 43.3 KB | 8.1 KB | ≤ 15.0 KB | KEÇDİ (54.0% istifadə) |
| `injecsia.core + utilities` | — | — | 25.5 KB | ≤ 30.0 KB | KEÇDİ (85.0% istifadə) |
| `injecsia.utilities.css` | 142.7 KB | — | 17.9 KB | — | Məlumat |
| `injecsia.animations.css` | 59.5 KB | — | 6.2 KB | — | Məlumat |
| `injecsia.tokens.css` | 10.3 KB | — | 2.3 KB | — | Məlumat |
| `injecsia.reset.css` | 2.6 KB | — | 0.8 KB | — | Məlumat |

*Qeyd:* Mərhələ 2–3 token düzəlişlərindən sonra tam gzip ölçüsü `29.3 KB` olaraq dəyişməz qalıb.

---

## 2. CSS Arxitektura və Selektor Optimizasiyası Təhlili

- **Cascade Layer İyerarxiyası:** 11 lay (`injecsia.reset` → `injecsia.themes`) tam ardıcıldır.
- **Sıfır Spesifiklikli Reset:** `01-reset/_index.css` daxilində `button`, `a`, `input` kimi elementlər `:where()` daxilindədir — element və komponent stillərini üstələmir.
- **Konservativ Sinif Paylanması:** `07-layout/_index.css` (`.inj-grid`) və `tools/generate.mjs` (`.inj-grid{display:grid}`) arasındakı qismən təkrarlanma məqsədli saxlanılıb, çünki `injecsia.utilities.css` paketi `07-layout`-u daxil etmir və müstəqil `.inj-grid` utility-si təmin etməlidir.

---

## 3. Animasiya Mühərriki Auditi (107 Keyframe)

- **Ümumi Keyframe sayı:** 107 (104 `.inj-anim-*` helper sinfi + 3 `.inj-scroll-*` scroll-driven sinfi).
- **Layout Reflow Təhlükəsizliyi:** **0/107** keyframe layout/reflow yaradan xassələri (`width`, `height`, `top`, `left`, `margin`, `padding`, `font-size`) animasiya etmir (testlə təsdiqlənib).
- **Compositor İstifadəsi:**
  - **99/107 (92.5%)** yalnız `transform`, `opacity`, `filter` (GPU compositor) xassələrini istifadə edir.
  - **8/107** xüsusi vizual effektlər üçün paint xassələri istifadə edir (`inj-shimmer`, `inj-text-gradient-move` → `background-position`; `inj-highlight` → `background-color`; `inj-underline-grow` → `background-size`; `inj-border-pulse`, `inj-ring-pulse` → `box-shadow`; `inj-text-glow` → `text-shadow`; `inj-unfold` → sabit `transform-origin`).
- **Fotosensitivlik Mühafizəsi (WCAG 2.3.1):** `flash`, `blink`, `flicker` sinifləri standart `var(--inj-dur-slow)` yerinə təhlükəsiz `2s` müddətə (`var(--inj-anim-duration, 2s)`) bağlanıb.
- **Reduced Motion & RTL:** `prefers-reduced-motion: reduce` bütün `.inj-anim-*`, `.inj-scroll-*`, `.inj-skeleton` və `.inj-transition*` siniflərini `!important` ilə dayandırır; 8 üfüqi giriş/çıxış animasiyası `[dir="rtl"]` üçün güzgülənib.
