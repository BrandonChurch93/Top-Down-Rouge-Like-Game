// What cuts a cue played once.
//
// A cue played once sounds its length and is over. Two rows of the sound list say more: the row's own words name a
// moment that stops it before its length is out (game-plan/sound/cues.tsv, B123: "is cut by the bell strike"; B302:
// "stopped at once if the bud is crushed"). src/sound/cuts.json names that moment for each such cue, a trigger and
// a key a line, as the pairing and the ends do. It is made by tests/sound/gen/cuts-gen.ts from the pairing and the
// rows' words and held to them by tests/sound/cuts.test.ts. A loop is no cue of this table: what ends a loop is
// src/sound/ends.json.
import cutsJson from './cuts.json';
import { readerOf } from './match';
import type { Pair, Signal } from './triggers';

/** Cue id to the lines that cut it short, in the data's cue order. */
export const cuts = cutsJson as unknown as Readonly<Record<string, readonly Pair[]>>;

/** The cues played once that a moment can cut short, in the data's order. */
export const CUT_CUES: readonly string[] = Object.keys(cuts);

/** True for a cue played once that a moment can cut short. */
export const isCut = (cue: string): boolean => Object.hasOwn(cuts, cue);

/** The cues a signal cuts short, each once. None for a signal that cuts none. */
export const cutsOf: (signal: Signal) => string[] = /* @__PURE__ */ readerOf(cuts, 'The cut');
