# DECISIONS.md — Kritik Texniki Qərarlar

## Qərar 1: Kök `/package.json` yaradılması və `INJECSIA_CSSFW/` strukturunun qorunması
- **Səbəb:** İdxal edilmiş repozitoriyada bütün layihə `INJECSIA_CSSFW/` altqovluğunda yerləşir, kökdə isə `package.json` yox idi. AI Studio mühiti komandaları kök kataloqda (`/app/applet`) icra edir.
- **Seçim əsası:** `INJECSIA_CSSFW/` strukturunu toxunulmaz saxlamaq (`KRİTİK TƏLİMAT KİTABI` Bölmə 7) və `INJECSIA_CSSFW/package.json` testlərini qorumaq üçün kökdə yüngül `/package.json` əlavə edildi.

## Qərar 2: Kök skriptlərdə `npm run --prefix` əvəzinə birbaşa `node` çağırışı
- **Səbəb:** `lint_applet` icrası zamanı platforma daxili `bun` runner-in `npm run <script> --prefix ...` sintaksisini düzgün ötürmədiyi (`error: Script not found "check"`) faktiki müşahidə olundu.
- **Seçim əsası:** Skriptlərdə birbaşa `node INJECSIA_CSSFW/tools/*.mjs` və `node --test INJECSIA_CSSFW/tests/*.test.mjs` istifadə etmək həm `npm`, həm `bun` altında deterministik işləyir.

## Qərar 3: `INJECSIA_CSSFW/tools/serve.mjs` təhlükəsizlik və port konfiqurasiyası
- **Səbəb:** Orijinal `serve.mjs` `127.0.0.1:4173` dinləyirdi, `startsWith(ROOT)` prefiks toqquşmasına açıq idi və symlink/HTTP metod yoxlamaları yox idi.
- **Seçim əsası:** Default port `3000`, host `0.0.0.0`, `realpath()` + `path.relative()` sərhəd yoxlaması, `GET`/`HEAD` məhdudiyyəti, `400`/`403`/`404`/`405` cavabları, HTML CSP (`script-src 'self'`) və `nosniff` tətbiq olundu. AI Studio iframe preview pozulmasın deyə `X-Frame-Options` əlavə edilmədi.

## Qərar 4: Light tema `--inj-color-fg-subtle` kontrast düzəlişi (`#64748b` → `#5b687a`)
- **Səbəb:** `#64748b` rəngi `--inj-color-bg-muted` (`#f1f5f9`) üzərində `4.34:1` kontrast verərək WCAG 2.2 AA (`4.5:1`) həddindən aşağı düşürdü.
- **Seçim əsası:** HEX (`#5b687a`) və OKLCH (`oklch(51.3% 0.033 256.6)`) ekvivalentləri dəqiq uyğunlaşdırılaraq `5.17:1` kontrast əldə edildi, token adı və API tam qorundu.

## Qərar 5: Deterministik `stats.json` timestamp-ı və atomik staging
- **Səbəb:** `new Date().toISOString()` hər build-də fərqli `stats.json` çıxarırdı və birbaşa `dist/` yazışı yarıda kəsilmə riski yaradırdı.
- **Seçim əsası:** `build.mjs` artıq `.dist-staging-*` daxilində atomik build edir və `SOURCE_DATE_EPOCH` (yoxdursa mənbə fayllarının `max(mtimeMs)` dəyəri) əsasında deterministik ISO timestamp + SHA-256 digest yazır.
