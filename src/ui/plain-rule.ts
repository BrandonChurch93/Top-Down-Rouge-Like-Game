// THE PLAIN RULE (the look sample's line evolve_fuse_choice 146: the rule over a card's closing line on the
// choice of a change). The carried files draw it by code, a hair line of one pt in a paint that fades at both
// ends; the kit has painted it since KIT 121 as the row `divider.plain`, a plate: a spindle of lit gold in a dark
// line, laid STRETCHED along its box by the register's three slices (src/ui/kit-register.ts `lay`: the caps by
// the box's height, the run stretched), never tiled. This file gives a binder the one move: the element keeps
// its name, its left and its width, wears the part in place of the paint by code, and its box grows to the
// least height the piece reads at, about the hair line's own middle. The carried files stay as they are.
// A WORKING PICTURE: the piece is not approved (assets-src/ui-kit-hand/divider.plain/divider.plain.json, `status`).
import { COMMITTED } from './kit-register';
import type { KitRegister } from './kit-register';
import type { LayoutElement } from './layouts';
import edges from './part-edges.json';

/** The kit's row of the plain rule. */
export const PLAIN_RULE = 'divider.plain';
/**
 * The least height of the rule's box, in pt. PICK (rule 24, inside this piece; the look sample's line
 * evolve_fuse_choice 146; the source is the scaffold builder's look of the piece in the four windows, assets-src/ui-kit-hand/divider.plain/look.json
 * `heights_pt` and its sheets under proof/, as the kit builder told it on Dec 9, 2026, 4:45 and 5:15 PM MT: "2 pt
 * reads as a rule, 3 pt a rule with weight, 4 pt a bar", and at 1 pt it is not to be laid): the least, because the
 * line it takes the place of is a hair line between two lines of a card's words. The register's row holds no such
 * field yet; when it does (`least_pt`, the kit builder's word for KIT 122) this constant goes.
 */
export const PLAIN_RULE_PT = 2;
const HALF = 2;

const PAINT = (edges as unknown as { parts: Record<string, { size: [number, number]; paint?: [number, number, number, number] }> }).parts;

/**
 * Where the middle of a part's paint stands, up and down, as a share of its picture's height (src/ui/part-edges.json
 * `paint`: how far in from the picture's top and foot its paint begins); the picture's own middle where the table
 * holds no row of it.
 */
export function paintMiddle(part: string): number {
  const row = PAINT[part];
  if (row === undefined || row.paint === undefined || !(row.size[1] > 0)) return 1 / HALF;
  return (row.paint[1] + row.size[1] - row.paint[3]) / HALF / row.size[1];
}

/**
 * Lays the kit's plain rule in the place of a rule drawn by code: true where it was laid. An element with no
 * box, or a register that holds no plate of the name (a pack that has not come), is left as the file has it: the
 * hair line by code is then the honest sign that the piece is missing.
 * PICK (rule 24, inside this piece; the same line and sources): the middle of the piece's PAINT stands on the middle of the hair line, not the middle
 * of its lit gold, which the picture's own record puts 2 of its 44 px higher: at the least height that is under
 * a tenth of a pt, less than a px in every window, and the table of paints (the kit's own measure) holds the one
 * and not the other.
 */
export function layPlainRule(el: LayoutElement, register: KitRegister = COMMITTED): boolean {
  const row = register.parts[PLAIN_RULE];
  if (row === undefined || row.kind !== 'plate' || el.box === undefined || el.part === PLAIN_RULE) return false;
  const [x, y, w, h] = el.box as [number, number, number, number];
  const tall = Math.max(h, PLAIN_RULE_PT);
  el.box = [x, y + h / HALF - tall * paintMiddle(PLAIN_RULE), w, tall];
  el.part = PLAIN_RULE;
  delete el.fill;
  return true;
}
