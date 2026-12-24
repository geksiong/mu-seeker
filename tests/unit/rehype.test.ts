import { unified } from '@astrojs/markdown-remark';
import { expect, it } from 'vitest';
import { articleLinks, verses } from '../../src/markdown/rehype';

const html = async (markdown: string, base = '/') => {
  const renderer = await unified({ rehypePlugins: [[articleLinks, { base }], verses] }).createRenderer({} as any);
  return (await renderer.render(markdown)).code;
};
it('marks links to other sites, with the icon beside the last word', async () => {
  expect(await html('[Red Pine](https://example.org)')).toContain('target="_blank" rel="noopener noreferrer">Red <span class="last">Pine<i class="leaves" aria-hidden="true"></i></span><span class="sr"> (opens');
});
it('puts the base path before internal links', async () => {
  expect(await html('[Heart](/library/heart/)', '/seeker/')).toContain('<a href="/seeker/library/heart/">Heart</a>');
});
it('turns broken lines in a quotation into verse', async () => {
  const out = await html('> one\\\n> two');
  expect(out.match(/<span>/g)).toHaveLength(2);
  expect(out).toContain('class="verse"');
});
