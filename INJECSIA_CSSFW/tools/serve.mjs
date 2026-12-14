#!/usr/bin/env node
/**
 * Tiny zero-dependency static server for the documentation.
 * Usage: node tools/serve.mjs [--port 3000]
 */
import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const CSP_HTML = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "object-src 'self'",
  "frame-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function sendText(response, status, message, extraHeaders = {}) {
  const body = Buffer.from(message, 'utf8');
  response.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  response.end(body);
}

function isWithinRoot(rootReal, targetPath) {
  const rel = path.relative(rootReal, targetPath);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return false;
  return targetPath === rootReal || targetPath.startsWith(rootReal + path.sep);
}

function hasTraversalOrHiddenSegment(rawSegmentPath) {
  const segments = rawSegmentPath.split('/');
  for (const seg of segments) {
    if (!seg) continue;
    if (seg === '.' || seg === '..') return true;
    if (seg.startsWith('.')) return true;
  }
  return false;
}

export function createStaticHandler(options = {}) {
  const configuredRoot = options.rootDir ?? DEFAULT_ROOT;
  const rootRealPromise = realpath(configuredRoot);

  return async function handleRequest(request, response) {
    const method = (request.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      sendText(response, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
      return;
    }

    const rawUrl = request.url ?? '/';
    const rawTarget = rawUrl.split(/[?#]/)[0];

    // Reject backslashes, null bytes, and malformed encodings up front.
    if (/\\|%5c|\0|%00/i.test(rawTarget)) {
      sendText(response, 400, 'Bad Request');
      return;
    }

    let decodedRaw;
    try {
      decodedRaw = decodeURIComponent(rawTarget);
    } catch {
      sendText(response, 400, 'Bad Request');
      return;
    }

    if (/\\|\0/.test(decodedRaw)) {
      sendText(response, 400, 'Bad Request');
      return;
    }

    // Catch double-encoded traversal attempts (e.g. %252e%252e) and raw dot/hidden segments.
    if (/%25(?:2e|2f|5c|00)/i.test(rawTarget) || hasTraversalOrHiddenSegment(decodedRaw)) {
      sendText(response, 403, 'Forbidden');
      return;
    }

    let url;
    try {
      url = new URL(rawUrl, 'http://localhost');
    } catch {
      sendText(response, 400, 'Bad Request');
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      sendText(response, 400, 'Bad Request');
      return;
    }

    if (hasTraversalOrHiddenSegment(pathname)) {
      sendText(response, 403, 'Forbidden');
      return;
    }

    if (pathname === '/' || pathname === '/docs') {
      response.writeHead(302, {
        Location: '/docs/',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      });
      response.end();
      return;
    }

    if (pathname.endsWith('/')) pathname += 'index.html';

    try {
      const rootReal = await rootRealPromise;
      const relPath = pathname.replace(/^\/+/, '');
      const candidate = path.resolve(rootReal, relPath);

      if (!isWithinRoot(rootReal, candidate)) {
        sendText(response, 403, 'Forbidden');
        return;
      }

      let realFile;
      try {
        realFile = await realpath(candidate);
      } catch (err) {
        if (err && (err.code === 'ENOENT' || err.code === 'ENOTDIR')) {
          sendText(response, 404, 'Not Found');
          return;
        }
        sendText(response, 403, 'Forbidden');
        return;
      }

      if (!isWithinRoot(rootReal, realFile)) {
        sendText(response, 403, 'Forbidden');
        return;
      }

      const info = await stat(realFile);
      if (info.isDirectory()) {
        sendText(response, 403, 'Forbidden');
        return;
      }
      if (!info.isFile()) {
        sendText(response, 404, 'Not Found');
        return;
      }

      const ext = path.extname(realFile).toLowerCase();
      const contentType = MIME[ext] ?? 'application/octet-stream';
      const body = await readFile(realFile);
      const headers = {
        'Content-Type': contentType,
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      };
      if (ext === '.html') {
        headers['Content-Security-Policy'] = CSP_HTML;
      }

      response.writeHead(200, headers);
      response.end(method === 'HEAD' ? undefined : body);
    } catch {
      sendText(response, 404, 'Not Found');
    }
  };
}

export function startServer(options = {}) {
  const args = process.argv.slice(2);
  const portFlag = args.indexOf('--port');
  const port =
    options.port ??
    (portFlag !== -1 ? Number(args[portFlag + 1]) : Number(process.env.PORT || 3000));
  const host = options.host ?? (process.env.HOST || '0.0.0.0');

  const server = createServer(createStaticHandler(options));
  server.listen(port, host, () => {
    if (!options.quiet) {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      console.log(`INJECSIA docs → http://${host}:${actualPort}/docs/`);
    }
  });
  return server;
}

const isEntry =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntry) {
  const server = startServer();
  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
