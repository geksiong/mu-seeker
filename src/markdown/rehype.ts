/* Small transforms applied to every article. */
interface Node { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] }

const element = (tagName: string, properties: Record<string, unknown>, children: Node[] = []): Node => ({ type: 'element', tagName, properties, children });
const text = (value: string): Node => ({ type: 'text', value });
const walk = (node: Node, visit: (n: Node) => void) => { visit(node); node.children?.forEach(c => walk(c, visit)); };

/** Adds the site's base path to internal links, and the "opens elsewhere" mark to external ones. */
export function articleLinks({ base = '/' } = {}) {
  const root = base.replace(/\/$/, '');
  return (tree: Node) => walk(tree, node => {
    const href = node.properties?.href;
    if (node.tagName !== 'a' || typeof href !== 'string') return;
    if (href.startsWith('/')) { node.properties!.href = root + href; return; }
    if (!/^https?:/.test(href)) return;
    Object.assign(node.properties!, { target: '_blank', rel: 'noopener noreferrer' });
    /* the icon stays on the same line as the last word */
    const last = node.children!.at(-1), icon = element('i', { className: ['leaves'], ariaHidden: 'true' }), tail: Node[] = [icon];
    if (last?.type === 'text' && last.value) {
      const cut = last.value.lastIndexOf(' ') + 1;
      tail.unshift(text(last.value.slice(cut)));
      last.value = last.value.slice(0, cut);
    }
    node.children!.push(element('span', { className: ['last'] }, tail), element('span', { className: ['sr'] }, [text(' (opens another site in a new tab)')]));
  });
}

/** Turns quoted lines ending in a hard break into verse lines, so that wrapped lines can hang. */
export function verses() {
  return (tree: Node) => walk(tree, quote => {
    if (quote.tagName !== 'blockquote') return;
    quote.children?.filter(p => p.tagName === 'p' && p.children?.some(c => c.tagName === 'br')).forEach(p => {
      const lines: Node[][] = [[]];
      p.children!.forEach(c => c.tagName === 'br' ? lines.push([]) : lines.at(-1)!.push(c));
      p.properties = { ...p.properties, className: ['verse'] };
      p.children = lines.map(l => element('span', {}, [...l, text(' ')]));
    });
  });
}

const vietnameseWord = /([\p{L}\p{M}]*[ĂăĐđĨĩŨũƠơƯư\u1EA0-\u1EF9][\p{L}\p{M}]*)/u;

/** Marks Vietnamese words as such. The site's fonts lack some of their letters, so each word is set whole in another font. */
export function vietnamese() {
  return (tree: Node) => walk(tree, node => {
    if (node.properties?.lang === 'vi' || !node.children?.some(c => c.type === 'text' && vietnameseWord.test(c.value!))) return;
    node.children = node.children.flatMap(c => c.type !== 'text' ? [c] : c.value!.split(vietnameseWord)
      .map((part, i) => i % 2 ? element('span', { lang: 'vi' }, [text(part)]) : text(part)).filter(n => n.value !== ''));
  });
}
