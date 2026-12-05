// The elite form of a regular's move: the regular's sound, one fixed step lower.
//
// game-plan/SOUND.md l.157 (section 5.3; ruled by the lead, Dec 4, 2026, 11:37 PM MT): "the elite form of a
// regular enemy's move plays the regular's sound one fixed step lower, set once here: a playback rate of ...".
// The rate and the lines are the data's rows (views.eliteMoveSounds, made by pipeline/data.mjs from the plan):
// for each cue of a regular's move, the lines that start it AT THE RATE, each a line of the regular's move with
// the elite card's attack in its place, same body, same beat. The lines of the sound triggers stay as they are:
// these lie beside the pairing (src/sound/pairing.ts, cuesOf), and what went low is told in the moves of the
// moment (src/sound/low.ts; src/sound/count.ts, Moves.low).
import { views } from '../data/index';
import { readerOf } from './match';
import type { Lines } from './match';
import type { Signal } from './triggers';

/** The rate a low cue's voice is started at: the plan's, read by the data. */
export const ELITE_RATE: number = /* @__PURE__ */ (() => views.eliteMoveSounds.rate)();

/** Cue id to the lines that start it at the rate, in the data's order. */
export const eliteLines: Lines = /* @__PURE__ */ (() => views.eliteMoveSounds.cues as unknown as Lines)();

/** The cues whose lines at the rate a signal fits, each once, in the data's order. */
export const eliteCuesFitting: (signal: Signal) => string[] = /* @__PURE__ */ readerOf(eliteLines, 'The lines of the elite forms');
