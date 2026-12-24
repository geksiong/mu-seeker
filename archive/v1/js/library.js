/* Library: list, article pages, and the "Read more" links used across the app. */
{
const { h } = S;
S.article = id => S.articles.find(a => a.id === id);
const minutes = a => Math.max(1, Math.round(a.body.split(/\s+/).length / 220));
const quotes = t => t.replace(/(^|[\s([*])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s([“])'/g, '$1‘').replace(/'/g, '’');

const out = url => url.startsWith('#') ? { href: url } : { href: url, target: '_blank', rel: 'noopener noreferrer' };
/* Links that leave the app get an arrow, kept on the same line as the last word, and a spoken note. */
const link = (url, text) => {
  if (url.startsWith('#')) return h('a', out(url), text);
  const cut = text.lastIndexOf(' ') + 1;
  return h('a', out(url), text.slice(0, cut), h('span', { class: 'last' }, text.slice(cut), h('i', { class: 'leaves', 'aria-hidden': 'true' })), h('span', { class: 'sr' }, ' (opens another site in a new tab)'));
};
/* [text](link), **bold** and *emphasis*, built as nodes and never as HTML */
const inline = text => text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map(p => {
  let m;
  if ((m = p.match(/^\[([^\]]+)\]\((.+)\)$/))) return link(m[2], quotes(m[1]));
  if ((m = p.match(/^\*\*(.+)\*\*$/))) return h('strong', {}, quotes(m[1]));
  if ((m = p.match(/^\*(.+)\*$/))) return h('em', {}, quotes(m[1]));
  return quotes(p);
});
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function render(body) {
  const parts = [];
  for (const block of body.trim().split(/\n(?=## )|\n\s*\n/)) {
    let rest = block.trim().split('\n'), run = [];
    const flush = () => { if (run.length) parts.push(h('p', {}, run.flatMap((l, i) => [i ? ' ' : '', ...inline(l)]))); run = []; };
    while (rest.length) {
      const l = rest[0], kind = l.startsWith('## ') ? '#' : l.startsWith('> ') ? '>' : l.startsWith('- ') ? '-' : l.startsWith('= ') ? '=' : '';
      if (!kind) { run.push(rest.shift()); continue; }
      flush();
      if (kind === '#') { const t = rest.shift().slice(3); parts.push(h('h2', { id: 's-' + slug(t), tabindex: -1 }, quotes(t))); continue; }
      const group = [];
      while (rest.length && rest[0].startsWith(kind + ' ')) group.push(rest.shift().slice(2));
      if (kind === '-') parts.push(h('ul', {}, group.map(g => h('li', {}, inline(g)))));
      if (kind === '>') { /* neighbouring quotations read as one */
        const p = group.length > 1 ? h('p', { class: 'verse' }, group.map(g => h('span', {}, inline(g), ' '))) : h('p', {}, inline(group[0])), last = parts.at(-1);
        last?.tagName === 'BLOCKQUOTE' ? last.append(p) : parts.push(h('blockquote', { class: 'passage' }, p));
      }
      if (kind === '=') parts.push(h('details', {}, h('summary', {}, 'The Chinese text'), h('div', { lang: 'zh-Hant', class: 'zh' }, group.map(g => h('p', {}, g)))));
    }
    flush();
  }
  return parts;
}

const card = a => h('li', {}, h('a', { href: '#/library/' + a.id }, h('strong', {}, a.title), h('span', {}, a.line), h('small', {}, `${minutes(a)} min read`)));
S.more = (id, text) => { const a = S.article(id); return a ? h('p', { class: 'more' }, h('a', { href: '#/library/' + id }, text || `Read more: ${a.title}`)) : null; };

S.pages.library = (main, id) => {
  const a = S.article(id);
  if (!a) {
    const intro = {
      'Start here': null,
      'The core texts': 'What each one covers, why Zen cares about it, and how to approach it. The Heart Sutra is here in full, and the Platform Sutra in an abridged translation.',
      'The ideas': 'The three that everything else depends on.',
      'Practice': null,
      'Beside Zen': 'Other traditions that asked the same questions: where they agree with Zen, and where the likeness ends.',
      'Zen then and now': 'Its real history, and its life in the modern world.'
    };
    main.append(h('header', { class: 'top' }, h('h1', {}, 'Library'), h('p', {}, 'Longer articles for when a few lines are not enough. Each ends with books and free translations, so you can carry on without this app.')));
    Object.keys(intro).forEach(g => main.append(h('section', { class: 'shelf' }, h('h2', {}, g), intro[g] && h('p', {}, intro[g]) ,
      h('ul', { class: 'list' }, g === 'Start here' && h('li', {}, h('a', { href: '#/ground' }, h('strong', {}, 'What is Zen?'), h('span', {}, 'A short overview: what it is, what it stands on, and why it is still Buddhism.'))), S.articles.filter(x => x.group === g).map(card)))));
    return;
  }
  const body = render(a.body), heads = body.filter(e => e.tagName === 'H2');
  const jump = e => h('li', {}, h('button', { type: 'button', class: 'link', onclick: () => { e.scrollIntoView({ behavior: S.calm() ? 'auto' : 'smooth' }); e.focus({ preventScroll: true }); } }, e.textContent));
  main.append(h('a', { class: 'back', href: '#/library' }, 'Library'), h('article', { class: 'read' },
    h('h1', {}, a.title), h('p', { class: 'lead' }, a.line), h('p', { class: 'soft' }, `${minutes(a)} min read`),
    heads.length > 3 && h('details', { class: 'inside' }, h('summary', {}, 'In this article'), h('ul', {}, heads.map(jump))),
    body,
    h('section', { class: 'after' }, h('h2', {}, 'Go further'), a.read.some(x => x[2] && !x[2].startsWith('#')) && h('p', { class: 'soft' }, 'Links marked ', h('i', { class: 'leaves', 'aria-hidden': 'true' }), h('span', { class: 'sr' }, 'as opening in a new tab'), ' leave this app and need a connection. Titles without a link are books to look for.'), h('ul', { class: 'books' }, a.read.map(([t, why, url]) => h('li', {}, url ? link(url, t) : h('strong', {}, t), h('span', {}, why))))),
    h('section', { class: 'after' }, h('h2', {}, 'Read next'), h('ul', { class: 'list' }, (a.next || ['heart', 'platform']).map(S.article).filter(Boolean).map(card)))));
};
}
