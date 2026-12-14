# DECISIONS.md — Kritik Texniki Qərarlar

## Qərar 1: Kök `/package.json` yaradılması və `INJECSIA_CSSFW/` strukturunun qorunması
- **Səbəb:** İdxal edilmiş repozitoriyada bütün layihə `INJECSIA_CSSFW/` altqovluğunda yerləşir, kökdə isə `package.json` yox idi. AI Studio mühiti komandaları kök kataloqda (`/app/applet`) icra edir.
- **Alternativ:** Bütün faylları kökə köçürmək.
- **Seçim əsası:** `INJECSIA_CSSFW/` strukturunu toxunulmaz saxlamaq (`KRİTİK TƏLİMAT KİTABI` Bölmə 7: "Fayl və qovluqları səbəbsiz köçürmə") və `INJECSIA_CSSFW/package.json` testlərini qorumaq üçün kökdə yüngül `/package.json` əlavə edildi.

## Qərar 2: Kök skriptlərdə `npm run --prefix` əvəzinə birbaşa `node` çağırışı
- **Səbəb:** `lint_applet` icrası zamanı platforma daxili `bun` runner-in `npm run <script> --prefix ...` sintaksisini düzgün ötürmədiyi (`error: Script not found "check"`) faktiki müşahidə olundu.
- **Seçim əsası:** Skriptlərdə birbaşa `node INJECSIA_CSSFW/tools/*.mjs` və `node --test INJECSIA_CSSFW/tests/smoke.test.mjs` istifadə etmək həm `npm`, həm `bun` altında deterministik işləyir.

## Qərar 3: `INJECSIA_CSSFW/tools/serve.mjs` host və port konfiqurasiyası
- **Səbəb:** Orijinal `serve.mjs` `127.0.0.1:4173` ünvanında dinləyirdi. AI Studio konteyneri yalnız `0.0.0.0:3000` portunu proksiləyir.
- **Dəyişiklik:** Default port `Number(process.env.PORT || 3000)`, host `process.env.HOST || '0.0.0.0'` edildi (`--port` CLI arqumenti yenə dəstəklənir), `/docs` ünvanı `/docs/`-a yönləndirildi və `SIGINT`/`SIGTERM` siqnalları üçün təmiz bağlanma əlavə olundu.
