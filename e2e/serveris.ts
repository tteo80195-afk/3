/** Surenka programą su bandomaisiais įrašais (kad testai nepriklausytų nuo tikrų duomenų) ir atiduoda iš /3/. */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { build } from 'vite';

await build({ logLevel: 'error' });
const TIPAI: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
createServer((q, a) => {
  const k = normalize(decodeURIComponent(q.url!.split('?')[0]!));
  const f = k.startsWith('/3/') ? join('dist-e2e', k === '/3/' ? 'index.html' : k.slice(3)) : '';
  if (!f || !existsSync(f) || statSync(f).isDirectory()) { a.writeHead(404).end(); return; }
  a.writeHead(200, { 'content-type': TIPAI[extname(f)] ?? 'application/octet-stream' });
  createReadStream(f).pipe(a);
}).listen(4188);
