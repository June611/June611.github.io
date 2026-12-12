# blog-site

个人博客。用 Markdown 写文章，推送到 GitHub 后由 GitHub Actions 自动构建并发布到 GitHub Pages。

- 生成器：仓库里的一个小 Node.js 脚本（`scripts/build.js`），只依赖 `markdown-it`、`gray-matter`、`highlight.js`
- 不需要学模板语言，所有页面结构都在 `theme/templates.js`，样式在 `theme/assets/style.css`

**设计参考**

- [Andrej Karpathy blog](https://karpathy.github.io/)：Blog 列表页（日期 / 标题 / 摘要）和单篇文章页的排版
- [Philipp Schmid](https://www.philschmid.de/)：顶栏、首页按年月分组的文章列表、分页和底部

**日常更新，一条命令发布**

```bash
npm run deploy -- "新增文章：xxx"
```

会依次执行：构建检查 → `git add -A` → `git commit` → `git push`，推送后 GitHub Actions 自动发布。

---

## 1. 目录结构

```
blog-site/
├── site.config.js            ← 站点配置：站名、导航、社交链接、每页篇数…
├── content/
│   ├── posts/                ← 所有文章，一篇文章一个文件夹
│   │   └── 2026/                          （按年份分文件夹，只为整理方便，不影响网址）
│   │       └── 2026-12-12-hello-world/    （文件夹名 = 日期-slug）
│   │           ├── index.md               （正文）
│   │           └── images/                （这篇文章专用的图片、附件）
│   │               └── cover.svg
│   └── pages/
│       ├── about.md          ← About me 页面
│       └── projects.md       ← Projects 页面（项目列表写在文件头里）
├── static/                   ← 原样复制到网站根目录
│   ├── logo.svg              （顶栏 Logo）
│   ├── favicon.svg
│   └── images/               （多篇文章共用的图片，网址为 /images/xxx）
├── theme/
│   ├── templates.js          ← 所有页面的 HTML 结构
│   └── assets/
│       ├── style.css         ← 样式（浅色/深色主题变量在文件开头）
│       └── main.js           ← 主题切换、⌘K 搜索
├── scripts/
│   ├── build.js              ← 构建：content/ → dist/
│   ├── dev.js                ← 本地预览（自动重新构建）
│   ├── new-post.js           ← 新建文章
│   └── publish.js            ← 一键发布（npm run deploy）
├── .github/workflows/deploy.yml  ← 自动部署
└── dist/                     ← 构建输出（不提交到 git）
```

## 2. 网址（路由）

| 网址 | 内容 |
| --- | --- |
| `/` | 首页：全部文章按发表时间倒序，按年月分组，分页 |
| `/page/2/` | 首页第 2 页 |
| `/blog/` | Blog 列表：日期、标题、摘要 |
| `/blog/<slug>/` | 单篇文章 |
| `/blog/<slug>/images/a.png` | 这篇文章的图片（来自文章目录下的 `images/`） |
| `/columns/` | 全部栏目 |
| `/columns/<栏目>/` | 某个栏目下的文章 |
| `/tags/` 、`/tags/<标签>/` | 全部标签、某个标签下的文章 |
| `/projects/` 、`/about/` | 项目、关于我 |
| `/images/...` | `static/images/` 里的共用图片 |
| `/rss.xml` 、`/sitemap.xml` 、`/search.json` | RSS、站点地图、搜索索引 |

文章网址只由 **slug** 决定，与文件夹放在哪个年份目录无关。slug 默认取文件夹名去掉日期前缀的部分，例如 `2026-12-12-hello-world` → `/blog/hello-world/`。也可以在文件头里写 `slug: xxx` 覆盖。建议 slug 用英文小写和连字符，网址更干净。

## 3. 写一篇新文章

```bash
npm run new -- "文章标题" my-post-slug 栏目名
```

会生成 `content/posts/<年>/<日期>-my-post-slug/index.md`，同时建好 `images/` 文件夹。也可以手动复制一个已有的文章文件夹。

文件头（front matter）：

```yaml
---
title: "文章标题"        # 必填
date: 2026-12-12         # 发表日期，决定排序；不写则取文件夹名里的日期
column: 技术             # 栏目，只能填一个；不写则为 default
tags: [Agents, Python]   # 标签，可以多个，可不写
summary: "一句话摘要"     # 列表页显示；不写则自动取正文第一段
draft: true              # 草稿：本地预览可见，正式发布时不生成
# slug: custom-url       # 可选，自定义网址
---
```

### 图片和附件放哪里

- **只给这篇文章用的**：放在文章文件夹的 `images/` 里，正文用相对路径：`![说明](images/diagram.png)`。删除文章时整个文件夹一起删，不会留下无用的图片。
- **多篇文章共用的**：放在 `static/images/`，正文用绝对路径：`![说明](/images/shared.png)`。部署到子路径时会自动加前缀。
- PDF、代码压缩包等附件同理，放在文章文件夹里，用 `[下载](files/xxx.pdf)` 链接即可。

## 4. 本地预览

需要 Node.js 18 及以上（`brew install node`）。

```bash
npm install      # 第一次运行
npm run dev      # 打开 http://localhost:4000 ，改文件后自动重新构建，刷新浏览器即可
npm run build    # 只构建到 dist/
```

## 5. 发布到 GitHub Pages

1. 在 GitHub 新建仓库：
   - 名为 `<用户名>.github.io`：网站地址是 `https://<用户名>.github.io/`（推荐）
   - 其他名字（如 `blog-site`）：网站地址是 `https://<用户名>.github.io/blog-site/`，子路径会自动处理
2. 修改 `site.config.js` 里的 `title`、`author`、`siteUrl`、`social` 等。
3. 推送代码：
   ```bash
   git init -b main
   git add .
   git commit -m "Init blog"
   git remote add origin git@github.com:<用户名>/<仓库名>.git
   git push -u origin main
   ```
4. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
5. 之后每次推送到 `main`，Actions 会自动构建并发布，在仓库的 **Actions** 页可以看到进度，通常一分钟内完成。

### 日常更新：一键发布

```bash
npm run deploy -- "提交说明"   # 例：npm run deploy -- "新增文章：hello world"
npm run deploy                 # 不写说明时自动用 "Update blog 2026-12-12 21:30"
```

`scripts/publish.js` 会依次：

1. 先本地构建一次，文章有错误（缺 title、日期写错、slug 重复等）就停下，不会推送坏的内容
2. `git add -A` 并 `git commit`（没有改动就跳过）
3. `git push origin <当前分支>`

推送后在仓库的 **Actions** 页能看到发布进度。

## 6. 常见修改

| 想改什么 | 改哪里 |
| --- | --- |
| 站名、作者、社交链接、每页篇数、日期语言 | `site.config.js` |
| 顶栏导航的文字和顺序 | `site.config.js` 的 `nav` |
| 栏目介绍文字 | `site.config.js` 的 `columns` |
| Logo、网站图标 | `static/logo.svg`、`static/favicon.svg` |
| 颜色、字体、间距 | `theme/assets/style.css` 开头的变量 |
| 页面结构 | `theme/templates.js` |
| About / Projects | `content/pages/about.md`、`content/pages/projects.md` |

`content/posts/` 下的三篇文章是示例，可以直接删除。
