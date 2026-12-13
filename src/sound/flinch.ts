// The picture's clock of a flinch, kept by the sound.
//
// HIS RULING (the lead's mail cm242 of Dec 12, 2026, 6:48 PM MT, on the map's row O3310): "THE SOUND KEEPS THE
// PICTURES CLOCK. A row whose own words name the flinch starts its voice only on the hit that begins a flinch
// anew; a hit inside a flinch in course starts none; the three shared rows keep the hit."
//
// THE PLAN: game-plan/sound/cues.tsv l.927, l.928 (B625, B626: "a flinch of this body (0.18 s), over the shared
// flinch sound; not on every flinch"), l.315 (B003: "each heavy hit on a boss or giant of this material");
// game-plan/SOUND.md l.152; game-plan/ENEMIES-bosses.md l.228 (`boss_flinch_s`).
//
// THE PICTURE'S CLOCK (src/scenes/level/bodies.ts, BodyMoments.hit and flinchTicks; the lead's ruling of Dec 9,
// 2026, 12:24 PM MT: "a hit inside a flinch in course does not begin it anew"): a blow, which is a hit no guard
// halved and no tick of a status, begins a flinch where none is in course; a flinch is in course on the ticks of
// `boss_flinch_s` from the blow that began it, that blow's own tick the first of them. The clock runs by the
// blows alone. The sound reads no state of the scene: it keeps the same clock from the same events
// (tests/sound/flinch-clock.test.ts rides the two side by side).
//
// PICK 104 (the ruling's "a row whose own words name the flinch" names no row of the list): a row is such a row
// where its own words of when it plays (the list's column `plays_when`) hold the word "flinch", in any case of
// letters; it is told by no id. Today's list: the rows "the sound its Flinch pose names", the lords' rows of
// effort and flinch, Land 4's four rows "each time the body flinches", and the coffer's lid of the Hob
// Horse-Thief, whose words name its "Flinch key 3" beside its coin spill. The three shared rows ("each heavy hit")
// do not hold the word and keep the hit. To undo: the line of `namesFlinch`.
//
// PICK 105 (the Land 7 order: no stored ride moves; the stored rides hold the count of each such row): THE CLOCK
// HOLDS THE VOICE AND NOT THE COUNT. Such a row is told and counted on every blow as before; the moves of a
// moment name which of its cues only blows inside a flinch in course told (Moves.inFlinch, src/sound/count.ts),
// and the engine starts no voice for them under a budget that keeps the clock (SoundBudget.flinchClock,
// src/sound/budget.ts; the plan's budget keeps it). To undo: that one word of the budget.
import { settingNumber, soundCues } from '../data/index';
import { ticksOf } from '../sim/contract/ticks';
import { cuesOf } from './pairing';
import type { Signal } from './triggers';

/** The column of a row's own words of when it plays, and the word of a flinch in them. */
const WHEN_COLUMN = 'plays_when';
const FLINCH_WORD = 'flinch';

const cueRows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;

/** True for a row whose own words of when it plays name the flinch (PICK 104 above). */
export function namesFlinch(cue: string): boolean {
  return String(cueRows[cue]?.[WHEN_COLUMN] ?? '').toLowerCase().includes(FLINCH_WORD);
}

/** The whole flinch in ticks, as the picture counts it (src/scenes/level/bodies.ts, flinchTicks). */
export function flinchClockTicks(): number {
  return ticksOf(settingNumber('boss_flinch_s'));
}

/**
 * A blow of the body `id` at `tick`, told to the clock `began` (each body's number to the tick of the blow that
 * began its last flinch). True where the blow falls inside a flinch in course; where none is in course the blow
 * begins one, is written as its beginning and is not inside one.
 */
export function insideFlinch(began: Record<number, number>, id: number, tick: number): boolean {
  const at = began[id];
  if (at !== undefined && tick - at < flinchClockTicks()) return true;
  began[id] = tick;
  return false;
}

/**
 * The cues of one moment that name the flinch and that only blows inside a flinch in course tell, each once, in
 * the order they are told: a cue a blow that began a flinch tells beside them, or any other signal, is not held.
 */
export function heldInFlinch(signals: readonly Signal[]): string[] {
  if (!signals.some((signal) => signal.inFlinch === true)) return [];
  const inside: string[] = [];
  const beside = new Set<string>();
  for (const signal of signals) {
    for (const cue of cuesOf(signal)) {
      if (signal.inFlinch === true && namesFlinch(cue)) { if (!inside.includes(cue)) inside.push(cue); } else beside.add(cue);
    }
  }
  return inside.filter((cue) => !beside.has(cue));
}
