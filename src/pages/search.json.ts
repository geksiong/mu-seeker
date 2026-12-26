/* Everything that can be searched, gathered when the site is built. */
import { render } from 'astro:content';
import { list } from '../lib/content';
import { sections } from '../lib/plain';
import type { Doc } from '../lib/search';
import { href } from '../lib/site';

export async function GET() {
  const doc = (kind: string, title: string, path: string, summary: string, ...texts: string[]): Doc =>
    ({ kind, title, url: href(path), summary, passages: texts.map(text => ({ heading: '', url: href(path), text })) });
  const [library, koans, sits, experiments, lineage, questions, traditions, verse, teachings, branches, modern, chants, everyday, month, shelfpath] = await Promise.all([
    list('library'), list('koans'), list('sits'), list('experiments'), list('lineage'), list('questions'), list('traditions'), list('verse'), list('teachings'), list('branches'), list('modern'), list('chants'), list('everyday'), list('month'), list('shelfpath')]);

  const articles = await Promise.all(library.map(async (a): Promise<Doc> => {
    const url = href(`/library/${a.id}/`), { headings } = await render(a);
    return { kind: 'Article', title: a.data.title, url, summary: a.data.summary, passages: [
      ...sections(a.body ?? '', headings).map(s => ({ heading: s.heading, url: s.slug ? `${url}#${s.slug}` : url, text: s.text })),
      { heading: 'Go further', url: `${url}#go-further`, text: a.data.read.map(r => `${r.title}. ${r.note}`).join(' ') }
    ] };
  }));
  const docs: Doc[] = [
    ...articles,
    doc('Overview', 'What is Zen?', '/zen/', 'A short overview: what it is, what it stands on, and why it is still Buddhism.'),
    doc('Overview', 'About Seeker', '/about/', 'What Seeker is, how it was written, and what it cannot do.', 'Drafted by Claude, an AI model. The journal stays on this device.'),
    doc('Library', 'A short path', '/library/short-path/', 'Five articles, and something to do after each.', ...shelfpath.map(({ data: s }) => `${s.name}. ${s.why}`)),
    ...verse.map(({ id, data: v }) => doc('What is Zen?', v.line, `/zen/#verse-${id}`, '', v.meaning)),
    ...teachings.map(({ id, data: t }) => doc('What is Zen?', t.name, `/zen/#teaching-${id}`, t.plain, `${t.zen} ${t.today}`)),
    ...branches.map(({ id, data: b }) => doc('What is Zen?', b.name, `/zen/#branch-${id}`, b.what, b.zen)),
    ...modern.map(({ id, data: m }) => doc('What is Zen?', m.name, `/zen/#modern-${id}`, m.text, m.try)),
    ...koans.map(({ id, data: k }) => doc('Koan', k.name, `/inquire/koan/?koan=${id}`, k.ask, k.text, `${k.context} ${k.source}`)),
    ...experiments.map(({ id, data: e }) => doc('Experiment', e.name, `/inquire/${id}/`, e.summary)),
    ...sits.map(({ id, data: s }) => doc('Sit', s.name, `/sit/${id}/`, s.summary, [s.about, s.native].filter(Boolean).join(' '))),
    ...chants.map(({ id, data: c }) => doc('Chant', c.name, `/sit/chant/?chant=${id}`, c.about, c.lines.map(l => `${l.text}. ${l.meaning}`).join(' '))),
    doc('Sit', 'Rounds', '/sit/rounds/', 'Sit, walk, and sit again, with bells between, as in a Zen hall.'),
    doc('Sit', 'A first month', '/sit/month/', 'A gentle order for beginners, week by week.', ...month.map(({ data: m }) => `${m.name}. ${m.why} ${m.stuck}`)),
    ...everyday.map(({ id, data: e }) => doc('Off the cushion', e.name, `/sit/everyday/#${id}`, '', e.text)),
    ...lineage.map(({ id, data: n }) => doc('Lineage', n.name, `/trace/#${id}`, n.summary, `${n.story} ${n.history}`)),
    ...questions.flatMap(({ id, data: q }) => traditions.map(t => {
      const a = q.answers[t.id];
      return doc('Comparison', `${q.name}: Zen and ${t.data.name}`, `/compare/?q=${id}&with=${t.id}`, a.view, `${a.meets} ${a.parts}`);
    }))
  ];
  return Response.json(docs);
}
