---
title: "Hello World：博客上线了"
date: 2026-12-12
column: default
tags: [随笔, 博客]
summary: "第一篇文章。介绍这个博客，以及文章里图片、代码、表格的显示效果。"
---

这是博客的第一篇文章，也是一个样例，展示正文排版的效果。可以直接删除或修改它。

## 图片

文章用到的图片放在文章目录下的 `images/` 里，用相对路径引用：

![示例图片](images/cover.svg)

## 代码

```python
def hello(name: str) -> str:
    return f"Hello, {name}!"

print(hello("world"))
```

行内代码：`npm run dev`。

## 列表和引用

- 写 Markdown
- `git push`
- GitHub Actions 自动构建并发布

> What I cannot create, I do not understand. — Richard Feynman

## 表格

| 命令 | 作用 |
| --- | --- |
| `npm run new -- "标题"` | 新建文章 |
| `npm run dev` | 本地预览 |
| `npm run build` | 构建到 dist/ |
