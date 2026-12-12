// 前端脚本：主题切换 + ⌘K 搜索。无第三方依赖。
(function () {
  var root = document.documentElement;
  var base = document.body.dataset.base || '';

  // ---------- 主题切换 ----------
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      localStorage.setItem('theme', next);
    });
  });

  // ---------- 搜索 ----------
  var modal = document.querySelector('[data-search-modal]');
  var input = document.querySelector('[data-search-input]');
  var list = document.querySelector('[data-search-results]');
  var index = null;
  var selected = 0;

  function loadIndex() {
    if (index) return Promise.resolve(index);
    return fetch(base + '/search.json')
      .then(function (r) { return r.json(); })
      .then(function (data) { index = data; return data; });
  }

  function open() {
    modal.hidden = false;
    input.value = '';
    list.innerHTML = '';
    setTimeout(function () { input.focus(); }, 0);
    loadIndex();
  }
  function close() { modal.hidden = true; }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function highlight(text, terms) {
    var html = escapeHtml(text);
    terms.forEach(function (t) {
      var re = new RegExp('(' + escapeHtml(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      html = html.replace(re, '<mark>$1</mark>');
    });
    return html;
  }
  function snippet(text, term) {
    var i = text.toLowerCase().indexOf(term);
    if (i < 0) return text.slice(0, 120);
    var start = Math.max(0, i - 40);
    return (start > 0 ? '…' : '') + text.slice(start, start + 140) + '…';
  }

  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { list.innerHTML = ''; return; }
    var results = [];
    index.forEach(function (p) {
      var title = p.title.toLowerCase();
      var meta = (p.column + ' ' + p.tags.join(' ')).toLowerCase();
      var body = (p.summary + ' ' + p.text).toLowerCase();
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], s = 0;
        if (title.indexOf(t) >= 0) s += 10;
        if (meta.indexOf(t) >= 0) s += 5;
        if (body.indexOf(t) >= 0) s += 1;
        if (!s) return; // 所有关键词都要命中
        score += s;
      }
      results.push({ p: p, score: score });
    });
    results.sort(function (a, b) { return b.score - a.score; });
    selected = 0;
    if (!results.length) {
      list.innerHTML = '<li class="r-empty">没有找到相关文章</li>';
      return;
    }
    list.innerHTML = results.slice(0, 20).map(function (r, i) {
      var p = r.p;
      return '<li><a href="' + p.url + '"' + (i === 0 ? ' class="selected"' : '') + '>' +
        '<div class="r-title">' + highlight(p.title, terms) + '</div>' +
        '<div class="r-meta">' + escapeHtml(p.date) + ' · ' + escapeHtml(p.column) +
        (p.tags.length ? ' · ' + escapeHtml(p.tags.join(', ')) : '') + '</div>' +
        '<div class="r-snippet">' + highlight(snippet(p.summary + ' ' + p.text, terms[0]), terms) + '</div>' +
        '</a></li>';
    }).join('');
  }

  function move(delta) {
    var links = list.querySelectorAll('a');
    if (!links.length) return;
    links[selected] && links[selected].classList.remove('selected');
    selected = (selected + delta + links.length) % links.length;
    links[selected].classList.add('selected');
    links[selected].scrollIntoView({ block: 'nearest' });
  }

  document.querySelectorAll('[data-search-open]').forEach(function (b) { b.addEventListener('click', open); });
  document.querySelectorAll('[data-search-close]').forEach(function (b) { b.addEventListener('click', close); });
  input.addEventListener('input', function () {
    var q = input.value;
    loadIndex().then(function () { if (input.value === q) search(q); });
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') {
      var a = list.querySelectorAll('a')[selected];
      if (a) location.href = a.href;
    }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      modal.hidden ? open() : close();
    } else if (e.key === 'Escape' && !modal.hidden) {
      close();
    } else if (e.key === '/' && modal.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault();
      open();
    }
  });
})();
