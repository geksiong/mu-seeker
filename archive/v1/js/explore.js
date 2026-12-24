/* Trace (lineage river), Compare, and Ground. */
{
const { h, svg } = S;

/* ---- Trace ---- */
S.pages.trace = (main, id) => {
  let mode = S.store.get('telling', 'story'), kind = 'all';
  const kinds = { all: 'Everything', person: 'People', text: 'Texts', family: 'Wider family' };
  const open = new Set(S.river.some(n => n.id === id) ? [id] : []);
  const lines = svg('svg', { class: 'threads', 'aria-hidden': 'true' });
  const list = h('ol', { class: 'river' });
  const wrap = h('div', { class: 'riverbed' }, lines, list);
  const rows = new Map();

  const body = n => {
    const box = h('div', { class: 'tale', id: 'tale-' + n.id });
    const paint = () => box.replaceChildren(
      S.choice('Which telling', [['story', 'The story told'], ['history', 'What historians say']], mode, v => { mode = v; S.store.set('telling', v); rows.forEach(r => r.repaint?.()); draw(); }, 'chips small'),
      h('p', {}, n[mode]), S.more(n.more));
    paint();
    return [box, paint];
  };
  S.river.forEach(n => {
    const dot = h('i', { class: 'dot ' + n.kind, style: `--lane:${n.lane}` });
    const btn = h('button', { type: 'button', 'aria-expanded': 'false', onclick: () => toggle(n.id) },
      h('small', {}, `${n.when} · ${S.lanes[n.lane]}`), h('strong', {}, n.name), h('span', {}, n.line));
    const li = h('li', { id: 'r-' + n.id }, dot, h('div', {}, btn));
    list.append(li); rows.set(n.id, { n, li, dot, btn });
  });
  const toggle = (nid, force) => {
    const r = rows.get(nid), on = force ?? !r.tale;
    if (on && !r.tale) { [r.tale, r.repaint] = body(r.n); r.btn.after(r.tale); }
    else if (!on && r.tale) { r.tale.remove(); r.tale = r.repaint = null; }
    r.btn.setAttribute('aria-expanded', String(!!r.tale)); draw();
  };
  const draw = () => {
    const b = wrap.getBoundingClientRect();
    lines.setAttribute('width', b.width); lines.setAttribute('height', b.height);
    const at = r => { const d = r.dot.getBoundingClientRect(); return [d.left - b.left + d.width / 2, d.top - b.top + d.height / 2]; };
    lines.replaceChildren(...S.river.flatMap(n => n.from.map(f => {
      const A = rows.get(f), B = rows.get(n.id);
      if (A.li.hidden || B.li.hidden) return null;
      const [x1, y1] = at(A), [x2, y2] = at(B), bend = Math.min(90, (y2 - y1) * 0.5);
      return svg('path', { d: `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend - 20} ${x2} ${y2}`, class: open.has(n.id) || open.has(f) ? 'lit' : '' });
    }).filter(Boolean)));
  };
  main.append(h('header', { class: 'top' }, h('h1', {}, 'Trace'),
    h('p', {}, 'How a flower held up in India became a cushion in your living room. The threads show who descends from or draws on whom.'),
    h('p', {}, 'Zen is a tradition of wonderful stories, and many are not history. Tap a name and switch between the two.')),
    S.choice('Show', Object.entries(kinds), kind, v => { kind = v; rows.forEach(r => { r.li.hidden = v !== 'all' && r.n.kind !== v; }); draw(); }, 'chips scroll'),
    h('div', { class: 'lanes', 'aria-hidden': 'true' }, S.lanes.map(l => h('span', {}, l))), wrap,
    h('section', { class: 'after' }, h('h2', {}, 'If you want to read one thing'),
      h('p', {}, 'Start with the Heart Sutra, because it is one page long and Zen people chant it every day. Then the Platform Sutra, which tells a story and explains itself as it goes. After that, take the Gateless Gate one case at a time, and the Record of Linji for the clearest statement of what Rinzai is about.'), S.more('reading'), S.more('heart'), S.more('story')));
  if (open.size) { toggle(id, true); requestAnimationFrame(() => rows.get(id).li.scrollIntoView({ block: 'center' })); }
  const ro = new ResizeObserver(draw); ro.observe(wrap); S.onLeave(() => ro.disconnect());
};

/* ---- Compare ---- */
S.pages.compare = (main, qid) => {
  let q = S.questions.find(x => x.id === qid) || S.questions[0], t = S.store.get('other', 'tao');
  if (!S.traditions.some(x => x[0] === t)) t = 'tao';
  const out = h('div', { class: 'pair', 'aria-live': 'polite' });
  const paint = () => {
    const name = S.traditions.find(x => x[0] === t)[1], [view, meet, part] = q.cells[t];
    out.replaceChildren(h('h2', { class: 'big' }, q.ask),
      h('div', { class: 'sides' }, h('section', {}, h('h3', {}, 'Zen'), h('p', {}, q.zen)), h('section', {}, h('h3', {}, name), h('p', {}, view))),
      h('div', { class: 'sides thin' }, h('section', { class: 'meet' }, h('h3', {}, 'Where they meet'), h('p', {}, meet)), h('section', { class: 'part' }, h('h3', {}, 'Where it breaks down'), h('p', {}, part))),
      S.more({ tao: 'taoism', advaita: 'advaita', stoic: 'stoicism', christ: 'christian', sufi: 'sufism', exist: 'existentialism', psych: 'modern' }[t]));
  };
  main.append(h('header', { class: 'top' }, h('h1', {}, 'Compare'), h('p', {}, 'Five questions people have always asked. Put Zen beside another tradition and look at both the overlap and the gap.')),
    h('div', { class: 'field' }, S.choice('Question', S.questions.map(x => [x.id, x.name]), q.id, v => { q = S.questions.find(x => x.id === v); paint(); }, 'chips'),
      S.choice('Beside Zen', S.traditions, t, v => { t = v; S.store.set('other', v); paint(); }, 'chips scroll quiet')),
    out, h('p', { class: 'soft' }, 'Each of these is a large and argumentative family. A few sentences cannot be fair to all of it, so each has a full article.'), sorter());
  paint();
};

function sorter() {
  const box = h('div', { 'aria-live': 'polite' }), names = { tao: 'Taoist', bud: 'Buddhist', both: 'Both' };
  let i = 0, hits = 0;
  const ask = () => {
    if (i === S.sorting.length) return box.replaceChildren(
      h('p', { class: 'big' }, `You and the scholars agreed on ${hits} of ${S.sorting.length}.`),
      h('p', {}, 'Look at the pattern. Zen’s manner owes a great deal to Taoism: its humour, its trust in the natural, its impatience with words. Its bones are Buddhist: non-self, emptiness, precepts, and the vow to free all beings.'),
      h('p', {}, 'Some writers call Zen a child of the two. Others see it as fully Buddhist, speaking with a Chinese accent. The influence was strongest in Zen’s early centuries in China, and it has never been entirely separate since.'), S.more('taoism'),
      h('button', { type: 'button', class: 'btn', onclick: () => { i = hits = 0; ask(); } }, 'Go again'));
    const [text, right, why] = S.sorting[i], reply = h('div', { class: 'reply' });
    const row = h('div', { class: 'three' }, Object.keys(names).map(k => h('button', { type: 'button', class: 'btn', onclick: e => {
      if (k === right) hits++;
      [...row.children].forEach(b => { b.disabled = true; }); e.currentTarget.classList.add('picked');
      const next = h('button', { type: 'button', class: 'btn main', onclick: () => { i++; ask(); } }, i === S.sorting.length - 1 ? 'See the pattern' : 'Next');
      reply.append(h('p', {}, h('strong', {}, names[right] + '. '), why), next); next.focus({ preventScroll: true });
    } }, names[k])));
    box.replaceChildren(h('p', { class: 'soft' }, `${i + 1} of ${S.sorting.length}`), h('p', { class: 'big' }, text), row, reply);
  };
  ask();
  return h('section', { class: 'after' }, h('h2', {}, 'Taoist, Buddhist or both?'), h('p', {}, 'Zen is often described as Buddhism that met Taoism. Where does each idea in it come from?'), box);
}

/* ---- Ground ---- */
S.pages.ground = main => {
  const folds = (items, f) => h('div', { class: 'folds' }, items.map(x => { const [t, ...k] = f(x); return h('details', {}, h('summary', {}, t), k); }));
  main.append(
    h('a', { class: 'back', href: '#/library' }, 'Library'),
    h('header', { class: 'top' }, h('h1', {}, 'What is Zen?'),
      h('p', {}, 'A school of Mahayana Buddhism that took shape in China from about the 6th century. It holds that what the Buddha woke up to can be seen directly, by you, here, and it uses sitting, questions, work and a teacher to get you to look.'),
      h('p', {}, 'It is not a mood, a style of interior or a synonym for calm.')),
    h('section', {}, h('h2', {}, 'In its own words'), h('p', {}, 'Four lines, credited to Bodhidharma but put together centuries after him, are Zen’s best-known description of itself. Open each one.'), folds(S.verse, ([a, b, more]) => [a, h('p', {}, b), S.more(more)])),
    h('section', {}, h('h2', {}, 'What it stands on'), h('p', {}, 'Zen can sound as if it had thrown Buddhism out. It is closer to the truth to say that it swallowed it. Almost everything a Zen teacher says assumes these eight teachings.'),
      folds(S.teachings, ([a, plain, zen, life, more]) => [a, h('p', {}, plain), h('p', {}, h('strong', {}, 'In Zen. '), zen), h('p', {}, h('strong', {}, 'Today. '), life), S.more(more)])),
    h('section', {}, h('h2', {}, 'Its Buddhist family'), folds(S.family, ([a, where, what, zen]) => [a, h('p', { class: 'soft' }, where), h('p', {}, what), h('p', {}, zen)]),
      h('p', {}, h('a', { href: '#/trace' }, 'See how they are related'))),
    keep(),
    h('section', {}, h('h2', {}, 'Zen and right now'), h('p', {}, 'Old teachings, present trouble. Each comes with something to try and a sit to go with it.'),
      folds(S.modern, ([a, b, c, sit]) => [a, h('p', {}, b), h('p', {}, h('strong', {}, 'Try. '), c), h('p', {}, h('a', { href: '#/sit/' + sit }, S.sits.find(s => s.id === sit).name))]), S.more('modern')),
    h('section', {}, h('h2', {}, 'About the words here'), h('p', {}, 'Sayings and koans are paraphrased, not quoted from published translations. Dates follow common scholarly usage, and many early ones are uncertain. To go further, look for Peter Harvey’s An Introduction to Buddhism, Heinrich Dumoulin’s Zen Buddhism: A History, and John McRae’s Seeing Through Zen, which is a good antidote to the second.')));
};

function keep() {
  const on = new Set(S.parts.map(p => p[0]));
  const out = h('div', { class: 'remains', 'aria-live': 'polite' });
  const read = () => {
    const has = k => on.has(k), lost = S.parts.filter(p => !has(p[0]));
    if (!lost.length) return ['Zen, more or less as a monastery would know it.', 'Now take something out. Most of us practise with some of these missing. What changes?'];
    if (!on.size) return ['Nothing left.', 'Letting go of forms can be part of the path. But there has to be something to practise first, or this is only an idea about letting go.'];
    if (on.size === 1 && has('meditation')) return ['An attention exercise.', 'This is roughly what many apps offer. It can really help with stress and focus. It has nothing to say about what the attention is for: a sniper can have it too.'];
    const n = [];
    if (!has('meditation')) n.push('Without sitting, the rest risks being a philosophy you agree with.');
    if (!has('insight')) n.push('Without looking into the self, practice becomes self-improvement, and the self is very willing to be improved.');
    if (!has('ethics')) n.push('Without precepts, insight has no guard rails. Zen’s own history has teachers who proved it.');
    if (!has('compassion')) n.push('Without the vow, it is a private hobby. The ox-herder never goes back to the market.');
    if (!has('sangha')) n.push('Without a teacher or companions, nobody can tell you when you are fooling yourself.');
    if (!has('ritual')) n.push('Without ritual, little may seem lost, and many secular groups do well. But a bow teaches the body something that ideas do not.');
    return [lost.length === 1 ? 'Still recognisable, with a gap.' : on.size <= 2 ? 'Something useful. Would you call it Zen?' : 'A modern, partial practice. Like most people’s.', ...n];
  };
  const paint = () => { const [head, ...rest] = read(); out.replaceChildren(h('p', { class: 'big' }, head), ...rest.map(r => h('p', {}, r))); };
  const box = h('div', { class: 'stones' }, S.parts.map(([k, name, gloss]) => h('button', { type: 'button', 'aria-pressed': 'true', onclick: e => { on.has(k) ? on.delete(k) : on.add(k); e.currentTarget.setAttribute('aria-pressed', String(on.has(k))); paint(); } }, h('strong', {}, name), h('span', {}, gloss))));
  paint();
  return h('section', { class: 'after' }, h('h2', {}, 'Take the Buddhism out'), h('p', {}, 'Secular Zen keeps some parts and leaves others. That can be a fair choice. Tap a part to remove it and see what you are left with.'), box, out, S.more('beat'));
}
}
