/* Five experiments. Each one: try, notice, see what the tradition says, sit with it. */
{
const { h, svg } = S;

S.experiments = [
  { id: 'self', name: 'Find the self', time: '4 min', line: 'Sort yourself into “me”, “mine” and “not me”. See who is left holding the list.' },
  { id: 'stream', name: 'Thought stream', time: '3 min', line: 'Write thoughts down as they come and watch them go. Did you pick any of them?' },
  { id: 'arrow', name: 'The second arrow', time: '5 min', line: 'Take a small upset apart: what happened, and what was added.' },
  { id: 'net', name: 'A cup of tea', time: '4 min', line: 'Trace what a cup depends on until it has no edge. Then take one thing away.' },
  { id: 'koan', name: 'Koan room', time: 'No limit', line: 'Keep company with one question. Background and guidance are there when you want them.' }
];

const deeper = { 'Find the self': 'nonself', 'Thought stream': 'platform', 'The second arrow': 'early', 'A cup of tea': 'emptiness' };
const after = (title, paras, sit, sitText, about, ask) => h('section', { class: 'after' },
  h('h2', {}, title), paras.map(p => h('p', {}, p)), S.more(deeper[about]), S.note(about, ask),
  h('p', {}, h('a', { class: 'btn main', href: '#/sit/' + sit }, sitText)));

const swap = (box, ...kids) => { box.replaceChildren(...kids); const f = box.querySelector('[data-focus]'); f && f.focus({ preventScroll: true }); };
const show = el => el.scrollIntoView({ behavior: S.calm() ? 'auto' : 'smooth', block: 'start' });

/* ---- Find the self ---- */
const things = [
  ['Your left hand', 0, { me: 'If you lost it, would you be less you, or you without a hand?', mine: 'Then who is the owner?', not: 'Yet if someone stepped on it, you would say “you hurt me”.' }],
  ['Your name', 2, { me: 'Someone else chose it. Who were you the day before?', mine: 'You could change it tomorrow. What would stay the same?', not: 'Notice what happens when someone calls it across a street.' }],
  ['Your mood right now', 1, { me: 'It was different this morning. Were you?', mine: 'Did you choose it?', not: 'Then who is feeling it?' }],
  ['Your earliest memory', 2, { me: 'Memories are partly rebuilt each time. Does that rebuild you?', mine: 'How would you check that it really happened?', not: 'What would be left of you without any memories?' }],
  ['The bacteria in your gut', 0, { me: 'They outnumber the people on Earth many times over. That is a crowded “me”.', mine: 'Do they know that?', not: 'You could not live well without them. Where is the border?' }],
  ['Your strongest opinion', 3, { me: 'Have you ever changed your mind? Who did that?', mine: 'How much of it came from where and when you were born?', not: 'Watch your chest the next time someone attacks it.' }],
  ['The role you play at work or at home', 3, { me: 'Who are you on holiday?', mine: 'It needs other people to exist. Can it be only yours?', not: 'It still has a say in how you spoke today.' }],
  ['The voice reading this to you', 4, { me: 'Then who is listening to it?', mine: 'Can you make it stop for a minute?', not: 'Whose is it, then? It seems to know the way around.' }],
  ['The one who is choosing these answers', 3, { me: 'Look closely. Did you see a chooser, or only a choice?', mine: 'A chooser who belongs to someone. To whom?', not: 'Then how did the button get pressed?' }],
  ['The awareness of all this', 4, { me: 'Does it have your age? Your nationality?', mine: 'Can you put it down?', not: 'What is it that just said so?' }]
];
const heaps = [['Form', 'the body and physical things'], ['Feeling', 'pleasant, unpleasant, neutral'], ['Perception', 'recognising and labelling'], ['Formations', 'habits, views, intentions'], ['Consciousness', 'knowing that something is there']];

function self(box) {
  const picks = [];
  let i = 0;
  const words = { me: 'Me', mine: 'Mine', not: 'Not me' };
  const ask = () => {
    if (i === things.length) return done();
    const [name, , replies] = things[i];
    const reply = h('div', { class: 'reply', 'aria-live': 'polite' });
    const btns = h('div', { class: 'three' }, Object.keys(words).map(k => h('button', { type: 'button', class: 'btn', onclick: e => {
      picks[i] = k;
      [...btns.children].forEach(b => { b.disabled = true; b.classList.toggle('picked', b === e.currentTarget); });
      const next = h('button', { type: 'button', class: 'btn main' }, i === things.length - 1 ? 'See what you sorted' : 'Next');
      next.onclick = () => { i++; ask(); };
      reply.append(h('p', {}, replies[k]), next); next.focus({ preventScroll: true });
    } }, words[k])));
    swap(box, h('p', { class: 'soft' }, `${i + 1} of ${things.length}. Answer quickly, from the gut.`), h('p', { class: 'big', tabindex: -1, 'data-focus': true }, name), btns, reply);
  };
  const done = () => {
    const n = k => picks.filter(p => p === k).length;
    const owner = n('mine') ? `You called ${n('mine')} of them “mine”. An owner was assumed each time. Which item on the list was the owner?` : 'You called nothing “mine”. So the list has no owner. Who made it?';
    swap(box, h('p', { class: 'big', tabindex: -1, 'data-focus': true }, 'Here is everything you sorted.'),
      h('dl', { class: 'heaps' }, heaps.map(([name, gloss], g) => h('div', {}, h('dt', {}, name, h('small', {}, gloss)),
        h('dd', {}, things.map((t, k) => t[1] === g && h('span', { class: 'tag ' + picks[k] }, t[0], h('b', {}, words[picks[k]]))))))),
      h('p', {}, owner),
      h('p', {}, h('button', { type: 'button', class: 'btn', onclick: () => { i = 0; picks.length = 0; ask(); } }, 'Sort again')),
      after('What the tradition says', [
        'Buddhism sorts a person into these five heaps, or aggregates. (Our items fit them only roughly.) In one of his first talks the Buddha goes through them one at a time. Is this lasting? If it changes and lets you down, does it make sense to say “this is me, this is mine, this is my self”?',
        'He does not conclude that you do not exist. When asked outright whether there is a self, he stayed silent. Non-self is a way of looking, not a belief to take on. If it leaves you feeling unreal or frightened, stop here and do something ordinary with your hands.',
        'Zen turns the list into a question you ask directly: who is hearing, who is choosing? Linji’s name for what is here before any label is “the true person of no rank”: you, without your position on any scale.'
      ], 'who', 'Sit with “Who is hearing?”', 'Find the self', 'Which one was hardest to place?'));
    show(box);
  };
  ask();
}

/* ---- Thought stream ---- */
function stream(box) {
  let n = 0, timer;
  S.onLeave(() => clearInterval(timer));
  const water = h('div', { class: 'water', 'aria-hidden': 'true' });
  const input = h('input', { id: 'thought', type: 'text', autocomplete: 'off', enterkeyhint: 'send', maxlength: 120, placeholder: 'Whatever is there' });
  const say = h('p', { class: 'say', 'aria-live': 'polite' }, 'Write the thought you are having now. A word is enough.');
  const says = { 1: 'And the next one?', 3: 'Did you choose that one, or did it turn up?', 5: 'Try to say what your next thought will be, before you have it.', 7: 'They leave by themselves too. Did you have to push?', 8: 'Enough to go on. Now try the opposite.' };
  const quiet = h('div', {});
  const send = e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = ''; n++;
    const t = h('span', { style: `left:${6 + Math.random() * 38}%` }, text);
    water.append(t);
    const a = t.animate(S.calm() ? [{ opacity: 1 }, { opacity: 0 }] :
      [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.85, offset: 0.5 }, { transform: `translate(${Math.random() * 60 - 30}px,-300px)`, opacity: 0, filter: 'blur(5px)' }], { duration: 11000, easing: 'ease-out' });
    a.onfinish = () => t.remove();
    if (says[n]) say.textContent = says[n];
    if (n === 8) quiet.append(h('button', { type: 'button', class: 'btn main', onclick: hush }, 'Have no thoughts for 20 seconds'));
  };
  const hush = () => {
    let left = 20, caught = 0;
    const count = h('p', { class: 'big' }, '0');
    const time = h('p', { class: 'soft' }, '20 seconds');
    swap(box, h('p', { class: 'say' }, 'Do not think. Tap whenever a thought gets through. “Am I doing this right?” counts.'),
      h('button', { type: 'button', class: 'tapper', 'data-focus': true, onclick: () => { count.textContent = ++caught; } }, 'A thought'), count, time);
    clearInterval(timer);
    timer = setInterval(() => {
      time.textContent = `${--left} seconds`;
      if (left > 0) return;
      clearInterval(timer);
      swap(box, h('p', { class: 'big', tabindex: -1, 'data-focus': true }, caught ? `${caught} got through.` : 'None that you caught.'),
        h('p', {}, caught ? 'You were trying to stop them, and they came anyway. Whoever is in charge of thinking, it does not seem to be the one who was trying.' : 'Either it was quiet, or a thought was busy watching for thoughts. Both are worth another look.'),
        h('p', { class: 'soft' }, 'The thoughts you typed were not saved anywhere.'),
        h('p', {}, h('button', { type: 'button', class: 'btn', onclick: () => { box.replaceChildren(); n = 0; stream(box); } }, 'Start again')),
        after('What the tradition says', [
          'In Buddhist psychology the mind is a sixth sense. As the ear receives sounds, the mind receives thoughts. We do not say “I am that car horn”, but we do say “I am a failure” when that sentence passes through.',
          'So meditation is not emptying the mind. Huineng warned against sitting there trying to blank it out. In the Platform Sutra “no-thought” means to think without getting stuck to what you think.',
          'Modern psychology calls something like this decentring: seeing a thought as an event, not as a fact. It is one of the ways that mindfulness-based therapy seems to help.'
        ], 'count', 'Sit and count the breath', 'Thought stream', 'What do your thoughts like to talk about?'));
      show(box);
    }, 1000);
  };
  swap(box, say, water, h('form', { class: 'row', onsubmit: send }, h('label', { for: 'thought', class: 'sr' }, 'Your thought'), input, h('button', { class: 'btn', type: 'submit' }, 'Let go')), quiet);
}

/* ---- Second arrow ---- */
function arrow(box) {
  const stock = ['This always happens to me.', 'They did it on purpose.', 'I should be over this by now.', 'It shouldn’t have happened.', 'People will think less of me.', 'It will only get worse.', 'It’s my fault.', 'I can’t stand it.'];
  const chosen = new Set();
  let fact = '';
  const one = () => {
    const input = h('input', { id: 'fact', type: 'text', maxlength: 160, autocomplete: 'off', placeholder: 'My message was left unanswered' });
    input.value = fact;
    swap(box, h('p', {}, 'Think of something small that stung this week. Not the biggest hurt of your life. A two or three out of ten.'),
      h('form', { onsubmit: e => { e.preventDefault(); fact = input.value.trim(); fact ? two() : input.focus(); } },
        h('label', { for: 'fact' }, 'What happened? Only what a camera would have recorded.'), input,
        h('p', {}, h('button', { class: 'btn main' }, 'Next')), h('p', { class: 'soft' }, 'This stays on the page and is not saved.')));
  };
  const two = () => {
    const list = h('div', { class: 'ticks' });
    const add = t => list.append(h('button', { type: 'button', 'aria-pressed': String(chosen.has(t)), onclick: e => { chosen.has(t) ? chosen.delete(t) : chosen.add(t); e.currentTarget.setAttribute('aria-pressed', String(chosen.has(t))); } }, t));
    [...new Set([...stock, ...chosen])].forEach(add);
    const own = h('input', { id: 'own', type: 'text', maxlength: 120, autocomplete: 'off', placeholder: 'Something else it said' });
    const warn = h('p', { class: 'soft', role: 'status' });
    swap(box, h('p', { class: 'big', tabindex: -1, 'data-focus': true }, fact), h('p', {}, 'And what did the mind add? Tap every sentence that was there.'), list,
      h('form', { class: 'row', onsubmit: e => { e.preventDefault(); const t = own.value.trim(); if (t && !chosen.has(t)) { chosen.add(t); add(t); } own.value = ''; } }, h('label', { for: 'own', class: 'sr' }, 'Another sentence'), own, h('button', { class: 'btn' }, 'Add')),
      h('p', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: one }, 'Back'), h('button', { type: 'button', class: 'btn main', onclick: () => { if (chosen.size) three(); else warn.textContent = 'Tap at least one, or write your own.'; } }, 'Look at the arrows')), warn);
  };
  const three = () => {
    const all = [...chosen];
    const left = h('p', { 'aria-live': 'polite' }, 'Tap each added arrow and ask: is this happening now, or is it being told?');
    let out = 0;
    swap(box, h('ol', { class: 'arrows' },
      h('li', { class: 'first', tabindex: -1, 'data-focus': true }, arrowPic(), h('span', {}, fact, h('small', {}, 'The first arrow. It landed.'))),
      all.map(t => h('li', {}, h('button', { type: 'button', onclick: e => {
        const b = e.currentTarget;
        if (b.classList.contains('out')) return;
        b.classList.add('out'); b.querySelector('small').textContent = 'Seen as a story. It may still ache.'; b.setAttribute('aria-disabled', 'true');
        if (++out === all.length) { left.textContent = `One arrow landed. ${all.length === 1 ? 'One more was' : all.length + ' more were'} added. Read the first one again by itself, and feel where in the body it is.`; end.hidden = false; }
      } }, arrowPic(), h('span', {}, t, h('small', {}, 'Added')))))), left, end);
    show(box);
  };
  const end = h('div', { hidden: true }, h('p', {}, h('button', { type: 'button', class: 'btn', onclick: () => { end.hidden = true; chosen.clear(); fact = ''; one(); } }, 'Try another')),
    after('What the tradition says', [
      'The Buddha compared pain to being hit by an arrow. An untrained person, he said, is then hit by a second one: the grief, blame and dread about the first. A practised person feels only the first arrow. They still feel it.',
      'This is not an argument for putting up with things. Some added sentences turn out to be true, and some first arrows need a boundary, an apology or a phone call. It is easier to know which when you are not full of arrows.',
      'Zen is suspicious even of “I must not shoot second arrows”, which is a third. Seeing it is enough.'
    ], 'butter', 'Rest with the soft butter method', 'The second arrow', 'What does the first arrow feel like by itself?'));
  one();
}
const arrowPic = () => svg('svg', { viewBox: '0 0 64 20', width: 64, height: 20, 'aria-hidden': 'true' }, svg('path', { d: 'M3 10H56M48 4l10 6-10 6M3 10l-2-6M9 10L7 4M3 10l-2 6M9 10l-2 6', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }));

/* ---- Cup of tea ---- */
const needs = {
  'cup of tea': ['water', 'tea leaves', 'bowl', 'fire', 'you'],
  water: ['rain', 'pipes'], 'tea leaves': ['tea bush', 'picker'], bowl: ['clay', 'potter'], fire: ['fuel'], you: ['breath', 'ancestors'],
  rain: ['sea', 'sun'], pipes: ['strangers'], 'tea bush': ['soil', 'sun', 'rain'], picker: ['food', 'ancestors'], potter: ['food', 'ancestors'],
  clay: ['mountains'], fuel: ['old forests'], breath: ['trees'], ancestors: ['food'], strangers: ['food'],
  food: ['soil', 'sun', 'rain'], 'old forests': ['sun', 'rain'], trees: ['sun', 'soil', 'rain'], soil: ['mountains']
};
function net(box) {
  const say = h('p', { class: 'say', 'aria-live': 'polite' }, 'Tap the cup. What does it need in order to be here?');
  const pic = svg('svg', { class: 'net', role: 'group', 'aria-label': 'Web of things a cup of tea depends on' });
  const bar = h('div', { class: 'row' });
  const end = h('div', {});
  let nodes, links, cutting, raf, W, H;
  S.onLeave(() => cancelAnimationFrame(raf));
  const all = new Set(['cup of tea', ...Object.values(needs).flat()]).size;

  const reset = () => {
    nodes = new Map(); links = []; cutting = false;
    W = pic.clientWidth || 340; H = Math.max(440, Math.min(560, W * 0.9)); pic.setAttribute('viewBox', `0 0 ${W} ${H}`); pic.style.height = H + 'px';
    pic.replaceChildren(); add('cup of tea', W / 2, H / 2); end.replaceChildren();
    say.textContent = 'Tap the cup. What does it need in order to be here?';
    bar.replaceChildren(h('button', { type: 'button', class: 'btn', onclick: () => { [...Array(6)].forEach(() => [...nodes.keys()].forEach(open)); move(); } }, 'Open everything'));
    move();
  };
  const add = (name, x, y) => {
    const w = name.length * 7.4 + 20;
    const g = svg('g', { class: 'node', tabindex: 0, role: 'button', 'aria-label': name, onclick: () => tap(name), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(name); } } },
      svg('rect', { x: -w / 2, y: -22, width: w, height: 44, fill: 'transparent' }), svg('rect', { class: 'pill', x: -w / 2, y: -14, width: w, height: 28, rx: 14 }), svg('text', { 'text-anchor': 'middle', y: 5 }, name));
    if (needs[name]) g.classList.add('more');
    if (name === 'cup of tea') g.classList.add('cup');
    pic.append(g); nodes.set(name, { name, x, y, w, g, vx: 0, vy: 0 });
  };
  const open = name => {
    const n = nodes.get(name);
    if (!needs[name] || n.open) return false;
    n.open = true; n.g.classList.remove('more');
    needs[name].forEach((m, i) => {
      if (!nodes.has(m)) { const a = i * 2.4 + nodes.size; add(m, n.x + Math.cos(a) * 30, n.y + Math.sin(a) * 30); }
      const line = svg('line', {}); pic.prepend(line); links.push({ a: n, b: nodes.get(m), line });
    });
    return true;
  };
  const tap = name => {
    if (cutting) return cut(name);
    if (!open(name)) say.textContent = needs[name] ? `You have already opened “${name}”.` : `“${name[0].toUpperCase() + name.slice(1)}” goes on too, further than this screen.`;
    else say.textContent = nodes.size < 7 ? 'And what do those need?' : `${nodes.size} things so far. Where does the cup stop?`;
    move();
  };
  const move = () => {
    if (nodes.size === all && !cutting) {
      say.textContent = 'Now look for the cup itself, apart from everything that is not a cup.';
      bar.replaceChildren(h('button', { type: 'button', class: 'btn main', onclick: () => { cutting = true; pic.classList.add('cutting'); say.textContent = 'Tap one thing to take it out of the world.'; bar.replaceChildren(); } }, 'Take one thing away'));
    }
    cancelAnimationFrame(raf);
    let heat = 1;
    const tick = () => {
      const N = [...nodes.values()];
      N.forEach((p, i) => { for (let j = i + 1; j < N.length; j++) {
        const q = N[j]; let dx = p.x - q.x || 0.1, dy = (p.y - q.y || 0.1);
        const mx = (p.w + q.w) / 2 + 6, my = 36, near = Math.abs(dx) < mx && Math.abs(dy) < my;
        const d2 = dx * dx + dy * dy, f = 900 / (d2 + 60);
        p.vx += dx * f * 0.05; q.vx -= dx * f * 0.05; p.vy += dy * f * 0.05; q.vy -= dy * f * 0.05;
        if (near) { const px = mx - Math.abs(dx), py = my - Math.abs(dy); if (px < py) { const s = Math.sign(dx) * px * 0.3; p.x += s; q.x -= s; } else { const s = Math.sign(dy) * py * 0.3; p.y += s; q.y -= s; } }
      } });
      links.forEach(({ a, b }) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - 80) * 0.012; a.vx += dx / d * f; b.vx -= dx / d * f; a.vy += dy / d * f; b.vy -= dy / d * f; });
      N.forEach(p => { p.vx += (W / 2 - p.x) * 0.002; p.vy += (H / 2 - p.y) * 0.002; p.x += p.vx * heat; p.y += p.vy * heat; p.vx *= 0.8; p.vy *= 0.8; p.x = Math.min(W - p.w / 2 - 2, Math.max(p.w / 2 + 2, p.x)); p.y = Math.min(H - 18, Math.max(18, p.y)); });
      heat *= 0.985;
    };
    const draw = () => { nodes.forEach(p => p.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)); links.forEach(({ a, b, line }) => { line.setAttribute('x1', a.x); line.setAttribute('y1', a.y); line.setAttribute('x2', b.x); line.setAttribute('y2', b.y); }); };
    if (S.calm()) { for (let i = 0; i < 260; i++) tick(); return draw(); }
    const run = () => { tick(); draw(); if (heat > 0.02) raf = requestAnimationFrame(run); };
    run();
  };
  const cut = name => {
    const gone = new Set([name]);
    for (let grew = true; grew;) { grew = false; for (const [k, v] of Object.entries(needs)) if (!gone.has(k) && v.some(x => gone.has(x))) { gone.add(k); grew = true; } }
    nodes.forEach((n, k) => { n.g.classList.toggle('gone', gone.has(k)); n.g.setAttribute('aria-label', gone.has(k) ? k + ', gone' : k); });
    links.forEach(l => l.line.classList.toggle('gone', gone.has(l.a.name)));
    const lost = gone.size - 1;
    say.textContent = name === 'cup of tea' ? 'The cup is gone, and everything it was made of is still here. So what exactly went?' : `Without “${name}”, ${lost} other thing${lost === 1 ? '' : 's'} could not be here${gone.has('you') && name !== 'you' ? ', and you are one of them' : ', the cup among them'}. Tap something else to try again.`;
    if (!end.firstChild) {
      bar.replaceChildren(h('button', { type: 'button', class: 'btn', onclick: () => { pic.classList.remove('cutting'); reset(); } }, 'Start again'));
      end.append(after('What the tradition says', [
        'This is dependent arising. “This is, because that is.” The cup is not an illusion: it is warm and you can drink from it. But look for a cup that exists by itself and there is none. Buddhists call that absence emptiness.',
        'Notice that “you” were one of the threads. The same goes for you.',
        'Huayan Buddhism pictured a net with a jewel at every knot, each reflecting all the rest. Thích Nhất Hạnh called it interbeing. The point is practical. If things are made of conditions, then conditions are where change is possible.'
      ], 'just', 'Just sit', 'A cup of tea', 'Who did your last meal depend on?'));
    }
  };
  swap(box, say, pic, bar, end); reset();
}

/* ---- Koan room ---- */
function koan(box) {
  let k = S.koans.find(x => x.id === S.store.get('koan')) || S.koans[0];
  const room = h('div', {});
  const paint = () => {
    S.store.set('koan', k.id);
    const words = h('div', { class: 'koan-words', 'aria-hidden': 'true' });
    const said = h('p', { role: 'status', class: 'soft' });
    const input = h('input', { id: 'answer', type: 'text', maxlength: 120, autocomplete: 'off', placeholder: 'Say something' });
    room.replaceChildren(
      h('blockquote', {}, k.text), h('p', { class: 'soft' }, k.source), h('p', { class: 'big' }, k.ask), words,
      h('form', { class: 'row', onsubmit: e => {
        e.preventDefault(); const t = input.value.trim(); if (!t) { said.textContent = 'Silence. Also a response.'; return; }
        input.value = ''; const s = h('span', {}, t); words.replaceChildren(s);
        s.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0, filter: S.calm() ? 'none' : 'blur(8px)' }], { duration: 5000, fill: 'forwards' });
        said.textContent = 'The question is still here.';
      } }, h('label', { for: 'answer', class: 'sr' }, 'Your response'), input, h('button', { class: 'btn' }, 'Offer')), said,
      h('p', {}, h('a', { class: 'btn main', href: '#/sit/koan' }, 'Carry this into sitting')),
      h('details', {}, h('summary', {}, 'Some background'), h('p', {}, k.context), S.more(k.more)),
      h('details', {}, h('summary', {}, 'How koans are really used'),
        h('p', {}, 'In a Rinzai monastery you take your koan to the teacher several times a day in a short private meeting, show what you have, and are usually sent away with a ring of the bell. What is tested is not cleverness but whether you have become the question.'),
        h('p', {}, 'An app cannot do that, and this one does not pretend to. It will never tell you that you are right. If a koan gets hold of you, look for a teacher and a group with a clear code of ethics.'), S.more('koans')),
      S.note('Koan: ' + k.name, 'Anything worth keeping?'));
  };
  swap(box, S.choice('Choose a koan', S.koans.map(x => [x.id, x.name]), k.id, v => { k = S.koans.find(x => x.id === v); paint(); }, 'chips scroll'), room);
  paint();
}

const run = { self, stream, arrow, net, koan };
S.pages.inquire = (main, id) => {
  const e = S.experiments.find(x => x.id === id);
  if (!e) return main.append(
    h('header', { class: 'top' }, h('h1', {}, 'Inquire'), h('p', {}, 'Five small experiments on whoever is holding this device. Do first, read after.')),
    h('ul', { class: 'list' }, S.experiments.map(x => h('li', {}, h('a', { href: '#/inquire/' + x.id }, h('strong', {}, x.name), h('span', {}, x.line), h('small', {}, x.time))))));
  const box = h('div', { class: 'lab' });
  main.append(h('a', { class: 'back', href: '#/inquire' }, 'All experiments'), h('h1', {}, e.name), box);
  run[id](box);
};
}
