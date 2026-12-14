import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFile(path.join(ROOT, rel), 'utf8');

const DOCS_PAGES = [
  'index.html',
  'elements.html',
  'attributes.html',
  'animations.html',
  'utilities.html',
  'themes.html',
];

const LAYOUT_PROPERTIES = new Set([
  'width',
  'height',
  'min-width',
  'max-width',
  'min-height',
  'max-height',
  'top',
  'right',
  'bottom',
  'left',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'font-size',
]);

test('all docs pages enforce single <h1>, semantic landmarks, and accessible media/controls', async () => {
  for (const page of DOCS_PAGES) {
    const html = await read(`docs/${page}`);
    const h1Matches = [...html.matchAll(/<h1\b[^>]*>/g)];
    assert.equal(h1Matches.length, 1, `${page}: expected exactly 1 <h1>, found ${h1Matches.length}`);
    assert.ok(html.includes('<header'), `${page}: missing <header>`);
    assert.ok(html.includes('<main id="main">'), `${page}: missing <main id="main">`);
    assert.ok(html.includes('<footer'), `${page}: missing <footer>`);
    assert.ok(html.includes('inj-skip-link'), `${page}: missing skip link`);

    const imgsWithoutAlt = [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)];
    assert.equal(imgsWithoutAlt.length, 0, `${page}: <img> missing alt attribute`);

    const buttonsWithoutType = [...html.matchAll(/<button\b(?![^>]*\btype=)[^>]*>/g)];
    assert.equal(buttonsWithoutType.length, 0, `${page}: <button> missing explicit type attribute`);

    const svgsWithoutLabel = [
      ...html.matchAll(
        /<svg\b(?![^>]*aria-hidden="true")(?![^>]*aria-label=)(?![^>]*role="img")[^>]*>/g
      ),
    ];
    assert.equal(svgsWithoutLabel.length, 0, `${page}: <svg> missing aria-hidden or accessible label`);
  }
});

test('keyframes avoid layout-thrashing properties and honor photosensitive & reduced-motion safety', async () => {
  const kfCss = await read('src/06-animations/_keyframes.css');
  const rmCss = await read('src/06-animations/_reduced-motion.css');
  const fullCss = await read('dist/injecsia.css');

  const keyframes = [...kfCss.matchAll(/@keyframes\s+(inj-[a-z0-9-]+)\s*\{([\s\S]*?\n\s*\})/g)];
  assert.ok(keyframes.length >= 107, `Expected >= 107 keyframes, found ${keyframes.length}`);

  for (const [, name, body] of keyframes) {
    for (const propMatch of body.matchAll(/([a-z-]+)\s*:/g)) {
      const prop = propMatch[1];
      assert.ok(
        !LAYOUT_PROPERTIES.has(prop),
        `Keyframe ${name} animates layout property "${prop}" which causes reflow`
      );
    }
  }

  for (const safeName of ['flash', 'blink', 'flicker']) {
    const pattern = new RegExp(`\\.inj-anim-${safeName}\\s*\\{[^}]*var\\(--inj-anim-duration,\\s*2s\\)`);
    assert.match(fullCss, pattern, `.inj-anim-${safeName} must default to safe 2s duration`);
  }

  for (const rtlRule of [
    '[dir="rtl"] .inj-anim-fade-in-left',
    '[dir="rtl"] .inj-anim-fade-in-right',
    '[dir="rtl"] .inj-anim-fade-out-left',
    '[dir="rtl"] .inj-anim-fade-out-right',
    '[dir="rtl"] .inj-anim-slide-in-left',
    '[dir="rtl"] .inj-anim-slide-in-right',
    '[dir="rtl"] .inj-anim-slide-out-left',
    '[dir="rtl"] .inj-anim-slide-out-right',
  ]) {
    assert.ok(rmCss.includes(rtlRule), `Missing RTL animation mirror: ${rtlRule}`);
  }

  assert.ok(rmCss.includes('prefers-reduced-motion: reduce'), 'Missing reduced-motion block');
  assert.ok(rmCss.includes('[class*="inj-anim-"]'), 'Reduced motion must disable .inj-anim-*');
  assert.ok(rmCss.includes('[class*="inj-scroll-"]'), 'Reduced motion must disable .inj-scroll-*');
});

test('bundle sizes stay strictly within documented gzip performance budgets', async () => {
  const stats = JSON.parse(await read('dist/stats.json'));
  const core = stats.files.find((f) => f.name === 'injecsia.core.css');
  const full = stats.files.find((f) => f.name === 'injecsia.css');

  assert.ok(core && core.gzip <= stats.budgets.coreGzip, 'core bundle exceeds 15 KB gzip budget');
  assert.ok(full && full.gzip <= stats.budgets.fullGzip, 'full bundle exceeds 50 KB gzip budget');
  assert.ok(
    stats.corePlusUtilitiesGzip <= stats.budgets.coreUtilitiesGzip,
    'core + utilities exceeds 30 KB gzip budget'
  );
});
