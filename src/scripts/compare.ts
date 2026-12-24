/* Shows one question beside one tradition. The choice is kept in the address, so it can be shared. */
import { choice, find } from './dom';
import { store } from './store';

const panels = [...document.querySelectorAll<HTMLElement>('[data-pair]')], asked = new URLSearchParams(location.search);
const known = (q: string, t: string) => panels.some(p => p.dataset.pair === `${q} ${t}`);
const [q0, t0] = panels[0].dataset.pair!.split(' ');
let question = known(asked.get('q') ?? '', t0) ? asked.get('q')! : q0;
let other = [asked.get('with'), store.get('other', t0)].find(t => t && known(q0, t)) ?? t0;

const show = () => panels.forEach(p => { p.hidden = p.dataset.pair !== `${question} ${other}`; });
const change = () => { show(); store.set('other', other); history.replaceState(null, '', `?q=${question}&with=${other}`); };
choice(find('[data-choice=question]'), question, v => { question = v; change(); });
choice(find('[data-choice=tradition]'), other, v => { other = v; change(); });
show();
