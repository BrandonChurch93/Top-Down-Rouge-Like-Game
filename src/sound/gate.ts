// The cues that wait for the gate: "The rise sound after an ad waits for the gate, 0.3 s at most. No sound plays
// while an ad is awaited." (game-plan/SOUND.md l.218, a proposal of the plan; game-plan/STORES.md l.176: "a gate
// that silences and restores the game's sound round anything that covers the whole screen"). The sound list's row
// of the rise plays "On `RISE AGAIN`, or when the reward of an ad is written": the reward is written while the ad
// still covers the screen or as it closes, and a cue played once that is fired under a cover is dropped
// (src/sound/engine.ts, `fire`). So the rise waits there, and sounds when no cover is left.
import { pairing } from './pairing';
import type { TriggerName } from './triggers';

/** The rules' word of the knight raised (src/sim/contract/events.ts; src/sound/triggers.ts). */
// PICK (game-plan/SOUND.md l.218 says "the rise sound" and names no cue): every cue a line of this trigger fires,
// read from the pairing; no id is typed. To undo: this name.
export const GATE_WAIT_TRIGGER: TriggerName = 'revived';

/** The cues that wait for the gate, read from the pairing. */
const WAITERS: ReadonlySet<string> = /* @__PURE__ */ new Set(Object.keys(pairing).filter((cue) => pairing[cue]!.some((line) => line.trigger === GATE_WAIT_TRIGGER)));

/**
 * True for a cue that waits for the gate: fired under a cover it is not dropped as every other cue played once
 * is; it gets its one voice when no cover is left (src/sound/engine.ts, `lift`).
 */
// PICK (l.218 says the rise "waits for the gate" and says it of the rise alone): nothing else waits; every other
// cue played once is dropped under a cover, as before. To undo: `waitsForGate` returns false.
export const waitsForGate = (cue: string): boolean => WAITERS.has(cue);
