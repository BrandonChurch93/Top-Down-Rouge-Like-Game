// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: statusRowBox of status.ts, "the box a mark is drawn in".
// Thirteen small changes of that function stood the fast tests on Dec 11, 2026 (the list of the sweep, n 704
// to n 731): no test file named the function; it was asked only through the rows built on it, with the
// game's own pictures, and those fill their boxes another way than the frames below.
// THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS, no look is judged:
//   "its picture's fitted box where pictures are asked and the register holds its frame (as layStatusPicture
//    lays it), else the box of the mark by code";
//   layStatusPicture: "Where the register holds no such frame the mark by code is laid", and so for a frame
//    of no breadth or no height (status.ts, `if (!f || !(f.w > 0) || !(f.h > 0))`);
//   "with `count` pips of a mark that carries them (Chill), the box about that and its pips in the look
//    `pip` ... in the corners of the mark's box by code, so beside a picture narrower than that box".
// THE PACK IS THE TEST'S OWN: one frame for a look, of a breadth and a height in pixels the test picks, so a
// flat picture (it fills the box's breadth and ends above the pips), a tall one (narrower than the pips),
// and frames one pixel and no pixel wide or high are all asked. No file of the game's art is read.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STATUS_MARK_LOOKS, STATUS_PIP, STATUS_PIP_LOOKS, layStatusPicture, statusFrame, statusMarkBox, statusPictureBox, statusPipMost, statusPipParts, statusRowBox, statusRowRoom, type StatusBox, type StatusMarkLook, type StatusPipLook } from '../../../src/world/marks/status';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** Two lengths in shares of a mark's size are one where they lie this near: the box's own sums, no more. */
const NEAR = 1e-12;
/** A length that is plainly more than none, in shares of a mark's size. */
const PLAIN = 0.01;
/** The frames asked: a name, a breadth and a height in pixels. */
const SHAPES: readonly (readonly [string, number, number])[] = [
  ['flat', 400, 10], ['tall', 10, 400], ['even', 64, 64], ['one pixel wide', 1, 40], ['one pixel high', 40, 1],
  ['of no breadth', 0, 40], ['of no height', 40, 0],
];
const PIPPED = STATUS_MARK_LOOKS.filter((look) => statusPipMost(look) > 0);
const BARE = STATUS_MARK_LOOKS.filter((look) => statusPipMost(look) === 0);

let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
/** Holds a pack of the test's own: the frame of every look, `w` by `h` pixels. */
function holdFrames(w: number, h: number): void {
  const frames: Record<string, FrameInfo> = {};
  for (const look of STATUS_MARK_LOOKS) frames[statusFrame(look)] = { sheet: 0, x: 0, y: 0, w, h, wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
  held = { pack: 'test-status-row-box', packer: 1, format: 'png', pxPerL: 64, sheets: [], parts: {}, frames, looks: [], sources: {}, originals: {}, memoryBytes: 0 };
  hold(held);
}
/** The box the file's words give a mark alone: the fitted box of a frame that has a breadth and a height, else the code's. */
function alone(look: StatusMarkLook, w: number, h: number): StatusBox {
  return w > 0 && h > 0 ? statusPictureBox(look, w, h) : statusMarkBox(look);
}
/** The box of what layStatusPicture lays with the mark's middle at 0, 0 and the size 1: the picture's where one is laid, else the code's. */
function laid(look: StatusMarkLook): { box: StatusBox; pictures: number } {
  const pictures: [number, number, number, number][] = [];
  layStatusPicture({ add() { /* the mark by code: its box is statusMarkBox's */ }, picture(_name, x, y, sx, sy) { pictures.push([x, y, sx, sy]); } }, look, 0, 0, 1);
  const p = pictures[0];
  if (!p) return { box: statusMarkBox(look), pictures: 0 };
  return { box: { x0: p[0] - p[2] / 2, y0: p[1] - p[3] / 2, x1: p[0] + p[2] / 2, y1: p[1] + p[3] / 2 }, pictures: pictures.length };
}
/** The test's own joining: a box and the pips' parts, each part by its own half breadth and its own half height. */
function joined(base: StatusBox, look: StatusMarkLook, count: number, pip: StatusPipLook): StatusBox {
  let { x0, y0, x1, y1 } = base;
  for (const p of statusPipParts(look, count, STATUS_PIP.way, pip)) {
    x0 = Math.min(x0, p.x - Math.abs(p.sx)); x1 = Math.max(x1, p.x + Math.abs(p.sx));
    y0 = Math.min(y0, p.y - Math.abs(p.sy)); y1 = Math.max(y1, p.y + Math.abs(p.sy));
  }
  return { x0, y0, x1, y1 };
}
/** The furthest two boxes lie apart on any of their four sides. */
const apart = (a: StatusBox, b: StatusBox): number => Math.max(Math.abs(a.x0 - b.x0), Math.abs(a.y0 - b.y0), Math.abs(a.x1 - b.x1), Math.abs(a.y1 - b.y1));

describe('statusRowBox: the box a mark is drawn in', () => {
  it('the test stands on something: a mark carries pips, others carry none', () => {
    expect(PIPPED.length).toBeGreaterThan(0);
    expect(BARE.length).toBeGreaterThan(0);
    for (const look of PIPPED) expect(statusPipParts(look, 1, STATUS_PIP.way).length, look).toBeGreaterThan(0);
  });

  it('with no picture asked, or asked and none held, it is the box of the mark by code, and the pips lie within it', () => {
    for (const pictured of [false, true]) for (const look of STATUS_MARK_LOOKS) for (const pip of STATUS_PIP_LOOKS) {
      const code = statusMarkBox(look);
      for (let count = 0; count <= statusPipMost(look) + 1; count++) {
        const said = `${pictured}, ${look}, ${pip}, ${count}`;
        const box = statusRowBox(look, pictured, count, pip);
        expect(box, said).toEqual(joined(code, look, count, pip));
        expect(apart(box, code), said).toBeLessThan(NEAR);
      }
    }
  });

  it.each(SHAPES)('with a %s frame held, a mark alone has the box of what layStatusPicture lays', (name, w, h) => {
    holdFrames(w, h);
    for (const look of STATUS_MARK_LOOKS) {
      const code = statusMarkBox(look);
      const box = statusRowBox(look, true);
      const drawn = laid(look);
      expect(box, look).toEqual(alone(look, w, h));
      // A frame with a breadth and a height is laid as a picture, however thin; one without is not laid.
      expect(drawn.pictures, look).toBe(w > 0 && h > 0 ? 1 : 0);
      expect(apart(box, drawn.box), look).toBeLessThan(NEAR);
      // The thin frames are plainly not the code's box, so a box that fell back to the code's is seen.
      if (name === 'tall' || name === 'one pixel wide') expect(box.x1 - box.x0, look).toBeLessThan(code.x1 - code.x0 - PLAIN);
      if (name === 'flat' || name === 'one pixel high') expect(box.y1 - box.y0, look).toBeLessThan(code.y1 - code.y0 - PLAIN);
      // Asked without pictures, the frame held changes nothing.
      expect(statusRowBox(look, false), look).toEqual(code);
    }
  });

  it.each(SHAPES)('with a %s frame held, the box is about the picture and each pip it carries', (_name, w, h) => {
    holdFrames(w, h);
    for (const look of PIPPED) for (const pip of STATUS_PIP_LOOKS) {
      const base = alone(look, w, h);
      const most = statusPipMost(look);
      for (let count = 1; count <= most; count++) {
        const said = `${look}, ${pip}, ${count}`;
        expect(statusRowBox(look, true, count, pip), said).toEqual(joined(base, look, count, pip));
      }
      // No count: the mark alone. More than the most: the most.
      for (const none of [0, -1, 0.5, Number.NaN]) expect(statusRowBox(look, true, none, pip), `${look}, ${pip}, ${none}`).toEqual(base);
      expect(statusRowBox(look, true, most + 3, pip), `${look}, ${pip}`).toEqual(statusRowBox(look, true, most, pip));
      // The room of a row is the box with the most pips.
      expect(statusRowRoom(look, true, pip), `${look}, ${pip}`).toEqual(statusRowBox(look, true, most, pip));
    }
    // A mark that carries no pip has the box of the mark alone, whatever count is said.
    for (const look of BARE) for (const count of [1, 2, 3]) expect(statusRowBox(look, true, count), `${look}, ${count}`).toEqual(alone(look, w, h));
  });

  it('under a flat picture the pips reach to the foot of the code\'s box, and no further up or to a side than the picture', () => {
    holdFrames(400, 10);
    for (const look of PIPPED) for (const pip of STATUS_PIP_LOOKS) {
      const code = statusMarkBox(look);
      const picture = statusPictureBox(look, 400, 10);
      // The picture fills the breadth and ends plainly above the foot.
      expect(apart({ ...picture, y0: code.y0, y1: code.y1 }, code), look).toBeLessThan(NEAR);
      expect(picture.y1, look).toBeLessThan(code.y1 - PLAIN);
      for (let count = 1; count <= statusPipMost(look); count++) {
        const said = `${look}, ${pip}, ${count}`;
        const box = statusRowBox(look, true, count, pip);
        expect(Math.abs(box.y1 - code.y1), said).toBeLessThan(NEAR);
        expect(box.y0, said).toBe(picture.y0);
        expect(Math.abs(box.x0 - code.x0), said).toBeLessThan(NEAR);
        expect(Math.abs(box.x1 - code.x1), said).toBeLessThan(NEAR);
      }
    }
  });

  it('beside a tall picture the pips reach to the sides of the code\'s box, the first at the left, and to its foot', () => {
    holdFrames(10, 400);
    for (const look of PIPPED) for (const pip of STATUS_PIP_LOOKS) {
      const code = statusMarkBox(look);
      const picture = statusPictureBox(look, 10, 400);
      const most = statusPipMost(look);
      // The picture is plainly narrower than the code's box on each side.
      expect(Math.min(picture.x0 - code.x0, code.x1 - picture.x1), look).toBeGreaterThan(PLAIN);
      for (let count = 1; count <= most; count++) {
        const said = `${look}, ${pip}, ${count}`;
        const box = statusRowBox(look, true, count, pip);
        expect(Math.abs(box.x0 - code.x0), said).toBeLessThan(NEAR);
        // The right side grows with the pips: the picture's own under one pip of several, the code's with the most.
        if (count === 1 && most > 1) expect(box.x1, said).toBeLessThan(code.x1 - PLAIN);
        if (count === most) expect(Math.abs(box.x1 - code.x1), said).toBeLessThan(NEAR);
        expect(box.y0, said).toBe(picture.y0);
        expect(Math.abs(box.y1 - code.y1), said).toBeLessThan(NEAR);
      }
    }
  });

  it('the pips of the working way lie in the lower half of the code\'s box, so none lifts the top of a box', () => {
    // `corner`: "the pips in the box's lower corners, from the left" (status.ts, the three ways). A fitted
    // picture stands about the box's middle (statusPictureBox), so its top is never under a pip's.
    for (const look of PIPPED) for (const pip of STATUS_PIP_LOOKS) {
      const code = statusMarkBox(look);
      for (let count = 1; count <= statusPipMost(look); count++) {
        for (const p of statusPipParts(look, count, STATUS_PIP.way, pip)) expect(p.y - Math.abs(p.sy), `${look}, ${pip}, ${count}`).toBeGreaterThan((code.y0 + code.y1) / 2);
      }
    }
  });
});
