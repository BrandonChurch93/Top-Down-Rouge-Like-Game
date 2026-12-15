// WHERE A LIST STANDS FOR WHAT A CONTROL BRINGS (src/ui/compose.ts `Control.bringsTo`): the second piece of the
// Armoury's jump, by the screens app builder's yes of Dec 10, 2026, 3:07 PM MT: "the section's head at the
// list's top (the end where it is the last section): the place of an element that is no control worked out in
// compose.ts on your lend, and one more word read by `pressedAt`; a failing clause first, the least move kept
// for a control that brings nothing."
//
// WHY: the first piece (tests/ui/control-brings.test.ts) brought the section's first ROW by the least move, as
// the focus is followed, so coming from above the row stood at the list's FOOT with the section's head over it
// and the rest of the section a wheel away; coming back to the first section the list stood a few px off its
// top (MEASURED on the built page, my record of piece 14).
// THE PLAN'S LINES: research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the
// lit chip follows the section in view (`codex_armoury Q3`)."; l.63, rule 25: "Four chips jump the one list; a
// `rules` section head stands before a section inside the list".
//
// WHAT IS HELD, on made-up files in every family (no screen's words, no number of the game: the sizes are the
// touch rule's own, counted in parts):
//   (1) a control that brings an element of a list that scrolls carries the list's name and a place of it,
//       whether the element is a control or not; one that is no control gives no `brings`;
//   (2) the list stood at that place, the element named stands where the list's first row stands at rest;
//   (3) and the first control after it stands whole in the list;
//   (4) an element whose place would lie past the list's end: the place is the list's end;
//   (5) an element so high over its first control that the window cannot hold both: the control whole wins,
//       and the element stands above the window's top by what is over;
//   (6) the list's first row named: the place is the list's rest;
//   (7) a name no element holds, an element of a window that does not move, an element outside every list:
//       no place;
//   (8) no control that brings nothing carries a place.
// PICKS (rule 24 (1)): (a) the place of the element named is the one that stands it where the list's first row
// stands at rest (the room a file leaves over its first row is kept over a head); (b) clause (5): a row cut
// under its head is worse than a head cut over its row, and floor reader 8's test of the first piece
// (tests/ui/binders/codex_armoury_section_jump.test.ts) holds the first row whole at every Text size.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Composed, Control, Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize, touchMin, TOUCH_FAMILIES } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';

/** The parts a made-up row is counted in: a count of parts, not a number of the game. */
const PARTS = 4;
/** The parts of a float a product may lose: a tool's tolerance. */
const EPS = 1e-6;
const LIST = 'list';
const CHIP = 'chip';
const HEAD = 'head';

/** The word of the composer for the place, read loosely so that this file is red by its expects and not by its types. */
type To = { list: string; reach: number } | undefined;
const placeOf = (c: Control | undefined): To => (c as { bringsTo?: { list: string; reach: number } } | undefined)?.bringsTo;
const whole = (c: Control | undefined): boolean => c !== undefined && c.enabled && !c.unseen && c.stop === undefined && c.reach === undefined;

function composed(elements: unknown[], family: Family, scroll?: Record<string, number>): { made: Composed; px: number } {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements } as unknown as LayoutFile;
  return { made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(scroll === undefined ? {} : { scroll }) }), px: lay.pxPerUnit };
}

/** The sizes of a family's made-up screen: a row as high as PARTS touches, a part of it, the rows' width, the design's corner. */
function sizes(family: Family): { h: number; part: number; w: number; x: number; y: number } {
  const min = touchMin(TOUCH_FAMILIES.includes(family as never) ? (family as (typeof TOUCH_FAMILIES)[number]) : TOUCH_FAMILIES[0]!);
  const box = designBox(family);
  const h = min.height * PARTS;
  return { h, part: h / PARTS, w: min.width * PARTS, x: box.x, y: box.y };
}
/** A row with a face of the kit, as a list's rows are; a head that is no control: a bare face a part high. */
const row = (name: string, y: number, s: { h: number; w: number }, more: object = {}): object => ({ name, role: 'row', part: 'row', box: [0, y, s.w, s.h], ...more });
const head = (name: string, y: number, s: { part: number; w: number }, high: number = s.part): object => ({ name, fill: '#000000', box: [0, y, s.w, high] });
/**
 * A screen of a chip over a list. The list's window is two rows and a half high, a part under the chip; its
 * rows: two rows, a head, two rows, a second head, one row. `brings`: what the chip names.
 */
function screen(family: Family, brings: string, tall = false): { elements: unknown[]; s: ReturnType<typeof sizes>; headHigh: number } {
  const s = sizes(family);
  // A head that with its row is higher than the window: two rows high (the window holds two and a half).
  const headHigh = tall ? s.h + s.h : s.part;
  let y = 0;
  const kids: object[] = [];
  const put = (el: (at: number) => object, high: number): void => { kids.push(el(y)); y += high; };
  put((at) => row('one', at, s), s.h);
  put((at) => row('two', at, s), s.h);
  put((at) => head(HEAD, at, s, headHigh), headHigh);
  put((at) => row('three', at, s), s.h);
  put((at) => row('four', at, s), s.h);
  put((at) => head('last head', at, s), s.part);
  put((at) => row('five', at, s), s.h);
  const chip = row(CHIP, 0, s, { brings });
  const list = { name: LIST, clip: 'y', box: [0, s.h + s.part, s.w, s.h + s.h + s.part + s.part], children: kids };
  return { elements: [{ name: 'ground', box: [s.x, s.y, s.w, s.h * PARTS], children: [chip, list] }], s, headHigh };
}
const of = (made: Composed, name: string): Control | undefined => made.controls.find((c) => c.name === name);
/** The bare faces of the made-up heads as they are drawn: the plain rectangles as high as a head. */
const faces = (made: Composed, high: number): Item[] => made.items.filter((item) => item.kind === 'rect' && item.piece === undefined && Math.abs(item.rect.height - high) < EPS);

describe('where a list stands for what a control brings (`Control.bringsTo`): the element named at the list\'s top', () => {
  for (const family of FAMILIES) {
    it(`${family}: (1) a control that brings an element of a list that scrolls carries the list and a place of it; an element that is no control gives no \`brings\``, () => {
      const { elements } = screen(family, HEAD);
      const { made } = composed(elements, family);
      const moves = made.scrolls.find((sc) => sc.name === LIST);
      expect(moves, 'the list scrolls').toBeDefined();
      const chip = of(made, CHIP);
      expect(chip, 'the chip is a control').toBeDefined();
      expect('brings' in chip!, 'a head is no control').toBe(false);
      const to = placeOf(chip);
      expect(to, 'the chip carries a place').toBeDefined();
      expect(to!.list).toBe(LIST);
      expect(to!.reach).toBeGreaterThan(0);
      expect(to!.reach).toBeLessThanOrEqual(moves!.over + EPS);
    }, READS_FILES_MS);

    it(`${family}: (2) the list stood at that place, the element named stands where the list's first row stands at rest`, () => {
      const { elements, s } = screen(family, HEAD);
      const rest = composed(elements, family);
      const to = placeOf(of(rest.made, CHIP));
      expect(to).toBeDefined();
      const firstAtRest = of(rest.made, 'one')!.drawn.y;
      const stood = composed(elements, family, { [LIST]: to!.reach });
      // Of the two heads' faces the named one is the upper.
      const drawn = faces(stood.made, s.part * stood.px).map((item) => item.rect.y).sort((a, b) => a - b);
      expect(drawn.length).toBeGreaterThan(0);
      expect(drawn[0]!).toBeCloseTo(firstAtRest);
    }, READS_FILES_MS);

    it(`${family}: (3) the list stood at that place, the first control after the element named stands whole in the list`, () => {
      const { elements } = screen(family, HEAD);
      const to = placeOf(of(composed(elements, family).made, CHIP));
      expect(to).toBeDefined();
      const stood = composed(elements, family, { [LIST]: to!.reach }).made;
      expect(whole(of(stood, 'three'))).toBe(true);
      expect(whole(of(composed(elements, family).made, 'three')), 'at rest it is not: the case is a case').toBe(false);
    }, READS_FILES_MS);

    it(`${family}: (4) an element whose place would lie past the list's end: the place is the list's end`, () => {
      const { elements } = screen(family, 'last head');
      const { made } = composed(elements, family);
      const moves = made.scrolls.find((sc) => sc.name === LIST)!;
      const to = placeOf(of(made, CHIP));
      expect(to).toBeDefined();
      expect(to!.reach).toBeCloseTo(moves.over);
      expect(whole(of(composed(elements, family, { [LIST]: to!.reach }).made, 'five'))).toBe(true);
    }, READS_FILES_MS);

    it(`${family}: (5) an element so high over its first control that the window cannot hold both: the control whole wins, the element cut above`, () => {
      const { elements, headHigh } = screen(family, HEAD, true);
      const rest = composed(elements, family);
      const moves = rest.made.scrolls.find((sc) => sc.name === LIST)!;
      const to = placeOf(of(rest.made, CHIP));
      expect(to).toBeDefined();
      const stood = composed(elements, family, { [LIST]: to!.reach });
      const three = of(stood.made, 'three');
      expect(whole(three)).toBe(true);
      // The row's foot at the window's foot: the least the head gives way.
      expect(three!.drawn.y + three!.drawn.height).toBeCloseTo(moves.rect.y + moves.rect.height);
      // The head's own top stands above the window's top by what is over.
      const over = headHigh * stood.px + three!.drawn.height - moves.rect.height;
      expect(over).toBeGreaterThan(0);
      expect(three!.drawn.y - headHigh * stood.px).toBeCloseTo(moves.rect.y - over);
    }, READS_FILES_MS);

    it(`${family}: (6) the list's first row named: the place is the list's rest, and the row's control is brought as before`, () => {
      const { elements } = screen(family, 'one');
      const { made } = composed(elements, family);
      const chip = of(made, CHIP);
      expect(placeOf(chip)).toEqual({ list: LIST, reach: 0 });
      expect((chip as { brings?: string }).brings).toBe(of(made, 'one')!.id);
    }, READS_FILES_MS);

    it(`${family}: (7) a name no element holds, an element of a window that does not move, an element outside every list: no place`, () => {
      // THREE GUARDS (row O4202): the chip is a control of each screen composed here. Where it is none, the place asked of it is no place whatever the composer does.
      expect(of(composed(screen(family, `${HEAD} ${HEAD}`).elements, family).made, CHIP), 'the chip is a control where it names no element').toBeDefined();
      expect(placeOf(of(composed(screen(family, `${HEAD} ${HEAD}`).elements, family).made, CHIP)), 'a name no element holds').toBeUndefined();
      expect(of(composed(screen(family, 'ground').elements, family).made, CHIP), 'the chip is a control where it names an element outside every list').toBeDefined();
      expect(placeOf(of(composed(screen(family, 'ground').elements, family).made, CHIP)), 'an element outside every list').toBeUndefined();
      // The same rows in a window high enough for all of them: nothing moves.
      const { elements, s } = screen(family, HEAD);
      const ground = (elements[0] as { box: number[]; children: { name: string; box: number[] }[] });
      const list = ground.children.find((kid) => kid.name === LIST)!;
      list.box = [list.box[0]!, list.box[1]!, list.box[2]!, s.h * PARTS * PARTS];
      const { made } = composed(elements, family);
      expect(made.scrolls.find((sc) => sc.name === LIST), 'the window does not move').toBeUndefined();
      expect(of(made, CHIP), 'the chip is a control where the window does not move').toBeDefined();
      expect(placeOf(of(made, CHIP)), 'an element of a window that does not move').toBeUndefined();
    }, READS_FILES_MS);

    it(`${family}: (8) no control that brings nothing carries a place`, () => {
      const { made } = composed(screen(family, HEAD).elements, family);
      expect(made.controls.filter((c) => placeOf(c) !== undefined).map((c) => c.name)).toEqual([CHIP]);
    }, READS_FILES_MS);
  }
});
