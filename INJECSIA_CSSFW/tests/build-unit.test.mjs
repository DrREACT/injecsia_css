import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minify, build } from '../tools/build.mjs';
import {
  BREAKPOINTS,
  SPACES,
  extractKeyframeNames,
  generateAnimationUtilities,
  generateUtilities,
} from '../tools/generate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function snapshotHashes(distDir, animJsPath) {
  const entries = (await readdir(distDir)).sort();
  const hashes = {};
  for (const name of entries) {
    const buf = await readFile(path.join(distDir, name));
    hashes[name] = createHash('sha256').update(buf).digest('hex');
  }
  const animJs = await readFile(animJsPath);
  hashes['animations.generated.js'] = createHash('sha256').update(animJs).digest('hex');
  return hashes;
}

test('minify preserves strings, calc() whitespace, and descendant selectors while stripping comments', () => {
  const input = `
    /* header comment */
    .a .b {
      width: calc(100% - 2rem);
      content: "keep /* comment */ and ; } intact";
      color: var(--inj-color-fg);
    }
  `;
  const output = minify(input);
  assert.ok(!output.includes('header comment'), 'should strip CSS comments');
  assert.ok(output.includes('.a .b{'), 'should keep descendant combinator whitespace');
  assert.ok(output.includes('calc(100% - 2rem)'), 'should keep calc() subtraction whitespace');
  assert.ok(
    output.includes('"keep /* comment */ and ; } intact"'),
    'should not mutate string literals'
  );
  assert.ok(!output.includes(';}'), 'should drop trailing semicolon before closing brace');
});

test('generate.mjs produces valid keyframes extraction, safe photosensitive rules, and layer wrapper', () => {
  assert.deepEqual(
    BREAKPOINTS.map(([bp]) => bp),
    ['sm', 'md', 'lg', 'xl', '2xl']
  );
  assert.ok(SPACES.length >= 35);

  const sample = `
    @keyframes inj-fade-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes inj-flash { from { opacity: 1; } to { opacity: 0; } }
    @keyframes inj-scroll-fade { from { opacity: 0; } to { opacity: 1; } }
  `;
  const names = extractKeyframeNames(sample);
  assert.deepEqual(names, ['fade-in', 'flash', 'scroll-fade']);

  const animCss = generateAnimationUtilities(names);
  assert.ok(animCss.startsWith('@layer injecsia.utilities {'));
  assert.ok(animCss.includes('.inj-anim-fade-in{'));
  assert.ok(animCss.includes('.inj-anim-flash{animation:inj-flash var(--inj-anim-duration,2s)'));
  assert.ok(!animCss.includes('.inj-anim-scroll-fade'), 'scroll-* should not emit .inj-anim-*');

  const utilCss = generateUtilities();
  assert.ok(utilCss.startsWith('@layer injecsia.utilities {'));
  assert.ok(utilCss.includes('.inj-p-4{padding:var(--inj-space-4)}'));
  assert.ok(utilCss.includes('@media (min-width:768px)'));
});

test('build produces bit-for-bit reproducible artifacts, valid SRI hashes, and leaves no staging dirs', async () => {
  const sandbox = await mkdtemp(path.join(os.tmpdir(), 'injecsia-build-test-'));

  try {
    const distDir1 = path.join(sandbox, 'run1-dist');
    const animPath1 = path.join(sandbox, 'run1-anim.js');
    const stats1 = await build({ quiet: true, outDir: distDir1, animJsPath: animPath1 });
    const hashes1 = await snapshotHashes(distDir1, animPath1);

    const distStat = await stat(distDir1);
    assert.equal(distStat.mode & 0o777, 0o755, 'dist directory should have 0755 permissions');

    await new Promise((resolve) => setTimeout(resolve, 25));

    const distDir2 = path.join(sandbox, 'run2-dist');
    const animPath2 = path.join(sandbox, 'run2-anim.js');
    const stats2 = await build({ quiet: true, outDir: distDir2, animJsPath: animPath2 });
    const hashes2 = await snapshotHashes(distDir2, animPath2);

    assert.equal(stats1.reproducible, true);
    assert.equal(stats1.generatedAt, stats2.generatedAt);
    assert.deepEqual(hashes1, hashes2, 'repeated builds must produce identical SHA-256 digests');

    for (const file of stats1.files) {
      assert.match(file.sha256, /^[a-f0-9]{64}$/);
      assert.match(file.minSha256, /^[a-f0-9]{64}$/);
      assert.match(file.sri, /^sha384-[A-Za-z0-9+/=]{64}$/);
      assert.match(file.minSri, /^sha384-[A-Za-z0-9+/=]{64}$/);
    }

    const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      const resolved = path.resolve(ROOT, target);
      const content = await readFile(resolved, 'utf8');
      assert.ok(content.length > 0, `export ${subpath} -> ${target} must resolve to a non-empty file`);
    }

    const sandboxEntries = await readdir(sandbox);
    const leftovers = sandboxEntries.filter(
      (entry) => entry.startsWith('.dist-staging-') || entry.startsWith('.dist-backup-')
    );
    assert.deepEqual(leftovers, [], `leftover temp directories found: ${leftovers.join(', ')}`);
  } finally {
    await rm(sandbox, { recursive: true, force: true });
  }
});
