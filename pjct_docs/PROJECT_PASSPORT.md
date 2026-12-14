# PROJECT_PASSPORT.md — Layihənin Texniki Pasportu

- **Layihə adı:** `!NJECS!A` (`injecsia`)
- **Müəllif:** `!NFECS!A`
- **Versiya:** `1.3.7` ("Delta", build `3117`)
- **Lisenziya:** MIT
- **Repozitoriya mənbəyi:** `DrREACT/INJECSIA_CSSFW`
- **Texnologiya steki:**
  - **Core:** Sıfır asılılıqlı CSS framework (`@layer` əsaslı, 11 layer, 107 keyframe animasiya, 2989 utility/komponent sinfi, dizayn token-ləri, 5 tema)
  - **Tooling:** Node.js ESM (`>=18`, cari mühitdə `v22.23.5`) — `build.mjs`, `generate.mjs`, `audit.mjs`, `serve.mjs`
  - **Testlər:** `node:test` (`INJECSIA_CSSFW/tests/smoke.test.mjs`)
  - **Sənəd və Demo UI:** Statik HTML/CSS/Vanilla JS (`INJECSIA_CSSFW/docs/`)
- **Kök İşləmə Mühiti (AI Studio):**
  - İşləmə kataloqu: `/app/applet`
  - Kök `package.json` (`injecsia-workspace`) komandaları `INJECSIA_CSSFW/` altındakı Node.js skriptlərinə yönləndirir.
  - Dev server: `node INJECSIA_CSSFW/tools/serve.mjs` — `0.0.0.0:3000` üzərində dinləyir və `/` -> `/docs/` yönləndirməsi edir.
