// 一键发布：先本地构建检查，再 git add / commit / push 到当前分支。
// 用法：npm run deploy -- "提交说明"    （不写说明则自动用 "Update blog <时间>"）
// 推送后 GitHub Actions 会自动构建并发布到 GitHub Pages。
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(cmd, args, { capture = false, allowFail = false } = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: capture ? 'pipe' : 'inherit', encoding: 'utf8' });
  if (r.status !== 0 && !allowFail) {
    console.error(`✗ 失败：${cmd} ${args.join(' ')}`);
    process.exit(r.status || 1);
  }
  return r;
}

if (!fs.existsSync(path.join(ROOT, 'node_modules'))) {
  console.error('✗ 还没有安装依赖，请先运行：npm install');
  process.exit(1);
}

// 1. 先构建一次，有错误（如缺 title、日期格式不对）就不推送
console.log('→ 构建检查…');
run(process.execPath, [path.join(ROOT, 'scripts', 'build.js')]);

// 2. 提交改动
run('git', ['add', '-A']);
const hasChanges = run('git', ['diff', '--cached', '--quiet'], { allowFail: true }).status !== 0;
if (hasChanges) {
  const pad = (n) => String(n).padStart(2, '0');
  const d = new Date();
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const msg = process.argv.slice(2).join(' ').trim() || `Update blog ${stamp}`;
  run('git', ['commit', '-m', msg]);
} else {
  console.log('→ 没有新的改动，直接推送已有提交');
}

// 3. 推送当前分支
const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { capture: true }).stdout.trim();
run('git', ['push', 'origin', branch]);
console.log(`✓ 已推送到 origin/${branch}，GitHub Actions 会自动发布（一般 1 分钟内）。`);
