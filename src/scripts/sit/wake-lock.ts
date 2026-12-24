/** Asks the device to keep its screen on. Browsers that cannot do this simply ignore it. */
export class WakeLock {
  private lock?: WakeLockSentinel;
  private wanted = false;
  async hold() {
    this.wanted = true;
    try { this.lock = await navigator.wakeLock?.request('screen'); if (!this.wanted) this.release(); } catch { /* not allowed now */ }
  }
  release() { this.wanted = false; this.lock?.release().catch(() => {}); }
}
