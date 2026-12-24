/** What every experiment module exports as `start`. */
export type Experiment = (box: HTMLElement, after: {
  /** Reveals what the tradition says, the journal and the invitation to sit. */
  show(): void;
  hide(): void;
}) => void;
