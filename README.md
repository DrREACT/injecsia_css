# INJECSIA_CSSFW

`!NJECS!A` (`injecsia`) — semantik HTML, atribut-əsaslı state idarəetməsi, `11` CSS Cascade Layer, `107` animasiya, `2,989` utility/komponent sinfi və `5` dizayn teması üzərində qurulmuş sıfır asılılıqlı universal CSS framework (`v1.3.7 "Delta"`, build `3117`, MIT).

## Əsas Qovluqlar

- `INJECSIA_CSSFW/` — CSS mənbələri (`src/`), build/audit/server alətləri (`tools/`), hazır paketlər (`dist/`), canlı sənədlər (`docs/`) və avtomatik testlər (`tests/`).
- `pjct_docs/` — Layihənin mühəndislik sənədləri, inventarizasiya, təhlükəsizlik, əlçatanlıq, performans, test və yekun audit hesabatları.

## Kök Skriptlər

```bash
npm run dev           # Statik sənəd serveri (0.0.0.0:3000 → /docs/)
npm run build         # dist/ paketlərinin və animations.generated.js build-i
npm run lint          # 51 audit yoxlaması + bütün node:test dəstləri
npm run test          # Smoke testlər
npm run test:security # Server və XSS/CSP təhlükəsizlik testləri
npm run test:tokens   # Token bərabərliyi və WCAG 2.2 AA kontrast testləri
npm run test:a11y     # Landmark, animasiya və büdcə testləri
npm run test:build    # Minifier, generator və təkrarlanabilirlik testləri
```

Ətraflı sənədləşdirmə üçün [`INJECSIA_CSSFW/README.md`](INJECSIA_CSSFW/README.md) və [`pjct_docs/MASTER_AUDIT.md`](pjct_docs/MASTER_AUDIT.md) fayllarına baxın.
