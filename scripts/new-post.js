// 新建文章：npm run new -- "文章标题" [slug] [column]
// 例：npm run new -- "我的第一篇文章" my-first-post notes
// 会生成 content/posts/<年份>/<日期>-<slug>/index.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [title, slugArg, column = 'default'] = process.argv.slice(2);
if (!title) {
  console.error('用法：npm run new -- "文章标题" [slug] [column]');
  process.exit(1);
}
const slug = (slugArg || title)
  .trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\p{L}\p{N}-]/gu, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const dir = path.join(ROOT, 'content', 'posts', String(now.getFullYear()), `${date}-${slug}`);
if (fs.existsSync(dir)) {
  console.error(`已存在：${path.relative(ROOT, dir)}`);
  process.exit(1);
}
fs.mkdirSync(path.join(dir, 'images'), { recursive: true });
fs.writeFileSync(path.join(dir, 'index.md'), `---
title: "${title.replace(/"/g, '\\"')}"
date: ${date}
column: ${column}
tags: []
summary: ""
draft: true
---

在这里开始写正文。图片放在同目录的 images/ 下，用相对路径引用：

![图片说明](images/example.png)
`);
console.log(`✓ 已创建 ${path.relative(ROOT, dir)}/index.md`);
console.log(`  文章地址：/blog/${slug}/   （写完后把 draft 改成 false 再推送）`);
