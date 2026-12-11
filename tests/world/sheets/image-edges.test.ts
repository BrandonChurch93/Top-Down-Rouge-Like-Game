// What the pack does to pixels (pipeline/art/lib/image.mjs), held AT ITS EDGES: an empty picture, a cut that
// reaches over the picture's side, a painted part at the sheet's rim, a speck, a soft edge between two frames,
// a frame laid where its border leaves the sheet, a lay that is not named. The game's own sources are clean
// sheets with room around every frame, so the tests that pack them (pack.test.ts, lay.test.ts, items.test.ts)
// never walk these roads; a painter's next sheet may. Every picture here is made by this test, small enough
// that each answer is worked out by hand beside it. No number of the game is typed: the sizes are of the test's
// own pictures.
import { describe, expect, it } from 'vitest';
import {
  LAYS, alphaBox, alphaCentre, blank, cleanAlpha, clearHidden, crop, cutByAlpha, layBy, place, resize, shelves, together,
} from '../../../pipeline/art/lib/image.mjs';

type Picture = { width: number; height: number; data: Uint8Array };
type Rgba = [number, number, number, number];

/** A clear picture of this test. */
const sheet = (w: number, h: number): Picture => blank(w, h) as Picture;
/** Paint one pixel. */
const dot = (img: Picture, x: number, y: number, c: Rgba): void => { img.data.set(c, (y * img.width + x) * 4); };
/** Paint the box [x0, x1] by [y0, y1], both ends in. */
const box = (img: Picture, x0: number, y0: number, x1: number, y1: number, c: Rgba): void => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) dot(img, x, y, c);
};
/** One pixel read. */
const px = (img: Picture, x: number, y: number): Rgba => Array.from(img.data.subarray((y * img.width + x) * 4, (y * img.width + x) * 4 + 4)) as Rgba;
/** The alphas of a picture, row after row, for a picture small enough to read. */
const alphas = (img: Picture): number[][] => Array.from({ length: img.height }, (_, y) => Array.from({ length: img.width }, (_, x) => px(img, x, y)[3]));

const SOLID: Rgba = [200, 120, 40, 255];
const OTHER: Rgba = [30, 60, 220, 255];
/** A soft pixel: painted, and under the alpha a part is told by (40, image.mjs, cutByAlpha). */
const SOFT: Rgba = [90, 90, 90, 20];
const CLEAR: Rgba = [0, 0, 0, 0];

describe('the alpha: cleaned, boxed, weighed, at the edges of what a picture can be', () => {
  it('stretches the alpha between its two ends: at or under the low end clear, at or over the high end whole, the picture handed in untouched', () => {
    const img = sheet(5, 1);
    [0, 12, 124, 236, 255].forEach((a, x) => dot(img, x, 0, [9, 9, 9, a]));
    const out = cleanAlpha(img) as Picture;
    // 124 is the middle of 12 and 236: half of 255, rounded up
    expect(alphas(out)).toEqual([[0, 0, 128, 255, 255]]);
    expect(alphas(img)).toEqual([[0, 12, 124, 236, 255]]);
    expect(px(out, 2, 0).slice(0, 3)).toEqual([9, 9, 9]);
  });

  it('gives no box for a picture with nothing painted, and none where nothing is over the alpha asked', () => {
    expect(alphaBox(sheet(4, 3))).toBeNull();
    const faint = sheet(4, 3);
    dot(faint, 1, 1, SOFT);
    expect(alphaBox(faint)).toEqual([1, 1, 2, 2]);
    expect(alphaBox(faint, SOFT[3])).toBeNull();
    expect(alphaBox(faint, SOFT[3] - 1)).toEqual([1, 1, 2, 2]);
  });

  it('boxes one pixel in each corner as the whole picture, the far ends out', () => {
    const img = sheet(6, 4);
    dot(img, 0, 0, SOLID);
    dot(img, 5, 3, SOLID);
    expect(alphaBox(img)).toEqual([0, 0, 6, 4]);
  });

  it('weighs an empty picture at its middle, one pixel at that pixel\'s middle, and two by their alphas', () => {
    expect(alphaCentre(sheet(6, 4))).toEqual([3, 2]);
    const one = sheet(6, 4);
    dot(one, 2, 1, SOFT);
    expect(alphaCentre(one)).toEqual([2.5, 1.5]);
    // three parts of the weight at x .5 and one part at x 4.5: a quarter of the way, at 1.5
    const two = sheet(6, 1);
    dot(two, 0, 0, [0, 0, 0, 255]);
    dot(two, 4, 0, [0, 0, 0, 85]);
    expect(alphaCentre(two)).toEqual([1.5, 0.5]);
  });

  it('sets the colour under a clear pixel to nothing and leaves every other pixel, on the picture handed in', () => {
    const img = sheet(3, 1);
    dot(img, 0, 0, [250, 240, 230, 0]);
    dot(img, 1, 0, [250, 240, 230, 1]);
    dot(img, 2, 0, SOLID);
    expect(clearHidden(img)).toBe(img);
    expect([px(img, 0, 0), px(img, 1, 0), px(img, 2, 0)]).toEqual([CLEAR, [250, 240, 230, 1], SOLID]);
  });
});

describe('the cut: a box that reaches over the picture\'s side', () => {
  /** A picture of 4 by 3 whose every pixel says where it stood. */
  const marked = (): Picture => {
    const img = sheet(4, 3);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) dot(img, x, y, [x * 10, y * 10, 7, 255]);
    return img;
  };

  it('gives the size asked: what lies in the picture is copied to its place, what lies outside is clear', () => {
    // from one pixel left of and above the picture to one pixel right of and below it
    const out = crop(marked(), -1, -1, 5, 4) as Picture;
    expect([out.width, out.height]).toEqual([6, 5]);
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 6; x++) {
        const inside = x >= 1 && x <= 4 && y >= 1 && y <= 3;
        expect(px(out, x, y), `${x},${y}`).toEqual(inside ? [(x - 1) * 10, (y - 1) * 10, 7, 255] : CLEAR);
      }
    }
  });

  it('gives a clear picture of the size asked for a box wholly beside the picture, on each of its four sides', () => {
    const img = marked();
    for (const [x0, y0, x1, y1] of [[-3, 0, -1, 3], [5, 0, 7, 3], [0, -4, 4, -1], [0, 4, 4, 6], [4, 0, 6, 3], [-2, 0, 0, 3]] as const) {
      const out = crop(img, x0, y0, x1, y1) as Picture;
      expect([out.width, out.height], `${x0},${y0}`).toEqual([x1 - x0, y1 - y0]);
      expect(out.data.every((v) => v === 0), `${x0},${y0}`).toBe(true);
    }
  });

  it('cuts a box inside the picture as it stands', () => {
    const out = crop(marked(), 1, 1, 3, 3) as Picture;
    expect([px(out, 0, 0), px(out, 1, 0), px(out, 0, 1), px(out, 1, 1)]).toEqual([[10, 10, 7, 255], [20, 10, 7, 255], [10, 20, 7, 255], [20, 20, 7, 255]]);
  });
});

describe('the cut by alpha: a sheet of frames told apart by the empty ground between them', () => {
  type Cut = { img: Picture; x: number; y: number } | null;
  const cut = (img: Picture, cols: number, rows: number, warnings: string[] = []): Cut[] => cutByAlpha(img, cols, rows, warnings) as Cut[];

  it('gives an entry a cell in reading order, null for a cell with nothing in it, the frame cut to its painted box and where it stood', () => {
    const img = sheet(24, 12);
    box(img, 16, 3, 18, 6, SOLID);
    const warnings: string[] = [];
    const [left, right] = cut(img, 2, 1, warnings);
    expect(left).toBeNull();
    expect([right!.x, right!.y, right!.img.width, right!.img.height]).toEqual([16, 3, 3, 4]);
    expect(right!.img.data.every((v, i) => v === SOLID[i % 4])).toBe(true);
    expect(warnings).toEqual([]);
  });

  it('drops a speck (under six pixels): a cell that holds nothing else is empty, and the speck is in no frame', () => {
    const img = sheet(24, 12);
    box(img, 3, 3, 5, 5, SOLID);
    // five pixels in a row, far from the frame, in the same cell; and four in the other cell
    box(img, 3, 9, 7, 9, OTHER);
    box(img, 16, 4, 17, 5, OTHER);
    const [left, right] = cut(img, 2, 1);
    expect([left!.x, left!.y, left!.img.width, left!.img.height]).toEqual([3, 3, 3, 3]);
    expect(right).toBeNull();
    // and six pixels in a row are a part
    box(img, 3, 9, 8, 9, OTHER);
    const [grown] = cut(img, 2, 1);
    expect([grown!.x, grown!.y, grown!.img.width, grown!.img.height]).toEqual([3, 3, 6, 7]);
  });

  it('joins on eight sides: two squares that touch by a corner are ONE part, laid whole in the cell their one centre lies in', () => {
    const img = sheet(24, 12);
    // nine pixels left of the middle, four right of it, corner to corner: alone the four would be a speck
    box(img, 9, 2, 11, 4, SOLID);
    box(img, 12, 5, 13, 6, OTHER);
    const [left, right] = cut(img, 2, 1);
    expect(right).toBeNull();
    expect([left!.x, left!.y, left!.img.width, left!.img.height]).toEqual([9, 2, 5, 5]);
    expect(px(left!.img, 3, 3)).toEqual(OTHER);
    expect(px(left!.img, 4, 4)).toEqual(OTHER);
    expect(px(left!.img, 0, 0)).toEqual(SOLID);
    // the corners the two squares leave are clear
    expect(px(left!.img, 4, 0)).toEqual(CLEAR);
    expect(px(left!.img, 0, 4)).toEqual(CLEAR);
  });

  it('takes the soft edge three pixels around a part, on each of its four sides, and no further', () => {
    const img = sheet(24, 16);
    box(img, 10, 6, 12, 8, SOLID);
    // a soft line of five pixels from the middle of each side outward
    for (let k = 1; k <= 5; k++) { dot(img, 12 + k, 7, SOFT); dot(img, 10 - k, 7, SOFT); dot(img, 11, 6 - k, SOFT); dot(img, 11, 8 + k, SOFT); }
    const [frame] = cut(img, 1, 1);
    // three of the five on each side: the box grows by three each way
    expect([frame!.x, frame!.y, frame!.img.width, frame!.img.height]).toEqual([7, 3, 9, 9]);
    const middle = [0, 0, 0, 0, SOFT[3], 0, 0, 0, 0];
    const got = alphas(frame!.img);
    expect(got[0]).toEqual(middle);
    expect(got[8]).toEqual(middle);
    expect(got[4]).toEqual([SOFT[3], SOFT[3], SOFT[3], 255, 255, 255, SOFT[3], SOFT[3], SOFT[3]]);
    expect(got[3]).toEqual([0, 0, 0, 255, 255, 255, 0, 0, 0]);
    expect(px(frame!.img, 0, 4)).toEqual(SOFT);
  });

  it('leaves a soft pixel that touches no part, and a soft pixel alone makes no frame', () => {
    const img = sheet(24, 12);
    box(img, 4, 4, 6, 6, SOLID);
    box(img, 15, 4, 20, 6, SOFT);
    const [left, right] = cut(img, 2, 1);
    expect([left!.x, left!.img.width]).toEqual([4, 3]);
    expect(right).toBeNull();
  });

  it('gives a soft pixel between two frames to ONE of them, the one of the cell first in reading order, whichever side it lies on', () => {
    // side by side: the left part is of the first cell
    const row = sheet(24, 12);
    box(row, 8, 4, 10, 6, SOLID);
    box(row, 12, 4, 14, 6, OTHER);
    dot(row, 11, 5, SOFT);
    const [a, b] = cut(row, 2, 1);
    expect([a!.x, a!.img.width, b!.x, b!.img.width]).toEqual([8, 4, 12, 3]);
    expect(px(a!.img, 3, 1)).toEqual(SOFT);

    // the part to the LEFT of the soft pixel is of a later cell (it hangs into the lower row), the part to
    // its right of an earlier one: the earlier cell has it
    const steps = sheet(24, 12);
    box(steps, 8, 5, 10, 9, SOLID); // centre x 9, y 7: the lower row, the left column
    box(steps, 12, 2, 14, 6, OTHER); // centre x 13, y 4: the upper row, the right column
    dot(steps, 11, 5, SOFT);
    const cells = cut(steps, 2, 2);
    expect(cells.map((c) => c !== null)).toEqual([false, true, true, false]);
    expect([cells[1]!.x, cells[1]!.img.width]).toEqual([11, 4]);
    expect(px(cells[1]!.img, 0, 3)).toEqual(SOFT);
    expect([cells[2]!.x, cells[2]!.img.width]).toEqual([8, 3]);

    // one over the other: the upper part is of the first cell
    const column = sheet(12, 24);
    box(column, 4, 8, 6, 10, SOLID);
    box(column, 4, 12, 6, 14, OTHER);
    dot(column, 5, 11, SOFT);
    const [up, down] = cut(column, 1, 2);
    expect([up!.y, up!.img.height, down!.y, down!.img.height]).toEqual([8, 4, 12, 3]);
    expect(px(up!.img, 1, 3)).toEqual(SOFT);

    // the part ABOVE the soft pixel is of a later cell, the part below of an earlier one
    const stairs = sheet(24, 12);
    box(stairs, 13, 2, 22, 4, SOLID); // centre x 17.5: the third of three columns
    box(stairs, 2, 6, 13, 8, OTHER); // centre x 7.5: the first
    dot(stairs, 13, 5, SOFT);
    const three = cut(stairs, 3, 1);
    expect(three.map((c) => c !== null)).toEqual([true, false, true]);
    expect([three[0]!.y, three[0]!.img.height]).toEqual([5, 4]);
    expect(px(three[0]!.img, 11, 0)).toEqual(SOFT);
    expect([three[2]!.y, three[2]!.img.height]).toEqual([2, 3]);

    // a soft pixel reached in the second round, from a soft pixel to its LEFT that a later cell took and a
    // soft pixel ABOVE it that an earlier cell took: the earlier cell has it
    const second = sheet(24, 12);
    box(second, 12, 2, 14, 4, SOLID); // centre y 3: the upper of two rows
    box(second, 8, 6, 10, 8, OTHER); // centre y 7: the lower
    dot(second, 12, 5, SOFT);
    dot(second, 11, 6, SOFT);
    dot(second, 12, 6, SOFT);
    const [upper, lower] = cut(second, 1, 2);
    expect([upper!.x, upper!.y, upper!.img.width, upper!.img.height]).toEqual([12, 2, 3, 5]);
    expect([px(upper!.img, 0, 3), px(upper!.img, 0, 4)]).toEqual([SOFT, SOFT]);
    expect([lower!.x, lower!.y, lower!.img.width, lower!.img.height]).toEqual([8, 6, 4, 3]);
    expect(px(lower!.img, 3, 0)).toEqual(SOFT);
  });

  it('says so, a line a side, when artwork lies within two pixels of the sheet\'s edge, and says nothing two pixels in', () => {
    const at = (x0: number, y0: number): string[] => {
      const img = sheet(24, 16);
      box(img, x0, y0, x0 + 2, y0 + 2, SOLID);
      const warnings: string[] = [];
      const [frame] = cut(img, 1, 1, warnings);
      expect([frame!.x, frame!.y, frame!.img.width, frame!.img.height]).toEqual([x0, y0, 3, 3]);
      return warnings;
    };
    const word = (side: string): string => `artwork touches the ${side} edge of the sheet (something may be cut off)`;
    expect(at(2, 2)).toEqual([]);
    expect(at(19, 11)).toEqual([]);
    expect(at(1, 6)).toEqual([word('left')]);
    expect(at(20, 6)).toEqual([word('right')]);
    expect(at(10, 1)).toEqual([word('top')]);
    expect(at(10, 12)).toEqual([word('bottom')]);
    // a corner: both of its sides, the sides in the order left, right, top, bottom
    expect(at(0, 0)).toEqual([word('left'), word('top')]);
    expect(at(21, 13)).toEqual([word('right'), word('bottom')]);
  });

  it('says nothing of a soft pixel at the edge, and asks for no list to write on', () => {
    const img = sheet(24, 16);
    box(img, 3, 6, 5, 8, SOLID);
    box(img, 0, 7, 2, 7, SOFT);
    const warnings: string[] = [];
    const [frame] = cut(img, 1, 1, warnings);
    expect(warnings).toEqual([]);
    expect([frame!.x, frame!.img.width]).toEqual([0, 6]);
    expect(() => cutByAlpha(img, 1, 1)).not.toThrow();
  });
});

describe('the scale and the lay of a frame into a sheet', () => {
  it('hands back the very picture where the size asked is its own', () => {
    const img = sheet(4, 3);
    expect(resize(img, 4, 3)).toBe(img);
    expect(resize(img, 4, 2)).not.toBe(img);
  });

  it('keeps one flat colour flat at every size, smaller and larger', () => {
    const img = sheet(12, 8);
    box(img, 0, 0, 11, 7, SOLID);
    for (const [w, h] of [[5, 3], [12, 4], [3, 8], [17, 11]] as const) {
      const out = resize(img, w, h) as Picture;
      expect([out.width, out.height]).toEqual([w, h]);
      expect(out.data.every((v, i) => v === SOLID[i % 4]), `${w}x${h}`).toBe(true);
    }
  });

  it('lets no colour hidden under a clear pixel into its neighbour: scaled in colour weighed by alpha', () => {
    // the left half clear with a bright red under it, the right half whole blue
    const img = sheet(48, 8);
    box(img, 0, 0, 23, 7, [255, 0, 0, 0]);
    box(img, 24, 0, 47, 7, [0, 0, 255, 255]);
    const out = resize(img, 12, 4) as Picture;
    let between = 0;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 12; x++) {
        const [r, g, b, a] = px(out, x, y);
        expect([r, g], `${x},${y}`).toEqual([0, 0]);
        if (a > 0) expect(b, `${x},${y}`).toBe(255);
        if (a > 0 && a < 255) between++;
      }
      // the two ends lie further from the seam than the window reaches
      expect(px(out, 0, y)[3]).toBe(0);
      expect(px(out, 11, y)[3]).toBe(255);
    }
    // and the seam is soft: the clause above is asked of pixels that are part clear
    expect(between).toBeGreaterThan(0);
  });

  it('lays a frame with its border repeated outward, and writes nothing where the border leaves the sheet', () => {
    const src = sheet(2, 2);
    const four: Rgba[] = [[10, 0, 0, 255], [20, 0, 0, 255], [30, 0, 0, 255], [40, 0, 0, 255]];
    four.forEach((c, i) => dot(src, i % 2, i >> 1, c));
    const dst = sheet(6, 6);
    // at (1, 1) with a border of two: the border's outer ring on the left and the top lies outside the sheet
    expect(() => place(dst, src, 1, 1, 2)).not.toThrow();
    const clamp = (v: number): number => Math.min(1, Math.max(0, v));
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 6; x++) {
        const want = x <= 4 && y <= 4 ? four[clamp(y - 1) * 2 + clamp(x - 1)]! : CLEAR;
        expect(px(dst, x, y), `${x},${y}`).toEqual(want);
      }
    }
    // and off the far corner
    const far = sheet(4, 4);
    place(far, src, 3, 3, 1);
    expect(px(far, 3, 3)).toEqual(four[0]);
    expect(px(far, 2, 2)).toEqual(four[0]);
    expect(px(far, 1, 1)).toEqual(CLEAR);
  });
});

describe('the lays: the same frames in the same places, and a word where a lay cannot be', () => {
  it('lays frames of one size by their keys on the shelves, whatever order they are handed in', () => {
    const items = ['d', 'b', 'a', 'c'].map((key) => ({ key, w: 10, h: 10 }));
    const [one, ...more] = shelves(items, 1, 64) as { width: number; height: number; at: Map<string, [number, number]> }[];
    expect(more).toEqual([]);
    expect([...one!.at.keys()]).toEqual(['a', 'b', 'c', 'd']);
    expect(one!.at.get('a')).toEqual([1, 1]);
    const again = shelves([...items].reverse(), 1, 64) as typeof more;
    expect([...again[0]!.at.entries()]).toEqual([...one!.at.entries()]);
  });

  it('lays no shelf narrower than its least sheet: a side under it is refused by a word', () => {
    expect(() => shelves([{ key: 'k', w: 8, h: 8 }], 1, 32)).toThrow('a frame fits no sheet');
  });

  it('refuses a lay that is not one of its ways, naming the ways', () => {
    const items = [{ key: 'k', w: 8, h: 8 }];
    expect(() => layBy(items, 1, 64, 64, 'tallest/low')).toThrow(`the lay tallest/low is none of ${(LAYS as string[]).join(', ')}`);
    expect(() => layBy(items, 1, 64, 64, 'height/loose')).toThrow('the lay height/loose is none of');
    expect(() => layBy(items, 1, 64, 64, 'height')).toThrow('the lay height is none of');
    expect((layBy(items, 1, 64, 64) as { by: string }).by).toBe((LAYS as string[])[0]);
  });

  it('refuses a set whose frames fit no sheet together, by the set\'s name, and a frame over the side by its key', () => {
    const pair = ['picture', 'edge'].map((layer) => ({ key: `body#${layer}`, w: 60, h: 60, kind: 'part', set: 'body' }));
    expect(() => together(pair, 1, 64)).toThrow('the frames of body fit no sheet of 64 a side together');
    expect(() => together([{ key: 'wide', w: 63, h: 8, kind: 'part', set: 'wide' }], 1, 64)).toThrow('the frame wide is 63 by 8: with its border it is over 64 a side');
    // each alone is laid, on a sheet of its own
    const alone = pair.map((it, i) => ({ ...it, set: `body${i}` }));
    expect((together(alone, 1, 64) as unknown[]).length).toBe(2);
  });
});
