// The budget of the Marble Acolytes' files (the manager's BUILD-34, point 1, Dec 3, 2026, 2:20 PM MT, and
// BUILD-35, 2:29 PM MT; the lead's orders of 2:23, 2:26 and 2:35 PM MT): "the director budgets what it asks".
// game-plan/ENEMIES-behaviours.md l.605: "Marble Acolyte may use the waves' rostered column budget"; the row
// of the rule in the table of l.525 to l.533 ("Visible starts per active crowd minute": its upper number;
// l.523: "The table gives starting settings for levels 4 to 10"); l.535: "These are play-review targets, not
// measured frequencies or per-source RNG"; "log every requested file in the file rate, including fallbacks
// to ordinary entry"; "repeated droughts over 30 s while carriers are present".
// THE BUDGET, as ordered: on the row's levels alone, a place for one file opens every minute divided by the
// row's upper number of starts, on the wave clock; an arrival of the body asks for a file only while a place
// is open; the place asked for is held from the request until the rule answers; a file that entered keeps it
// taken; a fallback frees it on the tick the answer is read, and is counted; the places that wait never
// number more than the rule's own cap of the level; nothing is rolled. The rule's cap and its releases are
// the enemies' (src/sim/enemies/formation.ts) and are not touched: the director reads the answer in the
// state alone (the bracket among the hazards, by the rule's name and the file's number; a body's first tick
// in view), and never imports that folder.
// Pure parts with no state of their own: the book is the director's (its own bag). The waves call them
// (./index.ts).
import { landRuleTarget, views } from '../../data/index';
import type { LandRuleTargetName } from '../../data/index';
import type { Enemy, Hazard } from '../contract/index';
import { FILE_CARD, FILE_KEY } from './file';

/** The rule's name: its card's heading up to the comma, as the plan's table and the rule's own file have it. */
export const FILE_RULE = FILE_CARD.split(',')[0]!.trim();
/** The setting of the rule's cap on the row's levels, by the name the row gives it. */
export const FILE_CAP = landRuleTarget(FILE_RULE as LandRuleTargetName).cap;
/** A unit, no number of the game: the seconds of the row's "minute". */
const S_PER_MIN = 60;

/** The budget's book, kept in the director's own bag on the row's levels (absent on every other). */
export interface FileBook {
  /** The places open: no file was asked for on them yet. */
  open: number;
  /** The wave tick the next place opens. */
  nextAt: number;
  /** The places asked for and not answered yet: the file's number and the tick of its request, oldest first. */
  held: { id: number; at: number }[];
  /** The log: places opened; openings that found the cap full and were dropped; files asked for, entered, fallen back. */
  opened: number;
  dropped: number;
  asked: number;
  entered: number;
  fellBack: number;
}

/**
 * The rule's row of the plan's table, by the data's names (views.landRuleTargets, DV26): the upper number of
 * its visible starts a minute ("4 to 8": its max), and the levels the table holds for ("levels 4 to 10").
 */
export function fileRow(): { startsMost: number; from: number; to: number } {
  const starts = landRuleTarget(FILE_RULE as LandRuleTargetName).starts[0];
  if (!starts) throw new Error(`The row of ${FILE_RULE} names no starts a minute`);
  const { from, to } = views.landRuleTargets.levels;
  return { startsMost: starts.max, from, to };
}

/** True on a level the row holds for ("levels 4 to 10"): the budget holds there and nowhere else. */
export function fileBudgeted(level: number): boolean {
  const { from, to } = fileRow();
  return level >= from && level <= to;
}

/** The seconds from one place's opening to the next: the minute divided by the row's upper number of starts. */
export function filePlaceEveryS(): number {
  return S_PER_MIN / fileRow().startsMost;
}

/**
 * A new book.
 * PICK (the order names the pace of the places and not the first: ENEMIES-behaviours.md l.535, "repeated
 * droughts over 30 s while carriers are present"): the first place opens on the first tick of the waves, so
 * the level's first Acolyte may come in a file, as before the budget. To undo: `nextAt` one pace later.
 */
export function newFileBook(): FileBook {
  return { open: 0, nextAt: 0, held: [], opened: 0, dropped: 0, asked: 0, entered: 0, fellBack: 0 };
}

/**
 * The places that fall due by a wave tick: one each pace, while the places that wait (open, or asked for and
 * not answered) are fewer than the cap; an opening that finds the cap full is dropped ("open places never
 * pile beyond the rule's own cap of the level").
 * PICK (the order's "open places"; the lead's word of 2:35 PM MT: "the cap is what the rule can take at
 * once"): a place asked for and not answered yet is counted with the open ones under the cap, since the rule
 * may still have to take its file. To undo: `book.open < cap` below.
 */
export function openFilePlaces(book: FileBook, wave: number, everyTicks: number, cap: number): void {
  while (wave >= book.nextAt) {
    if (book.open + book.held.length < cap) {
      book.open += 1;
      book.opened += 1;
    } else book.dropped += 1;
    book.nextAt += everyTicks;
  }
}

/** A file was asked for on an open place: the place is held until the rule answers. */
export function askFile(book: FileBook, id: number, tick: number): void {
  book.open -= 1;
  book.held.push({ id, at: tick });
  book.asked += 1;
}

/** The number of the file a body was born in; -1 for a body of none. */
function fileOf(e: Enemy): number {
  const w = e.ai[FILE_KEY];
  if (w === undefined || w === null || typeof w !== 'object' || Array.isArray(w)) return -1;
  return typeof w['id'] === 'number' ? w['id'] : -1;
}

/**
 * The rule's answers, read once a tick before the enemies move: a file whose bracket stands has entered (its
 * place stays taken); a file that can show no bracket any more has fallen back to the ordinary entry (its
 * place is open again).
 * The bracket is the rule's hazard, known by the rule's name and the file's number in its own bag (`own.rule`,
 * the key every land rule's hazard carries, and `own.file`), while it is not spent.
 * PICK (the land rules' agent's fact of Dec 3, 2026, 2:25 PM MT: "the director does not know on the birth
 * tick whether a file entered; the rule answers from the next move on"; l.535: "Count rule starts at ... for
 * a file, its visible bracket"): the rule's own note of a march is the enemies' and is not read here. A file
 * marching raises its bracket in the enemies' first move after a body of it came into view, so the answer is
 * NO when a body of the file has been in view through one whole move of the enemies and no bracket stands, or
 * when no body of it is left. A file refused at its birth is so read as its first body comes into view, not
 * on the tick after its birth. To undo: this function.
 */
export function readFileAnswers(book: FileBook, enemies: readonly Enemy[], hazards: readonly Hazard[], tick: number): void {
  if (book.held.length === 0) return;
  const left: FileBook['held'] = [];
  for (const h of book.held) {
    if (hazards.some((z) => z.own['rule'] === FILE_RULE && z.own['file'] === h.id && z.phase !== 'spent')) {
      book.entered += 1;
      continue;
    }
    const bodies = enemies.filter((e) => !e.gone && fileOf(e) === h.id);
    // In view on a tick before the last: the enemies have moved once since, and the bracket would stand.
    if (bodies.length > 0 && !bodies.some((e) => e.onScreenTick >= 0 && e.onScreenTick < tick - 1)) {
      left.push(h);
      continue;
    }
    book.open += 1;
    book.fellBack += 1;
  }
  book.held = left;
}
