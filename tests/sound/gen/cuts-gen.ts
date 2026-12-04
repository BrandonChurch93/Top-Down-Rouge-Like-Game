// The maker of src/sound/cuts.json: for every cue played once whose row names a moment that stops it before its
// length is out, that moment.
//
// The rows are found by their own words (the data's `plays_when`, game-plan/sound/cues.tsv): CUT_WORDS below. The
// pairing names what starts the cue; this maker reads the start line and the words and gives the cut. A row whose
// words name a cut and for which no rule here has an answer is a throw, not a silence. No cut is typed into
// cuts.json by hand.
import { soundCues } from '../../../src/data/index';
import { isLoop } from '../../../src/sound/loops';
import { CUE_IDS, pairing } from '../../../src/sound/pairing';
import { KEY_JOIN } from '../../../src/sound/triggers';
import type { Pair, TriggerName } from '../../../src/sound/triggers';

export const CUTS_FILE = 'src/sound/cuts.json';

const pair = (trigger: TriggerName, ...parts: string[]): Pair => ({ trigger, key: parts.join(KEY_JOIN) });

/**
 * The words of a row that say a moment stops the sound: cues.tsv l.435, B123, "is cut by the bell strike"; l.614,
 * B302, "stopped at once if the bud is crushed". (R025's "are not cut", l.1252, is the other thing and holds
 * neither.)
 */
export const CUT_WORDS: readonly string[] = ['is cut by', 'stopped at once'];

/** The beats of an attack as the contract names them (src/sim/contract/events.ts, attackBeat). */
const TELL = 'tell';
const STRIKE = 'strike';
/** The word of a row for the strike that cuts it: "is cut by the bell strike". */
const BY_THE_STRIKE = /is cut by [^.;:]*\bstrike\b/;

// PICK (game-plan/sound/cues.tsv l.614, B302, "stopped at once if the bud is crushed", names no event; l.615, B303,
// is the crush's own sound: "A swelling bud crushed underfoot"): the creak is cut at the moment the crush's sound is
// said, bossBeat B303, sent by the signature's owner on the tick a bud is crushed (src/sim/boss/bombardier-la7.ts,
// read Dec 4, 2026; the mapper's O880; my word to the second signs agent of Dec 3, 2026, 9:49 PM MT: no new moment).
// To undo: this row.
const CUT_AT: Readonly<Record<string, string>> = { B302: 'B303' };

/** The row's own words for when the cue plays (the data's `plays_when`). */
export const wordsOf = (cue: string): string => String((soundCues as Readonly<Record<string, Record<string, string | number | null>>>)[cue]!['plays_when'] ?? '');

/** True for a cue played once whose row's words name a cut. */
export const namesCut = (cue: string): boolean => !isLoop(cue) && CUT_WORDS.some((word) => wordsOf(cue).includes(word));

/** The cuts that answer one start line of the cue. */
function cutsOfLine(cue: string, start: Pair): Pair[] {
  const parts = start.key.split(KEY_JOIN);
  const body = parts[0]!;
  switch (start.trigger) {
    // "it runs under the whole 1.0 s tell ... and is cut by the bell strike" (l.435): the strike of the attack whose
    // tell starts it.
    case 'attackBeat':
      if (parts[2] === TELL && BY_THE_STRIKE.test(wordsOf(cue))) return [pair('attackBeat', body, parts[1]!, STRIKE)];
      break;
    // A moment of the boss's own, cut by another moment of his (CUT_AT).
    case 'bossBeat':
      if (cue in CUT_AT) return [pair('bossBeat', body, CUT_AT[cue]!)];
      break;
    default: break;
  }
  throw new Error(`The cue ${cue} starts by ${start.trigger} ${start.key} and its row names a cut: the maker of the cuts has no cut for that start`);
}

export interface MadeCuts {
  cuts: Record<string, Pair[]>;
}

export function makeCuts(): MadeCuts {
  const cuts: Record<string, Pair[]> = {};
  for (const cue of CUE_IDS) {
    if (!namesCut(cue)) continue;
    const out: Pair[] = [];
    for (const start of pairing[cue]!) {
      for (const line of cutsOfLine(cue, start)) if (!out.some((had) => had.trigger === line.trigger && had.key === line.key)) out.push(line);
    }
    cuts[cue] = out;
  }
  return { cuts };
}

/** The file's text: one cue a line. */
export function cutsText(made: MadeCuts): string {
  const lines = Object.entries(made.cuts).map(([cue, pairs]) => `  ${JSON.stringify(cue)}: ${JSON.stringify(pairs)}`);
  return `{\n${lines.join(',\n')}\n}\n`;
}
