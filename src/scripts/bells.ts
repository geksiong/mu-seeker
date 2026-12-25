/* Bells made in the browser. A struck bowl: a few uneven overtones, each with a much quieter, slightly
   detuned twin. The twin must stay quiet: at equal volume the two cancel out and the ring stutters. */
export interface Strike { pitch?: number; gain?: number; length?: number }
/* [ratio to the pitch, loudness, share of the length, detuning of the twin in Hz] */
const OVERTONES = [[1, 1, 1, 0.31], [2.71, 0.6, 0.7, 0.47], [5.15, 0.2, 0.4, 0.73], [8.3, 0.07, 0.18, 1.1]];

export class Bells {
  private ringing = new Set<() => void>();
  constructor(private ctx?: BaseAudioContext) {}

  /** Must be called from a tap or key press, or browsers keep the sound off. */
  wake() {
    if (typeof AudioContext === 'undefined') return;
    this.ctx ??= new AudioContext({ latencyHint: 'playback' }); /* a bigger buffer, for fewer dropouts */
    if (this.ctx instanceof AudioContext && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  /** Rings after a number of seconds, on the audio clock, so it is on time even if the page is throttled. */
  strike(after = 0, { pitch = 130, gain = 0.3, length = 18 }: Strike = {}) {
    const ctx = this.ctx;
    if (!ctx) return;
    const at = ctx.currentTime + Math.max(0.02, after), out = ctx.createGain(), voices: OscillatorNode[] = [];
    out.connect(ctx.destination);
    for (const [ratio, loudness, share, beat] of OVERTONES) {
      for (const [detune, part] of [[0, 0.9], [beat, 0.1]]) {
        const voice = ctx.createOscillator(), level = ctx.createGain(), end = at + length * share;
        voice.frequency.value = pitch * ratio + detune;
        level.gain.setValueAtTime(0, at);
        level.gain.linearRampToValueAtTime(loudness * gain * part, at + 0.012);
        level.gain.exponentialRampToValueAtTime(0.0001, end);
        voice.connect(level).connect(out); voice.start(at); voice.stop(end + 0.05);
        voices.push(voice);
      }
    }
    const cancel = () => { out.disconnect(); voices.forEach(v => { try { v.stop(); } catch { /* already over */ } }); this.ringing.delete(cancel); };
    this.ringing.add(cancel);
    voices[0].onended = () => { out.disconnect(); this.ringing.delete(cancel); };
  }

  chime() { this.strike(0, { pitch: 740, gain: 0.07, length: 3 }); }
  /** Silences everything, including bells that have not rung yet. */
  hush() { [...this.ringing].forEach(cancel => cancel()); }
  get waiting() { return this.ringing.size; }
}
