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

/** The rows this part paints, each for every look and every form of its kind. */
export const MARK_ROWS: readonly (readonly [WorldKind, WorldPainter])[] = [
  ['hazard', hazard],
  ['warning', warning],
  ['arena', arena],
  ['ring', ring],
];

/** Registers the painters of the marks; gives how many rows it registered. */
export function installMarks(register: Register = world): number {
  for (const [kind, painter] of MARK_ROWS) register(kind, ANY, ANY, painter);
  return MARK_ROWS.length;
}
