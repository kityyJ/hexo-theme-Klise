// 为带密码的文章生成只有标题和密码框的页面；正文只在服务器校验密码后由浏览器拉取
const fs = require('fs');
const path = require('path');
const API = 'https://jia-blog-api.opentex.workers.dev';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function lockedList() {
  try {
    const snap = JSON.parse(fs.readFileSync(path.join(hexo.base_dir, 'import/published-posts.json'), 'utf8'));
    return Array.isArray(snap.locked) ? snap.locked : [];
  } catch (e) { return []; }
}
hexo.locked_posts = lockedList;
hexo.extend.generator.register('locked-posts', function (locals) {
  const taken = new Set(locals.posts.map(p => '/' + decodeURI(String(p.path)).replace(/index\.html$/, '').split('/').filter(Boolean).join('/') + '/'));
  return lockedList().filter(item => item.password && !taken.has(item.url)).map(item => ({
    path: item.url.slice(1) + 'index.html',
    layout: ['page'],
    data: {
      title: item.title,
      date: item.date,
      comments: false,
      content: '<div class="locked-post" data-id="' + esc(item.id) + '" data-api="' + API + '">'
        + '<form class="locked-form"><p class="locked-tip">🔒 这篇文章需要密码才能阅读</p>'
        + '<input type="password" name="password" placeholder="输入密码" autocomplete="current-password" required>'
        + '<button type="submit">解锁</button><p class="locked-msg" role="status"></p></form>'
        + '<div class="locked-content"></div></div>'
        + '<script src="/js/marked.min.js" defer></script><script src="/js/locked.js" defer></script>'
    }
  }));
});
