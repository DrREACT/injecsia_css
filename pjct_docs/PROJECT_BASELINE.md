# PROJECT_BASELINE.md — Mərhələ 0: Tam İnventarizasiya və İlkin Baza

**Tarix:** 2026-12-13  
**Layihə:** `!NJECS!A` (`injecsia`) v1.3.7 `"Delta"` build `3117` (MIT)  
**Baza Mənbə:** `DrREACT/INJECSIA_CSSFW` + AI Studio kök adapteri (`/package.json`)

---

## 1. Faktiki Repository İnventarizasiyası

### 1.1 Qovluq və Fayl Strukturu

| Yol | Təyinat |
|-----|---------|
| `/package.json` | AI Studio kök workspace adapteri (`dev`, `start`, `build`, `test`, `lint` → `node INJECSIA_CSSFW/...`) |
| `/LICENSE`, `/README.md` | Kök lisenziya və qısa başlıq |
| `/pjct_docs/` | Mühəndislik sənədləri (`README.md`, `PROJECT_PASSPORT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `STATUS.md`, `CHANGELOG.md`, `VERIFICATION.md`, `PROJECT_BASELINE.md`) |
| `/INJECSIA_CSSFW/package.json` | Paket manifesti (`name: "injecsia"`, `version: "1.3.7"`, `author: "INFECSIA"`, `type: "module"`, 0 dependency) |
| `/INJECSIA_CSSFW/src/injecsia.css` | Native CSS giriş nöqtəsi (`@layer` sırası + 14 `@import`) |
| `/INJECSIA_CSSFW/src/00-tokens/_index.css` | 199 `--inj-*` dizayn tokeni (HEX + `@supports (color: oklch(0 0 0))` OKLCH yüksəlişi, `100svh` dəstəyi) |
| `/INJECSIA_CSSFW/src/01-reset/_index.css` | `:where()` əsaslı sıfır spesifiklikli reset, `prefers-reduced-motion` |
| `/INJECSIA_CSSFW/src/02-base/_index.css` | Tipografiya, linklər, siyahılar, sitatlar, kod blokları, cədvəllər, media, scrollbars |
| `/INJECSIA_CSSFW/src/03-elements/_index.css` | Semantik bloklar, formalar, `select`, `checkbox/radio`, `range`, `file`, `color`, düymələr, `progress/meter`, `details`, `dialog`, media |
| `/INJECSIA_CSSFW/src/04-attributes/_index.css` | `[hidden]`, `[inert]`, `[disabled]`, `[aria-*]`, `[contenteditable]`, `[draggable]`, `[popover]`, `[dir="rtl"]` |
| `/INJECSIA_CSSFW/src/05-states/_index.css` | `:focus-visible`, `:target`, `:user-invalid`, `:out-of-range`, `:autofill`, `:has()`, `dialog:modal` |
| `/INJECSIA_CSSFW/src/06-animations/_keyframes.css` | 107 `@keyframes inj-*` animasiyası |
| `/INJECSIA_CSSFW/src/06-animations/_utilities.css` | Transition, duration, delay, easing, iteration/direction/fill, `.inj-skeleton`, `.inj-scroll-*` |
| `/INJECSIA_CSSFW/src/06-animations/_reduced-motion.css` | RTL animasiya güzgüləməsi + `prefers-reduced-motion: reduce` söndürməsi |
| `/INJECSIA_CSSFW/src/07-layout/_index.css` | `.inj-container*`, `.inj-prose`, `.inj-flow`, `.inj-stack`, `.inj-cluster`, `.inj-row`, `.inj-sidebar`, `.inj-switcher`, `.inj-cover*`, `.inj-grid`, `.inj-center*`, `.inj-frame`, `.inj-reel`, `.inj-with-icon`, `.inj-form-inline`, `.inj-cq`, `.inj-page` |
| `/INJECSIA_CSSFW/src/08-utilities/_index.css` | Statik utility-lər (a11y `.inj-sr-only`/`.inj-skip-link`, tipografiya, rəng, sərhəd, kölgə, ring, opacity, pozisiya, z-index, overflow, cursor, object/aspect, visibility, transform, float) |
| `/INJECSIA_CSSFW/src/09-themes/_index.css` | 5 tema (`light`, `dark`, `auto` via `prefers-color-scheme`, `hc`, `sepia`), `prefers-contrast: more`, `forced-colors: active`, `prefers-reduced-transparency` |
| `/INJECSIA_CSSFW/src/10-responsive/_index.css` | `@media print`, `.inj-print-only`, orientasiya, input capability, `.inj-cq-xs`, reduced transparency |
| `/INJECSIA_CSSFW/src/11-components/_index.css` | Opsional komponentlər (button variant/size, card, alert, badge, avatar, breadcrumb, pagination, tabs, accordion, modal, tooltip, field, table variant, nav) |
| `/INJECSIA_CSSFW/tools/build.mjs` | CSS birləşdirici, konservativ minifier, gzip hesablayıcı, `dist/stats.json` və `docs/assets/animations.generated.js` generatoru |
| `/INJECSIA_CSSFW/tools/generate.mjs` | Kombinator utility generatoru (spacing, gap, display, flex, grid, width/height/min/max, size, order, 5 breakpoint, animasiya helper-ləri) |
| `/INJECSIA_CSSFW/tools/audit.mjs` | 51 statik keyfiyyət və büdcə yoxlaması |
| `/INJECSIA_CSSFW/tools/serve.mjs` | Sıfır asılılıqlı Node.js statik HTTP serveri (`0.0.0.0:3000`, `/docs/` yönləndirməsi) |
| `/INJECSIA_CSSFW/dist/*` | 14 fayl: `injecsia(.min).css`, `injecsia.core(.min).css`, `injecsia.tokens(.min).css`, `injecsia.reset(.min).css`, `injecsia.utilities(.min).css`, `injecsia.animations(.min).css`, `injecsia.layers.css`, `stats.json` |
| `/INJECSIA_CSSFW/docs/*` | 6 HTML səhifəsi (`index`, `elements`, `attributes`, `animations`, `utilities`, `themes`) + `assets/` (`demo.css`, `demo.js`, `animations.generated.js`, `favicon.svg`, `sample.svg`) |
| `/INJECSIA_CSSFW/tests/` | `README.md` və `smoke.test.mjs` (13 `node:test` yoxlaması) |

### 1.2 İlkin Metrikalar (`dist/stats.json` və `npm run lint`)

- **Cascade layer sayı:** 11 (`reset` → `tokens` → `base` → `elements` → `attributes` → `states` → `layout` → `components` → `animations` → `utilities` → `themes`)
- **Design token sayı:** 199 (`--inj-*`)
- **Keyframe sayı:** 107 (104 `.inj-anim-*` + 3 `.inj-scroll-*`)
- **Sinif sayı:** 2,989 unikal `.inj-*` sinfi
- **Paket ölçüləri:**
  - `injecsia.core.css`: 55.3 KB raw / 8.1 KB gzip (büdcə ≤ 15 KB)
  - `injecsia.utilities.css`: 142.7 KB raw / 17.9 KB gzip
  - `injecsia.animations.css`: 59.5 KB raw / 6.2 KB gzip
  - `injecsia.css` (tam): 260.6 KB raw / 29.3 KB gzip (minified: 217.9 KB, büdcə ≤ 50 KB)
  - `core + utilities`: 25.5 KB gzip (büdcə ≤ 30 KB)
- **Mövcud yoxlamalar:** Audit 51/51 PASS, Smoke tests 13/13 PASS.

---

## 2. Tapılmış Uyğunsuzluqlar və Problemlər

### 2.1 Təhlükəsizlik (Prioritet: KRİTİK / YÜKSƏK)
1. **Path Traversal Sərhəd Boşluğu (`INJECSIA_CSSFW/tools/serve.mjs:46`):**
   - `file.startsWith(ROOT)` yoxlamasında sondakı `path.sep` yoxdur (`ROOT + path.sep`). Əgər `ROOT`-la eyni prefiksi paylaşan qonşu qovluq/fayl olarsa (`/app/applet/INJECSIA_CSSFW-secret`), yoxlama keçə bilər.
   - `realpath()` yoxlaması yoxdur: `ROOT` daxilində xarici fayla işarə edən symlink varsa, `stat(file)` və `readFile(file)` onu izləyərək `ROOT`-dan kənar faylları oxuya bilər.
2. **HTTP Metod və Sorğu Doğrulaması (`serve.mjs`):**
   - Yalnız `GET`/`HEAD` metodları əvəzinə `POST`, `PUT`, `DELETE` və s. sorğulara da `200 OK` ilə fayl qaytarılır. `HEAD` sorğusunda cavab gövdəsi (body) kəsilmir.
   - `decodeURIComponent(url.pathname)` xətası (`URIError`, məs. `/%E0%A4%A`) `400 Bad Request` əvəzinə `404` qaytarır.
   - Null byte (`\0`) və backslash (`\`) normalizasiyası ayrıca yoxlanılmır; `X-Content-Type-Options: nosniff` kimi müdafiə başlıqları yoxdur (qeyd: AI Studio iframe uyğunluğu üçün `X-Frame-Options: DENY` qoyulmamalıdır).
3. **Inline `<script>` İstifadəsi (`docs/elements.html:742`, `docs/attributes.html:450`):**
   - `docs/elements.html` (DemoCard custom element + canvas) və `docs/attributes.html` (`toggle-hidden`) səhifələrində inline `<script>` blokları var; bu, sərt CSP (`script-src 'self'`) tətbiqinə mane olur.
4. **GitHub Actions / `SECURITY.md` Çatışmazlığı:**
   - `.github/workflows/` mövcud deyil (avtomatlaşdırılmış CI/CD yoxdur). `SECURITY.md` yoxdur.

### 2.2 Build, Metadata və Konfiqurasiya Uyğunsuzluqları (Prioritet: ORTA)
1. **Versiya və Metadata Təkrarlanması:**
   - `VERSION = '1.3.7'`, `BUILD = '3117'`, `CODENAME = 'Delta'`, `BRAND = '!NJECS!A'` `tools/build.mjs` daxilində hardcode edilib, `package.json`-dan oxunmur.
2. **Repository URL Uyğunsuzluğu (`INJECSIA_CSSFW/package.json:57-64`, `CHANGELOG.md:113-114`):**
   - `package.json` `repository.url`, `homepage` və `bugs.url` sahələri `https://github.com/injecsia/injecsia` göstərir, faktiki repozitoriya isə `https://github.com/DrREACT/INJECSIA_CSSFW`-dir.
3. **Qeyri-atomik və Qeyri-deterministik Build (`tools/build.mjs`):**
   - `dist/` faylları birbaşa yerində yazılır; build prosesi ortada kəsilərsə köhnə işlək `dist/` paketləri yarımçıq/korlanmış vəziyyətdə qala bilər.
   - `stats.json` daxilində `generatedAt: new Date().toISOString()` olduğu üçün ardıcıl eyni mənbə build-ləri bit-bə-bit eyni `stats.json` vermir.
4. **`package.json` `exports` Tamlığı:**
   - `dist/` daxilində `.min.css` variantları (`injecsia.core.min.css`, `injecsia.tokens.min.css`, `injecsia.reset.min.css`, `injecsia.utilities.min.css`, `injecsia.animations.min.css`) mövcuddur, lakin `exports` yalnız `./min` və qeyri-minified sub-path-ları açır.
5. **Sənədlərdə Port Uyğunsuzluğu:**
   - `INJECSIA_CSSFW/README.md` (sətir 444, 479) və `INJECSIA_CSSFW/CONTRIBUTING.md` (sətir 18) hələ də `4173` portunu göstərir (AI Studio `serve.mjs` artıq `3000` istifadə edir).

### 2.3 CSS Arxitekturası, Tema və A11y Müşahidələri (Prioritet: ORTA / AŞAĞI)
1. **Auto Tema Token Çatışmazlığı (`src/09-themes/_index.css:81-155`):**
   - `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { ... } }` blokunda `--inj-color-secondary-hover` təyin edilməyib (`[data-theme="dark"]` blokunda `#cbd5e1` var; auto dark-da isə light `#334155` qalır).
2. **Aşağı Kontrast Riski (`light` tema):**
   - `--inj-color-fg-subtle` (`#64748b`) `--inj-color-bg-muted` (`#f1f5f9`) üzərində **4.34:1** kontrast verir (WCAG AA normal mətn üçün `4.5:1` həddindən aşağıdır; `bg` üzərində `4.76:1`, `bg-subtle` üzərində `4.55:1`).
3. **Təkrarlanan / Üst-üstə Düşən Sinif Tərifləri:**
   - `.inj-grid` həm `src/07-layout/_index.css` (`display: grid; gap: ...`), həm də `tools/generate.mjs` (`display: grid`) tərəfindən yaradılır.
   - `.inj-backdrop-blur`, `.inj-print-only`, `.inj-skip-link`, `.inj-skeleton` kimi siniflər media query / progressive bloklarda 2-3 dəfə təkrarlanır (məqsədlidir, lakin birləşdirmə imkanı var).
4. **`docs/index.html` və `docs/elements.html` Semantic Başlıq:**
   - `docs/index.html` və `docs/elements.html` daxilində 2 ədəd `<h1>` elementi var (biri hero/səhifə başlığı, digəri tipografiya nümunəsi içində).
5. **Animasiyalarda Compositor Qeydləri (`src/06-animations/_keyframes.css`):**
   - 107 keyframe-dən 99-u yalnız `transform`/`opacity`/`filter` istifadə edir; 8-i (`inj-unfold` `transform-origin`, `inj-shimmer`/`inj-text-gradient-move` `background-position`, `inj-highlight` `background-color`, `inj-underline-grow` `background-size`, `inj-border-pulse`/`inj-ring-pulse` `box-shadow`, `inj-text-glow` `text-shadow`) paint xassələrini animasiya edir (API qorunmalı, `will-change`/sənəd qeydi və ya `reduced-motion` davranışı yoxlanmalıdır).
6. **Brauzer & Playwright + axe-core Test Çatışmazlığı:**
   - `tests/README.md`-də planlaşdırılan Playwright + axe-core brauzer, responsive (320px–1920px), tema və RTL testləri hələ avtomatlaşdırılmayıb.

---

## 3. Dəyişdirilməməli Public API Elementləri (Qorunma Siyahısı)

1. **Paket Identifikasiyası:** `injecsia`, versiya `1.3.7`, `"Delta"`, build `3117`, müəllif `INFECSIA` / `!NFECS!A`, brend `!NJECS!A`.
2. **11 Cascade Layer Sırası:** `injecsia.reset`, `injecsia.tokens`, `injecsia.base`, `injecsia.elements`, `injecsia.attributes`, `injecsia.states`, `injecsia.layout`, `injecsia.components`, `injecsia.animations`, `injecsia.utilities`, `injecsia.themes`.
3. **Bütün 199 `--inj-*` Design Token Adları.**
4. **Bütün 2,989 `.inj-*` Utility, Layout və Component Sinif Adları.**
5. **Bütün 107 `inj-*` Keyframe və `.inj-anim-*` / `.inj-scroll-*` Sinif Adları.**
6. **5 Tema Mexanizmi:** `data-theme="light|dark|hc|sepia"` və atributsuz OS `prefers-color-scheme`.
7. **Mövcud `package.json` `exports` Yolları** (geriyə uyğunluq üçün mövcud yollar silinə bilməz).
8. **51 Audit Yoxlaması və 13 Smoke Test Şərti** (zəiflədilə və ya silinə bilməz).
