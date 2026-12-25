/* Everything Seeker remembers, all of it on this device. */
export interface JournalEntry { t: number; about: string; text: string }
interface Saved {
  seen: boolean;
  journal: JournalEntry[];
  koan: string;
  /** Chosen minutes for each sit. */
  sit: Record<string, number>;
  talk: 'all' | 'few' | 'none';
  chime: boolean;
  halfway: boolean;
  quietEnd: boolean;
  posture: 'sit' | 'stand' | 'lie';
  /** Rounds in the hall: minutes sitting, minutes walking, and how many times to sit. */
  hall: { sitting: number; walking: number; times: number };
  /** Chanting: which one, how many rounds of each, and the seconds for one line. */
  chant: string;
  rounds: Record<string, number>;
  pace: number;
  telling: 'story' | 'history';
  other: string;
}

/* Storage can be blocked or full, so every access is guarded. */
export const store = {
  get<K extends keyof Saved>(key: K, fallback: Saved[K]): Saved[K] {
    try { return JSON.parse(localStorage.getItem('seeker.' + key)!) ?? fallback; } catch { return fallback; }
  },
  set<K extends keyof Saved>(key: K, value: Saved[K]): boolean {
    try { localStorage.setItem('seeker.' + key, JSON.stringify(value)); return true; } catch { return false; }
  }
};
