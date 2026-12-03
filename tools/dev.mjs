// Servidor local (arquivos + /api), lendo o .env. Uso: npm run dev
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
if (existsSync(join(raiz, '.env'))) {
  for (const l of readFileSync(join(raiz, '.env'), 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) process.env[m[1]] ??= m[2].trim();
  }
}
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' };
const porta = process.env.PORT || 8000;

createServer(async (req, res) => {
  const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const api = caminho.match(/^\/api\/(lead|config|users)$/);
  if (api) {
    let corpo = '';
    for await (const c of req) { corpo += c; if (corpo.length > 20000) return res.writeHead(413).end(); }
    req.body = corpo;
    res.status = (n) => { res.statusCode = n; return res; };
    res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
    const { default: handler } = await import(`../api/${api[1]}.js`);
    return handler(req, res);
  }
  let arquivo = normalize(join(raiz, caminho));
  if (!arquivo.startsWith(normalize(raiz)) || arquivo.split(sep).some((p) => p.startsWith('.env'))) return res.writeHead(403).end();
  try {
    if ((await stat(arquivo)).isDirectory()) arquivo = join(arquivo, 'index.html');
    const dados = await readFile(arquivo);
    res.writeHead(200, { 'Content-Type': tipos[extname(arquivo)] || 'application/octet-stream' }).end(dados);
  } catch { res.writeHead(404).end('404'); }
}).listen(porta, '127.0.0.1', () => console.log(`http://localhost:${porta}`));
