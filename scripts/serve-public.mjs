import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || process.argv[2] || 5500);
const API_PROXY_TARGET = new URL(process.env.API_PROXY_TARGET || 'http://localhost:4001');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
};

function isSafePath(candidate) {
  return candidate === ROOT || candidate.startsWith(ROOT + path.sep);
}

function statFile(filePath) {
  try {
    const stat = fs.statSync(filePath);
    return stat.isFile() ? stat : null;
  } catch {
    return null;
  }
}

function sendFile(req, res, filePath, stat, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const rangeHeader = req.headers.range;

  if (rangeHeader && (ext === '.mp4' || ext === '.webm')) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      if (start <= end && start < stat.size) {
        res.writeHead(206, {
          'Content-Type': contentType,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
        });
        if (req.method === 'HEAD') return res.end();
        return fs.createReadStream(filePath, { start, end }).pipe(res);
      }
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      return res.end();
    }
  }

  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-cache',
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const rawUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  // Proxy /api/* requests to the local Express backend API (mirrors Vite admin proxy)
  if (rawUrl.pathname === '/api' || rawUrl.pathname.startsWith('/api/')) {
    const proxyHeaders = { ...req.headers, host: API_PROXY_TARGET.host };
    const proxyReq = http.request(
      {
        hostname: API_PROXY_TARGET.hostname,
        port: API_PROXY_TARGET.port || 80,
        path: rawUrl.pathname + rawUrl.search,
        method: req.method,
        headers: proxyHeaders,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(
          JSON.stringify({
            success: false,
            error: {
              code: 'API_UNREACHABLE',
              message: `Backend API server is not reachable at ${API_PROXY_TARGET.origin}.`,
            },
          })
        );
      }
    });
    req.pipe(proxyReq);
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(rawUrl.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad Request');
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method Not Allowed');
  }

  // Mirror vercel.json trailingSlash: false (keeps relative paths like ../index.css working)
  if (pathname.length > 1 && pathname.endsWith('/')) {
    const trimmed = pathname.replace(/\/+$/, '') || '/';
    res.writeHead(302, { Location: trimmed + rawUrl.search });
    return res.end();
  }

  const relative = pathname.replace(/^\/+/, '');
  const resolved = path.resolve(ROOT, relative);

  if (!isSafePath(resolved)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  if (pathname === '/') {
    const indexPath = path.join(ROOT, 'index.html');
    const stat = statFile(indexPath);
    if (stat) return sendFile(req, res, indexPath, stat);
  }

  // 1. Exact file match
  const exactStat = statFile(resolved);
  if (exactStat) return sendFile(req, res, resolved, exactStat);

  // 2. Vercel cleanUrls match (/about-us -> /about-us.html)
  if (!path.extname(resolved)) {
    const htmlCandidate = resolved + '.html';
    const htmlStat = statFile(htmlCandidate);
    if (isSafePath(htmlCandidate) && htmlStat) {
      return sendFile(req, res, htmlCandidate, htmlStat);
    }

    // 3. Directory index fallback
    const dirIndex = path.join(resolved, 'index.html');
    const dirIndexStat = statFile(dirIndex);
    if (isSafePath(dirIndex) && dirIndexStat) {
      return sendFile(req, res, dirIndex, dirIndexStat);
    }
  }

  // 4. Custom 404.html fallback
  const notFoundPath = path.join(ROOT, '404.html');
  const notFoundStat = statFile(notFoundPath);
  if (notFoundStat) return sendFile(req, res, notFoundPath, notFoundStat, 404);

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404 Not Found');
});

server.listen(PORT, () => {
  console.log(`Public website running at http://localhost:${PORT} (cleanUrls enabled)`);
});
