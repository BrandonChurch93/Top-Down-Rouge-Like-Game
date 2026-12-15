// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: layStatusRow of status.ts, the mark that carries pips.
// Nine small changes of that function stood the fast tests on Dec 11, 2026 (the list of the sweep, n 793 to
// n 812). Five of them move the mark of Chill in the pips' way `under` alone: the tests of that way asked how
// broad the mark is laid and never where, nor the picture's size.
// THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS, no look is judged:
//   statusPipFit: "How the mark itself is laid when it carries `count` pips: `k` times its size, its middle
//    `dy` of its size lower. Whole and in its place (1, 0) but for the way `under`, which keeps the head of
//    its painted box and lifts its foot clear of the pips";
//   layStatusRow: "A mark that carries pips (Chill's stacks): the mark as its way lays it, then its pips
//    over it", "the row's middle over x and its foot at `foot`, each `size` long and high";
//   layStatusPicture lays a picture's middle and its two lengths by the fitted box (statusPictureBox) times
//    the size it is handed.
// THE PACK IS THE TEST'S OWN: one frame for a look, of a breadth and a height in pixels the test picks, and no
// frame of a pip, so the pips are laid by code. No file of the game's art is read.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { STATUS_MARK_LOOKS, layStatusRow, statusFrame, statusMarkParts, statusPictureBox, statusPipFit, statusPipMost, statusPipParts, statusRowPlaces, type StatusMarkLook, type StatusStacks } from '../../../src/world/marks/status';
import { drop, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** How many digits after the point two lengths in L are one: the sums of a laying, no more. */
const DIGITS = 9;
/** A share of a mark's size that is plainly more than none. */
const PLAIN = 0.01;
/** The test's own: where the row stands, and a mark's size in L (not 1, so a length times it is not that length by it). */
const AT = { x: 7, foot: -3 };
const SIZE = 2;
/** The frame of each look in the test's pack: its breadth and its height in pixels (narrower than high). */
const FRAME = { w: 40, h: 64 };
const SHOWN: readonly StatusMarkLook[] = STATUS_MARK_LOOKS;
const PIPPED = STATUS_MARK_LOOKS.filter((look) => statusPipMost(look) > 0);
/** Every count of pips a mark may carry, from one. */
const COUNTS = Array.from({ length: Math.max(0, ...PIPPED.map(statusPipMost)) }, (_, i) => i + 1);
/** The stacks handed: `count` for each look that carries pips. */
const stacksOf = (count: number): StatusStacks => Object.fromEntries(PIPPED.map((look) => [look, count]));
/** How a look of the row is laid with `count` stacks handed, in the way `under`: by statusPipFit where it carries pips, else whole. */
const fitOf = (look: StatusMarkLook, count: number): { k: number; dy: number } => (statusPipMost(look) > 0 ? statusPipFit(look, Math.min(count, statusPipMost(look)), 'under') : { k: 1, dy: 0 });

let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
/** Holds a pack of the test's own: the frame of every look, and none of a pip. */
function holdFrames(): void {
  const frames: Record<string, FrameInfo> = {};
  for (const look of STATUS_MARK_LOOKS) frames[statusFrame(look)] = { sheet: 0, x: 0, y: 0, w: FRAME.w, h: FRAME.h, wL: 1, hL: 1, ax: 0.5, ay: 0.5 };
  held = { pack: 'test-status-row-under', packer: 1, format: 'png', pxPerL: 64, sheets: [], parts: {}, frames, looks: [], sources: {}, originals: {}, memoryBytes: 0 };
  hold(held);
}
interface Laid { frame: string; x: number; y: number; sx: number; sy: number }
/** A sink that keeps the shapes and the pictures laid. */
function keeper(): { sink: WorldSink; parts: Part[]; pictures: Laid[] } {
  const { sink, parts } = recorder();
  const pictures: Laid[] = [];
  return { sink: { ...sink, add: sink.add, picture(frame, x, y, sx, sy) { pictures.push({ frame, x, y, sx, sy }); } }, parts, pictures };
}

describe('the row of status marks, the pips\' way `under`: where and how large the mark that carries pips is laid', () => {
  it('the way makes that mark smaller and sets its middle off its place, for every count', () => {
    for (const look of PIPPED) for (const count of COUNTS.filter((c) => c <= statusPipMost(look))) {
      const fit = statusPipFit(look, count, 'under');
      expect(1 - fit.k, `${look}, ${count}`).toBeGreaterThan(PLAIN);
      expect(Math.abs(fit.dy), `${look}, ${count}`).toBeGreaterThan(PLAIN);
    }
  });

  it.each(COUNTS)('by code, %i: every mark is laid by its fit about its place, its pips after it', (count) => {
    const now = recorder();
    layStatusRow(now.sink, SHOWN, AT.x, AT.foot, SIZE, 1, false, stacksOf(count), 'under');
    const places = statusRowPlaces(SHOWN, AT.x, SIZE);
    const pipsOf = (look: StatusMarkLook): number => statusPipParts(look, count, 'under').length;
    expect(now.parts.length).toBe(places.reduce((sum, { look }) => sum + statusMarkParts(look).length + pipsOf(look), 0));
    const cy = AT.foot - SIZE / 2;
    let at = 0;
    for (const { look } of places) {
      const fit = fitOf(look, count);
      for (const p of statusMarkParts(look)) {
        const laid = now.parts[at++]!;
        expect(laid.sy, `${look}, how high`).toBeCloseTo(p.sy * SIZE * fit.k, DIGITS);
        expect(laid.y, `${look}, how low`).toBeCloseTo(cy + fit.dy * SIZE + p.y * SIZE * fit.k, DIGITS);
      }
      at += pipsOf(look);
    }
  });

  it.each(COUNTS)('from the pictures, %i: every picture is laid by its fit about its place', (count) => {
    holdFrames();
    const k = keeper();
    layStatusRow(k.sink, SHOWN, AT.x, AT.foot, SIZE, 1, true, stacksOf(count), 'under');
    const cy = AT.foot - SIZE / 2;
    for (const { look } of statusRowPlaces(SHOWN, AT.x, SIZE, true)) {
      const fit = fitOf(look, count);
      const box = statusPictureBox(look, FRAME.w, FRAME.h);
      const laid = k.pictures.filter((p) => p.frame === statusFrame(look));
      expect(laid.map((p) => p.sy), `${look}, how high`).toEqual([expect.closeTo((box.y1 - box.y0) * SIZE * fit.k, DIGITS)]);
      expect(laid.map((p) => p.y), `${look}, how low`).toEqual([expect.closeTo(cy + fit.dy * SIZE + ((box.y0 + box.y1) / 2) * SIZE * fit.k, DIGITS)]);
    }
  });

  it('no stack handed, a stack of none, or a stack of a mark that carries no pip: the row is the row of no way, part for part', () => {
    const was = recorder();
    layStatusRow(was.sink, SHOWN, AT.x, AT.foot, SIZE);
    const bare = STATUS_MARK_LOOKS.filter((look) => statusPipMost(look) === 0);
    for (const stacks of [{}, stacksOf(0), Object.fromEntries(bare.map((look) => [look, 2]))] as StatusStacks[]) {
      const now = recorder();
      layStatusRow(now.sink, SHOWN, AT.x, AT.foot, SIZE, 1, false, stacks, 'under');
      expect(now.parts, JSON.stringify(stacks)).toEqual(was.parts);
    }
  });
});
