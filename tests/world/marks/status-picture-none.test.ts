// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: layStatusPicture of status.ts, a mark laid from its picture.
// Five small changes of its guard stood the fast tests on Dec 11, 2026 (the list of the sweep, n 474 to n 484):
// the tests held the game's own cut, whose frames are all many pixels broad and high.
// THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS, no look is judged:
//   "Where the register holds no such frame the mark by code is laid: a status is never left unsaid";
//   "Gives the parts laid: 1 for a picture, the code's count".
// A frame of no breadth or no height shows nothing (statusPictureBox: "gets no box: the middle alone"), so
// it is no frame to lay; a frame one pixel broad or high is one. The pack is the test's own: no file of the
// game's art is read.
// ALSO, of layStatusMark (n 332, which stood the same tests): "gives how many parts it laid: none for a word that
// is not one of the five, and none for a size that is none".
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { STATUS_MARK_LOOKS, layStatusMark, layStatusPicture, statusFrame, statusMarkParts } from '../../../src/world/marks/status';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: where a mark stands, its size in L and its strength. */
const AT = { x: 7, y: -3 };
const SIZE = 2;
const ALPHA = 0.75;
/** Frames that show nothing: no breadth, no height, neither. */
const NONE: readonly (readonly [number, number])[] = [[0, 64], [40, 0], [0, 0]];
/** Frames as thin as a frame can be: one pixel broad, one high, one each way. */
const THIN: readonly (readonly [number, number])[] = [[1, 64], [40, 1], [1, 1]];

let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
/** Holds a pack of the test's own: the frame of every look, `w` by `h` pixels. */
function holdFrames(w: number, h: number): void {
  const frames: Record<string, FrameInfo> = {};
  for (const look of STATUS_MARK_LOOKS) frames[statusFrame(look)] = { sheet: 0, x: 0, y: 0, w, h, wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
  held = { pack: 'test-status-picture-none', packer: 1, format: 'png', pxPerL: 64, sheets: [], parts: {}, frames, looks: [], sources: {}, originals: {}, memoryBytes: 0 };
  hold(held);
}
/** A sink that keeps the shapes laid and the names of the pictures laid. */
function keeper(): { sink: WorldSink; parts: Part[]; pictures: string[] } {
  const { sink, parts } = recorder();
  const pictures: string[] = [];
  return { sink: { ...sink, add: sink.add, picture(frame) { pictures.push(frame); } }, parts, pictures };
}

describe('a status mark from its picture: a frame that shows nothing (layStatusPicture)', () => {
  it.each(NONE)('a frame %d by %d pixels is no frame: the mark by code is laid, and no picture', (w, h) => {
    holdFrames(w, h);
    for (const look of STATUS_MARK_LOOKS) {
      const got = keeper();
      const code = keeper();
      expect(layStatusPicture(got.sink, look, AT.x, AT.y, SIZE, ALPHA), look).toBe(layStatusMark(code.sink, look, AT.x, AT.y, SIZE, ALPHA));
      expect(got.pictures, look).toEqual([]);
      expect(got.parts, look).toEqual(code.parts);
      expect(got.parts.length, look).toBeGreaterThan(0);
    }
  });

  it.each(THIN)('a frame %d by %d pixels is a frame: one picture by its name, and no shape by code', (w, h) => {
    holdFrames(w, h);
    for (const look of STATUS_MARK_LOOKS) {
      const got = keeper();
      expect(layStatusPicture(got.sink, look, AT.x, AT.y, SIZE, ALPHA), look).toBe(1);
      expect(got.pictures, look).toEqual([statusFrame(look)]);
      expect(got.parts, look).toEqual([]);
    }
  });
});

describe('a status mark by code: what it says it laid (layStatusMark)', () => {
  it.each([['nothing', SIZE], ['chill', 0], ['chill', NaN]] as const)('the word %s at the size %d: none is laid and none is said', (look, size) => {
    const got = keeper();
    expect(layStatusMark(got.sink, look, AT.x, AT.y, size, ALPHA)).toBe(0);
    expect(got.parts).toEqual([]);
  });

  it('a mark of the five at a size: its parts are laid, each once, and their count is said', () => {
    for (const look of STATUS_MARK_LOOKS) {
      const got = keeper();
      expect(layStatusMark(got.sink, look, AT.x, AT.y, SIZE, ALPHA), look).toBe(statusMarkParts(look).length);
      expect(got.parts.length, look).toBe(statusMarkParts(look).length);
    }
  });
});
