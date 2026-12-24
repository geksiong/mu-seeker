/* Settles labelled boxes into a readable web: linked ones pull together, all push apart, none overlap. */
export interface Body { x: number; y: number; w: number; vx: number; vy: number }

export function settle(bodies: Body[], links: { a: Body; b: Body }[], width: number, height: number, heat: number) {
  bodies.forEach((p, i) => {
    for (const q of bodies.slice(i + 1)) {
      const dx = p.x - q.x || 0.1, dy = p.y - q.y || 0.1, push = 45 / (dx * dx + dy * dy + 60);
      p.vx += dx * push; q.vx -= dx * push; p.vy += dy * push; q.vy -= dy * push;
      const overX = (p.w + q.w) / 2 + 6 - Math.abs(dx), overY = 36 - Math.abs(dy);
      if (overX <= 0 || overY <= 0) continue;
      if (overX < overY) { const s = Math.sign(dx) * overX * 0.3; p.x += s; q.x -= s; }
      else { const s = Math.sign(dy) * overY * 0.3; p.y += s; q.y -= s; }
    }
  });
  for (const { a, b } of links) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, pull = (d - 80) * 0.012 / d;
    a.vx += dx * pull; b.vx -= dx * pull; a.vy += dy * pull; b.vy -= dy * pull;
  }
  for (const p of bodies) {
    p.vx = p.vx + (width / 2 - p.x) * 0.002; p.vy = p.vy + (height / 2 - p.y) * 0.002;
    p.x = Math.min(width - p.w / 2 - 2, Math.max(p.w / 2 + 2, p.x + p.vx * heat));
    p.y = Math.min(height - 18, Math.max(18, p.y + p.vy * heat));
    p.vx *= 0.8; p.vy *= 0.8;
  }
}
