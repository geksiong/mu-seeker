/* A cup of tea: open up its conditions, then take one of them away. */
import { button, calm, h, svg, swap } from '../dom';
import { settle, type Body } from './force-layout';
import { CUP, everything, lostWithout, needs } from './tea-web';
import type { Experiment } from './types';

interface Thing extends Body { name: string; g: SVGGElement; open: boolean }

export const start: Experiment = (box, after) => {
  const say = h('p', { class: 'say', 'aria-live': 'polite' });
  const web = svg('svg', { class: 'web', role: 'group', 'aria-label': 'Web of things a cup of tea depends on' });
  const bar = h('div', { class: 'row' });
  let things = new Map<string, Thing>(), links: { a: Thing; b: Thing; line: SVGLineElement }[] = [];
  let taking = false, frame = 0, width = 0, height = 0;

  const reset = () => {
    things = new Map(); links = []; taking = false;
    width = web.clientWidth || 340; height = Math.max(440, Math.min(560, width * 0.9));
    web.setAttribute('viewBox', `0 0 ${width} ${height}`); web.style.height = `${height}px`;
    web.replaceChildren(); after.hide();
    add(CUP, width / 2, height / 2);
    say.textContent = 'Tap the cup. What does it need in order to be here?';
    bar.replaceChildren(button('Open everything', () => { while ([...things.keys()].filter(open).length); arrange(); }));
    arrange();
  };

  const add = (name: string, x: number, y: number) => {
    const w = name.length * 7.4 + 20;
    const g = svg('g', { class: `node${needs[name] ? ' more' : ''}${name === CUP ? ' cup' : ''}`, tabindex: 0, role: 'button', 'aria-label': name, onclick: () => tap(name),
      onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(name); } } },
      svg('rect', { x: -w / 2, y: -22, width: w, height: 44, fill: 'transparent' }), svg('rect', { class: 'pill', x: -w / 2, y: -14, width: w, height: 28, rx: 14 }), svg('text', { 'text-anchor': 'middle', y: 5 }, name));
    web.append(g);
    things.set(name, { name, x, y, w, g, vx: 0, vy: 0, open: false });
  };

  const open = (name: string): boolean => {
    const thing = things.get(name)!;
    if (!needs[name] || thing.open) return false;
    thing.open = true; thing.g.classList.remove('more');
    needs[name].forEach((need, i) => {
      const angle = i * 2.4 + things.size;
      if (!things.has(need)) add(need, thing.x + Math.cos(angle) * 30, thing.y + Math.sin(angle) * 30);
      const line = svg('line');
      web.prepend(line); links.push({ a: thing, b: things.get(need)!, line });
    });
    return true;
  };

  const tap = (name: string) => {
    if (taking) return take(name);
    if (open(name)) say.textContent = things.size < 7 ? 'And what do those need?' : `${things.size} things so far. Where does the cup stop?`;
    else say.textContent = needs[name] ? `You have already opened “${name}”.` : `“${name[0].toUpperCase()}${name.slice(1)}” goes on too, further than this screen.`;
    arrange();
  };

  const take = (name: string) => {
    const gone = lostWithout(name), lost = gone.size - 1;
    things.forEach((t, k) => { t.g.classList.toggle('gone', gone.has(k)); t.g.setAttribute('aria-label', gone.has(k) ? `${k}, gone` : k); });
    links.forEach(l => l.line.classList.toggle('gone', gone.has(l.a.name)));
    say.textContent = name === CUP ? 'The cup is gone, and everything it was made of is still here. So what exactly went?'
      : `Without “${name}”, ${lost} other thing${lost === 1 ? '' : 's'} could not be here${gone.has('you') && name !== 'you' ? ', and you are one of them' : ', the cup among them'}. Tap something else to try again.`;
    bar.replaceChildren(button('Start again', reset));
    after.show();
  };

  const arrange = () => {
    if (things.size === everything.size && !taking) {
      say.textContent = 'Now look for the cup itself, apart from everything that is not a cup.';
      bar.replaceChildren(button('Take one thing away', () => { taking = true; say.textContent = 'Tap one thing to take it out of the world.'; bar.replaceChildren(); }, 'btn main'));
    }
    cancelAnimationFrame(frame);
    let heat = 1;
    const step = () => { settle([...things.values()], links, width, height, heat); heat *= 0.985; };
    if (calm()) { for (let i = 0; i < 260; i++) step(); return draw(); }
    const run = () => { step(); draw(); if (heat > 0.02) frame = requestAnimationFrame(run); };
    run();
  };

  const draw = () => {
    things.forEach(t => t.g.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})`));
    links.forEach(({ a, b, line }) => Object.entries({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }).forEach(([k, v]) => line.setAttribute(k, v.toFixed(1))));
  };

  swap(box, say, web, bar);
  reset();
};
