/**
 * INJECSIA — utility generator
 * ---------------------------------------------------------------------------
 * The static part of the framework lives in src/ as hand-written CSS. The
 * combinatorial part (spacing scales, responsive variants, animation helpers)
 * is generated here so that the source stays small and the published CSS stays
 * complete.
 *
 * Everything emitted by this file is wrapped in the `injecsia.utilities` layer
 * and uses only design tokens (`var(--inj-...)`), so re-theming never requires a
 * rebuild.
 */

export const BREAKPOINTS = [
  ['sm', 640],
  ['md', 768],
  ['lg', 1024],
  ['xl', 1280],
  ['2xl', 1536],
];

export const SPACES = [
  ['0', '0'],
  ['px', '1px'],
  ['0_5', '0.125rem'],
  ['1', '0.25rem'],
  ['1_5', '0.375rem'],
  ['2', '0.5rem'],
  ['2_5', '0.625rem'],
  ['3', '0.75rem'],
  ['3_5', '0.875rem'],
  ['4', '1rem'],
  ['5', '1.25rem'],
  ['6', '1.5rem'],
  ['7', '1.75rem'],
  ['8', '2rem'],
  ['9', '2.25rem'],
  ['10', '2.5rem'],
  ['11', '2.75rem'],
  ['12', '3rem'],
  ['14', '3.5rem'],
  ['16', '4rem'],
  ['20', '5rem'],
  ['24', '6rem'],
  ['28', '7rem'],
  ['32', '8rem'],
  ['36', '9rem'],
  ['40', '10rem'],
  ['44', '11rem'],
  ['48', '12rem'],
  ['52', '13rem'],
  ['56', '14rem'],
  ['60', '15rem'],
  ['64', '16rem'],
  ['72', '18rem'],
  ['80', '20rem'],
  ['96', '24rem'],
];

/** Responsive spacing is intentionally a curated subset to keep the full build lean. */
const RESPONSIVE_SPACES = new Set(['0', '1', '2', '3', '4', '6', '8', '12', '16']);
const GAP_SPACES = new Set(['0', '1', '2', '3', '4', '6', '8', '12', '16']);

const SPACING_PROPS = [
  ['m', 'margin'],
  ['mx', 'margin-inline'],
  ['my', 'margin-block'],
  ['mt', 'margin-block-start'],
  ['mb', 'margin-block-end'],
  ['ms', 'margin-inline-start'],
  ['me', 'margin-inline-end'],
  ['ml', 'margin-left'],
  ['mr', 'margin-right'],
  ['p', 'padding'],
  ['px', 'padding-inline'],
  ['py', 'padding-block'],
  ['pt', 'padding-block-start'],
  ['pb', 'padding-block-end'],
  ['ps', 'padding-inline-start'],
  ['pe', 'padding-inline-end'],
  ['pl', 'padding-left'],
  ['pr', 'padding-right'],
];

const DISPLAY = [
  ['block', 'display:block'],
  ['inline-block', 'display:inline-block'],
  ['inline', 'display:inline'],
  ['flex', 'display:flex'],
  ['inline-flex', 'display:inline-flex'],
  ['grid', 'display:grid'],
  ['inline-grid', 'display:inline-grid'],
  ['contents', 'display:contents'],
  ['flow-root', 'display:flow-root'],
  ['table', 'display:table'],
  ['table-cell', 'display:table-cell'],
  ['hidden', 'display:none'],
];

const FLEX_DIRECTION = [
  ['flex-row', 'flex-direction:row'],
  ['flex-row-reverse', 'flex-direction:row-reverse'],
  ['flex-col', 'flex-direction:column'],
  ['flex-col-reverse', 'flex-direction:column-reverse'],
];

const FLEX_WRAP = [
  ['flex-wrap', 'flex-wrap:wrap'],
  ['flex-nowrap', 'flex-wrap:nowrap'],
  ['flex-wrap-reverse', 'flex-wrap:wrap-reverse'],
];

const ITEMS = [
  ['items-start', 'align-items:flex-start'],
  ['items-center', 'align-items:center'],
  ['items-end', 'align-items:flex-end'],
  ['items-stretch', 'align-items:stretch'],
  ['items-baseline', 'align-items:baseline'],
];

const JUSTIFY = [
  ['justify-start', 'justify-content:flex-start'],
  ['justify-center', 'justify-content:center'],
  ['justify-end', 'justify-content:flex-end'],
  ['justify-between', 'justify-content:space-between'],
  ['justify-around', 'justify-content:space-around'],
  ['justify-evenly', 'justify-content:space-evenly'],
];

const SELF = [
  ['self-auto', 'align-self:auto'],
  ['self-start', 'align-self:flex-start'],
  ['self-center', 'align-self:center'],
  ['self-end', 'align-self:flex-end'],
  ['self-stretch', 'align-self:stretch'],
];

const TEXT_ALIGN = [
  ['text-start', 'text-align:start'],
  ['text-center', 'text-align:center'],
  ['text-end', 'text-align:end'],
  ['text-justify', 'text-align:justify'],
  ['text-left', 'text-align:left'],
  ['text-right', 'text-align:right'],
];

const WIDTHS = [
  ['w-0', 'width:0'],
  ['w-25', 'width:25%'],
  ['w-33', 'width:33.333333%'],
  ['w-50', 'width:50%'],
  ['w-66', 'width:66.666667%'],
  ['w-75', 'width:75%'],
  ['w-100', 'width:100%'],
  ['w-full', 'width:100%'],
  ['w-auto', 'width:auto'],
  ['w-screen', 'width:100vw;max-width:100%'],
  ['w-svw', 'width:100vw;width:100svw;max-width:100%'],
  ['w-dvw', 'width:100vw;width:100dvw;max-width:100%'],
  ['w-min', 'width:min-content'],
  ['w-max', 'width:max-content'],
  ['w-fit', 'width:fit-content'],
];

const HEIGHTS = [
  ['h-0', 'height:0'],
  ['h-25', 'height:25%'],
  ['h-50', 'height:50%'],
  ['h-75', 'height:75%'],
  ['h-100', 'height:100%'],
  ['h-full', 'height:100%'],
  ['h-auto', 'height:auto'],
  ['h-screen', 'height:100vh;height:100dvh'],
  ['h-svh', 'height:100vh;height:100svh'],
  ['h-dvh', 'height:100vh;height:100dvh'],
  ['h-min', 'height:min-content'],
  ['h-max', 'height:max-content'],
  ['h-fit', 'height:fit-content'],
];

const MIN_WIDTHS = [
  ['min-w-0', 'min-width:0'],
  ['min-w-full', 'min-width:100%'],
  ['min-w-min', 'min-width:min-content'],
  ['min-w-max', 'min-width:max-content'],
  ['min-w-fit', 'min-width:fit-content'],
];

const MAX_WIDTHS = [
  ['max-w-none', 'max-width:none'],
  ['max-w-0', 'max-width:0'],
  ['max-w-xs', 'max-width:20rem'],
  ['max-w-sm', 'max-width:24rem'],
  ['max-w-md', 'max-width:28rem'],
  ['max-w-lg', 'max-width:32rem'],
  ['max-w-xl', 'max-width:36rem'],
  ['max-w-2xl', 'max-width:42rem'],
  ['max-w-3xl', 'max-width:48rem'],
  ['max-w-4xl', 'max-width:56rem'],
  ['max-w-5xl', 'max-width:64rem'],
  ['max-w-6xl', 'max-width:72rem'],
  ['max-w-7xl', 'max-width:80rem'],
  ['max-w-full', 'max-width:100%'],
  ['max-w-prose', 'max-width:var(--inj-measure,65ch)'],
  ['max-w-screen', 'max-width:100vw'],
  ['max-w-screen-sm', 'max-width:640px'],
  ['max-w-screen-md', 'max-width:768px'],
  ['max-w-screen-lg', 'max-width:1024px'],
  ['max-w-screen-xl', 'max-width:1280px'],
  ['max-w-screen-2xl', 'max-width:1536px'],
  ['max-w-min', 'max-width:min-content'],
  ['max-w-max', 'max-width:max-content'],
  ['max-w-fit', 'max-width:fit-content'],
];

const MIN_HEIGHTS = [
  ['min-h-0', 'min-height:0'],
  ['min-h-full', 'min-height:100%'],
  ['min-h-screen', 'min-height:100vh;min-height:100svh'],
  ['min-h-svh', 'min-height:100vh;min-height:100svh'],
  ['min-h-dvh', 'min-height:100vh;min-height:100dvh'],
  ['min-h-min', 'min-height:min-content'],
  ['min-h-max', 'min-height:max-content'],
  ['min-h-fit', 'min-height:fit-content'],
];

const MAX_HEIGHTS = [
  ['max-h-none', 'max-height:none'],
  ['max-h-0', 'max-height:0'],
  ['max-h-full', 'max-height:100%'],
  ['max-h-screen', 'max-height:100vh;max-height:100dvh'],
  ['max-h-svh', 'max-height:100vh;max-height:100svh'],
  ['max-h-dvh', 'max-height:100vh;max-height:100dvh'],
  ['max-h-min', 'max-height:min-content'],
  ['max-h-max', 'max-height:max-content'],
  ['max-h-fit', 'max-height:fit-content'],
];

const TEXT_SIZES = [
  ['text-xs', 'font-size:var(--inj-fs-xs)'],
  ['text-sm', 'font-size:var(--inj-fs-sm)'],
  ['text-base', 'font-size:var(--inj-fs-base)'],
  ['text-lg', 'font-size:var(--inj-fs-lg)'],
  ['text-xl', 'font-size:var(--inj-fs-xl)'],
  ['text-2xl', 'font-size:var(--inj-fs-2xl)'],
  ['text-3xl', 'font-size:var(--inj-fs-3xl)'],
  ['text-4xl', 'font-size:var(--inj-fs-4xl)'],
  ['text-5xl', 'font-size:var(--inj-fs-5xl)'],
  ['text-6xl', 'font-size:var(--inj-fs-6xl)'],
];

const ORDERS = [
  ['order-first', 'order:-9999'],
  ['order-last', 'order:9999'],
  ['order-none', 'order:0'],
  ...Array.from({ length: 12 }, (_, index) => [`order-${index + 1}`, `order:${index + 1}`]),
];

const SIZES = [
  ['size-0', 'width:0;height:0'],
  ['size-px', 'width:1px;height:1px'],
  ['size-1', 'width:0.25rem;height:0.25rem'],
  ['size-2', 'width:0.5rem;height:0.5rem'],
  ['size-3', 'width:0.75rem;height:0.75rem'],
  ['size-4', 'width:1rem;height:1rem'],
  ['size-5', 'width:1.25rem;height:1.25rem'],
  ['size-6', 'width:1.5rem;height:1.5rem'],
  ['size-8', 'width:2rem;height:2rem'],
  ['size-10', 'width:2.5rem;height:2.5rem'],
  ['size-12', 'width:3rem;height:3rem'],
  ['size-16', 'width:4rem;height:4rem'],
  ['size-20', 'width:5rem;height:5rem'],
  ['size-24', 'width:6rem;height:6rem'],
];

function rule(selector, decls, indent = '') {
  return `${indent}${selector}{${decls}}`;
}

function classes(prefix, list, indent = '') {
  return list.map(([name, decls]) => rule(`.${prefix}${name}`, decls, indent)).join('\n');
}

function cls(base, name) {
  return `inj-${base ? `${base}-` : ''}${name}`;
}

function media(bp, min, body) {
  return `@media (min-width:${min}px){\n${body}\n}`;
}

/**
 * Builds every generated utility: spacing, gaps, display/flex/grid helpers,
 * sizing and their responsive variants.
 */
export function generateUtilities() {
  const out = [];
  out.push('/* Generated by tools/generate.mjs — do not edit by hand. */');

  // --- spacing -------------------------------------------------------------
  for (const [prop, decl] of SPACING_PROPS) {
    for (const [key] of SPACES) {
      out.push(rule(`.inj-${prop}-${key}`, `${decl}:var(--inj-space-${key})`));
    }
  }

  // --- gaps ----------------------------------------------------------------
  for (const [key] of SPACES) {
    if (!GAP_SPACES.has(key)) continue;
    out.push(rule(`.inj-gap-${key}`, `gap:var(--inj-space-${key})`));
    out.push(rule(`.inj-gap-x-${key}`, `column-gap:var(--inj-space-${key})`));
    out.push(rule(`.inj-gap-y-${key}`, `row-gap:var(--inj-space-${key})`));
  }

  // --- display -------------------------------------------------------------
  out.push(classes('inj-', DISPLAY));

  // --- flex ----------------------------------------------------------------
  out.push(classes('inj-', FLEX_DIRECTION));
  out.push(classes('inj-', FLEX_WRAP));
  out.push(classes('inj-', ITEMS));
  out.push(classes('inj-', JUSTIFY));
  out.push(classes('inj-', SELF));
  out.push('.inj-flex-1{flex:1 1 0%}');
  out.push('.inj-flex-auto{flex:1 1 auto}');
  out.push('.inj-flex-initial{flex:0 1 auto}');
  out.push('.inj-flex-none{flex:none}');
  out.push('.inj-grow{flex-grow:1}');
  out.push('.inj-grow-0{flex-grow:0}');
  out.push('.inj-shrink{flex-shrink:1}');
  out.push('.inj-shrink-0{flex-shrink:0}');

  // --- grid ----------------------------------------------------------------
  for (let i = 1; i <= 12; i++) {
    out.push(rule(`.inj-grid-cols-${i}`, `grid-template-columns:repeat(${i},minmax(0,1fr))`));
    out.push(rule(`.inj-col-span-${i}`, `grid-column:span ${i} / span ${i}`));
  }
  out.push('.inj-col-span-full{grid-column:1 / -1}');
  out.push('.inj-grid-auto{grid-template-columns:repeat(auto-fit,minmax(min(var(--inj-grid-min,16rem),100%),1fr))}');

  // --- text alignment ------------------------------------------------------
  out.push(classes('inj-', TEXT_ALIGN));

  // --- sizing --------------------------------------------------------------
  out.push(classes('inj-', WIDTHS));
  out.push(classes('inj-', HEIGHTS));
  out.push(classes('inj-', MIN_WIDTHS));
  out.push(classes('inj-', MAX_WIDTHS));
  out.push(classes('inj-', MIN_HEIGHTS));
  out.push(classes('inj-', MAX_HEIGHTS));
  out.push(classes('inj-', SIZES));
  out.push(classes('inj-', ORDERS));

  // --- responsive variants -------------------------------------------------
  for (const [bp, min] of BREAKPOINTS) {
    const body = [];

    for (const [name, decls] of DISPLAY) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of FLEX_DIRECTION) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of FLEX_WRAP) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of ITEMS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of JUSTIFY) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of SELF) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of TEXT_ALIGN) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of TEXT_SIZES) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of WIDTHS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of HEIGHTS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of MIN_WIDTHS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of MAX_WIDTHS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of MIN_HEIGHTS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of MAX_HEIGHTS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));
    for (const [name, decls] of ORDERS) body.push(rule(`.${cls(bp, name)}`, decls, '  '));

    for (let i = 1; i <= 12; i++) {
      body.push(rule(`.${cls(bp, `grid-cols-${i}`)}`, `grid-template-columns:repeat(${i},minmax(0,1fr))`, '  '));
      body.push(rule(`.${cls(bp, `col-span-${i}`)}`, `grid-column:span ${i} / span ${i}`, '  '));
    }

    for (const [prop, decl] of SPACING_PROPS) {
      for (const [key] of SPACES) {
        if (!RESPONSIVE_SPACES.has(key)) continue;
        body.push(rule(`.${cls(bp, `${prop}-${key}`)}`, `${decl}:var(--inj-space-${key})`, '  '));
      }
    }

    for (const [key] of SPACES) {
      if (!GAP_SPACES.has(key)) continue;
      body.push(rule(`.${cls(bp, `gap-${key}`)}`, `gap:var(--inj-space-${key})`, '  '));
    }

    out.push(media(bp, min, body.join('\n')));
  }

  return `@layer injecsia.utilities {\n${out.join('\n')}\n}`;
}

/**
 * Creates one `.inj-anim-<keyframe>` helper per keyframe found in the source.
 * The helper is animation-name agnostic: users can override duration, easing
 * and fill through `--inj-anim-*` custom properties.
 */
export function generateAnimationUtilities(names) {
  const out = ['/* Generated by tools/generate.mjs — do not edit by hand. */'];

  for (const name of names) {
    // Scroll-driven animations get dedicated classes with animation-timeline.
    if (name.startsWith('scroll-')) continue;

    // Photosensitive patterns (flash/blink/flicker) default to a safer rhythm;
    // users can still override --inj-anim-duration explicitly.
    const flashing = name === 'flash' || name === 'blink' || name === 'flicker';
    const duration = flashing
      ? 'var(--inj-anim-duration,2s)'
      : 'var(--inj-anim-duration,var(--inj-dur-slow))';

    out.push(
      rule(
        `.inj-anim-${name}`,
        `animation:inj-${name} ${duration} var(--inj-anim-easing,var(--inj-ease-out)) var(--inj-anim-delay,0ms) var(--inj-anim-count,1) var(--inj-anim-direction,normal) var(--inj-anim-fill,both)`
      )
    );
  }

  return `@layer injecsia.utilities {\n${out.join('\n')}\n}`;
}

/** Small helper used by the build and by docs generation. */
export function extractKeyframeNames(css) {
  const names = [];
  const re = /@keyframes\s+inj-([a-z0-9-]+)/g;
  let match;
  while ((match = re.exec(css))) {
    if (!names.includes(match[1])) names.push(match[1]);
  }
  return names;
}
