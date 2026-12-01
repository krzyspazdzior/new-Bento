import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HOST = '127.0.0.1';
const PORT = 4173;
const CONFIG = path.join(ROOT, 'shortcuts.json');
const MAX_BODY = 128 * 1024;

const send = (res, status, body, type = 'text/plain; charset=utf-8') => {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
};
const readConfig = async () => {
  try { return await readFile(CONFIG, 'utf8'); }
  catch { return '{}'; }
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  if (req.headers.host !== `${HOST}:${PORT}` && req.headers.host !== `localhost:${PORT}`) return send(res, 403, 'Invalid host');
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    try { return send(res, 200, await readFile(path.join(ROOT, 'index.html')), 'text/html; charset=utf-8'); }
    catch { return send(res, 500, 'Could not load index.html'); }
  }
  if (req.method === 'GET' && url.pathname === '/shortcuts.json') return send(res, 200, await readConfig(), 'application/json; charset=utf-8');
  if (req.method === 'POST' && url.pathname === '/shortcuts.json') {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > MAX_BODY) return send(res, 413, 'Payload too large');
    }
    let input;
    try { input = JSON.parse(raw); } catch { return send(res, 400, 'Invalid JSON'); }
    if (!input || typeof input !== 'object' || Array.isArray(input)) return send(res, 400, 'Expected a shortcut object');
    const clean = {};
    for (const [key, item] of Object.entries(input)) {
      const index = Number(key);
      if (!Number.isInteger(index) || index < 0 || index >= 22 || !item || typeof item !== 'object') continue;
      const name = String(item.name || '').trim().slice(0, 28);
      const icon = String(item.icon || '');
      const link = String(item.url || '').trim();
      let parsed;
      try { parsed = new URL(link); } catch { continue; }
      if (!name || !['http:', 'https:'].includes(parsed.protocol)) continue;
      if (!/^[a-z0-9-]+$/i.test(icon) || (icon === 'custom' && (typeof item.svg !== 'string' || item.svg.length > 12000))) continue;
      clean[index] = { name, url: parsed.href, icon, ...(icon === 'custom' ? { svg: item.svg } : {}) };
    }
    try { await writeFile(CONFIG, `${JSON.stringify(clean, null, 2)}\n`, 'utf8'); return send(res, 200, '{"saved":true}', 'application/json; charset=utf-8'); }
    catch { return send(res, 500, 'Could not save shortcuts.json'); }
  }
  return send(res, 404, 'Not found');
});

server.listen(PORT, HOST, () => console.log(`Bento ready at http://${HOST}:${PORT}`));
