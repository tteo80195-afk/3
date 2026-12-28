/** Surenka programą su bandomaisiais įrašais (kad testai nepriklausytų nuo tikrų duomenų) ir atiduoda iš /3/. */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { build } from 'vite';

// /3/ – bandomieji įrašai, /tikri/ – tikri duomenys, tokie, kokius mato žmonės.
await build({ logLevel: 'error' });
delete process.env.DEMO; process.env.ISVESTIS = 'dist-e2e-tikri';
await build({ logLevel: 'error' });
const TIPAI: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
createServer((q, a) => {
  const k = normalize(decodeURIComponent(q.url!.split('?')[0]!));
  const [saknis, aplankas] = k.startsWith('/tikri/') ? ['/tikri/', 'dist-e2e-tikri'] : ['/3/', 'dist-e2e'];
  const f = k.startsWith(saknis!) ? join(aplankas!, k === saknis ? 'index.html' : k.slice(saknis!.length)) : '';
  if (!f || !existsSync(f) || statSync(f).isDirectory()) { a.writeHead(404).end(); return; }
  a.writeHead(200, { 'content-type': TIPAI[extname(f)] ?? 'application/octet-stream' });
  createReadStream(f).pipe(a);
}).listen(Number(process.env.PRIEVADAS ?? 4188));
