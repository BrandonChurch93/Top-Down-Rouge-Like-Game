// A PIECE THAT FILLS ITS BOX TO THE EDGE (kit/REQUESTS.md R238; the lead's kt112 of Dec 12, 2026, 10:08 PM MT:
// "a piece under an element with bleed true fills its box to the edge, the spare cut away, the foot kept").
// The kit's builder, 10:41 PM MT, of the stall behind the mount of the Stable: his cuts are each once to once in
// ONE box of a family, "so in the 20 other shapes a piece laid whole and centred leaves ground bare beside or
// over it"; and of the word: "the foot of the piece on the foot of the box, the middle on the middle, the spare
// cut away at the top and evenly at the sides".
// A row of kind piece may carry one word, `fill`:
//   "foot"  the picture at its own shape, as small as covers the box: its foot on the box's foot, its middle on
//           the box's middle, what the box does not hold cut away at the top and evenly at the two sides.
// No word: the whole picture as large as the box holds, centred, as before, so no row moves until the kit names
// the word (PICK J101: the ROW says it, not the element; the loader is told nothing of an element's `bleed`, and
// 12,216 elements that say bleed true name a piece that must stay whole: the crest, the seal, its star).
// Held on a made register; the committed register's rows are read as they stand. The made-up sizes and boxes
// of this file are no number of the game.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as kit from '../../../src/ui/kit-register';
import { COMMITTED, lay, readRegister, type FloorTile, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { Rect } from '../../../src/ui/window-rule';

/** The words a row's `fill` may be, as the loader names them; none while it reads none. */
const FILLS: readonly string[] = (kit as unknown as { FILLS?: readonly string[] }).FILLS ?? [];
const FOOT = FILLS[0] ?? 'a word the loader does not read yet';

const FILLED = 'made.filled';
const WHOLE = 'made.whole';
const BLED = 'made.bled';
const BLED_WHOLE = 'made.bled.whole';
const SIZE: [number, number] = [240, 90];
const BLEED = { left: 3, top: 5, right: 7, bottom: 9 };
const BLED_SIZE: [number, number] = [SIZE[0] + BLEED.left + BLEED.right, SIZE[1] + BLEED.top + BLEED.bottom];
const picture = (more: Record<string, unknown>): Record<string, unknown> => ({ file: 'kit/made.png', size: SIZE, kind: 'piece', ...more });
/** The rows whose word cannot be laid, each beside the same row without the word. */
const UNREAD: Record<string, Record<string, unknown>> = {
  'made.other': picture({ file: 'kit/made.other.png' }),
  'made.frame': { file: 'kit/made.frame.png', size: SIZE, kind: 'frame', slice: { left: 30, top: 20, right: 40, bottom: 10 }, slice_pt: 20 },
  'made.plate': { file: 'kit/made.plate.png', size: SIZE, kind: 'plate', caps: [30, 40] },
  'made.floor': picture({ file: 'kit/made.floor.png', px_per_pt: 2 }),
  'made.stretched': picture({ file: 'kit/made.stretched.png', kit_kind: kit.STRETCH }),
  'made.turned': picture({ file: 'kit/made.turned.png', turned: true }),
  'made.inked': picture({ file: 'kit/made.inked.png', ink: true, ink_colour: '#102030' }),
  'made.packed': picture({ file: 'kit/made.packed.png', strips: { left: 4, top: 4, right: 4, bottom: 4 } }),
};
const TWIN = '.twin';
const OTHER_WORD = 'top';
const READ = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [FILLED]: picture({ fill: FOOT }),
    [WHOLE]: picture({ file: 'kit/made.whole.png' }),
    [BLED]: picture({ file: 'kit/made.bled.png', size: BLED_SIZE, bleed: BLEED, fill: FOOT }),
    [BLED_WHOLE]: picture({ file: 'kit/made.bled.whole.png', size: BLED_SIZE, bleed: BLEED }),
    ...Object.fromEntries(Object.entries(UNREAD).flatMap(([name, row]) => [
      [name, { ...row, fill: name === 'made.other' ? OTHER_WORD : FOOT }],
      [name + TWIN, { ...row, file: String(row.file).replace('.png', '.twin.png') }],
    ])),
  },
});
const MADE: KitRegister = READ.register;
const piece = (part: string): Piece => ({ part, pt: 1 });
const box = (width: number, height: number): Rect => ({ x: 11, y: 13, width, height });
const HALF = 2;
const THIRD = 3;
/** Less than this of a px is the arithmetic's own. */
const NEAR = 1e-9;
const near = (a: number, b: number): boolean => Math.abs(a - b) < NEAR * (1 + Math.abs(b));
/**
 * The boxes a made picture is laid on, each [width, height]: wider than its shape, higher than its shape, both
 * at once smaller and larger than the picture, and long both ways.
 */
const BOXES: readonly (readonly [number, number])[] = [
  [SIZE[0] * THIRD, SIZE[1]], [SIZE[0], SIZE[1] * THIRD], [SIZE[0] / THIRD, SIZE[1] / HALF], [SIZE[0] / HALF, SIZE[1] / THIRD],
  [SIZE[0] * THIRD, SIZE[1] * HALF], [SIZE[0] * HALF, SIZE[1] * THIRD], [SIZE[0] + 1, SIZE[1]], [SIZE[0], SIZE[1] + 1],
];
/** The boxes of the picture's own shape: its own size, smaller and larger. */
const OWN_SHAPE: readonly (readonly [number, number])[] = [[SIZE[0], SIZE[1]], [SIZE[0] / THIRD, SIZE[1] / THIRD], [SIZE[0] * HALF, SIZE[1] * HALF]];
/** The one crop a filled picture is laid as: what of the picture is drawn, and where. */
const crop = (part: string, at: Rect): FloorTile => {
  const laid = lay(MADE, piece(part), at);
  if (laid.kind !== 'tiles') throw new Error(`${part} is laid ${laid.kind} on a box ${at.width} by ${at.height}: a picture that fills its box is laid as its crop`);
  if (laid.tiles.length !== 1) throw new Error(`${part} is laid as ${laid.tiles.length} crops on a box ${at.width} by ${at.height}`);
  return laid.tiles[0]!;
};
const said = (name: string): string[] => READ.faults.filter((fault) => fault.startsWith(`${name} `) && fault.includes('fill'));

describe('a piece that fills its box to the edge (R238)', () => {
  it('THE WORD IS READ on a row of kind piece, "foot"; any other word, and the word on a frame, a plate, a floor, a stretched, a turned or an inked picture or a pack of strips, is said once and left unread, and the row is laid as the same row without it', () => {
    expect(FILLS).toEqual(['foot']);
    expect((MADE.parts[FILLED] as { fill?: string } | undefined)?.fill).toBe(FOOT);
    expect((MADE.parts[BLED] as { fill?: string } | undefined)?.fill).toBe(FOOT);
    for (const name of [FILLED, BLED, WHOLE, BLED_WHOLE]) expect(said(name), name).toEqual([]);
    for (const name of Object.keys(UNREAD)) {
      expect(MADE.parts[name], `${name} is still a row`).toBeDefined();
      expect((MADE.parts[name] as { fill?: string }).fill, `${name} carries no word`).toBeUndefined();
      expect(said(name).length, `${name} is said once`).toBe(1);
      for (const [width, height] of BOXES) {
        const [with_, without] = [lay(MADE, piece(name), box(width, height)), lay(MADE, piece(name + TWIN), box(width, height))];
        expect({ ...with_, part: '', address: '' }, `${name} on ${width} by ${height}`).toEqual({ ...without, part: '', address: '' });
      }
    }
    expect(READ.faults.length).toBe(Object.keys(UNREAD).length);
  });

  it('NO WORD, THE WHOLE PICTURE AS BEFORE: a made piece with no word is laid whole, as large as the box holds and centred; no row of the committed register carries the word', () => {
    for (const [width, height] of BOXES) {
      const at = box(width, height);
      const laid = lay(MADE, piece(WHOLE), at);
      expect(laid.kind).toBe('whole');
      if (laid.kind !== 'whole') continue;
      const scale = Math.min(width / SIZE[0], height / SIZE[1]);
      expect(near(laid.width, SIZE[0] * scale) && near(laid.height, SIZE[1] * scale), `${width} by ${height}: at its own shape, as large as the box holds`).toBe(true);
      expect(near(laid.x + laid.width / HALF, at.x + width / HALF) && near(laid.y + laid.height / HALF, at.y + height / HALF), `${width} by ${height}: centred`).toBe(true);
    }
    const rows = Object.entries(COMMITTED.parts);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter(([, row]) => (row as { fill?: unknown }).fill !== undefined).map(([name]) => name)).toEqual([]);
  });

  it('TO THE EDGE: the picture is drawn over the whole box and nothing past it, on a box wider or higher than its shape, smaller or larger than it', () => {
    for (const [width, height] of [...BOXES, ...OWN_SHAPE]) {
      const at = box(width, height);
      expect(crop(FILLED, at).rect, `${width} by ${height}`).toEqual(at);
    }
  });

  it('NOTHING IS STRETCHED AND NOTHING MIRRORED: a px of the picture is as wide as it is high on the box, as small as covers it', () => {
    for (const [width, height] of [...BOXES, ...OWN_SHAPE]) {
      const drawn = crop(FILLED, box(width, height));
      const [across, down] = [drawn.rect.width / drawn.source.width, drawn.rect.height / drawn.source.height];
      expect(near(across, down), `${width} by ${height}: ${across} across, ${down} down`).toBe(true);
      expect(near(across, Math.max(width / SIZE[0], height / SIZE[1])), `${width} by ${height}: the least that covers`).toBe(true);
      expect(drawn.flipX || drawn.flipY, `${width} by ${height}`).toBe(false);
    }
  });

  it('THE FOOT IS KEPT: the picture\'s foot lies on the box\'s foot, and what the box does not hold is cut away at the top', () => {
    let cutAtTop = 0;
    for (const [width, height] of [...BOXES, ...OWN_SHAPE]) {
      const drawn = crop(FILLED, box(width, height));
      expect(near(drawn.source.y + drawn.source.height, SIZE[1]), `${width} by ${height}: the crop ends at the picture's foot`).toBe(true);
      expect(drawn.source.y, `${width} by ${height}: the crop starts in the picture`).toBeGreaterThanOrEqual(-NEAR);
      if (drawn.source.y > NEAR) cutAtTop += 1;
    }
    expect(cutAtTop, 'the boxes wider than the picture\'s shape').toBeGreaterThan(0);
  });

  it('THE MIDDLE ON THE MIDDLE: what the box does not hold is cut away evenly at the two sides', () => {
    let cutAtSides = 0;
    for (const [width, height] of [...BOXES, ...OWN_SHAPE]) {
      const drawn = crop(FILLED, box(width, height));
      const [left, right] = [drawn.source.x, SIZE[0] - drawn.source.x - drawn.source.width];
      expect(near(left, right), `${width} by ${height}: ${left} cut at the left, ${right} at the right`).toBe(true);
      expect(left, `${width} by ${height}: the crop starts in the picture`).toBeGreaterThanOrEqual(-NEAR);
      if (left > NEAR) cutAtSides += 1;
    }
    expect(cutAtSides, 'the boxes higher than the picture\'s shape').toBeGreaterThan(0);
  });

  it('A BOX OF THE PICTURE\'S OWN SHAPE holds the whole picture: nothing is cut away', () => {
    for (const [width, height] of OWN_SHAPE) {
      const { source } = crop(FILLED, box(width, height));
      expect(near(source.x, 0) && near(source.y, 0) && near(source.width, SIZE[0]) && near(source.height, SIZE[1]), `${width} by ${height}: ${JSON.stringify(source)}`).toBe(true);
    }
  });

  it('THE BLEED IS NO PART OF THE PICTURE: a picture with a bleed about it is laid on the same box as the same crop of what the bleed surrounds, and nothing of the bleed is drawn', () => {
    for (const [width, height] of [...BOXES, ...OWN_SHAPE]) {
      const [plain, bled] = [crop(FILLED, box(width, height)), crop(BLED, box(width, height))];
      expect(bled.rect, `${width} by ${height}`).toEqual(plain.rect);
      expect(near(bled.source.x, plain.source.x + BLEED.left) && near(bled.source.y, plain.source.y + BLEED.top), `${width} by ${height}: the crop starts past the bleed`).toBe(true);
      expect(near(bled.source.width, plain.source.width) && near(bled.source.height, plain.source.height), `${width} by ${height}: the crop is as large`).toBe(true);
    }
  });

  it('A BOX OF NO SIZE is laid as a stand-in, as any piece\'s', () => {
    for (const [width, height] of [[0, SIZE[1]], [SIZE[0], 0]] as const) expect(lay(MADE, piece(FILLED), box(width, height)).kind).toBe('stand_in');
  });
});
