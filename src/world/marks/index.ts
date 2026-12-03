// The marks on the ground (Q6; work/SAMPLE-MAP.md 3.2, P7): the painters of the scene's rows `hazard`,
// `warning`, `arena` and `ring` (its looks `riderHit` and `going`), registered through the seam of src/world/index.ts so that the scene's
// stand-ins of those rows are no longer laid. All of it is code: nothing of this part ships as a file.
//
//   import { installField, installMarks } from './marks/index';
//   installMarks();          // in `install()` of src/world/index.ts; safe to call twice
//   void ready.then(() => installField());   // once the shared pack stands: the field's numbers (field.ts)
import type { WorldKind, WorldPainter } from '../../contracts/world';
import { ANY, register as world } from '../index';
import { fieldPictures, health, number } from './field';
import { GOING_LOOK, arena, going, hazard, ring, warning } from './paint';

export { paintDanger, cardOf, strikesNow, unknownLooks, widths } from './paint';
export { fill, stroke, arcLine, wedgeBuild, type Card, type Lay } from './shapes';
export { paintNumbers, dangerPalette } from './numbers';
export { fieldPictures, health, healthTopL, number, paintHealth } from './field';

type Register = (kind: WorldKind, look: string, form: string, painter: WorldPainter) => void;

/**
 * The rows this part paints: its kind, its look (`ANY` for every look) and its painter, each for every form.
 * Of the row `ring` only the ring of a hit on the rider and the gold cue of an elite going off (the look
 * `going`, kit/REQUESTS.md R36, this part's request) are this part's: the rings of heal, revive, level,
 * gem, pickup and chest are the effects' (Q7; agreed by mail, Dec 3, 2026, 3:06 AM MT), so that neither
 * part names every look of the row.
 */
export const MARK_ROWS: readonly (readonly [WorldKind, string, WorldPainter])[] = [
  ['hazard', ANY, hazard],
  ['warning', ANY, warning],
  ['arena', ANY, arena],
  ['ring', 'riderHit', ring],
  ['ring', GOING_LOOK, going],
];

/** Registers the painters of the marks; gives how many rows it registered. */
export function installMarks(register: Register = world): number {
  for (const [kind, look, painter] of MARK_ROWS) register(kind, look, ANY, painter);
  return MARK_ROWS.length;
}

/**
 * Registers the painters of the rows `number` and `health` (field.ts), each for every look and every form,
 * where the pack held has the field's pictures (the frames `ui-kit/digit_0` to `digit_9` and the health
 * mark's three of the pack `common`), and gives whether it did. To be called once the shared pack stands.
 * Where the pictures are not there nothing is registered and the scene's stand-in digits and bar show: a
 * painter cannot give a thing back to its stand-in, so a pack of before the part `ui-kit` must never meet
 * these rows registered.
 */
export function installField(register: Register = world): boolean {
  if (!fieldPictures()) return false;
  register('number', ANY, ANY, number);
  register('health', ANY, ANY, health);
  return true;
}
