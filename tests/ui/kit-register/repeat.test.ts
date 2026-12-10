// A FRAME'S LONG RUN LAID IN REPEATED LENGTHS (kit/REQUESTS.md R210, line 2; the lead's g3p12 of Dec 9, 2026,
// 9:12 PM MT: "repeat (mirror or tile) on a row of kind frame, no word = the one stretched run as today").
// The floor readers of `panel.frame`, as the kit's builder hands it on: "on long runs the stone is drawn out
// into streaks beside the crisp cracks of the corners. No picture of one stretched run cures that."
// A row of kind frame may carry one word, `repeat`:
//   "mirror"  for a picture as it is: an ODD count of lengths, every other one mirrored, shared evenly over the
//             run, so that every join meets itself and both corners meet the run as painted;
//   "tile"    where the kit painted a run whose two ends meet: the nearest whole count, none mirrored.
// No word: the one stretched run, as before, so no row moves until the kit names the word.
// Held on a made register; the committed register's rows are read as they stand. The made-up sizes and boxes
// of this file are no number of the game.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { COMMITTED, REPEATS, framePieces, lay, readRegister, repeatRun, type KitRegister, type Piece, type RunPiece } from '../../../src/ui/kit-register';
import type { Rect } from '../../../src/ui/window-rule';

const MIRROR = 'made.mirror';
const TILE = 'made.tile';
const STRETCHED = 'made.stretched';
const BLED = 'made.bled';
const PLATE = 'made.plate';
const [MIRRORED, TILED] = REPEATS;
/** A made frame: corners of two sizes, so that a run across and a run down are told apart. */
const SLICE = { left: 30, top: 20, right: 40, bottom: 10 };
const RUN: [number, number] = [100, 60];
const SIZE: [number, number] = [SLICE.left + RUN[0] + SLICE.right, SLICE.top + RUN[1] + SLICE.bottom];
const BLEED = { left: 3, top: 5, right: 7, bottom: 9 };
/** One pt of the drawing a px of the top slice: the corners are laid at the picture's own size. */
const frame = (more: Record<string, unknown>): Record<string, unknown> => ({ file: 'kit/made.png', size: SIZE, kind: 'frame', slice: SLICE, slice_pt: SLICE.top, ...more });
const READ = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [MIRROR]: frame({ repeat: MIRRORED }),
    [TILE]: frame({ repeat: TILED }),
    [STRETCHED]: frame({}),
    [BLED]: frame({ repeat: MIRRORED, bleed: BLEED, size: [SIZE[0] + BLEED.left + BLEED.right, SIZE[1] + BLEED.top + BLEED.bottom] }),
    [PLATE]: { file: 'kit/made.plate.png', size: SIZE, kind: 'plate', caps: [SLICE.left, SLICE.right], repeat: MIRRORED },
    'made.other': frame({ repeat: 'stretch' }),
  },
});
const MADE: KitRegister = READ.register;
const piece = (part: string, more: Partial<Piece> = {}): Piece => ({ part, pt: 1, ...more });
const slices = (register: KitRegister, at: Piece, box: Rect) => {
  const laid = lay(register, at, box);
  if (laid.kind !== 'slices') throw new Error(`${at.part} is laid ${laid.kind}`);
  return laid;
};
const box = (width: number, height: number): Rect => ({ x: 11, y: 13, width, height });
/** Less than this of a px of the picture is the arithmetic's own. */
const NEAR = 1e-9;
const HALF = 2;
const THIRD = 3;
/** How many painted lengths the longest run asked of a made frame is. */
const LONGEST = 12;
/** The lengths asked of a run: from a sliver of the painted run to many times it, in steps that are no share of it. */
const needs = (painted: number): number[] => {
  const out: number[] = [];
  for (let need = painted / (LONGEST + 1); need < painted * LONGEST; need += painted / (THIRD + THIRD + 1)) out.push(need);
  return out;
};
/** The boxes a made frame is laid on: long across, long down, long both ways. */
const BOXES: readonly (readonly [number, number])[] = [[SIZE[0] * THIRD, SIZE[1] + SLICE.top], [SIZE[0] + SLICE.left, SIZE[1] * THIRD], [SIZE[0] * LONGEST, SIZE[1] * (THIRD + HALF)]];
const near = (a: number, b: number): boolean => Math.abs(a - b) < NEAR * (1 + Math.abs(b));
/** Whether two boxes share more than an edge. */
const laps = (a: Rect, b: Rect): boolean => a.x + a.width > b.x + NEAR && b.x + b.width > a.x + NEAR && a.y + a.height > b.y + NEAR && b.y + b.height > a.y + NEAR;
/** What holds of every run in repeated lengths: the lengths lie end to end over the whole run, all of one length. */
function whole(run: readonly RunPiece[], need: number): void {
  expect(run.length).toBeGreaterThan(0);
  expect(run[0]!.at).toBe(0);
  run.forEach((p, i) => {
    expect(p.length).toBeGreaterThan(0);
    expect(Math.abs(p.length - need / run.length), `length ${i} of ${run.length} over ${need}`).toBeLessThan(NEAR);
    const next = run[i + 1];
    expect(Math.abs(p.at + p.length - (next === undefined ? need : next.at)), `length ${i} of ${run.length} ends where the next begins`).toBeLessThan(NEAR);
  });
}

describe('a frame\'s long run laid in repeated lengths (R210)', () => {
  it('THE WORD IS READ on a row of kind frame, "mirror" or "tile"; any other word, and the word on a row that is no frame, is said and left unread, and the row is drawn without it', () => {
    expect(REPEATS).toEqual(['mirror', 'tile']);
    expect(MADE.parts[MIRROR]?.repeat).toBe(MIRRORED);
    expect(MADE.parts[TILE]?.repeat).toBe(TILED);
    expect(MADE.parts[STRETCHED]?.repeat).toBeUndefined();
    for (const name of [PLATE, 'made.other']) {
      expect(MADE.parts[name], `${name} is still a row`).toBeDefined();
      expect(MADE.parts[name]!.repeat, `${name} carries no word`).toBeUndefined();
      expect(READ.faults.filter((fault) => fault.startsWith(`${name} `) && fault.includes('repeat')).length, `${name} is said once`).toBe(1);
    }
    expect(READ.faults.length).toBe(HALF);
  });

  it('NO WORD, THE ONE STRETCHED RUN AS BEFORE: a made frame with no word, and every frame of the committed register that names none, is laid with no lengths', () => {
    expect(slices(MADE, piece(STRETCHED), box(SIZE[0] * THIRD, SIZE[1] * THIRD)).runs).toBeUndefined();
    let frames = 0;
    for (const [name, row] of Object.entries(COMMITTED.parts)) {
      if (row.kind !== 'frame' || row.repeat !== undefined) continue;
      const laid = lay(COMMITTED, { part: name, pt: 1 }, box(row.size[0] * THIRD, row.size[1] * THIRD));
      expect(laid.kind, name).toBe('slices');
      if (laid.kind === 'slices') expect(laid.runs, name).toBeUndefined();
      frames += 1;
    }
    expect(frames).toBeGreaterThan(0);
  });

  it('MIRROR: an ODD count of lengths end to end over the whole run, every other one mirrored, the first and the last as painted', () => {
    const [painted] = RUN;
    for (const need of needs(painted)) {
      const run = repeatRun(painted, need, MIRRORED)!;
      whole(run, need);
      expect(run.length % HALF, `${run.length} lengths over ${need}`).toBe(1);
      run.forEach((p, i) => expect(p.mirrored, `length ${i} of ${run.length}`).toBe(i % HALF === 1));
      expect(run[0]!.mirrored).toBe(false);
      expect(run[run.length - 1]!.mirrored).toBe(false);
    }
  });

  it('MIRROR IS NEVER DRAWN OUT MORE THAN TWICE, and from two painted lengths on never by more than a third, longer or shorter', () => {
    const [painted] = RUN;
    let long = 0;
    for (const need of needs(painted)) {
      const by = repeatRun(painted, need, MIRRORED)![0]!.length / painted;
      expect(by, `over ${need}`).toBeLessThan(HALF + NEAR);
      if (need < painted * HALF) continue;
      expect(by, `over ${need}`).toBeLessThan(1 + 1 / THIRD + NEAR);
      expect(by, `over ${need}`).toBeGreaterThan(1 - 1 / THIRD - NEAR);
      long += 1;
    }
    expect(long).toBeGreaterThan(0);
    // The count grows by two where the run has grown by two painted lengths: one, three, five.
    expect([1, HALF, THIRD, THIRD + 1, THIRD + HALF].map((times) => repeatRun(painted, painted * times, MIRRORED)!.length)).toEqual([1, THIRD, THIRD, THIRD + HALF, THIRD + HALF]);
  });

  it('TILE: the nearest whole count of lengths end to end over the whole run, none mirrored, and from one painted length on never drawn out by more than a half nor shortened by more than a third', () => {
    const [painted] = RUN;
    for (const need of needs(painted)) {
      const run = repeatRun(painted, need, TILED)!;
      whole(run, need);
      expect(run.length).toBe(Math.max(1, Math.round(need / painted)));
      expect(run.every((p) => !p.mirrored)).toBe(true);
      if (need < painted) continue;
      expect(run[0]!.length / painted, `over ${need}`).toBeLessThan(1 + 1 / HALF + NEAR);
      expect(run[0]!.length / painted, `over ${need}`).toBeGreaterThan(1 - 1 / THIRD - NEAR);
    }
  });

  it('A RUN OF NO LENGTH, and a picture with no run painted, is laid in no lengths', () => {
    for (const how of REPEATS) {
      expect(repeatRun(RUN[0], 0, how)).toBeNull();
      expect(repeatRun(RUN[0], -1, how)).toBeNull();
      expect(repeatRun(0, RUN[0], how)).toBeNull();
      expect(repeatRun(Number.NaN, RUN[0], how)).toBeNull();
    }
  });

  it('LAID ON A BOX: the run across is what the box leaves between the left and the right corner and the run down what it leaves between the top and the bottom one, in px of the picture at the corners\' scale; the place and the cut stay those of the one stretched run', () => {
    for (const part of [MIRROR, TILE]) {
      const how = MADE.parts[part]!.repeat!;
      for (const [width, height] of BOXES) {
        const laid = slices(MADE, piece(part), box(width, height));
        const plain = slices(MADE, piece(STRETCHED), box(width, height));
        expect({ ...laid, part: STRETCHED, runs: undefined }, `${part} ${width} by ${height}`).toEqual({ ...plain, runs: undefined });
        expect(laid.scale).toBe(1);
        expect(laid.runs?.across, `${part} across ${width}`).toEqual(repeatRun(RUN[0], width - SLICE.left - SLICE.right, how));
        expect(laid.runs?.down, `${part} down ${height}`).toEqual(repeatRun(RUN[1], height - SLICE.top - SLICE.bottom, how));
      }
    }
  });

  it('THE CORNERS\' SCALE COUNTS THE LENGTHS: a band laid twice as thick by the element\'s own `slice_pt` holds a run of half as many px of the picture', () => {
    const [width, height] = [SIZE[0] * LONGEST, SIZE[1] * LONGEST];
    const laid = slices(MADE, piece(MIRROR, { slice_pt: SLICE.top * HALF }), box(width, height));
    expect(laid.scale).toBe(HALF);
    expect(laid.runs?.across).toEqual(repeatRun(RUN[0], width / HALF - SLICE.left - SLICE.right, MIRRORED));
    expect(laid.runs?.down).toEqual(repeatRun(RUN[1], height / HALF - SLICE.top - SLICE.bottom, MIRRORED));
  });

  it('THE BLEED IS NO PART OF A RUN: a picture with a bleed about it is laid in the same lengths as the same picture with none', () => {
    const [width, height] = [SIZE[0] * (THIRD + HALF), SIZE[1] * THIRD];
    const bled = slices(MADE, piece(BLED), box(width, height));
    const bare = slices(MADE, piece(MIRROR), box(width, height));
    expect(bled.runs).toBeDefined();
    expect(bled.runs).toEqual(bare.runs);
    expect(bled.cut.left).toBe(SLICE.left + BLEED.left);
  });

  it('THE CROPS THAT DRAW IT COVER THE LAID PICTURE ONCE: side by side with no gap and no lap, from the laid picture\'s corner over its whole size at its scale, and each crop lies inside the picture', () => {
    for (const part of [MIRROR, TILE, BLED]) {
      const size = MADE.parts[part]!.size;
      for (const [width, height] of BOXES) {
        const laid = slices(MADE, piece(part), box(width, height));
        const crops = framePieces(laid, size);
        expect(crops.length, `${part} ${width} by ${height}`).toBeGreaterThan(0);
        const [w, h] = [laid.width * laid.scale, laid.height * laid.scale];
        let area = 0;
        for (const { source, rect } of crops) {
          expect(source.x >= 0 && source.y >= 0 && source.x + source.width <= size[0] + NEAR && source.y + source.height <= size[1] + NEAR, `${part}: a crop lies in the picture`).toBe(true);
          expect(rect.x >= laid.x - NEAR && rect.y >= laid.y - NEAR && rect.x + rect.width <= laid.x + w + NEAR && rect.y + rect.height <= laid.y + h + NEAR, `${part}: a crop lies on the laid picture`).toBe(true);
          expect(rect.width > 0 && rect.height > 0).toBe(true);
          area += rect.width * rect.height;
        }
        expect(Math.abs(area - w * h) / (w * h), `${part} ${width} by ${height}: the crops' area is the laid picture's`).toBeLessThan(NEAR);
        for (const a of crops) for (const b of crops) if (a !== b) expect(laps(a.rect, b.rect), `${part} ${width} by ${height}: two crops lap`).toBe(false);
      }
    }
  });

  it('THE FOUR CORNERS ARE DRAWN AS PAINTED, each crop of a corner at the picture\'s own shape at the corners\' scale and never mirrored, at the four corners of the laid picture', () => {
    for (const [width, height] of BOXES) {
      const laid = slices(MADE, piece(BLED), box(width, height));
      const size = MADE.parts[BLED]!.size;
      const crops = framePieces(laid, size);
      const [right, foot] = [laid.x + laid.width * laid.scale, laid.y + laid.height * laid.scale];
      const corners = crops.filter(({ rect }) => (near(rect.x, laid.x) || near(rect.x + rect.width, right)) && (near(rect.y, laid.y) || near(rect.y + rect.height, foot)));
      expect(corners.length).toBe(HALF * HALF);
      for (const { source, rect, flipX, flipY } of corners) {
        expect(flipX || flipY).toBe(false);
        expect(near(rect.width, source.width * laid.scale) && near(rect.height, source.height * laid.scale)).toBe(true);
        expect(source.width).toBe(near(rect.x, laid.x) ? laid.cut.left : laid.cut.right);
        expect(source.height).toBe(near(rect.y, laid.y) ? laid.cut.top : laid.cut.bottom);
        expect(source.x).toBe(near(rect.x, laid.x) ? 0 : size[0] - laid.cut.right);
        expect(source.y).toBe(near(rect.y, laid.y) ? 0 : size[1] - laid.cut.bottom);
      }
    }
  });

  it('EVERY LENGTH OF A RUN IS THE WHOLE PAINTED RUN between its two corners, at the corner\'s thickness, mirrored end for end where its length is and never the other way; the top and the bottom run alike, the left and the right run alike', () => {
    const size = MADE.parts[BLED]!.size;
    for (const [width, height] of BOXES) {
      const laid = slices(MADE, piece(BLED), box(width, height));
      const crops = framePieces(laid, size);
      const [across, down] = [laid.runs!.across!, laid.runs!.down!];
      const top = crops.filter(({ source }) => source.y === 0 && source.x === laid.cut.left);
      const bottom = crops.filter(({ source }) => source.y === size[1] - laid.cut.bottom && source.x === laid.cut.left);
      const left = crops.filter(({ source }) => source.x === 0 && source.y === laid.cut.top);
      const right = crops.filter(({ source }) => source.x === size[0] - laid.cut.right && source.y === laid.cut.top);
      for (const [run, lengths, thick] of [[top, across, laid.cut.top], [bottom, across, laid.cut.bottom]] as const) {
        expect(run.length).toBe(lengths.length);
        run.forEach((crop, i) => {
          expect(crop.source.width).toBe(size[0] - laid.cut.left - laid.cut.right);
          expect(crop.source.height).toBe(thick);
          expect(near(crop.rect.x, laid.x + (laid.cut.left + lengths[i]!.at) * laid.scale) && near(crop.rect.width, lengths[i]!.length * laid.scale) && near(crop.rect.height, thick * laid.scale)).toBe(true);
          expect([crop.flipX, crop.flipY]).toEqual([lengths[i]!.mirrored, false]);
        });
      }
      for (const [run, lengths, thick] of [[left, down, laid.cut.left], [right, down, laid.cut.right]] as const) {
        expect(run.length).toBe(lengths.length);
        run.forEach((crop, i) => {
          expect(crop.source.height).toBe(size[1] - laid.cut.top - laid.cut.bottom);
          expect(crop.source.width).toBe(thick);
          expect(near(crop.rect.y, laid.y + (laid.cut.top + lengths[i]!.at) * laid.scale) && near(crop.rect.height, lengths[i]!.length * laid.scale) && near(crop.rect.width, thick * laid.scale)).toBe(true);
          expect([crop.flipX, crop.flipY]).toEqual([false, lengths[i]!.mirrored]);
        });
      }
    }
  });

  it('THE MIDDLE STAYS THE ONE STRETCHED PIECE it was: one crop of the picture\'s whole middle over all the corners and runs leave, never mirrored', () => {
    const size = MADE.parts[MIRROR]!.size;
    for (const [width, height] of BOXES) {
      const laid = slices(MADE, piece(MIRROR), box(width, height));
      const middle = framePieces(laid, size).filter(({ source }) => source.x === laid.cut.left && source.y === laid.cut.top);
      expect(middle.length).toBe(1);
      expect(middle[0]!.source).toEqual({ x: SLICE.left, y: SLICE.top, width: RUN[0], height: RUN[1] });
      expect(middle[0]!.rect).toEqual({ x: laid.x + SLICE.left, y: laid.y + SLICE.top, width: width - SLICE.left - SLICE.right, height: height - SLICE.top - SLICE.bottom });
      expect(middle[0]!.flipX || middle[0]!.flipY).toBe(false);
    }
  });

  it('A FRAME LAID WITH NO LENGTHS has no crops: the painter draws it by its slices as before', () => {
    expect(framePieces(slices(MADE, piece(STRETCHED), box(SIZE[0] * THIRD, SIZE[1] * THIRD)), SIZE)).toEqual([]);
  });

  it('A BOX NO LARGER THAN ITS CORNERS has no run to lay: no lengths that way, and the lengths the other way stand', () => {
    const laid = slices(MADE, piece(MIRROR), box(SLICE.left + SLICE.right, SIZE[1] * THIRD));
    expect(laid.runs?.across).toBeNull();
    expect(laid.runs?.down).toEqual(repeatRun(RUN[1], SIZE[1] * THIRD - SLICE.top - SLICE.bottom, MIRRORED));
  });
});
