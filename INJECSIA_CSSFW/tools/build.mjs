#!/usr/bin/env node
/**
 * INJECSIA build — zero dependencies.
 *
 * Concatenates the layered source files, generates the combinatorial
 * utilities, produces every distribution bundle plus minified copies using
 * atomic staging, and writes deterministic statistics for audit & CI.
 */
import { readFile, writeFile, mkdir, mkdtemp, rename, rm, stat, chmod } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateUtilities, generateAnimationUtilities, extractKeyframeNames } from './generate.mjs';

const THIS_FILE = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(THIS_FILE), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const DOCS = path.join(ROOT, 'docs');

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
  {
    key: 'animations',
    files: [
      '06-animations/_keyframes.css',
      '06-animations/_utilities.css',
      '06-animations/_reduced-motion.css',
    ],
  },
  { key: 'utilities', files: ['08-utilities/_index.css'] },
  { key: 'themes', files: ['09-themes/_index.css'] },
  { key: 'responsive', files: ['10-responsive/_index.css'] },
];

const SUBSETS = {
  full: [
    'reset',
    'tokens',
    'base',
    'elements',
    'attributes',
    'states',
    'layout',
    'components',
    'animations',
    'anim-utils',
    'utilities',
    'utilities-generated',
    'themes',
    'responsive',
  ],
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
export function minify(css) {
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

function sha256(textOrBuffer) {
  return createHash('sha256').update(textOrBuffer).digest('hex');
}

function sri384(textOrBuffer) {
  return `sha384-${createHash('sha384').update(textOrBuffer).digest('base64')}`;
}

function countClasses(css) {
  const names = new Set();
  const re = /\.(inj-[a-zA-Z0-9_-]+)/g;
  let match;
  while ((match = re.exec(css))) names.add(match[1]);
  return names.size;
}

async function loadPackageMeta() {
  const pkgPath = path.join(ROOT, 'package.json');
  const pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
  const meta = pkg.injecsia ?? {};

  return {
    name: pkg.name || 'injecsia',
    version: pkg.version || '1.3.7',
    license: pkg.license || 'MIT',
    author: pkg.author || 'INFECSIA',
    brand: meta.displayName || '!NJECS!A',
    codename: meta.codename || 'Delta',
    build: meta.build || '3117',
  };
}

async function computeDeterministicTimestamp() {
  const epochEnv = process.env.SOURCE_DATE_EPOCH;
  if (epochEnv !== undefined && epochEnv !== '' && /^\d+$/.test(epochEnv)) {
    return new Date(Number(epochEnv) * 1000).toISOString();
  }

  const inputPaths = [
    path.join(ROOT, 'package.json'),
    THIS_FILE,
    path.join(ROOT, 'tools', 'generate.mjs'),
    ...PARTS.flatMap((part) => part.files.map((file) => path.join(SRC, file))),
  ];

  const stats = await Promise.all(inputPaths.map((file) => stat(file)));
  const maxMtimeMs = Math.max(...stats.map((item) => Math.floor(item.mtimeMs)));
  return new Date(maxMtimeMs).toISOString();
}

async function assemble(keys, animationNames) {
  const chunks = [];

  for (const part of PARTS) {
    if (!keys.includes(part.key)) continue;
    for (const file of part.files) {
      try {
        chunks.push((await read(file)).trim());
      } catch (error) {
        throw new Error(`Failed reading source file src/${file}: ${error.message}`);
      }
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

function makeBanner(meta, extra = '') {
  return `/*! ${meta.brand} v${meta.version} "${meta.codename}" build ${meta.build} | ${meta.license} | universal, classless-first CSS framework${extra ? ` | ${extra}` : ''} */\n`;
}

async function replaceDirAtomically(stagingDir, targetDir) {
  const backupDir = path.join(
    path.dirname(targetDir),
    `.dist-backup-${process.pid}-${Date.now()}`
  );
  let movedExisting = false;

  try {
    try {
      await stat(targetDir);
      await rename(targetDir, backupDir);
      movedExisting = true;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }

    await rename(stagingDir, targetDir);

    if (movedExisting) {
      await rm(backupDir, { recursive: true, force: true });
    }
  } catch (error) {
    if (movedExisting) {
      await rename(backupDir, targetDir).catch(() => {});
    }
    throw error;
  }
}

export async function build({
  quiet = false,
  outDir = DIST,
  animJsPath = path.join(DOCS, 'assets', 'animations.generated.js'),
} = {}) {
  const meta = await loadPackageMeta();
  const generatedAt = await computeDeterministicTimestamp();

  await mkdir(path.dirname(outDir), { recursive: true });
  await mkdir(path.dirname(animJsPath), { recursive: true });

  const animationSource = await read('06-animations/_keyframes.css');
  const animationNames = extractKeyframeNames(animationSource);

  if (animationNames.length < 100) {
    throw new Error(`Expected 100+ keyframes, found ${animationNames.length}`);
  }

  const stagingDir = await mkdtemp(path.join(path.dirname(outDir), '.dist-staging-'));
  await chmod(stagingDir, 0o755);

  try {
    const stats = {
      name: meta.name,
      displayName: meta.brand,
      author: meta.author,
      version: meta.version,
      build: meta.build,
      codename: meta.codename,
      generatedAt,
      reproducible: true,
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

    const bannerText = makeBanner(meta);
    const assembled = new Map();

    for (const [key, fileName] of Object.entries(OUTPUTS)) {
      const css = bannerText + (await assemble(SUBSETS[key], animationNames));
      const min = bannerText + minify(css);
      const minName = fileName.replace(/\.css$/, '.min.css');

      await writeFile(path.join(stagingDir, fileName), css, 'utf8');
      await writeFile(path.join(stagingDir, minName), min, 'utf8');

      assembled.set(fileName, css);
      assembled.set(minName, min);

      stats.files.push({
        name: fileName,
        min: minName,
        raw: Buffer.byteLength(css),
        minified: Buffer.byteLength(min),
        gzip: gzipSize(min),
        gzipRaw: gzipSize(css),
        sha256: sha256(css),
        minSha256: sha256(min),
        sri: sri384(css),
        minSri: sri384(min),
      });
    }

    // The layer-only bundle is the full build with a different name.
    const fullCss = assembled.get('injecsia.css');
    const fullMin = assembled.get('injecsia.min.css');
    await writeFile(path.join(stagingDir, 'injecsia.layers.css'), fullCss, 'utf8');

    stats.classes = countClasses(fullMin);
    stats.full = {
      raw: Buffer.byteLength(fullCss),
      gzip: gzipSize(fullMin),
    };

    const coreMin = Buffer.from(assembled.get('injecsia.core.min.css'), 'utf8');
    const utilitiesMin = Buffer.from(assembled.get('injecsia.utilities.min.css'), 'utf8');
    stats.corePlusUtilitiesGzip = gzipSize(Buffer.concat([coreMin, utilitiesMin]));

    stats.files.sort((a, b) => b.raw - a.raw);
    await writeFile(path.join(stagingDir, 'stats.json'), `${JSON.stringify(stats, null, 2)}\n`, 'utf8');

    await replaceDirAtomically(stagingDir, outDir);

    // Atomic write for documentation animations helper
    const list = JSON.stringify(animationNames);
    const animJsTmp = path.join(
      path.dirname(animJsPath),
      `.animations.generated.${process.pid}.${Date.now()}.tmp`
    );
    await writeFile(
      animJsTmp,
      `/*! Generated by tools/build.mjs for ${meta.brand} v${meta.version} — do not edit. */\nwindow.INJECSIA_ANIMATIONS = ${list};\n`,
      'utf8'
    );
    await rename(animJsTmp, animJsPath);

    if (!quiet) {
      const total = stats.files.find((file) => file.name === 'injecsia.css');
      console.log(`${meta.brand} v${meta.version} "${meta.codename}" build ${meta.build}`);
      console.log(`  ${animationNames.length} keyframes, ${stats.classes} utility/component classes`);
      console.log(`  full:      ${(fullCss.length / 1024).toFixed(1)} KB raw / ${(total.gzip / 1024).toFixed(1)} KB gzip`);
      console.log(`  minified:  ${(Buffer.byteLength(fullMin) / 1024).toFixed(1)} KB`);
      for (const file of stats.files) {
        console.log(
          `  ${file.name.padEnd(24)} ${(file.raw / 1024).toFixed(1).padStart(7)} KB raw  ${(file.gzip / 1024).toFixed(1).padStart(6)} KB gzip`
        );
      }
    }

    return stats;
  } finally {
    await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
  }
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === THIS_FILE;
if (isEntry) {
  build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
