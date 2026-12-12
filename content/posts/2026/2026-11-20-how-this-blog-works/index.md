---
title: "这个博客是怎么搭的"
date: 2026-11-20
column: 技术
tags: [博客, GitHub Actions]
---

博客是一个很小的静态站点生成器：一个 Node.js 脚本把 `content/` 里的 Markdown 转成 HTML，推送到 GitHub 后由 GitHub Actions 自动构建并发布到 GitHub Pages。

没有写 `summary` 时，列表页会自动截取正文开头作为摘要，就像这一篇。

## 栏目和标签

每篇文章属于一个**栏目**（`column`，不写则为 `default`），可以有多个**标签**（`tags`）。顶栏的 Column 页面按栏目浏览，文章里的标签可以点进标签页。
