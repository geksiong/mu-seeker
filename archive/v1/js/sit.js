/* Guided sits. The circle is the clock: it closes when the time is up. */
{
const { h } = S;
const mins = [3, 5, 10, 15, 20, 30, 45];

function schedule(sit, total, talk) {
  const first = 46, out = [];
  if (talk === 'none') return out;
  let lines = sit.lines;
  const k = S.koans.find(x => x.id === S.store.get('koan')) || S.koans[0];
  if (sit.koan) lines = lines.map(l => l.replace('{k}', k.phrase));
  /* a three-minute sit has no room for the full settling-in */
  const open = !sit.seated ? [] : total < 240 ? [S.settle[0], S.settle.at(-1)] : S.settle;
  const gap = total < 240 ? 10 : 16;
  open.forEach((l, i) => out.push([first + i * gap, l]));
  if (talk === 'few') lines = lines.slice(0, Math.ceil(lines.length / 2));
  const from = first + open.length * gap;
  const to = total - 25;
  /* closer together at first, then further apart; evenly spaced when time is short */
  const curve = (to - from) / lines.length < 20 ? 1 : 1.35;
  lines.forEach((l, i) => out.push([from + (to - from) * (i / lines.length) ** curve, l]));
  return out;
}

function begin(sit, total, talk, chime) {
  const stage = document.getElementById('stage'), last = document.activeElement;
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  const disc = h('div', { class: 'disc' + (sit.breathe && !S.calm() ? ' breathe' : '') }, canvas);
  const text = h('p', { class: 'prompt', 'aria-live': 'polite' });
  const timeBox = h('p', { class: 'time' });
  const pauseBtn = h('button', { type: 'button', class: 'btn', onclick: () => pause() }, 'Pause');
  const endBtn = h('button', { type: 'button', class: 'btn', onclick: () => finish(false) }, 'End now');
  const showTime = h('button', { type: 'button', class: 'btn', onclick: () => { const s = Math.max(0, Math.round(total - now())); timeBox.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`; clearTimeout(tt); tt = setTimeout(() => timeBox.textContent = '', 4000); } }, 'Time');
  stage.replaceChildren(disc, h('div', { class: 'words' }, text, timeBox), h('div', { class: 'row' }, pauseBtn, showTime, endBtn));
  stage.hidden = false; document.body.classList.add('sitting');
  [...document.body.children].forEach(e => { if (e !== stage && e.tagName !== 'SCRIPT') e.inert = true; });
  pauseBtn.focus();

  const enso = new S.Enso(canvas), plan = schedule(sit, total, talk);
  let sum = 0, since = performance.now(), paused = false, next = 0, tt, hide, lock, over = false;
  const now = () => sum + (paused ? 0 : (performance.now() - since) / 1000);

  /* Bells are queued on the audio clock, so they ring on time even if the page is throttled. */
  const queue = () => { const t = now(); [2, 18, 34].forEach(b => { if (b > t) S.bell.strike(b - t); }); S.bell.strike(total - t, { len: 26 }); };
  S.bell.wake(); queue();

  const awake = async () => { try { lock = await navigator.wakeLock?.request('screen'); if (over) lock?.release(); } catch {} };
  awake();
  const seen = () => { if (document.visibilityState === 'visible' && !over && !paused) { awake(); S.bell.wake(); tick(); } };
  document.addEventListener('visibilitychange', seen);

  const say = l => { text.classList.remove('on'); setTimeout(() => { text.textContent = l; text.classList.add('on'); }, 700); clearTimeout(hide); hide = setTimeout(() => text.classList.remove('on'), 15000); };
  const tick = () => {
    if (paused || over) return;
    const t = now();
    if (t >= total) return finish(true);
    enso.to(t / total);
    let due = null;
    while (next < plan.length && plan[next][0] <= t) due = plan[next++][1];
    if (due) { say(due); if (chime) S.bell.chime(); }
    if (t > 120) disc.classList.remove('breathe');
  };
  const timer = setInterval(tick, 250);
  const pause = () => {
    if (paused) { since = performance.now(); paused = false; S.bell.wake(); queue(); awake(); }
    else { sum = now(); paused = true; S.bell.hush(); lock?.release().catch(() => {}); }
    pauseBtn.textContent = paused ? 'Go on' : 'Pause'; disc.classList.toggle('held', paused);
  };
  const keys = e => { if (e.key === 'Escape') finish(false); };
  addEventListener('keydown', keys);
  const size = () => enso.redraw();
  addEventListener('resize', size);
  const close = () => { stage.hidden = true; stage.replaceChildren(); document.body.classList.remove('sitting'); [...document.body.children].forEach(e => { e.inert = false; }); last?.isConnected && last.focus(); };
  const finish = whole => {
    if (over) return;
    const sat = Math.round(Math.min(total, now()) / 60);
    over = true; clearInterval(timer); clearTimeout(hide); clearTimeout(tt); lock?.release().catch(() => {});
    document.removeEventListener('visibilitychange', seen); removeEventListener('keydown', keys); removeEventListener('resize', size);
    if (!whole) S.bell.hush(); else enso.to(1);
    disc.classList.remove('breathe', 'held');
    const done = h('button', { type: 'button', class: 'btn main', onclick: () => { close(); if (location.hash.startsWith('#/sit')) S.go(); } }, 'Back to the world');
    stage.replaceChildren(disc, h('div', { class: 'after-sit' },
      h('p', { class: 'big' }, whole ? 'Stay a moment before you move.' : 'That was sitting too.'),
      h('p', {}, whole ? 'Rock gently from side to side. Stand up slowly. What you do next is also practice.' : 'There is nothing to make up for.'),
      S.note('Sit: ' + sit.name + (sat ? `, ${sat} min` : '')), done));
    done.focus({ preventScroll: true });
  };
  const abort = () => { if (!over) { finish(false); } close(); };
  S.onLeave(() => { if (!stage.hidden) abort(); });
}

S.pages.sit = (main, id) => {
  const sit = S.sits.find(x => x.id === id);
  if (!sit) return main.append(
    h('header', { class: 'top' }, h('h1', {}, 'Sit'), h('p', {}, 'Text and bells, and plenty of silence. New to this? Start with counting the breath for five minutes.')),
    h('ul', { class: 'list' }, S.sits.map(x => h('li', {}, h('a', { href: '#/sit/' + x.id }, h('strong', {}, x.name), h('span', {}, x.line), x.native && h('small', {}, x.native))))),
    care());
  const saved = S.store.get('sit', {});
  let min = saved[id] || sit.min, talk = S.store.get('talk', 'all'), chime = S.store.get('chime', true);
  let k = S.koans.find(x => x.id === S.store.get('koan')) || S.koans[0];
  main.append(...[h('a', { class: 'back', href: '#/sit' }, 'All sits'), h('h1', {}, sit.name), h('p', { class: 'lead' }, sit.about), S.more({ who: 'nonself', koan: 'koans', butter: 'koans', just: 'dogen' }[id]),
    sit.koan && h('div', { class: 'field' }, h('h2', {}, 'Your koan'), S.choice('Koan', S.koans.map(x => [x.id, x.name]), k.id, v => S.store.set('koan', v))),
    h('div', { class: 'field' }, h('h2', {}, 'Minutes'), S.choice('Minutes', mins.map(m => [m, m]), min, v => { min = v; S.store.set('sit', { ...S.store.get('sit', {}), [id]: v }); }, 'chips nums')),
    sit.lines.length ? h('div', { class: 'field' }, h('h2', {}, 'Guidance'), S.choice('Guidance', [['all', 'Guided'], ['few', 'Sparse'], ['none', 'Silent']], talk, v => { talk = v; S.store.set('talk', v); }),
      h('label', { class: 'check' }, (() => { const c = h('input', { type: 'checkbox', id: 'chime', onchange: e => { chime = e.target.checked; S.store.set('chime', chime); } }); c.checked = chime; return c; })(), 'Soft chime when new words appear, so you can lower your eyes')) : null,
    h('p', {}, h('button', { type: 'button', class: 'btn main wide', onclick: () => begin(sit, min * 60, talk, chime) }, 'Begin')),
    h('p', { class: 'soft' }, 'Three bells open the sit and one closes it. The circle is brushed slowly as you sit and closes at the end.', sit.breathe ? ' For the first two minutes it swells and settles at an easy pace. That is an example, not an instruction.' : '', ' On an iPhone, turn silent mode off to hear the bells.'),
    sit.seated && h('details', {}, h('summary', {}, 'How to sit'), h('ul', {}, ['A chair is fine. Sit forward, feet flat, back away from the backrest.', 'On a cushion, raise the hips so that both knees reach the floor.', 'Back upright but not stiff. Chin slightly in.', 'Hands in the lap, one on the other, thumb tips barely touching.', 'Eyes half open, resting on the floor a metre or so ahead.', 'If something hurts sharply, move. Quietly, but move.'].map(t => h('li', {}, t)))),
    care()].filter(Boolean));
};
const care = () => h('details', {}, h('summary', {}, 'When to stop'),
  h('p', {}, 'Meditation is safe for most people, but not always gentle. If you feel panic, relive something painful, or start to feel unreal, stop. Open your eyes, feel your feet, name five things you can see, talk to someone.'),
  h('p', {}, 'If you live with trauma, psychosis or severe depression, keep sits short and talk to a clinician or an experienced teacher first. Zen is not a substitute for treatment. If you are in danger or thinking of harming yourself, contact your local emergency number or a crisis line now.'));
}
