'use strict';
// 与博客后台保持一致的两条显示规则。

// 后台按韩国时间显示日期；构建环境和文章时间都用 UTC，直接显示会有文章早一天。
const date = hexo.extend.helper.get('date');
hexo.extend.helper.register('date', function (value, format) {
  return date.call(Object.create(this, { config: { value: { ...this.config, timezone: 'Asia/Seoul' } } }), value, format);
});

// 标准 Markdown 不认「中文标点紧贴 **」的粗体，读者会直接看到星号；含中文的 **…** 一律按粗体处理。
hexo.extend.filter.register('marked:extensions', extensions => {
  extensions.push({
    name: 'chineseStrong', level: 'inline',
    start: source => source.indexOf('**'),
    tokenizer(source) {
      const match = /^\*\*(?![\s*])((?:[^*\n]|\*(?!\*))*?[^\s*])\*\*(?!\*)/.exec(source);
      if (match && match[1].split('`').length % 2 && /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(match[1])) return { type: 'strong', raw: match[0], text: match[1], tokens: this.lexer.inlineTokens(match[1]) };
    }
  });
});
