# Testlər

!NJECS!A-də testlər üç qatda aparılır.

## 1. Avtomatik (bu repoda işləyir)

```bash
npm run check
```

Bu, aşağıdakıları ardıcıl işlədir:

| Mərhələ | Nə yoxlanır |
|---------|-------------|
| `tools/build.mjs` | bütün `dist/` faylları (atomik staging), `107` keyframe, minify, deterministik `stats.json` |
| `tools/audit.mjs` | 51 keyfiyyət qapısı: gzip büdcələri, 11 layer sırası, docs bütövlüyü, coverage |
| `tests/smoke.test.mjs` | CSS balansı, token istinadları, animasiya helper-ləri, link-lər (13 test) |
| `tests/security.test.mjs` | `serve.mjs` traversal/symlink/HTTP metod/header və docs XSS/CSP yoxlaması (9 test/subtest) |
| `tests/tokens-themes.test.mjs` | 188/199 token tamlığı, 5 tema bərabərliyi, OKLCH→sRGB, WCAG 2.2 AA kontrastı (4 test) |
| `tests/accessibility-animations.test.mjs` | tək `<h1>`, landmark-lar, 107 keyframe reflow/RTL/reduced-motion/2s təhlükəsizlik, büdcələr (3 test) |
| `tests/build-unit.test.mjs` | `minify()` və `generate.mjs` vahid testləri + bit-bə-bit SHA-256 build təkrarlanabilirliyi (3 test) |

`node:test` istifadə olunur — əlavə asılılıq yoxdur.

## 2. Brauzer matrisi (CI üçün tövsiyə)

Playwright + axe-core ilə aşağıdaki matrisi əlavə etmək tövsiyə olunur:

```bash
npm i -D @playwright/test @axe-core/playwright
npx playwright install chromium firefox webkit
npx playwright test
```

Planlaşdırılan yoxlamalar:

- [ ] `docs/index.html` — desktop 1440×1000 və mobil 390×844 screenshot
- [ ] `docs/elements.html` — bütün elementlərin görünüşü
- [ ] `docs/animations.html` — 104 kartın yüklənməsi
- [ ] hər səhifədə axe-core → 0 critical/serious
- [ ] tema matrisi: light / dark / hc / sepia / auto
- [ ] RTL: `dir="rtl"` ilə eyni səhifələr
- [ ] `prefers-reduced-motion: reduce` emulyasiyası
- [ ] `forced-colors: active` emulyasiyası
- [ ] print preview (A4)

## 3. Manual yoxlama siyahısı

Hər release-dən əvvəl:

- [ ] Yalnız klaviatura ilə bütün interaktiv elementlərə çatmaq mümkündür
- [ ] Fokus halqası hər yerdə görünür (`Tab` ilə yoxla)
- [ ] `Esc` dialog və popover-i bağlayır
- [ ] Tab panelləri `←` / `→` ilə dəyişir
- [ ] Form xətaları mətnlə bildirilir (yalnız rəng deyil)
- [ ] 200% zoom-da layout pozulmur
- [ ] Mobil 320px enində üfüqi scroll yoxdur
- [ ] RTL-də oxlar, border-lər və spacing düzgün güzgülənir
- [ ] Çapda naviqasiya/aside gizlədilir, link URL-ləri görünür
- [ ] `prefers-reduced-motion` aktiv olduqda heç bir animasiya işləmir
- [ ] Yüksək kontrast rejimində bütün mətn oxunur
- [ ] Ekran oxuyucusu (NVDA/VoiceOver) ilə əsas axın keçilir

## Fayl quruluşu (gələcək)

```
tests/
├── smoke.test.mjs          # bu gün işləyir
├── visual/                 # Playwright screenshot baseline
├── accessibility/          # axe-core ssenariləri
└── cross-browser/          # Chromium / Firefox / WebKit matrisi
```

Yeni brauzer testi əlavə edərkən `tests/` altında ayrı qovluq yaradın və
`package.json`-da ayrı script təyin edin ki, `npm test` yalnız sürətli
smoke testlərini işlətsin.
