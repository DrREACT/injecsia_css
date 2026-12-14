# SECURITY_REPORT.md — Mərhələ 1: Təhlükəsizlik Auditi və Düzəlişlər

**Tarix:** 2026-12-13  
**Status:** İcra olundu və avtomatlaşdırılmış testlərlə təsdiqləndi (`9/9` təhlükəsizlik testi keçdi)

---

## 1. Aşkar Edilmiş Təhlükəsizlik Problemləri və Həllər

| # | Fayl | Problem | Səbəb | Görülən İş | Test Nəticəsi | Geri Qaytarılma Riski |
|---|------|---------|-------|------------|---------------|-----------------------|
| 1 | `INJECSIA_CSSFW/tools/serve.mjs` | Zəif path sərhədi və symlink yoxlaması | `file.startsWith(ROOT)` trailing `path.sep` yoxlamırdı və `realpath()` tətbiq edilmirdi | `path.resolve` + `path.relative` + `ROOT_REAL + path.sep` + `realpath()` sərhəd yoxlaması (`isWithinRoot`) əlavə edildi | PASS (raw/encoded/double-encoded traversal, symlink escape, sibling prefix testləri `403`) | Aşağı |
| 2 | `INJECSIA_CSSFW/tools/serve.mjs` | İcazəsiz HTTP metodları, `HEAD` gövdəsi, malformed URL | Metod filtrasiyası yox idi, `URIError` `404` verirdi | Yalnız `GET` və `HEAD` icazəsi (`405 Allow: GET, HEAD`), `HEAD` üçün boş gövdə, malformed URL / `\` / `\0` üçün `400`, gizli `.` seqmentləri və qovluq sorğuları üçün `403` | PASS (`POST`/`PUT`/`DELETE`/`PATCH` → `405`, malformed → `400`, directory/dotfile → `403`) | Aşağı |
| 3 | `INJECSIA_CSSFW/tools/serve.mjs` | Error cavabları və təhlükəsizlik başlıqları | Başlıqlarda `nosniff` və HTML CSP yox idi | `X-Content-Type-Options: nosniff`, `Referrer-Policy`, HTML üçün `Content-Security-Policy` (AI Studio iframe-i bloklamamaq üçün `X-Frame-Options` qoyulmadı) və sabit statik error mətnləri tətbiq edildi | PASS (daxili sistem yolu sızmır, başlıqlar təsdiqlənib) | Aşağı |
| 4 | `INJECSIA_CSSFW/docs/elements.html`, `attributes.html`, `docs/assets/demo.js` | Inline `<script>` blokları və sandbox-sız `srcdoc` iframe | `elements.html` və `attributes.html` daxilində inline `<script>` CSP `script-src 'self'` siyasətinə mane olurdu | Inline skriptlər `docs/assets/demo.js`-ə (`initHiddenToggle`, `initElementsDemos`) köçürüldü, `iframe` `sandbox=""` aldı | PASS (`0` inline script, `0` inline event handler, `0` unsafe DOM sink) | Aşağı |
| 5 | `INJECSIA_CSSFW/SECURITY.md` | Təhlükəsizlik siyasəti sənədinin olmaması | Repozitoriyada `SECURITY.md` yox idi | `SECURITY.md` yaradıldı | PASS | Sıfır |

## 2. İcra Edilmiş Təhlükəsizlik Test Ssenariləri (`INJECSIA_CSSFW/tests/security.test.mjs`)

- Normal HTML (`/` → `302 /docs/`, `/docs/index.html` → `200`, `HEAD` → `200` boş gövdə)
- CSS və JS faylları (`/dist/injecsia.css`, `/docs/assets/demo.js`, MIME + `X-Content-Type-Options: nosniff` + CSP)
- Mövcud olmayan fayl (`/docs/does-not-exist-404.html` → `404`, sistem yolu sızmır)
- Parent directory traversal (`/../README.md`, `/../../etc/passwd`, `/docs/../../README.md` → `403`)
- URL encoded traversal (`/%2e%2e/README.md`, `/%2e%2e%2f%2e%2e%2fetc/passwd` → `403`)
- Double encoded traversal (`/%252e%252e%252fREADME.md`, `/%252e%252e/%252e%252e/etc/passwd` → `403`)
- Symlink escape və qonşu prefiks toqquşması (`/escape-link.txt` → `403`, `/../site-secret/secret.txt` → `403`)
- Directory listing və gizli dotfile sorğuları (`/docs/assets`, `/src`, `/tools`, `/.git/config`, `/docs/.env` → `403`)
- İcazəsiz HTTP metodları (`POST`, `PUT`, `DELETE`, `PATCH` → `405 Allow: GET, HEAD`)
- Səhv URL formatı, null byte və backslash (`/%E0%A4%A`, `/docs/%00index.html`, `/docs/..%5cpackage.json`, `/docs/\\index.html` → `400`)
- XSS və CSP gigiyenası (bütün `docs/*.html` fayllarında `0` inline `<script>` / `on*=` atributu; `demo.js`-də `innerHTML`/`eval`/`document.write` yoxdur)

## 3. Supply-Chain və Dependency Riski
- Runtime və dev asılılıq sayı: **0** (`INJECSIA_CSSFW/package.json` və `/package.json`). Üçüncü tərəf paket yüklənməyib.
- GitHub Actions CI/CD workflow-ları Mərhələ 9-da əlavə ediləcək.
