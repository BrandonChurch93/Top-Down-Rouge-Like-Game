// The dev page's line for the cure's sheet (dev/still.mjs --rim pale|whole): the game as it is, with each
// danger mark's rim laid again over the bodies (dev/rim-over.ts). The game's own files are not changed.
import { afterBoot } from './after-boot';
import { rimOver, rimsLaid } from './rim-over';
import { RIM_LINES, type RimLine } from './rim';

const asked = (window as unknown as { marksRim?: string }).marksRim;
if (asked === undefined || !RIM_LINES.includes(asked as RimLine)) throw new Error(`The rim's line is one of ${RIM_LINES.join(', ')}: "${String(asked)}" was asked`);
afterBoot(() => rimOver(asked as RimLine));
(window as unknown as { marksRimsLaid: () => number }).marksRimsLaid = rimsLaid;
