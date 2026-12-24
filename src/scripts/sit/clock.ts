/** A stopwatch in seconds that can be paused. It follows real time, so a throttled page does not slow it. */
export class Clock {
  private sum = 0;
  private since: number | null = performance.now();
  get time() { return this.sum + (this.since === null ? 0 : (performance.now() - this.since) / 1000); }
  get paused() { return this.since === null; }
  pause() { this.sum = this.time; this.since = null; }
  resume() { this.since ??= performance.now(); }
}
