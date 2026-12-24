/* The lineage river: opens entries, switches between story and history, and draws the threads. */
import { choice, find, svg } from './dom';
import { store } from './store';

const bed = find('.riverbed'), threads = find<SVGSVGElement>('.threads');
const rows = [...bed.querySelectorAll<HTMLElement>('li[id]')];
const from = (row: HTMLElement) => row.dataset.from!.split(' ').filter(Boolean).map(id => document.getElementById(id)!);
const isOpen = (row: HTMLElement) => row.querySelector('button')!.getAttribute('aria-expanded') === 'true';

const draw = () => {
  const box = bed.getBoundingClientRect();
  threads.setAttribute('width', String(box.width)); threads.setAttribute('height', String(box.height));
  const dot = (row: HTMLElement) => { const d = row.querySelector('.dot')!.getBoundingClientRect(); return [d.left - box.left + d.width / 2, d.top - box.top + d.height / 2]; };
  threads.replaceChildren(...rows.filter(r => !r.hidden).flatMap(row => from(row).filter(r => !r.hidden).map(source => {
    const [x1, y1] = dot(source), [x2, y2] = dot(row), bend = Math.min(90, (y2 - y1) / 2);
    return svg('path', { d: `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend - 20} ${x2} ${y2}`, class: isOpen(row) || isOpen(source) ? 'lit' : '' });
  })));
};
const toggle = (row: HTMLElement, open = !isOpen(row)) => {
  row.querySelector('button')!.setAttribute('aria-expanded', String(open));
  row.querySelector<HTMLElement>('.tale')!.hidden = !open;
  draw();
};
rows.forEach(row => row.querySelector('button')!.addEventListener('click', () => toggle(row)));

/* every open entry follows the same choice of telling */
const tellings = [...bed.querySelectorAll('[data-choice=telling]')].map(g => choice(g, store.get('telling', 'story'), v => {
  tellings.forEach(press => press(v)); bed.dataset.telling = v; store.set('telling', v as 'story' | 'history'); draw();
}));
bed.dataset.telling = store.get('telling', 'story');
choice(find('[data-choice=kind]'), 'all', v => { rows.forEach(r => { r.hidden = v !== 'all' && r.dataset.kind !== v; }); draw(); });

const linked = location.hash && document.getElementById(location.hash.slice(1));
if (linked && rows.includes(linked)) { toggle(linked, true); linked.scrollIntoView({ block: 'center' }); }
new ResizeObserver(draw).observe(bed);
