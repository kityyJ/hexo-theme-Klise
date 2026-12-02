(function () {
  var btn = document.getElementById('search-toggle');
  if (!btn) return;
  var data = null, overlay, input, list;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mark(text, words) {
    var out = esc(text);
    words.forEach(function (w) { if (w) out = out.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), function (m) { return '<mark>' + m + '</mark>'; }); });
    return out;
  }
  function build() {
    overlay = document.createElement('div');
    overlay.className = 'search-overlay';
    overlay.innerHTML = '<div class="search-box" role="dialog" aria-label="搜索文章"><div class="search-head"><input type="search" placeholder="搜索文章标题、内容、标签…" autocomplete="off"><button type="button" class="search-close" aria-label="关闭">esc</button></div><ul class="search-results"></ul></div>';
    document.body.appendChild(overlay);
    input = overlay.querySelector('input');
    list = overlay.querySelector('.search-results');
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    overlay.querySelector('.search-close').addEventListener('click', close);
    input.addEventListener('input', run);
  }
  function load() {
    if (data) return Promise.resolve(data);
    return fetch('/search.json').then(function (r) { return r.json(); }).then(function (d) { data = d; return d; });
  }
  function run() {
    var q = input.value.trim();
    if (!q) { list.innerHTML = ''; return; }
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    load().then(function (posts) {
      var hits = [];
      posts.forEach(function (p) {
        var title = p.title.toLowerCase(), body = p.locked ? '' : p.content.toLowerCase(), meta = p.locked ? '' : (p.tags.concat(p.categories)).join(' ').toLowerCase();
        var score = 0, ok = words.every(function (w) {
          var s = (title.indexOf(w) > -1 ? 10 : 0) + (meta.indexOf(w) > -1 ? 5 : 0) + (body.indexOf(w) > -1 ? 1 : 0);
          score += s; return s > 0;
        });
        if (ok) hits.push({ p: p, score: score });
      });
      // 搜索词和某篇标题完全一样时，只显示这一篇
      var exact = hits.filter(function (h) { return h.p.title.trim().toLowerCase() === q.toLowerCase(); });
      if (exact.length) hits = exact;
      hits.sort(function (a, b) { return b.score - a.score; });
      if (!hits.length) { list.innerHTML = '<li class="search-empty">没有找到相关文章</li>'; return; }
      list.innerHTML = hits.slice(0, 30).map(function (h) {
        var p = h.p, body = p.content;
        if (p.locked) {
          var inner = '<span class="search-title">' + (p.password ? '🔒 ' : '') + mark(p.title, words) + '</span><span class="search-date">' + esc(p.date) + '</span><span class="search-snippet">' + (p.password ? '需要密码才能阅读' : '隐藏文章') + '</span>';
          return '<li class="search-locked">' + (p.url ? '<a href="' + esc(p.url) + '">' + inner + '</a>' : '<div class="search-nolink">' + inner + '</div>') + '</li>';
        }
        var i = body.toLowerCase().indexOf(words[0]);
        var start = Math.max(0, i - 30), snippet = i > -1 ? (start ? '…' : '') + body.slice(start, start + 110) + '…' : body.slice(0, 100) + '…';
        return '<li><a href="' + esc(p.url) + '"><span class="search-title">' + mark(p.title, words) + '</span><span class="search-date">' + esc(p.date) + '</span><span class="search-snippet">' + mark(snippet, words) + '</span></a></li>';
      }).join('');
    }).catch(function () { list.innerHTML = '<li class="search-empty">搜索索引加载失败</li>'; });
  }
  function open() {
    if (!overlay) build();
    overlay.classList.add('show');
    document.documentElement.classList.add('search-open');
    setTimeout(function () { input.focus(); }, 30);
    load();
  }
  function close() {
    if (!overlay) return;
    overlay.classList.remove('show');
    document.documentElement.classList.remove('search-open');
  }
  btn.addEventListener('click', function (e) { e.preventDefault(); open(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && !/input|textarea/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); open(); }
  });
})();
