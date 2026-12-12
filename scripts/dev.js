// 本地预览：构建 + 启动静态服务器 + 文件变化时自动重新构建。
// 用法：npm run dev  然后打开 http://localhost:4000
// 草稿（draft: true）在本地预览时也会显示。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 4000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.mp4': 'video/mp4',
};

function build() {
  // 用子进程构建，保证每次都读取最新的模板和配置
  spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'build.js'), '--drafts'], {
    stdio: 'inherit',
    env: { ...process.env, BASE_PATH: '' },
  });
}

build();

let timer;
for (const dir of ['content', 'static', 'theme', 'scripts', 'site.config.js']) {
  const p = path.join(ROOT, dir);
  if (!fs.existsSync(p)) continue;
  fs.watch(p, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(build, 150);
  });
}

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(OUT, p);
  if (!file.startsWith(OUT)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) {
    res.writeHead(404, { 'Content-Type': TYPES['.html'] });
    res.end(fs.existsSync(path.join(OUT, '404.html')) ? fs.readFileSync(path.join(OUT, '404.html')) : 'Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`→ 本地预览：http://localhost:${PORT}  （Ctrl+C 退出）`));
