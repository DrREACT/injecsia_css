# ARCHITECTURE.md — Arxitektura və Real Fayl Strukturu

## Real Qovluq Quruluşu

```text
/
├── package.json                 # Kök workspace entrypoint (dev/start/build/test/lint)
├── LICENSE
├── README.md
├── pjct_docs/                   # Məcburi mühəndislik sənədləşdirməsi
└── INJECSIA_CSSFW/              # Əsas framework paketi
    ├── package.json             # Paket manifesti ("injecsia", v1.3.7, 0 asılılıq)
    ├── src/                     # Mənbə CSS qatları (00-tokens ... 11-components)
    ├── dist/                    # Yığılmış CSS paketləri və stats.json
    ├── docs/                    # Azərbaycan dilində interaktiv sənəd/demo saytı
    │   ├── index.html, elements.html, attributes.html, animations.html, utilities.html, themes.html
    │   └── assets/ (demo.css, demo.js, animations.generated.js, favicon.svg, sample.svg)
    ├── tools/
    │   ├── build.mjs            # CSS bundler, minifier və stats generator
    │   ├── generate.mjs         # Combinatorial utility & animation class generator
    │   ├── audit.mjs            # Büdcə, a11y və struktur audit skripti (51 yoxlama)
    │   └── serve.mjs            # Sıfır asılılıqlı HTTP statik server (0.0.0.0:3000)
    └── tests/
        └── smoke.test.mjs       # Node test runner ilə 13 smoke test
```

## Modul Məsuliyyətləri

- **CSS Pipeline (`src/` → `tools/build.mjs` → `dist/`):** 11 cascade layer (`injecsia.reset` → `injecsia.themes`) tərtib olunur, minify edilir və `dist/stats.json` yaradılır.
- **Statik Server (`INJECSIA_CSSFW/tools/serve.mjs`):** `INJECSIA_CSSFW/` kökünü təhlükəsiz path-traversal yoxlaması (`file.startsWith(ROOT)`) ilə təqdim edir; `/` və `/docs` sorğularını `/docs/` ünvanına yönləndirir.
- **Kök Adapter (`/package.json`):** AI Studio mühiti əmrləri kökdə (`npm`/`bun`) icra etdiyi üçün komandaları birbaşa `node INJECSIA_CSSFW/...` prosesinə ötürür.
