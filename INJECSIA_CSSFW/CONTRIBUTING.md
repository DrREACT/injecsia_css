# Töhfə vermək

!NJECS!A layihəsinə töhfə vermək istədiyiniz üçün təşəkkürlər. Bu layihə kiçik və
asılılıqsızdır — başlamaq üçün `npm install` lazım deyil.

## Tələblər

- Node.js ≥ 18
- Müasir brauzer (Chrome/Edge, Firefox, Safari)
- İstəyə bağlı: `npx serve` və ya hər hansı statik server

## Quraşdırma

```bash
git clone <repo>
cd injecsia
npm run build     # dist/ və docs/assets/animations.generated.js
npm run dev       # http://localhost:3000/docs/
npm test          # node:test smoke testləri
npm run audit     # ölçü büdcələri və struktur yoxlamaları
npm run check     # build + audit + bütün test dəstləri
```

Build sıfır asılılıqla işləyir: `tools/build.mjs` faylları birləşdirir,
`tools/generate.mjs` isə spacing/responsive/animasiya utility-lərini yaradır.
`node_modules` yoxdur.

## Layihə quruluşu

```
src/00-tokens      → design token-lər (yalnız custom property-lər)
src/01-reset       → brauzer default-larının təmizlənməsi
src/02-base        → tipografiya, link, siyahı, cədvəl
src/03-elements    → HTML elementlərinin görünüşü
src/04-attributes  → atribut-driven state
src/05-states      → pseudo-class-lar
src/06-animations  → keyframe + motion utility
src/07-layout      → container, stack, grid primitivləri
src/08-utilities   → statik utility-lər
src/09-themes      → tema token remap-ləri
src/10-responsive  → çap, orientation, container query
src/11-components  → opsional komponentlər
```

Hər fayl öz `@layer injecsia.*` bloku ilə əhatə olunub. Yeni fayl əlavə edirsinizsə,
`tools/build.mjs`-dəki `PARTS` massivinə və `src/injecsia.css`-ə də yazın.

## Qaydalar

### CSS

- Yalnız `--inj-` tokenlərindən istifadə edin; hard-coded rəng/ölçü yazmayın.
- Layout üçün məntiqi xassələr (`margin-inline`, `padding-block`,
  `inset-inline-start`) istifadə edin — RTL avtomatik işləsin.
- Spesifikliyi aşağı saxlayın: `:where()` və `:is()`-dən istifadə edin.
- Hər yeni xüsusiyyət üçün `@supports` fallback düşünün.
- Animasiyalar yalnız `transform`, `opacity`, `filter` xassələrini animasiya etsin.
- `!important` yalnız accessibility/reset qaydalarında (məsələn `.inj-sr-only`) olsun.
- Yeni utility əlavə etməzdən əvvəl semantik default kifayət etdiyini yoxlayın.

### Accessibility

- Yeni komponent klaviatura ilə tam işləməlidir.
- Fokus halqası silinməməlidir; `:focus-visible` istifadə edin.
- Rəng təkbaşına məna daşımamalıdır.
- Minimum hədəf ölçüsü 44×44px (`--inj-target-size`).
- `prefers-reduced-motion`, `prefers-contrast` və `forced-colors` yoxlanmalıdır.
- Hər PR-də əl ilə klaviatura və ekran oxuyucusu testi qeyd edin.

### Commit mesajları

```
feat(tokens): əlavə `--inj-color-brand` tokeni
fix(forms): select oxunun RTL mövqeyi
docs(readme): animasiya bölməsi
test(smoke): token istinadı yoxlaması
```

## PR yoxlama siyahısı

- [ ] `npm run check` keçir
- [ ] `dist/` yenidən build olunub
- [ ] Yeni class/token sənədləşdirilib (`docs/` və ya README)
- [ ] RTL-də yoxlanılıb
- [ ] Klaviatura ilə yoxlanılıb
- [ ] `prefers-reduced-motion` yoxlanılıb
- [ ] Fayl ölçüsü büdcəsi pozulmayıb (`npm run audit`)

## Lisenziya

Töhfələriniz MIT lisenziyası altında yayımlanır.
