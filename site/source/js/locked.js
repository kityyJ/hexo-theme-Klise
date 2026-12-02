(function () {
  var box = document.querySelector('.locked-post');
  if (!box) return;
  var form = box.querySelector('.locked-form'), msg = box.querySelector('.locked-msg'), out = box.querySelector('.locked-content');
  function render(md) {
    md = String(md || '').replace(/^:::\s*(\w+)\s*(.*)\n([\s\S]*?)\n:::\s*$/gm, function (_, type, title, body) {
      return '<aside class="callout callout-' + type + '">' + (title ? '<strong>' + title + '</strong>' : '') + '\n\n' + body + '\n\n</aside>';
    });
    return window.marked ? window.marked.parse(md) : '<pre>' + md.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</pre>';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button');
    btn.disabled = true; msg.textContent = '校验中…';
    fetch(box.dataset.api + '/public/posts/' + encodeURIComponent(box.dataset.id) + '/unlock', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: form.password.value })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d }; });
    }).then(function (res) {
      if (res.status === 200 && typeof res.data.content === 'string') {
        out.innerHTML = render(res.data.content); form.remove(); return;
      }
      msg.textContent = res.status === 403 ? '密码错误' : res.status === 429 ? '尝试太多次，请稍后再试' : (res.data.error || '暂时无法解锁，请稍后再试');
    }).catch(function () { msg.textContent = '网络错误，请稍后再试'; })
      .then(function () { btn.disabled = false; });
  });
})();
