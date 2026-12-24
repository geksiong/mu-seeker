/* Opening, home, journal and routing. */
{
const { h } = S;
const main = document.getElementById('main');
const spaces = [
  ['inquire', '問', 'Inquire', 'Experiments on the self'],
  ['sit', '坐', 'Sit', 'Guided meditation, text and bells'],
  ['trace', '流', 'Trace', 'From India to your screen'],
  ['compare', '比', 'Compare', 'Beside Taoism, the Stoics and others'],
  ['library', '經', 'Library', 'The core texts and ideas, explained in full'],
  ['ground', '地', 'What is Zen?', 'And why it is still Buddhism']
];

S.pages.home = main => {
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  main.append(h('div', { class: 'hero' },
    h('div', { class: 'heroText' }, h('h1', {}, 'Who is looking?'), h('p', {}, 'Zen begins with a question you can only answer by looking. This is a place to look, to sit, and to find out where the question came from.'),
      h('p', { class: 'row' }, h('a', { class: 'btn main', href: '#/inquire/self' }, 'Look for the self'), h('a', { class: 'btn', href: '#/sit/count' }, 'Sit for five minutes'))),
    h('button', { type: 'button', class: 'ensoBtn', 'aria-label': 'Brush the circle again', onclick: () => enso.play() }, canvas)),
    h('ul', { class: 'spaces' }, spaces.map(([id, k, name, line]) => h('li', {}, h('a', { href: '#/' + id }, h('b', { lang: 'zh', 'aria-hidden': 'true' }, k), h('span', {}, h('strong', {}, name), h('small', {}, line)))))),
    h('p', { class: 'foot' }, 'No streaks, no points, nothing to complete. What you write stays on this device. ', h('a', { href: '#/begin' }, 'See the opening again')));
  const enso = new S.Enso(canvas); enso.play();
  const re = () => enso.redraw(); addEventListener('resize', re); S.onLeave(() => { enso.stop(); removeEventListener('resize', re); });
};

/* One breath, one question. */
S.pages.begin = main => {
  document.body.classList.add('opening');
  const canvas = h('canvas', { 'aria-hidden': 'true' }), text = h('p', { class: 'big', 'aria-live': 'polite' }), go = h('div', { class: 'row' });
  const enter = () => { S.store.set('seen', true); location.hash = '#/home'; };
  main.append(h('div', { class: 'threshold' }, h('h1', { class: 'sr' }, 'Seeker'), h('div', { class: 'disc' }, canvas), text, go, h('button', { type: 'button', class: 'skip', onclick: enter }, 'Skip')));
  const enso = new S.Enso(canvas), jobs = [];
  const at = (ms, f) => jobs.push(setTimeout(f, ms));
  at(600, () => { text.textContent = 'Breathe in.'; enso.play(4200); });
  at(5200, () => { text.textContent = 'And out.'; });
  at(10200, () => { text.textContent = 'Who did that?'; });
  at(12200, () => { go.append(h('button', { type: 'button', class: 'btn main', onclick: enter }, 'Look')); });
  const re = () => enso.redraw(); addEventListener('resize', re);
  S.onLeave(() => { jobs.forEach(clearTimeout); enso.stop(); removeEventListener('resize', re); document.body.classList.remove('opening'); });
};

S.pages.journal = main => {
  const box = h('div', {});
  const when = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const paint = () => {
    const all = S.store.get('journal', []);
    if (!all.length) return box.replaceChildren(h('p', {}, 'Nothing here yet. Each experiment and sit ends with room for a few words, and they collect here.'), h('p', {}, h('a', { class: 'btn main', href: '#/inquire' }, 'Try an experiment')));
    box.replaceChildren(h('ul', { class: 'entries' }, all.map((e, i) => {
      const li = h('li', {}, h('small', {}, `${when(e.t)} · ${e.about}`), h('p', {}, e.text));
      const del = h('button', { type: 'button', class: 'link', onclick: () => {
        const now = S.store.get('journal', []), at = now.findIndex(x => x.t === e.t && x.text === e.text);
        if (at < 0) return paint();
        now.splice(at, 1); S.store.set('journal', now);
        li.replaceChildren(h('p', { class: 'soft' }, 'Let go. ', h('button', { type: 'button', class: 'link', onclick: () => { const n = S.store.get('journal', []); n.splice(Math.min(at, n.length), 0, e); S.store.set('journal', n); paint(); } }, 'Undo')));
      } }, 'Let go');
      li.append(del); return li;
    })), h('p', {}, h('button', { type: 'button', class: 'btn', onclick: () => {
      const text = S.store.get('journal', []).map(e => `${when(e.t)}: ${e.about}\n${e.text}\n`).join('\n');
      const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: 'seeker-journal.txt' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } }, 'Download as text')));
  };
  main.append(h('header', { class: 'top' }, h('h1', {}, 'Journal'), h('p', {}, 'Kept only in this browser. Clearing your browser data clears it too, so download anything you want to keep.')), box);
  paint();
};

const titles = { home: 'Seeker', begin: 'Seeker', journal: 'Journal', ...Object.fromEntries(spaces.map(s => [s[0], s[2]])) };
S.go = () => {
  const [, page = '', id] = location.hash.split('/');
  const name = Object.hasOwn(S.pages, page) ? page : S.store.get('seen') || page ? 'home' : 'begin';
  S.leave(); main.replaceChildren(); S.pages[name](main, id);
  document.title = name === 'home' || name === 'begin' ? 'Seeker' : `${name === 'library' && S.article(id)?.title || titles[name]} · Seeker`;
  const tab = name === 'ground' ? 'library' : name;
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#/' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (!(name === 'trace' && id)) scrollTo(0, 0);
};
addEventListener('hashchange', () => { S.go(); main.focus({ preventScroll: true }); });

const themeBtn = document.getElementById('theme');
const dark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const label = () => { themeBtn.textContent = dark() ? 'Day' : 'Night'; };
themeBtn.onclick = () => { const v = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = v; S.store.set('theme', v); label(); dispatchEvent(new Event('resize')); };
label(); S.go();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
