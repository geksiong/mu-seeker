/* Turns an article into plain text, one piece for each heading. */
export const plain = (markdown: string) => markdown
  .replace(/<[^>]+>/g, ' ').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/^\s*(?:>|[-*]|\d+\.)\s+/gm, '').replace(/^>\s*$/gm, '').replace(/\\$/gm, '').replace(/[*`]|(?<!\w)_|_(?!\w)/g, '')
  .replace(/(^|[\s(—–])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(“])'/g, '$1‘').replace(/'/g, '’')
  .replace(/\s+/g, ' ').trim();

/** Pairs the text under each heading with that heading's address. */
export function sections(body: string, headings: { slug: string; text: string }[]) {
  const [lead, ...rest] = body.split(/^#{2,3} .*$/m);
  if (rest.length !== headings.length) throw new Error(`Found ${rest.length} pieces of text for ${headings.length} headings`);
  return [{ heading: '', slug: '', text: plain(lead) }, ...rest.map((text, i) => ({ heading: headings[i].text, slug: headings[i].slug, text: plain(text) }))].filter(s => s.text || s.heading);
}
