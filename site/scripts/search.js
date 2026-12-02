// 生成 /search.json 供前台本地搜索使用
const strip = html => String(html || '')
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
hexo.extend.generator.register('search-index', function (locals) {
  const root = hexo.config.root || '/';
  const posts = locals.posts.filter(p => p.published !== false).sort('-date').map(p => ({
    title: p.title || '',
    url: (root + String(p.path)).replace(/index\.html$/, '').replace(/\/{2,}/g, '/'),
    date: p.date ? p.date.format('YYYY-MM-DD') : '',
    categories: p.categories ? p.categories.map(c => c.name) : [],
    tags: p.tags ? p.tags.map(t => t.name) : [],
    content: strip(p.content).slice(0, 4000)
  }));
  // 加锁文章只放标题和链接，绝不放正文
  const taken = new Set(posts.map(p => p.url));
  const locked = (typeof hexo.locked_posts === 'function' ? hexo.locked_posts() : [])
    .filter(item => !taken.has(item.url))
    .map(item => ({ title: item.title, url: item.url, date: item.date, categories: [], tags: [], content: '', locked: true }));
  return { path: 'search.json', data: JSON.stringify(posts.concat(locked)) };
});
