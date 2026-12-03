// The marks on the ground (Q6; work/SAMPLE-MAP.md 3.2, P7): the painters of the scene's rows `hazard`,
// `warning`, `arena` and `ring`, registered through the seam of src/world/index.ts so that the scene's
// stand-ins of those rows are no longer laid. All of it is code: nothing of this part ships as a file.
//
//   import { installMarks } from './marks/index';
//   installMarks();          // in `install()` of src/world/index.ts; safe to call twice
import type { WorldKind, WorldPainter } from '../../contracts/world';
import { ANY, register as world } from '../index';
import { arena, hazard, ring, warning } from './paint';

export { paintDanger, cardOf, widths } from './paint';
export { fill, stroke, arcLine, wedgeBuild, type Card, type Lay } from './shapes';
export { paintNumbers, dangerPalette } from './numbers';

type Register = (kind: WorldKind, look: string, form: string, painter: WorldPainter) => void;

/**
 * The rows this part paints: its kind, its look (`ANY` for every look) and its painter, each for every form.
 * Of the row `ring` only the ring of a hit on the rider is this part's: the rings of heal, revive, level,
 * gem, pickup and chest are the effects' (Q7; agreed by mail, Dec 3, 2026, 3:06 AM MT), so that neither
 * part names every look of the row.
 */
export const MARK_ROWS: readonly (readonly [WorldKind, string, WorldPainter])[] = [
  ['hazard', ANY, hazard],
  ['warning', ANY, warning],
  ['arena', ANY, arena],
  ['ring', 'riderHit', ring],
];

/** Registers the painters of the marks; gives how many rows it registered. */
export function installMarks(register: Register = world): number {
  for (const [kind, look, painter] of MARK_ROWS) register(kind, look, ANY, painter);
  return MARK_ROWS.length;
}
