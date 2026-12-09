// THE FIVE WORDS OF THE STATUS MARKS OVER A FOE, a file with no import (MARKS 165). status.ts reads the
// register (src/world/index.ts), the register installs the marks (index.ts), and the marks' rows name the
// looks of a body's row (status-item.ts): the words stand here so that those rows can be made whichever of
// the files is loaded first.

/** The five, in the order the rules show them (src/sim/contract/types.ts, SHOWN_STATUSES), which is the row's. */
export const STATUS_MARK_LOOKS = ['bleed', 'burn', 'chill', 'rot', 'shock'] as const;
export type StatusMarkLook = (typeof STATUS_MARK_LOOKS)[number];
