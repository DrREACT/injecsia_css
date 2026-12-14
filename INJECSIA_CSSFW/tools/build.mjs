#!/usr/bin/env node
/**
 * INJECSIA build — zero dependencies.
 *
 * Concatenates the layered source files, generates the combinatorial
 * utilities, produces every distribution bundle plus minified copies, and
 * writes machine-readable statistics used by the audit script.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateUtilities, generateAnimationUtilities, extractKeyframeNames } from './generate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const DOCS = path.join(ROOT, 'docs');

const VERSION = '1.3.7';
const BUILD = '3117';
const CODENAME = 'Delta';
const BRAND = '!NJECS!A';
const LAYERS = [
  'reset',
  'tokens',
  'base',
  'elements',
  'attributes',
  'states',
  'layout',
  'components',
  'animations',
  'utilities',
  'themes',
];

const LAYER_STATEMENT = [
  '@layer injecsia.reset,',
  '       injecsia.tokens,',
  '       injecsia.base,',
  '       injecsia.elements,',
  '       injecsia.attributes,',
  '       injecsia.states,',
  '       injecsia.layout,',
  '       injecsia.components,',
  '       injecsia.animations,',
  '       injecsia.utilities,',
  '       injecsia.themes;',
].join('\n');

const PARTS = [
  { key: 'reset', files: ['01-reset/_index.css'] },
  { key: 'tokens', files: ['00-tokens/_index.css'] },
  { key: 'base', files: ['02-base/_index.css'] },
  { key: 'elements', files: ['03-elements/_index.css'] },
  { key: 'attributes', files: ['04-attributes/_index.css'] },
  { key: 'states', files: ['05-states/_index.css'] },
  { key: 'layout', files: ['07-layout/_index.css'] },
  { key: 'components', files: ['11-components/_index.css'] },
  { key: 'animations', files: ['06-animations/_keyframes.css', '06-animations/_utilities.css', '06-animations/_reduced-motion.css'] },
  { key: 'utilities', files: ['08-utilities/_index.css'] },
  { key: 'themes', files: ['09-themes/_index.css'] },
  { key: 'responsive', files: ['10-responsive/_index.css'] },
];

const SUBSETS = {
  full: ['reset', 'tokens', 'base', 'elements', 'attributes', 'states', 'layout', 'components', 'animations', 'anim-utils', 'utilities', 'utilities-generated', 'themes', 'responsive'],
  core: ['reset', 'tokens', 'base', 'elements', 'attributes', 'states', 'themes'],
  tokens: ['tokens'],
  reset: ['reset'],
  animations: ['tokens', 'animations', 'anim-utils'],
  utilities: ['tokens', 'utilities', 'utilities-generated', 'responsive'],
};

const OUTPUTS = {
  full: 'injecsia.css',
  core: 'injecsia.core.css',
  tokens: 'injecsia.tokens.css',
  reset: 'injecsia.reset.css',
  animations: 'injecsia.animations.css',
  utilities: 'injecsia.utilities.css',
};

const read = (rel) => readFile(path.join(SRC, rel), 'utf8');

/**
 * Conservative CSS minifier. Keeps string contents untouched, keeps the
 * whitespace that descendant selectors and calc()/media queries require, and
 * strips comments and the final semicolon of every block.
 */
function minify(css) {
  let out = '';
  let quote = null;

  for (let i = 0; i < css.length; i++) {
    const ch = css[i];

    if (quote) {
      out += ch;
      if (ch === '\\') {
        out += css[++i] ?? '';
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      continue;
    }

    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 1;
      continue;
    }

    if (/\s/.test(ch)) {
      let j = i;
      while (j < css.length && /\s/.test(css[j])) j += 1;
      const prev = out[out.length - 1];
      const next = css[j];
      const noSpaceBefore = prev === undefined || '{};,:>~'.includes(prev);
      const noSpaceAfter = next === undefined || '{};,>~'.includes(next);
      if (!noSpaceBefore && !noSpaceAfter) out += ' ';
      i = j - 1;
      continue;
    }

    if (ch === ';') {
      let j = i + 1;
      while (j < css.length && /\s/.test(css[j])) j += 1;
      if (css[j] === '}') continue;
    }

    out += ch;
  }

  return out.trim();
}

function gzipSize(text) {
  return gzipSync(Buffer.from(text, 'utf8'), { level: 9 }).length;
}

function countClasses(css) {
  const names = new Set();
  const re = /\.(inj-[a-zA-Z0-9_-]+)/g;
  let match;
  while ((match = re.exec(css))) names.add(match[1]);
  return names.size;
}

async function assemble(keys, animationNames) {
  const chunks = [];

  for (const part of PARTS) {
    if (!keys.includes(part.key)) continue;
    for (const file of part.files) {
      chunks.push((await read(file)).trim());
    }
  }

  if (keys.includes('anim-utils')) {
    chunks.push(generateAnimationUtilities(animationNames));
  }
  if (keys.includes('utilities-generated')) {
    chunks.push(generateUtilities());
  }

  return `${LAYER_STATEMENT}\n\n${chunks.join('\n\n')}\n`;
}

function banner(extra = '') {
  return `/*! ${BRAND} v${VERSION} "${CODENAME}" build ${BUILD} | MIT | universal, classless-first CSS framework${extra ? ` | ${extra}` : ''} */\n`;
}

async function main() {
  await mkdir(DIST, { recursive: true });
  await mkdir(path.join(DOCS, 'assets'), { recursive: true });

  const animationSource = await read('06-animations/_keyframes.css');
  const animationNames = extractKeyframeNames(animationSource);

  if (animationNames.length < 100) {
    throw new Error(`Expected 100+ keyframes, found ${animationNames.length}`);
  }

  const stats = {
    name: 'injecsia',
    displayName: BRAND,
    author: 'INFECSIA',
    version: VERSION,
    build: BUILD,
    codename: CODENAME,
    generatedAt: new Date().toISOString(),
    keyframes: animationNames.length,
    animations: animationNames,
    layers: LAYERS,
    files: [],
    budgets: {
      coreGzip: 15 * 1024,
      coreUtilitiesGzip: 30 * 1024,
      fullGzip: 50 * 1024,
    },
  };

  for (const [key, fileName] of Object.entries(OUTPUTS)) {
    const css = banner() + (await assemble(SUBSETS[key], animationNames));
    const min = banner() + minify(css);
    const rel = `dist/${fileName}`;
    const minRel = rel.replace(/\.css$/, '.min.css');

    await writeFile(path.join(ROOT, rel), css);
    await writeFile(path.join(ROOT, minRel), min);

    const record = {
      name: fileName,
      min: path.basename(minRel),
      raw: Buffer.byteLength(css),
      minified: Buffer.byteLength(min),
      gzip: gzipSize(min),
      gzipRaw: gzipSize(css),
    };
    stats.files.push(record);
  }

  // The layer-only bundle is the full build with a different name. It exists
  // for consumers that want to import the framework as one explicit layer.
  const fullCss = await readFile(path.join(DIST, 'injecsia.css'), 'utf8');
  await writeFile(path.join(DIST, 'injecsia.layers.css'), fullCss);

  const fullMin = await readFile(path.join(DIST, 'injecsia.min.css'), 'utf8');
  stats.classes = countClasses(fullMin);
  stats.full = {
    raw: Buffer.byteLength(fullCss),
    gzip: gzipSize(fullMin),
  };

  // Conventional combined name for the documented "core + utilities" budget.
  const coreMin = await readFile(path.join(DIST, 'injecsia.core.min.css'));
  const utilitiesMin = await readFile(path.join(DIST, 'injecsia.utilities.min.css'));
  stats.corePlusUtilitiesGzip = gzipSize(Buffer.concat([coreMin, utilitiesMin]));

  stats.files.sort((a, b) => b.raw - a.raw);
  await writeFile(path.join(DIST, 'stats.json'), `${JSON.stringify(stats, null, 2)}\n`);

  // Documentation helpers ---------------------------------------------------
  const list = JSON.stringify(animationNames);
  await writeFile(
    path.join(DOCS, 'assets', 'animations.generated.js'),
    `/*! Generated by tools/build.mjs for ${BRAND} v${VERSION} — do not edit. */\nwindow.INJECSIA_ANIMATIONS = ${list};\n`
  );

  const total = stats.files.find((file) => file.name === 'injecsia.css');
  console.log(`${BRAND} v${VERSION} "${CODENAME}" build ${BUILD}`);
  console.log(`  ${animationNames.length} keyframes, ${stats.classes} utility/component classes`);
  console.log(`  full:      ${(fullCss.length / 1024).toFixed(1)} KB raw / ${(total.gzip / 1024).toFixed(1)} KB gzip`);
  console.log(`  minified:  ${(Buffer.byteLength(fullMin) / 1024).toFixed(1)} KB`);
  for (const file of stats.files) {
    console.log(
      `  ${file.name.padEnd(24)} ${(file.raw / 1024).toFixed(1).padStart(7)} KB raw  ${(file.gzip / 1024).toFixed(1).padStart(6)} KB gzip`
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
