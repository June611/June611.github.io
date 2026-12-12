// HTML 模板。所有页面共用 layout()：顶栏（sticky）+ 内容 + 底部（跟随内容滚动）。
// ctx 由 build.js 传入：{ config, url, formatDate, formatMonth, isoDate, slugify }

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICONS = {
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.01c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.64V21h-4V9.75Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
};

// ---------- 公共布局 ----------
export function layout(ctx, { title, description, active = '', body, bodyClass = '' }) {
  const { config, url } = ctx;
  const pageTitle = title ? `${title} · ${config.title}` : config.title;
  const nav = config.nav
    .map((n) => `<a href="${url(n.url)}"${n.url === active ? ' class="active" aria-current="page"' : ''}>${esc(n.label)}</a>`)
    .join('');
  const socialHref = { email: (v) => `mailto:${v}`, x: (v) => v, linkedin: (v) => v, github: (v) => v };
  const social = Object.entries(config.social || {})
    .filter(([k, v]) => v && ICONS[k])
    .map(([k, v]) => `<a href="${esc(socialHref[k](v))}" aria-label="${k}" title="${k}"${k === 'email' ? '' : ' target="_blank" rel="noopener"'}>${ICONS[k]}</a>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="${config.locale.startsWith('zh') ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description || config.description)}">
<link rel="icon" href="${url('/favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(config.title)}" href="${url('/rss.xml')}">
<link rel="stylesheet" href="${url('/assets/style.css')}">
<script>(function(){var t=localStorage.getItem('theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t})()</script>
</head>
<body class="${bodyClass}" data-base="${esc(url(''))}">
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="${url('/')}"><img src="${url('/logo.svg')}" alt="" width="28" height="28"><span>${esc(config.title)}</span></a>
    <nav class="nav">
      <button class="search-btn" type="button" data-search-open aria-label="Search">${ICONS.search}<span>Search</span><kbd>⌘K</kbd></button>
      ${nav}
    </nav>
  </div>
</header>
<main class="main">
${body}
</main>
<footer class="footer">
  <div class="footer-inner">
    <div class="footer-left">
      <span>${esc(config.author)} © ${new Date().getFullYear()}</span>
      <a href="${url('/rss.xml')}">RSS Feed</a>
      <button type="button" class="theme-btn" data-theme-toggle aria-label="切换主题">Theme <span class="i-moon">${ICONS.moon}</span><span class="i-sun">${ICONS.sun}</span></button>
    </div>
    <div class="footer-social">${social}</div>
  </div>
</footer>
<div class="search-modal" data-search-modal hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-panel" role="dialog" aria-label="Search">
    <div class="search-input-row">${ICONS.search}<input type="search" placeholder="搜索文章标题、内容、栏目、标签…" autocomplete="off" data-search-input><kbd data-search-close>Esc</kbd></div>
    <ul class="search-results" data-search-results></ul>
  </div>
</div>
<script src="${url('/assets/main.js')}" defer></script>
</body>
</html>
`;
}

// ---------- 小组件 ----------
function tagLinks(ctx, tags) {
  return tags.map((t) => `<a href="${ctx.url(`/tags/${ctx.slugify(t)}/`)}">${esc(t)}</a>`).join(', ');
}

function columnLink(ctx, column) {
  return `<a class="column-pill" href="${ctx.url(`/columns/${ctx.slugify(column)}/`)}">${esc(column)}</a>`;
}

function pagination(ctx, pager) {
  if (!pager || pager.total <= 1) return '';
  const { current, total, routeOf } = pager;
  const link = (n, label = n, cls = '') =>
    `<a class="${cls}${n === current ? ' current' : ''}" href="${ctx.url(routeOf(n))}"${n === current ? ' aria-current="page"' : ''}>${label}</a>`;
  // 页数多时只显示首尾和当前页附近
  const nums = [];
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - current) <= 2) nums.push(link(n));
    else if (nums[nums.length - 1] !== '<span class="gap">…</span>') nums.push('<span class="gap">…</span>');
  }
  const prev = current > 1 ? link(current - 1, '‹ Prev', 'step') : '';
  const next = current < total ? link(current + 1, 'Next ›', 'step') : '';
  return `<nav class="pagination" aria-label="分页">${prev}${nums.join('')}${next}</nav>`;
}

// ---------- 首页：按年月分组（参考 philschmid.de） ----------
export function home(ctx, items, pager) {
  const groups = [];
  for (const p of items) {
    const key = ctx.formatMonth(p.date);
    if (!groups.length || groups[groups.length - 1].key !== key) groups.push({ key, posts: [] });
    groups[groups.length - 1].posts.push(p);
  }
  const body = `
<div class="container">
  ${groups.length ? groups.map((g) => `
  <section class="month-group">
    <h2 class="month-label">${esc(g.key)}</h2>
    <ul class="month-posts">
      ${g.posts.map((p) => `
      <li>
        <a class="post-title" href="${ctx.url(p.url)}">${esc(p.title)}</a>
        <div class="post-meta"><time datetime="${ctx.isoDate(p.date)}">${ctx.formatDate(p.date)}</time>${p.tags.length ? ` — ${tagLinks(ctx, p.tags)}` : ''}</div>
      </li>`).join('')}
    </ul>
  </section>`).join('') : '<p class="empty">还没有文章。</p>'}
  ${pagination(ctx, pager)}
</div>`;
  return layout(ctx, { title: pager.current > 1 ? `Page ${pager.current}` : '', active: '/', body, bodyClass: 'page-home' });
}

// ---------- 文章列表：日期 / 标题 / 摘要（参考 karpathy.github.io） ----------
export function postList(ctx, { title, kicker, desc, active, items, pager }) {
  const body = `
<div class="container narrow">
  <header class="list-header">
    ${kicker ? `<div class="kicker">${esc(kicker)}</div>` : ''}
    <h1>${esc(title)}</h1>
    ${desc ? `<p class="list-desc">${esc(desc)}</p>` : ''}
  </header>
  <ul class="post-list">
    ${items.map((p) => `
    <li class="post-item">
      <div class="post-item-meta"><time datetime="${ctx.isoDate(p.date)}">${ctx.formatDate(p.date)}</time> · ${columnLink(ctx, p.column)}</div>
      <a class="post-item-title" href="${ctx.url(p.url)}">${esc(p.title)}</a>
      <p class="post-item-summary">${esc(p.summary)}</p>
    </li>`).join('')}
  </ul>
  ${pagination(ctx, pager)}
</div>`;
  return layout(ctx, { title: pager.current > 1 ? `${title} · Page ${pager.current}` : title, active, body });
}

// ---------- 单篇文章 ----------
export function post(ctx, p, { newer, older }) {
  const body = `
<article class="container narrow article">
  <header class="article-header">
    <h1>${esc(p.title)}${p.draft ? ' <span class="draft">DRAFT</span>' : ''}</h1>
    <div class="article-meta">
      <time datetime="${ctx.isoDate(p.date)}">${ctx.formatDate(p.date)}</time>
      <span>·</span>${columnLink(ctx, p.column)}
      ${p.tags.length ? `<span>·</span><span class="article-tags">${tagLinks(ctx, p.tags)}</span>` : ''}
    </div>
  </header>
  <div class="prose">
${p.html}
  </div>
  <nav class="article-nav">
    ${older ? `<a class="older" href="${ctx.url(older.url)}"><small>← 上一篇</small><span>${esc(older.title)}</span></a>` : '<span></span>'}
    ${newer ? `<a class="newer" href="${ctx.url(newer.url)}"><small>下一篇 →</small><span>${esc(newer.title)}</span></a>` : '<span></span>'}
  </nav>
</article>`;
  return layout(ctx, { title: p.title, description: p.summary, active: '/blog/', body, bodyClass: 'page-post' });
}

// ---------- 栏目 / 标签索引 ----------
export function columnIndex(ctx, columns) {
  const body = `
<div class="container narrow">
  <header class="list-header"><h1>Column</h1><p class="list-desc">按栏目浏览全部文章。</p></header>
  <ul class="column-list">
    ${columns.map((c) => `
    <li>
      <a class="column-name" href="${ctx.url(`/columns/${c.slug}/`)}">${esc(c.name)}</a>
      <span class="column-count">${c.count} 篇</span>
      ${c.desc ? `<p class="column-desc">${esc(c.desc)}</p>` : ''}
      <p class="column-latest">最新：<a href="${ctx.url(c.latest.url)}">${esc(c.latest.title)}</a></p>
    </li>`).join('')}
  </ul>
</div>`;
  return layout(ctx, { title: 'Column', active: '/columns/', body });
}

export function tagIndex(ctx, tags) {
  const body = `
<div class="container narrow">
  <header class="list-header"><h1>Tags</h1></header>
  <div class="tag-cloud">
    ${tags.map((t) => `<a href="${ctx.url(`/tags/${t.slug}/`)}">#${esc(t.name)} <sup>${t.count}</sup></a>`).join('')}
  </div>
</div>`;
  return layout(ctx, { title: 'Tags', body });
}

// ---------- 普通页面 / 项目页 ----------
export function page(ctx, { title, active, html = '' }) {
  const body = `
<article class="container narrow article">
  <header class="article-header"><h1>${esc(title)}</h1></header>
  <div class="prose">${html}</div>
</article>`;
  return layout(ctx, { title, active, body });
}

export function projects(ctx, { title, active, html = '', projects: list = [] }) {
  const body = `
<div class="container narrow">
  <header class="list-header"><h1>${esc(title)}</h1></header>
  ${html ? `<div class="prose">${html}</div>` : ''}
  <ul class="post-list">
    ${list.map((p) => `
    <li class="post-item">
      ${p.date || p.tags ? `<div class="post-item-meta">${esc(p.date || '')}${p.date && p.tags ? ' · ' : ''}${esc([].concat(p.tags || []).join(', '))}</div>` : ''}
      ${p.link ? `<a class="post-item-title" href="${esc(p.link.startsWith('/') ? ctx.url(p.link) : p.link)}"${p.link.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(p.name)}</a>` : `<span class="post-item-title">${esc(p.name)}</span>`}
      ${p.description ? `<p class="post-item-summary">${esc(p.description)}</p>` : ''}
    </li>`).join('')}
  </ul>
</div>`;
  return layout(ctx, { title, active, body });
}

export function notFound(ctx) {
  const body = `
<div class="container narrow article">
  <header class="article-header"><h1>404</h1></header>
  <p>页面不存在。<a href="${ctx.url('/')}">回到首页</a></p>
</div>`;
  return layout(ctx, { title: '404', body });
}

// ---------- RSS / sitemap ----------
export function rss(ctx, posts, absUrl) {
  const { config } = ctx;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(config.title)}</title>
  <link>${absUrl('/')}</link>
  <description>${esc(config.description)}</description>
  <atom:link href="${absUrl('/rss.xml')}" rel="self" type="application/rss+xml"/>
  ${posts.map((p) => `<item>
    <title>${esc(p.title)}</title>
    <link>${absUrl(p.url)}</link>
    <guid>${absUrl(p.url)}</guid>
    <pubDate>${p.date.toUTCString()}</pubDate>
    <category>${esc(p.column)}</category>
    <description>${esc(p.summary)}</description>
  </item>`).join('\n  ')}
</channel>
</rss>
`;
}

export function sitemap(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}
</urlset>
`;
}
