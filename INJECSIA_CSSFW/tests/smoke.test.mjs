import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const DOCS = path.join(ROOT, 'docs');

const read = (rel) => readFile(path.join(ROOT, rel), 'utf8');

const LAYERS = [
  'injecsia.reset',
  'injecsia.tokens',
  'injecsia.base',
  'injecsia.elements',
  'injecsia.attributes',
  'injecsia.states',
  'injecsia.layout',
  'injecsia.components',
  'injecsia.animations',
  'injecsia.utilities',
  'injecsia.themes',
];

/** Removes strings and comments, then verifies bracket balance. */
function assertBalanced(css, label) {
  let quote = null;
  const stack = [];
  const pairs = { '}': '{', ')': '(', ']': '[' };

  for (let i = 0; i < css.length; i++) {
    const ch = css[i];

    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }

    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      assert.notEqual(end, -1, `${label}: unterminated comment`);
      i = end + 1;
      continue;
    }

    if (ch === '{' || ch === '(' || ch === '[') stack.push(ch);
    if (ch === '}' || ch === ')' || ch === ']') {
      assert.equal(stack.pop(), pairs[ch], `${label}: unbalanced ${ch} at ${i}`);
    }
  }

  assert.equal(quote, null, `${label}: unterminated string`);
  assert.deepEqual(stack, [], `${label}: unclosed brackets`);
}

test('dist bundles exist', async () => {
  const files = [
    'injecsia.css',
    'injecsia.min.css',
    'injecsia.core.css',
    'injecsia.core.min.css',
    'injecsia.tokens.css',
    'injecsia.reset.css',
    'injecsia.utilities.css',
    'injecsia.animations.css',
    'injecsia.layers.css',
    'stats.json',
  ];

  for (const file of files) {
    await access(path.join(DIST, file));
  }
});

test('bundles are structurally balanced', async () => {
  for (const file of ['injecsia.css', 'injecsia.min.css', 'injecsia.core.css', 'injecsia.animations.css']) {
    const css = await read(`dist/${file}`);
    assertBalanced(css, file);
  }
});

test('cascade layer order matches the specification', async () => {
  const css = await read('dist/injecsia.css');
  const match = css.match(/@layer\s+([^;]+);/);
  assert.ok(match, 'layer statement is missing');
  const names = match[1].split(',').map((name) => name.trim());
  assert.deepEqual(names, LAYERS);
});

test('100+ keyframes and matching helpers', async () => {
  const stats = JSON.parse(await read('dist/stats.json'));
  assert.ok(stats.keyframes >= 100, `expected 100+, found ${stats.keyframes}`);

  const css = await read('dist/injecsia.css');
  for (const name of stats.animations) {
    if (name.startsWith('scroll-')) continue;
    assert.ok(
      css.includes(`.inj-anim-${name} {`) || css.includes(`.inj-anim-${name}{`),
      `missing helper .inj-anim-${name}`
    );
  }
});

test('minified bundle is smaller and keeps calc spacing', async () => {
  const raw = await read('dist/injecsia.css');
  const min = await read('dist/injecsia.min.css');
  assert.ok(min.length < raw.length * 0.95, 'minifier did not reduce the bundle');
  assert.ok(!min.includes('calc(100%-'), 'minifier broke calc() whitespace');
});

test('all used custom properties are defined', async () => {
  const css = await read('dist/injecsia.css');
  const defined = new Set();
  const definition = /(--inj-[a-z0-9-_]+)\s*:/gi;
  let match;
  while ((match = definition.exec(css))) defined.add(match[1]);

  const missing = new Set();
  const usage = /var\(\s*(--inj-[a-z0-9-_]+)\s*([^)]*)\)/gi;
  while ((match = usage.exec(css))) {
    const name = match[1];
    const hasFallback = match[2].trim().startsWith(',');
    if (!defined.has(name) && !hasFallback) missing.add(name);
  }

  assert.deepEqual([...missing], [], `undefined tokens: ${[...missing].join(', ')}`);
});

test('accessibility and output guarantees are present', async () => {
  const css = await read('dist/injecsia.css');

  for (const needle of [
    'prefers-reduced-motion: reduce',
    ':focus-visible',
    'forced-colors: active',
    'prefers-contrast: more',
    '@media print',
    '[dir="rtl"]',
    '.inj-sr-only',
    '--inj-target-size: 2.75rem',
    '@container',
  ]) {
    assert.ok(css.includes(needle), `missing ${needle}`);
  }

  assert.ok(!css.includes('@import'), 'dist must be self-contained');
});

test('docs pages are complete and linked assets exist', async () => {
  const pages = [
    'index.html',
    'elements.html',
    'attributes.html',
    'animations.html',
    'utilities.html',
    'themes.html',
  ];

  for (const page of pages) {
    const html = await readFile(path.join(DOCS, page), 'utf8');
    assert.ok(html.includes('<html lang="az"'), `${page}: missing lang`);
    assert.ok(html.includes('id="main"'), `${page}: missing main landmark`);
    assert.ok(html.includes('inj-skip-link'), `${page}: missing skip link`);
    assert.ok(html.includes('../dist/injecsia.css'), `${page}: missing framework stylesheet`);

    const links = html.matchAll(
      /<(?:a|link|script|img|source|video|audio|iframe|embed|object)\b[^>]*\b(?:href|src)="([^"]+)"/g
    );
    for (const [, link] of links) {
      if (
        link.startsWith('#') ||
        link.startsWith('/') ||
        link.startsWith('http://') ||
        link.startsWith('https://') ||
        link.startsWith('mailto:') ||
        link.startsWith('data:') ||
        link.startsWith('javascript:')
      ) {
        continue;
      }
      const clean = link.split('?')[0].split('#')[0];
      const target = path.resolve(DOCS, clean);
      await access(target).catch(() => {
        assert.fail(`${page}: broken local link ${link}`);
      });
    }
  }
});

test('brand, author and version are consistent', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.name, 'injecsia');
  assert.equal(pkg.version, '1.3.7');
  assert.equal(pkg.author, 'INFECSIA');

  const css = await read('dist/injecsia.css');
  assert.ok(
    css.startsWith('/*! !NJECS!A v1.3.7 "Delta" build 3117'),
    'bundle banner does not carry the expected identity'
  );

  const stats = JSON.parse(await read('dist/stats.json'));
  assert.equal(stats.displayName, '!NJECS!A');
  assert.equal(stats.author, 'INFECSIA');
  assert.equal(stats.build, '3117');
  assert.equal(stats.codename, 'Delta');

  for (const page of [
    'index.html',
    'elements.html',
    'attributes.html',
    'animations.html',
    'utilities.html',
    'themes.html',
  ]) {
    const html = await readFile(path.join(DOCS, page), 'utf8');
    assert.ok(html.includes('!NJECS!A'), `${page}: brand missing`);
    assert.ok(html.includes('!NFECS!A'), `${page}: author missing`);
    assert.ok(
      /<title>[^<]*!NJECS!A/.test(html),
      `${page}: title does not carry the project brand`
    );
    assert.ok(
      !/<title>[^<]*!NFECS!A/.test(html),
      `${page}: title uses the author instead of the project brand`
    );
    assert.ok(
      html.includes('<meta name="author" content="!NFECS!A"'),
      `${page}: author meta missing`
    );
    assert.ok(html.includes('v1.3.7'), `${page}: version missing`);
  }
});

test('no legacy UNICSS prefixes survive', async () => {
  const css = await read('dist/injecsia.css');
  assert.ok(!css.includes('--u-'), 'legacy custom property prefix found');
  assert.ok(!/\.u-[a-z]/.test(css), 'legacy class prefix found');

  for (const file of ['package.json', 'README.md', 'tools/build.mjs', 'docs/index.html']) {
    const text = await read(file);
    assert.ok(!/unicss/i.test(text), `${file}: legacy name found`);
  }
});

test('reset cannot outrank element defaults', async () => {
  const reset = await read('src/01-reset/_index.css');

  for (const selector of [':where(button)', ':where(a)', ':where(input, button, textarea, select)']) {
    assert.ok(reset.includes(selector), `reset lost ${selector}`);
  }

  assert.ok(!/^\s*button\s*\{/m.test(reset), 'reset still has a bare button selector');
  assert.ok(!/^\s*a\s*\{/m.test(reset), 'reset still has a bare anchor selector');
});

test('responsive surface is complete', async () => {
  const css = await read('dist/injecsia.css');

  for (const width of [640, 768, 1024, 1280, 1536]) {
    assert.ok(css.includes(`min-width:${width}px`), `missing breakpoint ${width}`);
  }

  for (const needle of [
    '@media (pointer: coarse)',
    '@container',
    '.inj-md-text-lg',
    '.inj-md-flex',
    '.inj-2xl-grid-cols-3',
    '.inj-min-h-screen',
    '.inj-max-w-prose',
    '.inj-size-4',
    '.inj-lg-order-2',
  ]) {
    assert.ok(css.includes(needle), `missing responsive utility ${needle}`);
  }
});

test('every inj- class used in docs exists in the bundle', async () => {
  const css = await read('dist/injecsia.css');
  const used = new Set();

  for (const page of [
    'index.html',
    'elements.html',
    'attributes.html',
    'animations.html',
    'utilities.html',
    'themes.html',
  ]) {
    const html = await readFile(path.join(DOCS, page), 'utf8');
    for (const match of html.matchAll(/class="([^"]+)"/g)) {
      for (const token of match[1].split(/\s+/)) {
        if (token.startsWith('inj-')) used.add(token);
      }
    }
  }

  const missing = [...used].filter((token) => {
    const pattern = new RegExp(`\\.${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`);
    return !pattern.test(css);
  });

  assert.deepEqual(missing, [], `missing classes: ${missing.join(', ')}`);
});
