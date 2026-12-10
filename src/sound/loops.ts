// The rule for a loop that already sounds: it is held, not started again.
//
// The plan's sound list says of every cue whether it is made to loop (the column `loop` of
// game-plan/sound/cues.tsv, read into src/data/sound.json: 83 loops today). The rules ask for a loop at every
// event that starts it: the horde (E027) at every regular that walks in, some thousands of times in one run.
// The engine gives a loop one voice. A second asking while it sounds makes no second voice; an asking before
// the tap, or before the cue has a buffer, is remembered and gets its one voice when it can sound.
import { soundCues } from '../data/index';

/** The word of the data's column `loop` for a cue made to loop. */
const LOOP_WORD = 'loop';

const cueFacts = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;

/** True for a cue the plan makes to loop. */
export const isLoop = (cue: string): boolean => cueFacts[cue]?.['loop'] === LOOP_WORD;

/** Every loop of the sound list, in the data's order. */
export const LOOP_CUES: readonly string[] = /* @__PURE__ */ Object.keys(soundCues).filter(isLoop);

/** A voice that can be stopped: an AudioBufferSourceNode fits. */
export interface Stoppable {
  stop(): void;
}

/** The loops asked for, and the one voice of each that sounds. */
export class Loops<Voice extends Stoppable> {
  private readonly asked = new Set<string>();
  private readonly voices = new Map<string, Voice>();

  /** A loop is asked for. Asking again changes nothing. */
  ask(cue: string): void {
    this.asked.add(cue);
  }

  /** The loop ends: its voice stops and it is no longer asked for. */
  end(cue: string): void {
    this.asked.delete(cue);
    const voice = this.voices.get(cue);
    if (voice) {
      this.voices.delete(cue);
      voice.stop();
    }
  }

  /**
   * Give a voice to every loop asked for that has none. `start` gives null for a loop that cannot sound yet
   * (no tap, no buffer): it stays asked for. The cues that got their voice now.
   */
  fill(start: (cue: string) => Voice | null): string[] {
    const started: string[] = [];
    for (const cue of this.asked) {
      if (this.voices.has(cue)) continue;
      const voice = start(cue);
      if (voice === null) continue;
      this.voices.set(cue, voice);
      started.push(cue);
    }
    return started;
  }

  /** True while the loop has its voice. */
  sounding(cue: string): boolean {
    return this.voices.has(cue);
  }

  /** True while the loop is asked for, sounding or not. */
  wanted(cue: string): boolean {
    return this.asked.has(cue);
  }

  /** The loops that sound, in the order they got their voices. */
  cues(): string[] {
    return [...this.voices.keys()];
  }

  /** How many loops sound. */
  get count(): number {
    return this.voices.size;
  }
}
