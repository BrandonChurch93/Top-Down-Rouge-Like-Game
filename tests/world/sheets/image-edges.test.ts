// What the pack does to pixels (pipeline/art/lib/image.mjs), held AT ITS EDGES: an empty picture, a cut that
// reaches over the picture's side, a painted part at the sheet's rim, a speck, a soft edge between two frames,
// a frame laid where its border leaves the sheet, a lay that is not named. The game's own sources are clean
// sheets with room around every frame, so the tests that pack them (pack.test.ts, lay.test.ts, items.test.ts)
// never walk these roads; a painter's next sheet may. Every picture here is made by this test, small enough
// that each answer is worked out by hand beside it. No number of the game is typed: the sizes are of the test's
// own pictures.
import { describe, expect, it } from 'vitest';
import {
  LAYS, alphaBox, alphaCentre, blank, cleanAlpha, clearHidden, crop, cutByAlpha, layBy, place, resize, shaken, shelves, tightest, together,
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

// THE SWEEP'S CLAUSES (Dec 11, 2026). One sign or one number of image.mjs changed at a time left the clauses
// above green in these places; each clause below is red under such a change. The pictures are this test's own.
describe('the pixels past the edges: what one changed sign or number would move', () => {
  type Cut = { img: Picture; x: number; y: number } | null;
  const cut = (img: Picture, cols: number, rows: number, warnings: string[] = []): Cut[] => cutByAlpha(img, cols, rows, warnings) as Cut[];
  const boxOf = (f: Cut): number[] => [f!.x, f!.y, f!.img.width, f!.img.height];
  const allOf = (f: Cut, c: Rgba): boolean => f!.img.data.every((v, i) => v === c[i % 4]);
  /** The alpha a part is told OVER (image.mjs, cutByAlpha: "alpha above 40", as SOFT above says). */
  const LINE = 40;
  const AT_LINE: Rgba = [90, 90, 90, LINE];
  const OVER_LINE: Rgba = [90, 90, 90, LINE + 1];

  it('stretches every alpha there is to the nearest step between its two ends, a half up', () => {
    const img = sheet(256, 1);
    for (let v = 0; v < 256; v++) dot(img, v, 0, [9, 9, 9, v]);
    // the ends of the first clause above, ends a power of two apart, and the whole span
    for (const [lo, hi] of [[12, 236], [20, 148], [0, 255]] as const) {
      // in whole numbers alone: (v - lo) * 255 / (hi - lo), a half added, the fraction dropped
      const want = Array.from({ length: 256 }, (_, v) => (v <= lo ? 0 : v >= hi ? 255 : Math.trunc(((v - lo) * 510 + (hi - lo)) / (2 * (hi - lo)))));
      expect(alphas(cleanAlpha(img, lo, hi) as Picture)[0], `${lo} to ${hi}`).toEqual(want);
    }
    expect(alphas(cleanAlpha(img) as Picture)).toEqual(alphas(cleanAlpha(img, 12, 236) as Picture));
  });

  it('boxes one pixel alone in the first corner, and a pixel of the faintest alpha where no alpha is asked', () => {
    const corner = sheet(5, 4);
    dot(corner, 0, 0, SOLID);
    expect(alphaBox(corner)).toEqual([0, 0, 1, 1]);
    const faintest = sheet(5, 4);
    dot(faintest, 3, 2, [9, 9, 9, 1]);
    expect(alphaBox(faintest)).toEqual([3, 2, 4, 3]);
  });

  it('clears the colour under every clear pixel of a row and under no other', () => {
    const img = sheet(7, 1);
    for (let x = 0; x < 7; x++) dot(img, x, 0, [10 + x, 20 + x, 30 + x, x % 2 ? 0 : 200 + x]);
    clearHidden(img);
    for (let x = 0; x < 7; x++) expect(px(img, x, 0), `${x}`).toEqual(x % 2 ? CLEAR : [10 + x, 20 + x, 30 + x, 200 + x]);
  });

  it('tells a part by an alpha OVER the line: a square at the line is no frame, a square one step over it is a frame, whole', () => {
    const at = sheet(12, 12);
    box(at, 4, 4, 7, 7, AT_LINE);
    expect(cut(at, 1, 1)).toEqual([null]);
    const over = sheet(12, 12);
    box(over, 4, 4, 7, 7, OVER_LINE);
    const [frame] = cut(over, 1, 1);
    expect(frame).not.toBeNull();
    expect(boxOf(frame!)).toEqual([4, 4, 4, 4]);
    expect(allOf(frame!, OVER_LINE)).toBe(true);
  });

  it('takes a soft line AT the line as a soft edge, three pixels of its six, and not as the part\'s own', () => {
    const img = sheet(24, 9);
    box(img, 4, 3, 6, 5, SOLID);
    for (let k = 1; k <= 6; k++) dot(img, 6 + k, 4, AT_LINE);
    const [frame] = cut(img, 1, 1);
    expect(boxOf(frame!)).toEqual([4, 3, 6, 3]);
  });

  it('warns of a pixel over the line at the rim, and not of a pixel at the line there', () => {
    const said = (c: Rgba): string[] => {
      const img = sheet(12, 12);
      box(img, 4, 4, 7, 7, SOLID);
      dot(img, 0, 6, c);
      const warnings: string[] = [];
      cut(img, 1, 1, warnings);
      return warnings;
    };
    expect(said(AT_LINE)).toEqual([]);
    const over = said(OVER_LINE);
    expect(over.length).toBe(1);
    expect(over[0]).toMatch(/left edge/);
  });

  it('cuts a part one pixel thick at each of the four rims as a frame, with the soft pixel on its inner side', () => {
    // [the part's box, the soft pixel, the frame's box]
    const rims: [number[], number[], number[]][] = [
      [[0, 3, 0, 9], [1, 6], [0, 3, 2, 7]],
      [[11, 3, 11, 9], [10, 6], [10, 3, 2, 7]],
      [[3, 0, 9, 0], [6, 1], [3, 0, 7, 2]],
      [[3, 11, 9, 11], [6, 10], [3, 10, 7, 2]],
    ];
    for (const [part, soft, want] of rims) {
      const img = sheet(12, 12);
      box(img, part[0]!, part[1]!, part[2]!, part[3]!, SOLID);
      dot(img, soft[0]!, soft[1]!, SOFT);
      const [frame] = cut(img, 1, 1);
      expect(frame, `${part}`).not.toBeNull();
      expect(boxOf(frame!), `${part}`).toEqual(want);
      expect(px(frame!.img, soft[0]! - want[0]!, soft[1]! - want[1]!), `${part}`).toEqual(SOFT);
    }
  });

  it('parts two frames by one clear line between them, one above the other', () => {
    const img = sheet(8, 16);
    box(img, 2, 5, 4, 7, SOLID);
    box(img, 2, 9, 4, 11, OTHER);
    const [up, down] = cut(img, 1, 2);
    expect(up).not.toBeNull();
    expect(down).not.toBeNull();
    expect([boxOf(up!), boxOf(down!)]).toEqual([[2, 5, 3, 3], [2, 9, 3, 3]]);
    expect([allOf(up!, SOLID), allOf(down!, OTHER)]).toEqual([true, true]);
  });

  it('joins nothing round the sheet\'s side: a part at the right rim and a part at the left rim a row down are two frames', () => {
    const img = sheet(12, 8);
    box(img, 10, 1, 11, 3, SOLID);
    box(img, 0, 4, 1, 6, OTHER);
    const [left, right] = cut(img, 2, 1);
    expect(left).not.toBeNull();
    expect(right).not.toBeNull();
    expect([boxOf(left!), boxOf(right!)]).toEqual([[0, 4, 2, 3], [10, 1, 2, 3]]);
    expect([allOf(left!, OTHER), allOf(right!, SOLID)]).toEqual([true, true]);
  });

  it('takes no soft pixel round the sheet\'s side: one at the far rim, a row off, touches no part', () => {
    const right = sheet(12, 8);
    box(right, 10, 1, 11, 3, SOLID);
    for (const y of [2, 3, 4]) dot(right, 0, y, SOFT);
    const [none, frame] = cut(right, 2, 1);
    expect(none).toBeNull();
    expect(boxOf(frame!)).toEqual([10, 1, 2, 3]);
    const left = sheet(12, 8);
    box(left, 0, 4, 1, 6, SOLID);
    for (const y of [3, 4, 5]) dot(left, 11, y, SOFT);
    const [other, nothing] = cut(left, 2, 1);
    expect(nothing).toBeNull();
    expect(boxOf(other!)).toEqual([0, 4, 2, 3]);
  });

  it('takes the soft ground round a part by steps on four sides, three steps and no more, and leaves clear what the steps do not reach inside the frame\'s box', () => {
    const img = sheet(20, 18);
    box(img, 2, 2, 17, 15, SOFT);
    box(img, 8, 7, 11, 9, SOLID);
    const [frame] = cut(img, 1, 1);
    expect(boxOf(frame!)).toEqual([5, 4, 10, 9]);
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 10; x++) {
        // the steps from the part's box, counted along the two sides
        const steps = Math.max(8 - (x + 5), 0, x + 5 - 11) + Math.max(7 - (y + 4), 0, y + 4 - 9);
        expect(px(frame!.img, x, y), `${x},${y}`).toEqual(steps === 0 ? SOLID : steps <= 3 ? SOFT : CLEAR);
      }
    }
  });

  it('leaves a side that keeps its size as it stands: stripes stay the very stripes when the other side alone is halved', () => {
    const across = sheet(6, 8);
    for (let x = 0; x < 6; x++) box(across, x, 0, x, 7, [x * 40, 255 - x * 40, 7 * x, 255]);
    const lower = resize(across, 6, 4) as Picture;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) expect(px(lower, x, y), `${x},${y}`).toEqual(px(across, x, 0));
    const down = sheet(8, 6);
    for (let y = 0; y < 6; y++) box(down, 0, y, 7, y, [y * 40, 255 - y * 40, 7 * y, 255]);
    const narrower = resize(down, 4, 6) as Picture;
    for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) expect(px(narrower, x, y), `${x},${y}`).toEqual(px(down, 0, y));
  });

  it('lays every byte of a frame in its place: four pixels, each channel its own, the whole sheet read, the border that leaves by the far sides written nowhere', () => {
    const src = sheet(2, 2);
    const four: Rgba[] = [[10, 50, 90, 130], [20, 60, 100, 140], [30, 70, 110, 150], [40, 80, 120, 160]];
    four.forEach((c, i) => dot(src, i % 2, i >> 1, c));
    const dst = sheet(5, 5);
    place(dst, src, 3, 3, 1);
    const clamp = (v: number): number => Math.min(1, Math.max(0, v));
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        expect(px(dst, x, y), `${x},${y}`).toEqual(x >= 2 && y >= 2 ? four[clamp(y - 3) * 2 + clamp(x - 3)]! : CLEAR);
      }
    }
  });

  it('weighs a picture painted whole at its very middle', () => {
    const whole = sheet(3, 4);
    box(whole, 0, 0, 2, 3, SOLID);
    expect(alphaCentre(whole)).toEqual([1.5, 2]);
    const firstColumn = sheet(3, 4);
    box(firstColumn, 0, 0, 0, 3, SOLID);
    expect(alphaCentre(firstColumn)).toEqual([0.5, 2]);
  });

  it('counts into a part only what is OVER the line: five pixels over it and one at it, ahead of them, are a speck and no frame', () => {
    const img = sheet(16, 12);
    dot(img, 4, 5, AT_LINE);
    box(img, 5, 5, 9, 5, OVER_LINE);
    expect(cut(img, 1, 1)).toEqual([null]);
    const six = sheet(16, 12);
    box(six, 4, 5, 9, 5, OVER_LINE);
    expect(boxOf(cut(six, 1, 1)[0])).toEqual([4, 5, 6, 1]);
  });

  it('puts a part in the cell the mean of its pixels\' own numbers lies in: a sixth of a pixel short of the line between cells, both ways, is the first cell', () => {
    const img = sheet(12, 12);
    // six pixels round 6,6: their columns add to one less than six times six, and so do their rows
    for (const [x, y] of [[5, 5], [6, 5], [5, 6], [6, 6], [6, 7], [7, 6]]) dot(img, x, y, SOLID);
    const cells = cut(img, 2, 2);
    expect(cells.map((c) => c !== null)).toEqual([true, false, false, false]);
    expect(boxOf(cells[0])).toEqual([5, 5, 3, 3]);
  });

  it('joins a part to what touches it and to nothing a clear line off: a piece two lines over the short arm of a part is a frame of its own', () => {
    const img = sheet(16, 12);
    box(img, 4, 2, 4, 8, SOLID); // the long arm
    box(img, 5, 8, 8, 8, SOLID); // the foot
    box(img, 8, 6, 8, 7, SOLID); // the short arm, its top on line 6
    box(img, 8, 4, 13, 4, OTHER); // the piece: line 5 between them is clear
    const [part, piece] = cut(img, 2, 1);
    expect(boxOf(part)).toEqual([4, 2, 5, 7]);
    expect(boxOf(piece)).toEqual([8, 4, 6, 1]);
    expect(allOf(piece, OTHER)).toBe(true);
    expect(px(part!.img, 4, 2)).toEqual(CLEAR); // the piece's own pixel, inside the part's box, is not the part's
  });

  it('keeps the first pixel of the sheet in a part that holds it by a corner alone', () => {
    const img = sheet(12, 12);
    dot(img, 0, 0, OTHER);
    box(img, 1, 1, 3, 2, SOLID);
    const [frame] = cut(img, 1, 1, []);
    expect(boxOf(frame)).toEqual([0, 0, 4, 3]);
    expect(px(frame!.img, 0, 0)).toEqual(OTHER);
    expect([px(frame!.img, 1, 0), px(frame!.img, 0, 1)]).toEqual([CLEAR, CLEAR]);
  });

  it('takes a soft pixel on the sheet\'s first line beside a part that lies there', () => {
    const img = sheet(12, 12);
    box(img, 4, 0, 6, 1, SOLID);
    dot(img, 7, 0, SOFT);
    const [frame] = cut(img, 1, 1, []);
    expect(boxOf(frame)).toEqual([4, 0, 4, 2]);
    expect(px(frame!.img, 3, 0)).toEqual(SOFT);
  });

  it('gives a soft pixel between two frames to the earlier cell where the later part is one pixel wide beside it', () => {
    const img = sheet(12, 12);
    box(img, 2, 4, 4, 6, SOLID); // the first cell's
    box(img, 6, 2, 6, 8, OTHER); // one pixel wide, the second cell's; nothing to its right
    dot(img, 5, 5, SOFT);
    const [a, b] = cut(img, 2, 1);
    expect(boxOf(a)).toEqual([2, 4, 4, 3]);
    expect(px(a!.img, 3, 1)).toEqual(SOFT);
    expect(boxOf(b)).toEqual([6, 2, 1, 7]);
  });

  it('gives a soft pixel reached in the second round, from a soft pixel to its LEFT that an earlier cell took and one ABOVE it that a later cell took, to the earlier', () => {
    const img = sheet(24, 12);
    box(img, 6, 6, 8, 8, SOLID); // the first cell's
    box(img, 11, 2, 16, 6, OTHER); // the second cell's
    dot(img, 9, 7, SOFT); // the first round: the first cell's
    dot(img, 10, 6, SOFT); // the first round: the second cell's
    dot(img, 10, 7, SOFT); // the second round: both reach it
    const [a, b] = cut(img, 2, 1);
    expect(boxOf(a)).toEqual([6, 6, 5, 3]);
    expect([px(a!.img, 3, 1), px(a!.img, 4, 1)]).toEqual([SOFT, SOFT]);
    expect(boxOf(b)).toEqual([10, 2, 7, 5]);
    expect(px(b!.img, 0, 4)).toEqual(SOFT);
  });

  it('warns of the sheet\'s first pixel alone, on both the rims it lies at', () => {
    const img = sheet(12, 12);
    box(img, 4, 4, 7, 7, SOLID);
    dot(img, 0, 0, OVER_LINE);
    const warnings: string[] = [];
    cut(img, 1, 1, warnings);
    expect(warnings.length).toBe(2);
    expect(warnings[0]).toMatch(/left edge/);
    expect(warnings[1]).toMatch(/top edge/);
  });

  it('cuts a part one pixel wide in the sheet\'s first column, with nothing soft beside it, as a frame', () => {
    const img = sheet(12, 12);
    box(img, 0, 3, 0, 8, SOLID);
    const [frame] = cut(img, 1, 1, []);
    expect(boxOf(frame)).toEqual([0, 3, 1, 6]);
    expect(allOf(frame, SOLID)).toBe(true);
  });

  it('weighs a row made a third as wide by the kernel of three lobes, a pixel under the middle of the new one at the kernel\'s top', () => {
    // the kernel as the books write it: sinc(x) times sinc(x / 3), nothing at three or past it
    const sinc = (x: number): number => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
    const kernel = (x: number): number => (Math.abs(x) < 3 ? sinc(x) * sinc(x / 3) : 0);
    const from = 9, to = 3, bright = 200;
    for (let lit = 0; lit < from; lit++) {
      const row = sheet(from, 1);
      box(row, 0, 0, from - 1, 0, [0, 0, 0, 255]);
      dot(row, lit, 0, [bright, bright, bright, 255]);
      const out = resize(row, to, 1) as Picture;
      for (let i = 0; i < to; i++) {
        const middle = (i + 0.5) * (from / to);
        const weights = Array.from({ length: from }, (_, j) => kernel((j + 0.5 - middle) / (from / to)));
        const share = weights[lit] / weights.reduce((a, b) => a + b, 0);
        const want = Math.min(255, Math.max(0, Math.floor(bright * share + 0.5)));
        expect(px(out, i, 0), `lit ${lit}, pixel ${i}`).toEqual([want, want, want, 255]);
      }
    }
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

describe('the free rectangles: a border of any width, the strips a frame leaves, the least sheet of the tighter lay', () => {
  type Item = { key: string; w: number; h: number; kind?: string; set?: string };
  type Sheet = { width: number; height: number; by?: string; at: Map<string, [number, number]> };
  type Laid = { width: number; height: number; by: string | undefined; at: [string, [number, number]][] } | null;
  const laid = (s: unknown): Laid => {
    const one = s as Sheet | null;
    return one && { width: one.width, height: one.height, by: one.by, at: [...one.at.entries()] };
  };
  /** Frames written `key WxH`, each a set of its own. */
  const frames = (...list: string[]): Item[] => list.map((one) => {
    const [key, size] = one.split(' ') as [string, string];
    const [w, h] = size.split('x').map(Number) as [number, number];
    return { key, w, h, kind: 'part', set: key };
  });
  const OLD = (LAYS as string[])[0]!;

  it('lays a frame with a border of three on every side, and the next frame a border on from it', () => {
    // a is 16 by 12 with its border and lies in the corner; b, 10 by 10, lies in the strip to its right
    expect(laid(layBy(frames('a 10x6', 'b 4x4'), 3, 64, 64, 'height/low'))).toEqual({ width: 64, height: 12, by: 'height/low', at: [['a', [3, 3]], ['b', [19, 3]]] });
  });

  it('lays a frame with no border in the very corner, and a sheet of no frames is of no height', () => {
    expect(laid(layBy(frames('a 10x6'), 0, 64, 64))).toEqual({ width: 64, height: 8, by: OLD, at: [['a', [0, 0]]] });
    expect(laid(layBy([], 0, 64, 64))).toEqual({ width: 64, height: 0, by: OLD, at: [] });
  });

  // Three sheets worked out by hand, strip after strip. In each a strip a frame leaves lies whole in an older free
  // rectangle and is dropped; were it kept, the snug rule would give it the last frame, which fits it tighter.
  it('drops the strip LEFT of a frame that lies whole in another free rectangle', () => {
    // after d, e, a, c the strip 3 wide, 1 high at (3, 3) left of c lies in the rectangle 3 by 4 at (3, 0): b goes beside c's foot
    expect(laid(layBy(frames('a 2x3', 'b 1x1', 'c 2x3', 'd 3x4', 'e 6x3'), 0, 8, 32, 'height/snug')))
      .toEqual({ width: 8, height: 8, by: 'height/snug', at: [['d', [0, 0]], ['e', [0, 4]], ['a', [6, 0]], ['c', [6, 3]], ['b', [6, 6]]] });
  });

  it('drops the strip RIGHT of a frame that lies whole in another free rectangle', () => {
    expect(laid(layBy(frames('a 4x2', 'b 1x5', 'c 1x1', 'd 1x4', 'e 1x1'), 0, 4, 32, 'height/snug')))
      .toEqual({ width: 4, height: 8, by: 'height/snug', at: [['b', [0, 0]], ['d', [1, 0]], ['a', [0, 5]], ['c', [1, 4]], ['e', [2, 0]]] });
  });

  it('drops the strip OVER a frame that lies whole in another free rectangle', () => {
    // after c, b, d, a the strip 1 wide, 6 high at (6, 0) over a lies in the rectangle 2 by 6 at (5, 0): e goes under a's side, at (6, 9)
    expect(laid(layBy(frames('a 4x3', 'b 3x5', 'c 5x6', 'd 6x2', 'e 1x1'), 0, 7, 32, 'round/snug')))
      .toEqual({ width: 7, height: 16, by: 'round/snug', at: [['c', [0, 0]], ['b', [0, 6]], ['d', [0, 11]], ['a', [3, 6]], ['e', [6, 9]]] });
  });

  it('lays the tighter sheet no narrower than its least width, and tries that width itself', () => {
    // 60 and a border of 2 are the least width to the pixel: the sheet is tried there, and is the fewest pixels
    expect(laid(tightest(frames('k 60x4'), 2, 128))).toEqual({ width: 64, height: 8, by: OLD, at: [['k', [2, 2]]] });
    // a small frame alone: no sheet narrower than the least, though one would hold it; with no border too
    expect(laid(tightest(frames('k 10x10'), 0, 128))).toEqual({ width: 64, height: 12, by: OLD, at: [['k', [0, 0]]] });
    expect(laid(shaken(frames('k 10x10'), 0, 128))).toEqual({ width: 64, height: 12, by: OLD, at: [['k', [0, 0]]] });
  });

  it('tries the width of its widest frame with the border, to the step', () => {
    // 70 and twice 3: the sheet is 76 wide, the frame's own width, and not the next step over a wider border
    expect(laid(tightest(frames('k 70x4'), 3, 128))).toEqual({ width: 76, height: 12, by: OLD, at: [['k', [3, 3]]] });
  });

  it('keeps the first lay tried of two of the same pixels: the widest sheet, the old way', () => {
    // side by side at the full width, or one over the other at the least: the same pixels, and the first stays
    expect(laid(tightest(frames('a 60x4', 'b 60x4'), 2, 128))).toEqual({ width: 128, height: 8, by: OLD, at: [['a', [2, 2]], ['b', [66, 2]]] });
  });

  it('lays together a frame that ends on the side with a border of four, wide or tall, and refuses one a pixel over by its key', () => {
    expect((together(frames('k 56x8'), 4, 64) as unknown[]).map(laid)).toEqual([{ width: 64, height: 16, by: OLD, at: [['k', [4, 4]]] }]);
    expect((together(frames('k 8x56'), 4, 64) as unknown[]).map(laid)).toEqual([{ width: 64, height: 64, by: OLD, at: [['k', [4, 4]]] }]);
    expect(() => together(frames('k 57x8'), 4, 64)).toThrow('the frame k is 57 by 8: with its border it is over 64 a side');
    expect(() => together(frames('k 8x57'), 4, 64)).toThrow('the frame k is 8 by 57: with its border it is over 64 a side');
  });

  it('gives a sheet the most sets it holds: of three of which two fill a sheet, two lie on the first and one on the next', () => {
    const sheets = (together(frames('a 30x62', 'b 30x62', 'c 30x62'), 1, 64) as unknown[]).map(laid);
    expect(sheets).toEqual([
      { width: 64, height: 64, by: OLD, at: [['a', [1, 1]], ['b', [33, 1]]] },
      { width: 64, height: 64, by: OLD, at: [['c', [1, 1]]] },
    ]);
  });
});

describe('the shelves: tallest first, a shelf a line, the least sheet that holds them', () => {
  type Item = { key: string; w: number; h: number };
  type Laid = { width: number; height: number; at: [string, [number, number]][] };
  const lay = (items: Item[], pad: number, max: number): Laid[] =>
    (shelves(items, pad, max) as { width: number; height: number; at: Map<string, [number, number]> }[])
      .map((s) => ({ width: s.width, height: s.height, at: [...s.at.entries()] }));
  const item = (key: string, w: number, h: number): Item => ({ key, w, h });
  /** Every frame lies inside the sheet it is laid on, its border too. */
  const inside = (items: Item[], pad: number, sheets: Laid[]): boolean => sheets.every((s) => s.at.every(([key, [x, y]]) => {
    const it = items.find((i) => i.key === key)!;
    return x >= pad && y >= pad && x + it.w + pad <= s.width && y + it.h + pad <= s.height;
  }));

  it('lays the tallest first, of two as tall the wider, of two alike the earlier key; the next shelf lies under the tallest of the one above', () => {
    const items = [item('a', 10, 5), item('b', 10, 20), item('c', 30, 20), item('d', 10, 5), item('e', 12, 5)];
    const want: Laid[] = [{ width: 64, height: 32, at: [['c', [1, 1]], ['b', [33, 1]], ['e', [45, 1]], ['a', [1, 23]], ['d', [13, 23]]] }];
    expect(lay(items, 1, 64)).toEqual(want);
    // a larger side allowed changes nothing: the least sheet that holds them is kept
    expect(lay(items, 1, 128)).toEqual(want);
    expect(lay([...items].reverse(), 1, 128)).toEqual(want);
  });

  it('keeps on its shelf a frame that ends on the sheet\'s side with its border, and starts a shelf for one a pixel over', () => {
    const fits = [item('a', 20, 10), item('b', 16, 10), item('c', 16, 10), item('d', 5, 10)];
    expect(lay(fits, 2, 64)).toEqual([{ width: 64, height: 28, at: [['a', [2, 2]], ['b', [26, 2]], ['c', [46, 2]], ['d', [2, 16]]] }]);
    const over = [item('a', 20, 10), item('b', 16, 10), item('c', 17, 10), item('d', 5, 10)];
    expect(lay(over, 2, 64)).toEqual([{ width: 64, height: 28, at: [['a', [2, 2]], ['c', [26, 2]], ['b', [2, 16]], ['d', [22, 16]]] }]);
  });

  it('fills a sheet to its last line and no further: two frames that end on it with the border are one sheet, a line more is two', () => {
    expect(lay([item('x', 62, 30), item('y', 62, 30)], 1, 64)).toEqual([{ width: 64, height: 64, at: [['x', [1, 1]], ['y', [1, 33]]] }]);
    expect(lay([item('x', 62, 31), item('y', 62, 30)], 1, 64)).toEqual([
      { width: 64, height: 36, at: [['x', [1, 1]]] },
      { width: 64, height: 32, at: [['y', [1, 1]]] },
    ]);
  });

  it('sends what a full sheet leaves to the next sheet in its order: a short frame is not slipped in under the one that did not fit', () => {
    const items = [item('A', 62, 30), item('B', 62, 20), item('C', 62, 15), item('D', 10, 5)];
    expect(lay(items, 1, 64)).toEqual([
      { width: 64, height: 56, at: [['A', [1, 1]], ['B', [1, 33]]] },
      { width: 64, height: 24, at: [['C', [1, 1]], ['D', [1, 18]]] },
    ]);
  });

  it('takes the least sheet, doubling from its least, that holds them all and is no taller than wide', () => {
    // at the least sheet the five stand in one column, taller than wide: the next is taken
    const five = [0, 1, 2, 3, 4].map((i) => item(`f${i}`, 40, 20));
    expect(lay(five, 1, 128)).toEqual([{ width: 128, height: 44, at: [['f0', [1, 1]], ['f1', [43, 1]], ['f2', [85, 1]], ['f3', [1, 23]], ['f4', [43, 23]]] }]);
    // as tall as wide is not taller
    expect(lay([item('x', 62, 30), item('y', 62, 30)], 1, 128)).toEqual([{ width: 64, height: 64, at: [['x', [1, 1]], ['y', [1, 33]]] }]);
  });

  it('tries no sheet narrower than its first frame with the border: on the side it is tried, a pixel over it is not', () => {
    expect(lay([item('k', 62, 10)], 1, 128)).toEqual([{ width: 64, height: 12, at: [['k', [1, 1]]] }]);
    expect(lay([item('k', 63, 10)], 1, 128)).toEqual([{ width: 128, height: 12, at: [['k', [1, 1]]] }]);
    expect(lay([item('k', 60, 10)], 2, 128)).toEqual([{ width: 64, height: 16, at: [['k', [2, 2]]] }]);
    expect(lay([item('k', 61, 10)], 2, 128)).toEqual([{ width: 128, height: 16, at: [['k', [2, 2]]] }]);
  });

  it('tries no sheet narrower than ANY of its frames: a low wide frame behind a tall narrow one lies inside the sheet', () => {
    const items = [item('a', 10, 20), item('b', 100, 5)];
    const sheets = lay(items, 1, 128);
    expect(inside(items, 1, sheets)).toBe(true);
    expect(sheets).toEqual([{ width: 128, height: 24, at: [['a', [1, 1]], ['b', [13, 1]]] }]);
  });

  it('refuses a frame that is over the side with its border, wide or tall, by its key and size, and lays one that ends on the side', () => {
    expect(lay([item('k', 62, 10)], 1, 64)).toEqual([{ width: 64, height: 12, at: [['k', [1, 1]]] }]);
    expect(lay([item('k', 10, 62)], 1, 64)).toEqual([{ width: 64, height: 64, at: [['k', [1, 1]]] }]);
    expect(lay([item('k', 60, 10)], 2, 64)).toEqual([{ width: 64, height: 16, at: [['k', [2, 2]]] }]);
    expect(lay([item('k', 10, 60)], 2, 64)).toEqual([{ width: 64, height: 64, at: [['k', [2, 2]]] }]);
    expect(() => lay([item('k', 63, 10)], 1, 64)).toThrow('the frame k is 63 by 10: with its border it is over 64 a side');
    expect(() => lay([item('k', 10, 63)], 1, 64)).toThrow('the frame k is 10 by 63: with its border it is over 64 a side');
    expect(() => lay([item('k', 61, 10)], 2, 64)).toThrow('the frame k is 61 by 10: with its border it is over 64 a side');
    expect(() => lay([item('k', 10, 61)], 2, 64)).toThrow('the frame k is 10 by 61: with its border it is over 64 a side');
  });
});
