# Təhlükəsizlik Siyasəti (`!NJECS!A` / `INJECSIA`)

## Dəstəklənən Versiyalar

| Versiya | Dəstək |
|---------|--------|
| `1.3.x` | Aktiv |

## Təhlükəsizlik Dizaynı

- **CSS Framework (`src/`, `dist/`):** Sıfır JavaScript və sıfır runtime asılılıqla işləyir.
- **Sənəd/Demo UI (`docs/`):**
  - Bütün səhifələrdə xarici inline `<script>` blokları və inline event handler-lər yoxdur (`script-src 'self'` CSP uyğunluğu).
  - `docs/assets/demo.js` DOM manipulyasiyası üçün yalnız `textContent`, `createElement` və `dataset` istifadə edir (`innerHTML`, `eval`, `document.write` istifadə olunmur).
- **Statik Server (`tools/serve.mjs`):**
  - Yalnız `GET` və `HEAD` metodlarına icazə verilir (`405 Method Not Allowed`).
  - `path.resolve`, `path.relative` (`ROOT + path.sep` sərhədi) və `fs.realpath` ilə directory traversal və symlink qaçışları bloklanır.
  - Gizli fayl/qovluqlar (`.`), backslash/null-byte və malformed URL-lər rədd edilir.
  - Directory listing bağlıdır; xəta cavablarında daxili fayl sistemi yolları gizlədilir.

## Boşluq Bildirişi

Təhlükəsizlik problemi aşkar etdikdə ictimai issue açmaq əvəzinə repozitoriya sahibi ilə birbaşa əlaqə saxlayın və təkrarlama addımlarını təqdim edin.
