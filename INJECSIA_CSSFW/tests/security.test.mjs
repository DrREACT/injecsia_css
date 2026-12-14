import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, mkdir, writeFile, symlink, rm, readdir, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function rawRequest(port, { method = 'GET', reqPath = '/' }) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        method,
        path: reqPath,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('serve.mjs security suite against real docs root and symlink trap', async (t) => {
  const realServer = startServer({ port: 0, host: '127.0.0.1', rootDir: ROOT, quiet: true });
  await new Promise((resolve) => realServer.once('listening', resolve));
  const realPort = realServer.address().port;

  // Create isolated temp root with sibling prefix-collision dir and outside symlink target.
  const tmpBase = await mkdtemp(path.join(os.tmpdir(), 'injecsia-sec-'));
  const siteRoot = path.join(tmpBase, 'site');
  const siblingSecretDir = path.join(tmpBase, 'site-secret');
  const outsideFile = path.join(tmpBase, 'outside-secret.txt');
  await mkdir(siteRoot, { recursive: true });
  await mkdir(siblingSecretDir, { recursive: true });
  await writeFile(path.join(siteRoot, 'hello.txt'), 'safe-content\n');
  await writeFile(path.join(siblingSecretDir, 'secret.txt'), 'TOP_SECRET_SIBLING\n');
  await writeFile(outsideFile, 'TOP_SECRET_OUTSIDE\n');
  await symlink(outsideFile, path.join(siteRoot, 'escape-link.txt'));

  const trapServer = startServer({ port: 0, host: '127.0.0.1', rootDir: siteRoot, quiet: true });
  await new Promise((resolve) => trapServer.once('listening', resolve));
  const trapPort = trapServer.address().port;

  t.after(async () => {
    await new Promise((resolve) => realServer.close(resolve));
    await new Promise((resolve) => trapServer.close(resolve));
    await rm(tmpBase, { recursive: true, force: true });
  });

  await t.test('serves normal HTML, CSS, and JS files with safe headers', async () => {
    const rootRes = await rawRequest(realPort, { reqPath: '/' });
    assert.equal(rootRes.status, 302);
    assert.equal(rootRes.headers.location, '/docs/');

    const htmlRes = await rawRequest(realPort, { reqPath: '/docs/index.html' });
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers['content-type'], /^text\/html/);
    assert.equal(htmlRes.headers['x-content-type-options'], 'nosniff');
    assert.ok(htmlRes.headers['content-security-policy']?.includes("script-src 'self'"));
    assert.ok(htmlRes.body.includes('!NJECS!A'));

    const headRes = await rawRequest(realPort, { method: 'HEAD', reqPath: '/docs/index.html' });
    assert.equal(headRes.status, 200);
    assert.equal(headRes.body, '');

    const cssRes = await rawRequest(realPort, { reqPath: '/dist/injecsia.css' });
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers['content-type'], /^text\/css/);
    assert.equal(cssRes.headers['x-content-type-options'], 'nosniff');

    const jsRes = await rawRequest(realPort, { reqPath: '/docs/assets/demo.js' });
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers['content-type'], /^text\/javascript/);
  });

  await t.test('returns 404 without leaking internal paths for missing files', async () => {
    const res = await rawRequest(realPort, { reqPath: '/docs/does-not-exist-404.html' });
    assert.equal(res.status, 404);
    assert.ok(!res.body.includes(ROOT));
    assert.ok(!res.body.includes('/app/'));
  });

  await t.test('blocks parent directory traversal (raw, URL-encoded, double-encoded)', async () => {
    for (const reqPath of [
      '/../README.md',
      '/../../etc/passwd',
      '/docs/../../README.md',
      '/%2e%2e/README.md',
      '/%2e%2e%2f%2e%2e%2fetc/passwd',
      '/%252e%252e%252fREADME.md',
      '/%252e%252e/%252e%252e/etc/passwd',
    ]) {
      const res = await rawRequest(realPort, { reqPath });
      assert.equal(res.status, 403, `expected 403 for ${reqPath}, got ${res.status}`);
      assert.ok(!res.body.includes(ROOT));
    }
  });

  await t.test('blocks symlink escape outside root and sibling prefix collision', async () => {
    const safeRes = await rawRequest(trapPort, { reqPath: '/hello.txt' });
    assert.equal(safeRes.status, 200);
    assert.equal(safeRes.body, 'safe-content\n');

    const symRes = await rawRequest(trapPort, { reqPath: '/escape-link.txt' });
    assert.equal(symRes.status, 403);
    assert.ok(!symRes.body.includes('TOP_SECRET_OUTSIDE'));

    const siblingRes = await rawRequest(trapPort, { reqPath: '/../site-secret/secret.txt' });
    assert.equal(siblingRes.status, 403);
    assert.ok(!siblingRes.body.includes('TOP_SECRET_SIBLING'));
  });

  await t.test('disables directory listing and blocks hidden dotfiles', async () => {
    for (const reqPath of ['/docs/assets', '/src', '/tools', '/.git/config', '/docs/.env']) {
      const res = await rawRequest(realPort, { reqPath });
      assert.equal(res.status, 403, `expected 403 for ${reqPath}, got ${res.status}`);
    }
  });

  await t.test('rejects unsupported HTTP methods with 405', async () => {
    for (const method of ['POST', 'PUT', 'DELETE', 'PATCH']) {
      const res = await rawRequest(realPort, { method, reqPath: '/docs/index.html' });
      assert.equal(res.status, 405, `expected 405 for ${method}`);
      assert.equal(res.headers.allow, 'GET, HEAD');
    }
  });

  await t.test('rejects malformed URL encodings, null bytes, and backslashes with 400', async () => {
    for (const reqPath of ['/%E0%A4%A', '/docs/%00index.html', '/docs/..%5cpackage.json', '/docs/\\index.html']) {
      const res = await rawRequest(realPort, { reqPath });
      assert.equal(res.status, 400, `expected 400 for ${reqPath}, got ${res.status}`);
      assert.ok(!res.body.includes(ROOT));
    }
  });
});

test('docs pages contain zero inline scripts and demo.js avoids unsafe DOM sinks', async () => {
  const docsDir = path.join(ROOT, 'docs');
  const entries = await readdir(docsDir);
  for (const name of entries) {
    if (!name.endsWith('.html')) continue;
    const html = await readFile(path.join(docsDir, name), 'utf8');
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), `${name}: inline <script> found`);
    assert.ok(!/\son[a-z]+\s*=/i.test(html), `${name}: inline event handler attribute found`);
  }

  const demoJs = await readFile(path.join(docsDir, 'assets', 'demo.js'), 'utf8');
  assert.ok(!/\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval)\b/.test(demoJs));
});
