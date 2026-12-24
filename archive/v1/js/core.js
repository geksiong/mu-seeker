/* Small helpers, saved state, the brushed circle and the bells. */
window.S = window.S || {};
S.pages = {};

S.h = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false));
  return e;
};
S.svg = (tag, attrs, ...kids) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v);
  e.append(...kids);
  return e;
};

/* localStorage can be blocked or full, so every access is guarded. */
S.store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('seeker.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('seeker.' + k, JSON.stringify(v)); return true; } catch { return false; } }
};
S.calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Work to undo when leaving a page (timers, observers). */
let undo = [];
S.onLeave = f => undo.push(f);
S.leave = () => { undo.forEach(f => f()); undo = []; };

/* A group of buttons where one is chosen. */
S.choice = (label, options, value, onpick, cls = 'chips') => {
  const box = S.h('div', { class: cls, role: 'group', 'aria-label': label });
  const paint = v => [...box.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
  options.forEach(([v, text]) => box.append(S.h('button', { type: 'button', 'data-v': v, onclick: () => { paint(v); onpick(v); } }, text)));
  paint(value);
  return box;
};

/* Journal entry box, used at the end of experiments and sits. */
S.note = (about, prompt) => {
  const id = 'note-' + about.replace(/\W+/g, '-').toLowerCase();
  const area = S.h('textarea', { id, rows: 3, placeholder: 'A few words, or none' });
  const said = S.h('span', { role: 'status', class: 'soft' });
  return S.h('div', { class: 'note' },
    S.h('label', { for: id }, prompt || 'What did you notice?'), area,
    S.h('div', { class: 'row' },
      S.h('button', { type: 'button', class: 'btn', onclick: () => {
        const text = area.value.trim();
        if (!text) { said.textContent = 'Nothing written, nothing saved.'; return; }
        const all = S.store.get('journal', []);
        all.unshift({ t: Date.now(), about, text });
        if (S.store.set('journal', all)) { area.value = ''; said.textContent = 'Saved on this device.'; }
        else said.textContent = 'This browser would not save it. Copy it somewhere safe.';
      } }, 'Keep in journal'), said));
};

/* ---------- Brushed circle ----------
   Bristles run dry at different points, so no two circles are the same. */
S.Enso = class {
  constructor(canvas) { this.c = canvas; this.x = canvas.getContext('2d'); this.fresh(); }
  fresh() {
    const r = Math.random;
    this.start = Math.PI * (0.55 + r() * 0.35);
    this.sweep = Math.PI * 2 * (0.975 + r() * 0.013);
    this.wob = [r() * 6, r() * 6];
    this.hairs = Array.from({ length: 84 }, (_, i) => {
      const o = i / 83 * 2 - 1;
      return { o, dry: 0.35 + r() * 0.85 - Math.abs(o) * 0.18, w: 0.6 + r() * 1.5, a: 0.55 + r() * 0.45, f: 8 + r() * 30, p: r() * 6 };
    });
    this.size();
  }
  size() {
    const s = this.c.clientWidth || 300, d = Math.min(devicePixelRatio || 1, 2);
    this.c.width = this.c.height = Math.round(s * d);
    this.u = s * d / 400; this.done = 0;
  }
  to(p) {
    p = Math.min(1, Math.max(0, p));
    const { x, u } = this, N = 420;
    const a = Math.floor(this.done * N), b = Math.floor(p * N);
    if (b <= a) return;
    x.strokeStyle = getComputedStyle(this.c).color; x.lineCap = 'butt';
    const pt = (t, h) => {
      const press = 0.55 + 0.45 * Math.sin(Math.min(1, t * 5) * Math.PI / 2) - 0.45 * t * t;
      const R = 142 + 5 * Math.sin(t * 5 + this.wob[0]) + 3 * Math.sin(t * 11 + this.wob[1]) + h.o * 27 * press;
      const an = this.start + this.sweep * t;
      return [(200 + R * Math.cos(an)) * u, (200 + R * Math.sin(an) * 0.98) * u];
    };
    for (const h of this.hairs) {
      x.lineWidth = h.w * u;
      for (let i = a; i < b; i++) {
        const t = i / N, over = t - h.dry;
        const gap = Math.sin(t * h.f + h.p) * 0.5 + 0.5;
        let al = h.a;
        if (over > 0) al *= gap > 0.35 + over * 0.9 ? 0.75 : 0.04;
        if (al < 0.05) continue;
        x.globalAlpha = al;
        x.beginPath(); x.moveTo(...pt(t, h)); x.lineTo(...pt((i + 1.35) / N, h)); x.stroke();
      }
    }
    x.globalAlpha = 1; this.done = p;
  }
  redraw() { const p = this.done; this.size(); this.to(p); }
  play(ms = 2200) {
    cancelAnimationFrame(this.raf); this.fresh();
    if (S.calm()) return this.to(1);
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      this.to(k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
      if (k < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  stop() { cancelAnimationFrame(this.raf); }
};

/* ---------- Bells ----------
   A struck bowl: a few uneven overtones, each with a much quieter,
   slightly detuned twin. The twin must stay quiet: at equal volume the two cancel out and the ring stutters. */
S.bell = {
  ctx: null, live: new Set(),
  wake() {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    this.ctx ??= new A({ latencyHint: 'playback' }); /* bigger buffer, fewer dropouts */
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  strike(after = 0, { f = 130, gain = 0.3, len = 18 } = {}) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + Math.max(0.02, after), out = c.createGain();
    out.connect(c.destination);
    const oscs = [];
    [[1, 1, 1, 0.31], [2.71, 0.6, 0.7, 0.47], [5.15, 0.2, 0.4, 0.73], [8.3, 0.07, 0.18, 1.1]].forEach(([r, g, d, beat]) => {
      [[0, 0.9], [beat, 0.1]].forEach(([off, part]) => {
        const o = c.createOscillator(), v = c.createGain();
        o.frequency.value = f * r + off;
        v.gain.setValueAtTime(0, t);
        v.gain.linearRampToValueAtTime(g * gain * part, t + 0.012);
        v.gain.exponentialRampToValueAtTime(0.0001, t + len * d);
        o.connect(v).connect(out); o.start(t); o.stop(t + len * d + 0.05);
        oscs.push(o);
      });
    });
    const one = { cancel: () => { out.disconnect(); oscs.forEach(o => { try { o.stop(); } catch {} }); this.live.delete(one); } };
    this.live.add(one);
    oscs[0].onended = () => { out.disconnect(); this.live.delete(one); };
  },
  chime(after = 0) { this.strike(after, { f: 740, gain: 0.07, len: 3 }); },
  hush() { [...this.live].forEach(b => b.cancel()); }
};
