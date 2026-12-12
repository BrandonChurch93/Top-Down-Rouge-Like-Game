// The Marble Acolytes' file (game-plan/ENEMIES-behaviours.md l.605, the land rule Geometric Formation of LA8:
// "Marble Acolyte may use the waves' rostered column budget, first a single open file, up to three bodies
// per file, 0.80 L apart along the grid bearing"; ENEMIES-rosters.md l.834, "enters and advances in rigid
// straight-file columns aligned with the marble inlays"). The director's side alone (the lead's ruling of
// Dec 3, 2026, 10:16 AM MT): which body comes in files, how many a file holds, how far apart, on which
// bearing and where. Pure parts, with no state of their own; the waves call them (./index.ts, runWaves).
// The march, the release, the bracket and the rule's cap are the enemies' (src/sim/enemies/formation.ts),
// which reads the word each body of a file is born with: `ai.file = { id, x, y }`.
import { landRuleAttackNumber, landRuleAttackWord } from '../../data/index';
import type { DataId, LevelData, SimData, Vec } from '../contract/index';
import { taughtBodies } from './plan-of-level';

/** The card of the rule. */
export const FILE_CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
/** The key of the word a body of a file is born with, in its bag (Enemy.ai): `{ id, x, y }`. */
export const FILE_KEY = 'file';

/**
 * The body that comes in files on a level, or null: the body the card names for the waves' column budget
 * ("Marble Acolyte may use the waves' rostered column budget", l.605), asked of the data by its name
 * (views.landRuleWords, `landRuleAttackWord`, `fileBody`; tests/sim/director/file-body-name.test.ts), not
 * read by its place in the card's When; on a level whose waves send a body of that name (the bodies its
 * land has taught by then), and null on any other.
 */
export function fileBody(data: SimData, level: LevelData): { name: string; id: DataId } | null {
  const name = landRuleAttackWord(FILE_CARD, 'fileBody');
  const body = taughtBodies(data, level).find((b) => b.name === name);
  return body ? { name, id: body.id } : null;
}

/**
 * "0.80 L apart along the grid bearing" (l.605): asked of the data by its name (views.landRuleAttacks,
 * `landRuleAttackNumber`, `fileGap_L`; the map's row O2540), not read by its place in the card's When
 * (tests/sim/director/reads-by-name.test.ts). The number is the data's own, the same for every ride: the
 * argument is kept for the callers' sake and is not read.
 */
export function fileGapL(_data?: SimData): number {
  return landRuleAttackNumber(FILE_CARD, 'fileGap_L');
}

/**
 * "up to three bodies per file" (l.605): asked of the data by its name (`fileMost`; the map's row O2540), not
 * read by a pattern and a list of count words. The argument is kept for the callers' sake and is not read.
 */
export function fileMost(_data?: SimData): number {
  return landRuleAttackNumber(FILE_CARD, 'fileMost');
}

/**
 * The bearing of a file born at a place past the screen's edge: the floor axis that leads into the screen
 * from the edge the place lies past (the greater of its two distances past the view's sides).
 * PICK (ENEMIES-behaviours.md l.605, "along the grid bearing", names no bearing; ENEMIES-rosters.md l.834,
 * "aligned with the marble inlays"): the floor's axes are the state's own x and y, as the enemies' rule
 * reads them (src/sim/enemies/formation.ts, GRID_AXES), and a file comes straight in across its edge. To
 * undo: this function.
 */
export function fileBearing(view: { x: number; y: number; w: number; h: number }, from: Vec): Vec {
  const pastX = Math.abs(from.x - view.x) - view.w / 2;
  const pastY = Math.abs(from.y - view.y) - view.h / 2;
  if (pastX >= pastY) return { x: from.x > view.x ? -1 : 1, y: 0 };
  return { x: 0, y: from.y > view.y ? -1 : 1 };
}

/**
 * The place of a file's first body: the spawn place itself, but for one past a corner of the screen, which
 * is set on the nearest row (a file from a side) or column (a file from the top or the bottom) on which a
 * body of this radius crosses the screen whole.
 * PICK (l.605 names no place for a file; BALANCE.md l.337 and l.338, the spawn places): a file comes in
 * where an arrival of the waves would, so the share of places ahead of the rider stands; past a corner its
 * line would run along the screen's edge and never cross it, so it is moved onto the screen's own span. A
 * file whose line passes the rider by is the enemies' to let go (formation.ts). To undo: give `from` back.
 */
export function fileHead(view: { x: number; y: number; w: number; h: number }, from: Vec, bearing: Vec, radius: number): Vec {
  const within = (v: number, mid: number, size: number): number => Math.min(Math.max(v, mid - size / 2 + radius), mid + size / 2 - radius);
  return bearing.x !== 0 ? { x: from.x, y: within(from.y, view.y, view.h) } : { x: within(from.x, view.x, view.w), y: from.y };
}

/** The place of the body `n` of a file (0 the first, "first nearest the field"): each the gap behind the one before. */
export function filePlace(head: Vec, bearing: Vec, gap: number, n: number): Vec {
  return { x: head.x - bearing.x * gap * n, y: head.y - bearing.y * gap * n };
}
