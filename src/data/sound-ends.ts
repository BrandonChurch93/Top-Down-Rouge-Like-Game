// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import soundEndsJson from './sound-ends.json';
import type { SoundCueId } from './sound';
import type { SoundTriggerLine } from './sound-triggers';

// What ends each loop of the sound list: for every cue the plan makes to loop, its lines of trigger and key
// (the same shape as the lines that start it; an end told by any of its lines ends the loop).
export interface SoundEnds { loops: SoundCueId[]; ends: Record<string, SoundTriggerLine[]>; counts: { loops: number; lines: number; byHand: number; byTrigger: Record<string, number> } }
export const soundEnds = soundEndsJson as unknown as SoundEnds;
/** True for a cue the plan makes to loop. */
export function soundCueIsLoop(cue: string): boolean { return Object.hasOwn(soundEnds.ends, cue); }
/** The lines that end one loop. Throws when the cue is no loop of the plan's sound list. */
export function soundEndLines(cue: string): SoundTriggerLine[] {
  const lines = soundEnds.ends[cue];
  if (!lines) throw new Error('the sound ends hold no loop ' + cue);
  return lines;
}
