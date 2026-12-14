import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFile(path.join(ROOT, rel), 'utf8');

function extractVars(block) {
  const vars = new Map();
  for (const match of block.matchAll(/(--inj-[a-z0-9-_]+)\s*:\s*([^;]+);/gi)) {
    vars.set(match[1], match[2].trim());
  }
  return vars;
}

function parseHexToLinear(hex) {
  const clean = hex.replace('#', '');
  assert.match(clean, /^[0-9a-f]{6}$/i, `Invalid 6-digit hex color: ${hex}`);
  return [0, 2, 4]
    .map((offset) => parseInt(clean.slice(offset, offset + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
}

function oklchToHex(oklchValue) {
  const m = oklchValue.match(/^oklch\(\s*([0-9.]+)%\s+([0-9.]+)\s+([0-9.]+)\s*\)$/i);
  assert.ok(m, `Expected oklch(L% C H), got: ${oklchValue}`);
  const L = Number(m[1]) / 100;
  const C = Number(m[2]);
  const h = (Number(m[3]) * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const mVal = m_ ** 3;
  const s = s_ ** 3;

  const rLin = +4.0767416621 * l - 3.3077115913 * mVal + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * mVal - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * mVal + 1.707614701 * s;

  const toByte = (lin) => {
    const clamped = Math.max(0, Math.min(1, lin));
    const gamma = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, gamma)) * 255)
      .toString(16)
      .padStart(2, '0');
  };

  return `#${toByte(rLin)}${toByte(gLin)}${toByte(bLin)}`;
}

function relativeLuminance(hex) {
  const [r, g, b] = parseHexToLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const CONTRAST_PAIRS = [
  ['--inj-color-fg', '--inj-color-bg'],
  ['--inj-color-fg', '--inj-color-bg-subtle'],
  ['--inj-color-fg', '--inj-color-bg-muted'],
  ['--inj-color-fg-muted', '--inj-color-bg'],
  ['--inj-color-fg-muted', '--inj-color-bg-subtle'],
  ['--inj-color-fg-muted', '--inj-color-bg-muted'],
  ['--inj-color-fg-subtle', '--inj-color-bg'],
  ['--inj-color-fg-subtle', '--inj-color-bg-subtle'],
  ['--inj-color-fg-subtle', '--inj-color-bg-muted'],
  ['--inj-color-link', '--inj-color-bg'],
  ['--inj-color-link-hover', '--inj-color-bg'],
  ['--inj-color-visited', '--inj-color-bg'],
  ['--inj-color-on-primary', '--inj-color-primary'],
  ['--inj-color-on-primary', '--inj-color-primary-hover'],
  ['--inj-color-on-primary', '--inj-color-primary-active'],
  ['--inj-color-on-secondary', '--inj-color-secondary'],
  ['--inj-color-on-secondary', '--inj-color-secondary-hover'],
  ['--inj-color-on-success', '--inj-color-success'],
  ['--inj-color-on-warning', '--inj-color-warning'],
  ['--inj-color-on-danger', '--inj-color-danger'],
  ['--inj-color-on-info', '--inj-color-info'],
  ['--inj-color-selection-fg', '--inj-color-selection-bg'],
  ['--inj-color-fg', '--inj-color-primary-soft'],
  ['--inj-color-fg', '--inj-color-success-soft'],
  ['--inj-color-fg', '--inj-color-warning-soft'],
  ['--inj-color-fg', '--inj-color-danger-soft'],
  ['--inj-color-fg', '--inj-color-info-soft'],
  ['--inj-color-primary', '--inj-color-primary-soft'],
  ['--inj-color-success', '--inj-color-success-soft'],
  ['--inj-color-warning', '--inj-color-warning-soft'],
  ['--inj-color-danger', '--inj-color-danger-soft'],
  ['--inj-color-info', '--inj-color-info-soft'],
  ['--inj-color-primary', '--inj-color-bg'],
  ['--inj-color-success', '--inj-color-bg'],
  ['--inj-color-warning', '--inj-color-bg'],
  ['--inj-color-danger', '--inj-color-bg'],
  ['--inj-color-info', '--inj-color-bg'],
];

test('design token layer exposes complete baseline and progressive enhancements', async () => {
  const tokensCss = await read('src/00-tokens/_index.css');
  const fullCss = await read('dist/injecsia.css');
  const baseBlock = tokensCss.match(/:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\s*\}/)?.[1];
  assert.ok(baseBlock, 'Missing :root, [data-theme="light"] token block');

  const vars = extractVars(baseBlock);
  const fullVars = extractVars(fullCss);
  assert.ok(vars.size >= 188, `Expected >= 188 global design tokens, found ${vars.size}`);
  assert.ok(fullVars.size >= 199, `Expected >= 199 total --inj-* properties in bundle, found ${fullVars.size}`);
  assert.ok(tokensCss.includes('@supports (height: 100svh)'), 'Missing 100svh @supports upgrade');
  assert.ok(tokensCss.includes('@supports (color: oklch(0 0 0))'), 'Missing oklch @supports upgrade');
});

test('all standalone CSS bundles resolve every var(--inj-*) usage', async () => {
  for (const bundle of [
    'dist/injecsia.css',
    'dist/injecsia.core.css',
    'dist/injecsia.utilities.css',
    'dist/injecsia.animations.css',
  ]) {
    const css = await read(bundle);
    const defined = new Set();
    for (const match of css.matchAll(/(--inj-[a-z0-9-_]+)\s*:/gi)) {
      defined.add(match[1]);
    }
    const missing = new Set();
    for (const match of css.matchAll(/var\(\s*(--inj-[a-z0-9-_]+)\s*([^)]*)\)/gi)) {
      if (!defined.has(match[1]) && !match[2].trim().startsWith(',')) {
        missing.add(match[1]);
      }
    }
    assert.deepEqual([...missing], [], `${bundle}: undefined tokens ${[...missing].join(', ')}`);
  }
});

test('all 5 themes have semantic color parity (including auto dark and sepia on-* tokens)', async () => {
  const tokensCss = await read('src/00-tokens/_index.css');
  const themesCss = await read('src/09-themes/_index.css');

  const lightVars = extractVars(
    tokensCss.match(/:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\s*\}/)[1]
  );
  const lightColorKeys = [...lightVars.keys()].filter(
    (k) => k.startsWith('--inj-color-') && k !== '--inj-color-overlay'
  );

  const themeBlocks = {
    dark: extractVars(themesCss.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\n\s*\}/)[1]),
    auto: extractVars(themesCss.match(/:root:not\(\[data-theme\]\)\s*\{([\s\S]*?)\n\s*\}/)[1]),
    hc: extractVars(themesCss.match(/\[data-theme="hc"\]\s*\{([\s\S]*?)\n\s*\}/)[1]),
    sepia: extractVars(themesCss.match(/\[data-theme="sepia"\]\s*\{([\s\S]*?)\n\s*\}/)[1]),
  };

  for (const [themeName, vars] of Object.entries(themeBlocks)) {
    const missing = lightColorKeys.filter((key) => !vars.has(key));
    assert.deepEqual(missing, [], `${themeName} theme missing color tokens: ${missing.join(', ')}`);
  }

  assert.deepEqual(
    [...themeBlocks.dark.keys()].sort(),
    [...themeBlocks.auto.keys()].sort(),
    'dark and auto (prefers-color-scheme: dark) themes must define identical tokens'
  );
  for (const key of themeBlocks.dark.keys()) {
    assert.equal(
      themeBlocks.auto.get(key),
      themeBlocks.dark.get(key),
      `auto dark mismatch for ${key}`
    );
  }
});

test('all 5 themes and OKLCH light palette pass WCAG 2.2 AA (>= 4.5:1) contrast checks', async () => {
  const tokensCss = await read('src/00-tokens/_index.css');
  const themesCss = await read('src/09-themes/_index.css');

  const lightVars = extractVars(
    tokensCss.match(/:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\s*\}/)[1]
  );
  const oklchBlock = tokensCss.match(
    /@supports\s*\(color:\s*oklch\(0 0 0\)\)\s*\{[\s\S]*?:root,\s*\[data-theme="light"\]\s*\{([\s\S]*?)\n\s*\}\s*\}/
  )?.[1];
  assert.ok(oklchBlock, 'Missing OKLCH light token block');

  const lightOklchVars = new Map(lightVars);
  for (const [key, val] of extractVars(oklchBlock)) {
    if (val.startsWith('oklch(')) {
      lightOklchVars.set(key, oklchToHex(val));
    }
  }

  const themes = {
    light: lightVars,
    'light-oklch': lightOklchVars,
    dark: new Map([
      ...lightVars,
      ...extractVars(themesCss.match(/\[data-theme="dark"\]\s*\{([\s\S]*?)\n\s*\}/)[1]),
    ]),
    auto: new Map([
      ...lightVars,
      ...extractVars(themesCss.match(/:root:not\(\[data-theme\]\)\s*\{([\s\S]*?)\n\s*\}/)[1]),
    ]),
    hc: new Map([
      ...lightVars,
      ...extractVars(themesCss.match(/\[data-theme="hc"\]\s*\{([\s\S]*?)\n\s*\}/)[1]),
    ]),
    sepia: new Map([
      ...lightVars,
      ...extractVars(themesCss.match(/\[data-theme="sepia"\]\s*\{([\s\S]*?)\n\s*\}/)[1]),
    ]),
  };

  for (const [themeName, vars] of Object.entries(themes)) {
    for (const [fgKey, bgKey] of CONTRAST_PAIRS) {
      const fg = vars.get(fgKey);
      const bg = vars.get(bgKey);
      assert.ok(fg && bg, `${themeName}: missing ${fgKey} or ${bgKey}`);
      if (!fg.startsWith('#') || !bg.startsWith('#')) continue;
      const ratio = contrastRatio(fg, bg);
      assert.ok(
        ratio >= 4.5,
        `${themeName}: ${fgKey}(${fg}) on ${bgKey}(${bg}) contrast is ${ratio.toFixed(2)}:1 (< 4.5:1)`
      );
    }
  }
});
