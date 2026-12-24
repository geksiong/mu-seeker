/* The brushed circle. Bristles run dry at different points, so no two are the same. */
import { calm } from './dom';

interface Hair { offset: number; dry: number; width: number; alpha: number; freq: number; phase: number }
const STEPS = 420;

export class Enso {
  private ctx: CanvasRenderingContext2D;
  private hairs: Hair[] = [];
  private start = 0;
  private sweep = 0;
  private wobble = [0, 0];
  private unit = 1;
  private done = 0;
  private frame = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.fresh();
    addEventListener('resize', this.redraw);
    addEventListener('seeker:theme', this.redraw);
  }

  /** A new circle, not yet drawn. */
  fresh() {
    const r = Math.random;
    this.start = Math.PI * (0.55 + r() * 0.35);
    this.sweep = Math.PI * 2 * (0.975 + r() * 0.013); /* 1 would close it completely */
    this.wobble = [r() * 6, r() * 6];
    this.hairs = Array.from({ length: 84 }, (_, i) => {
      const offset = i / 83 * 2 - 1;
      return { offset, dry: 0.35 + r() * 0.85 - Math.abs(offset) * 0.18, width: 0.6 + r() * 1.5, alpha: 0.55 + r() * 0.45, freq: 8 + r() * 30, phase: r() * 6 };
    });
    this.resize();
  }

  /** Continues the stroke to a point between 0 and 1. */
  to(progress: number) {
    const { ctx, unit } = this, p = Math.min(1, Math.max(0, progress));
    const from = Math.floor(this.done * STEPS), until = Math.floor(p * STEPS);
    if (until <= from) return;
    ctx.strokeStyle = getComputedStyle(this.canvas).color;
    for (const hair of this.hairs) {
      ctx.lineWidth = hair.width * unit;
      for (let i = from; i < until; i++) {
        const t = i / STEPS, over = t - hair.dry;
        let alpha = hair.alpha;
        if (over > 0) alpha *= Math.sin(t * hair.freq + hair.phase) * 0.5 + 0.5 > 0.35 + over * 0.9 ? 0.75 : 0.04;
        if (alpha < 0.05) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.moveTo(...this.point(t, hair)); ctx.lineTo(...this.point((i + 1.35) / STEPS, hair)); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    this.done = p;
  }

  /** Brushes a new circle in one movement. */
  play(ms = 2200) {
    this.stop(); this.fresh();
    if (calm()) return this.to(1);
    const begun = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - begun) / ms));
      this.to(k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
      if (k < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  stop() { cancelAnimationFrame(this.frame); }

  destroy() {
    this.stop();
    removeEventListener('resize', this.redraw);
    removeEventListener('seeker:theme', this.redraw);
  }

  private redraw = () => { const p = this.done; this.resize(); this.to(p); };

  private resize() {
    const size = this.canvas.clientWidth || 300, density = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = this.canvas.height = Math.round(size * density);
    this.unit = size * density / 400;
    this.done = 0;
  }

  private point(t: number, hair: Hair): [number, number] {
    const press = 0.55 + 0.45 * Math.sin(Math.min(1, t * 5) * Math.PI / 2) - 0.45 * t * t;
    const radius = 142 + 5 * Math.sin(t * 5 + this.wobble[0]) + 3 * Math.sin(t * 11 + this.wobble[1]) + hair.offset * 27 * press;
    const angle = this.start + this.sweep * t;
    return [(200 + radius * Math.cos(angle)) * this.unit, (200 + radius * Math.sin(angle) * 0.98) * this.unit];
  }
}
