// 构建脚本：把 content/ 下的 Markdown 生成为 dist/ 下的静态网站。
// 用法：npm run build            （正式构建）
//       npm run build -- --drafts （同时构建 draft: true 的草稿）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import config from '../site.config.js';
import * as T from '../theme/templates.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const POSTS_DIR = path.join(CONTENT, 'posts');
const PAGES_DIR = path.join(CONTENT, 'pages');
const STATIC_DIR = path.join(ROOT, 'static');
const ASSETS_DIR = path.join(ROOT, 'theme', 'assets');
const OUT = path.join(ROOT, 'dist');
const INCLUDE_DRAFTS = process.argv.includes('--drafts');

// ---------- 路径工具 ----------
// base 形如 '' 或 '/blog-site'，站内所有链接都经过 url() 加上前缀。
const base = normalizeBase(process.env.BASE_PATH ?? config.basePath ?? '');
function normalizeBase(b) {
  b = String(b || '').trim().replace(/\/+$/, '');
  if (b && !b.startsWith('/')) b = '/' + b;
  return b;
}
export const url = (p = '/') => base + p;
const absUrl = (p) => config.siteUrl.replace(/\/+$/, '') + url(p);

export function slugify(s) {
  const slug = String(s)
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'untitled';
}

// ---------- Markdown ----------
const md = new MarkdownIt({
  html: true,
  linkify: true,
  highlight(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
    }
    return ''; // 交给 markdown-it 默认转义
  },
});

// 标题自动加 id，方便用 #锚点 链接到小节
md.core.ruler.push('heading_ids', (state) => {
  const seen = new Map();
  const tokens = state.tokens;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'heading_open') continue;
    const text = tokens[i + 1].children.map((t) => t.content).join('');
    let id = slugify(text);
    const n = seen.get(id) || 0;
    seen.set(id, n + 1);
    if (n) id = `${id}-${n}`;
    tokens[i].attrSet('id', id);
  }
});

// 以 / 开头的站内绝对路径（如 /images/a.png）自动加上 base 前缀
function prefixAttr(token, name) {
  const v = token.attrGet(name);
  if (v && v.startsWith('/') && !v.startsWith('//')) token.attrSet(name, url(v));
}
const defaultImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, idx, opts, env, self) => {
  prefixAttr(tokens[idx], 'src');
  tokens[idx].attrSet('loading', 'lazy');
  return defaultImage(tokens, idx, opts, env, self);
};
md.renderer.rules.link_open = (tokens, idx, opts, env, self) => {
  const t = tokens[idx];
  prefixAttr(t, 'href');
  const href = t.attrGet('href') || '';
  if (/^https?:\/\//.test(href)) {
    t.attrSet('target', '_blank');
    t.attrSet('rel', 'noopener');
  }
  return self.renderToken(tokens, idx, opts);
};

const stripHtml = (html) =>
  html.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

function truncate(s, n) {
  return s.length > n ? s.slice(0, n).trimEnd() + '…' : s;
}

// ---------- 日期 ----------
function toDate(v, where) {
  if (v instanceof Date && !isNaN(v)) return v;
  const d = new Date(String(v));
  if (isNaN(d)) throw new Error(`${where}: 无法识别的日期 "${v}"，请使用 YYYY-MM-DD 格式`);
  return d;
}
const fmt = (opts) => new Intl.DateTimeFormat(config.locale, { timeZone: 'UTC', ...opts });
export const formatDate = (d) => fmt({ year: 'numeric', month: 'short', day: 'numeric' }).format(d);
export const formatMonth = (d) =>
  config.locale.startsWith('zh')
    ? fmt({ year: 'numeric', month: 'long' }).format(d)
    : `${d.getUTCFullYear()} ${fmt({ month: 'long' }).format(d)}`;
export const isoDate = (d) => d.toISOString().slice(0, 10);

// ---------- 读取内容 ----------
function findPostFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name.startsWith('_')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const idx = path.join(p, 'index.md');
      if (fs.existsSync(idx)) out.push(idx);
      else out.push(...findPostFiles(p)); // 允许按年份等再分一层子目录
    }
  }
  return out;
}

function loadPosts() {
  const posts = [];
  const slugs = new Map();
  for (const file of findPostFiles(POSTS_DIR)) {
    const dir = path.dirname(file);
    const folder = path.basename(dir);
    const rel = path.relative(ROOT, file);
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    if (data.draft && !INCLUDE_DRAFTS) continue;
    if (!data.title) throw new Error(`${rel}: 缺少 title`);

    const m = folder.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
    const date = toDate(data.date ?? m?.[1], rel);
    const slug = slugify(data.slug || (m ? m[2] : folder));
    if (slugs.has(slug)) throw new Error(`文章 slug 重复："${slug}"（${slugs.get(slug)} 与 ${rel}）`);
    slugs.set(slug, rel);

    const html = md.render(content);
    const text = stripHtml(html);
    const column = String(data.column || config.defaultColumn);
    const tags = [].concat(data.tags || []).map(String);
    posts.push({
      title: String(data.title),
      date,
      slug,
      column,
      tags,
      draft: !!data.draft,
      // 没写 summary 时，取正文第一段
      summary: data.summary ? String(data.summary) : truncate(stripHtml(html.match(/<p>([\s\S]*?)<\/p>/)?.[1] || text), 160),
      html,
      text,
      dir,
      url: `/blog/${slug}/`,
    });
  }
  // 按发布时间倒序
  return posts.sort((a, b) => b.date - a.date || a.title.localeCompare(b.title));
}

function loadPage(name) {
  const file = path.join(PAGES_DIR, `${name}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  return { ...data, html: md.render(content) };
}

// ---------- 输出工具 ----------
function writePage(route, html) {
  // route 形如 '/blog/' → dist/blog/index.html
  const file = route.endsWith('.html') || route.endsWith('.xml') || route.endsWith('.json')
    ? path.join(OUT, route)
    : path.join(OUT, route, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function copyDir(src, dest, skip = () => false) {
  if (!fs.existsSync(src)) return;
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue; // 跳过 .DS_Store、.gitkeep 等
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (skip(s, e)) continue;
    if (e.isDirectory()) copyDir(s, d, skip);
    else {
      fs.mkdirSync(dest, { recursive: true });
      fs.copyFileSync(s, d);
    }
  }
}

// 分页：第 1 页在 baseRoute，第 n 页在 baseRoute + 'page/n/'
function paginate(items, baseRoute, render) {
  const size = config.pageSize;
  const total = Math.max(1, Math.ceil(items.length / size));
  const routeOf = (n) => (n === 1 ? baseRoute : `${baseRoute}page/${n}/`);
  for (let n = 1; n <= total; n++) {
    const pager = { current: n, total, routeOf };
    writePage(routeOf(n), render(items.slice((n - 1) * size, n * size), pager));
  }
}

function groupBy(posts, key) {
  const map = new Map();
  for (const p of posts) {
    for (const k of [].concat(p[key])) {
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(p);
    }
  }
  return map;
}

// ---------- 构建 ----------
function build() {
  const t0 = Date.now();
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const posts = loadPosts();
  const columns = groupBy(posts, 'column');
  const tags = groupBy(posts, 'tags');
  const ctx = { config, url, formatDate, formatMonth, isoDate, slugify };

  // 静态资源
  copyDir(STATIC_DIR, OUT);
  copyDir(ASSETS_DIR, path.join(OUT, 'assets'));

  // 首页：按年月分组
  paginate(posts, '/', (items, pager) => T.home(ctx, items, pager));

  // Blog：Karpathy 风格列表（日期 / 标题 / 摘要）
  paginate(posts, '/blog/', (items, pager) =>
    T.postList(ctx, { title: 'Blog', active: '/blog/', items, pager }));

  // 单篇文章 + 文章目录中的图片等资源
  posts.forEach((post, i) => {
    const newer = posts[i - 1];
    const older = posts[i + 1];
    writePage(post.url, T.post(ctx, post, { newer, older }));
    copyDir(post.dir, path.join(OUT, post.url), (s, e) => e.isFile() && path.basename(s) === 'index.md');
  });

  // 栏目
  const columnList = [...columns.entries()]
    .map(([name, list]) => ({ name, slug: slugify(name), count: list.length, latest: list[0], desc: config.columns?.[name] || '' }))
    .sort((a, b) => (a.name === config.defaultColumn) - (b.name === config.defaultColumn) || b.latest.date - a.latest.date);
  writePage('/columns/', T.columnIndex(ctx, columnList));
  for (const c of columnList) {
    paginate(columns.get(c.name), `/columns/${c.slug}/`, (items, pager) =>
      T.postList(ctx, { title: c.name, kicker: 'Column', desc: c.desc, active: '/columns/', items, pager }));
  }

  // 标签
  const tagList = [...tags.entries()]
    .map(([name, list]) => ({ name, slug: slugify(name), count: list.length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  writePage('/tags/', T.tagIndex(ctx, tagList));
  for (const t of tagList) {
    paginate(tags.get(t.name), `/tags/${t.slug}/`, (items, pager) =>
      T.postList(ctx, { title: `#${t.name}`, kicker: 'Tag', active: '', items, pager }));
  }

  // 独立页面
  writePage('/about/', T.page(ctx, { title: 'About me', active: '/about/', ...loadPage('about') }));
  writePage('/projects/', T.projects(ctx, { title: 'Projects', active: '/projects/', ...loadPage('projects') }));
  writePage('/404.html', T.notFound(ctx));

  // 搜索索引、RSS、sitemap
  writePage('/search.json', JSON.stringify(posts.map((p) => ({
    title: p.title,
    url: url(p.url),
    date: formatDate(p.date),
    column: p.column,
    tags: p.tags,
    summary: p.summary,
    text: truncate(p.text, 5000),
  }))));
  writePage('/rss.xml', T.rss(ctx, posts.slice(0, 20), absUrl));
  const routes = ['/', '/blog/', '/columns/', '/tags/', '/about/', '/projects/', ...posts.map((p) => p.url),
    ...columnList.map((c) => `/columns/${c.slug}/`), ...tagList.map((t) => `/tags/${t.slug}/`)];
  writePage('/sitemap.xml', T.sitemap(routes.map(absUrl)));
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

  console.log(`✓ 构建完成：${posts.length} 篇文章，${columnList.length} 个栏目，${tagList.length} 个标签 → dist/ (${Date.now() - t0}ms${base ? `, base=${base}` : ''})`);
}

try {
  build();
} catch (err) {
  console.error('✗ 构建失败：' + err.message);
  process.exit(1);
}
