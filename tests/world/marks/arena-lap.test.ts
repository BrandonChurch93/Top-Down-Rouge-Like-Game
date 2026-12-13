// WHAT THE BAND OF A BOSS'S RING HANDS THE CUT AT AN OPEN GATE (the keeper's row O3509).
//
// THE HOLE: paint.ts, arena, cuts its band between the jambs of an unbarred gate through hole.ts, cutSink, and
// hands it four numbers of its own: the round cut's hair (the pale line's breadth by STRIP.rimOff), the lap of
// two straight pieces (so much of a pixel: STRIP.lap) and THE MOST a corner of a thin piece may move
// (STRIP.lapMost laps: "half a device pixel", numbers.ts). In the slow pass over paint.ts (ride B, Dec 12,
// 2026) the changed copy n 3717, `lap / STRIP.lapMost` in the place of `lap * STRIP.lapMost` (l.2242), STOOD:
// every test of the band lays it through a recorder that names NO pixel (raster.ts), so the lap is 0 and the
// most lap is 0 in all of them, multiplied or divided.
//
// WHY NO PICTURE IS READ HERE (MEASURED Dec 12, 2026, three exploring rides of arena-gates.test.ts with a
// probe, taken out again): where the band's paint ends at a jamb moves with a pixel by 0.47 to 6.41 laps
// against no pixel, and by 0.49 to 23.83 laps of the difference between two pixels; the cut's pieces are not
// the same pieces in the two (113 against 102 parts; 111 against 105), and the round cut's hair is some ten
// laps broad. No bound on the picture tells four laps from a quarter of one.
// PICK, the law asked is of the numbers handed and of no picture (numbers.ts l.346, PICK 28: "no line of the
// plan"; `lapMost`, "half a device pixel"): the test stands in the place of hole.ts's cutSink (the real one,
// called through: nothing of the picture is changed) and reads what the band asks of it. To undo: take the
// vi.mock out and read the band's paint at a jamb, once a measure of it tells one lap from another.
//   - with an unbarred gate, on a sink that names a pixel: ONE cut is asked, of the band's own sink, with the
//     hair `pale * STRIP.rimOff`, the lap `pixelL * STRIP.lap` and the most lap `lap * STRIP.lapMost`, and no
//     bar;
//   - where no pixel is named, or one that is none: the lap is 0 and the most lap is 0;
//   - with no unbarred gate no cut is asked, and the band is laid on the sink itself.
// NOT ASKED: what the cut does with them (hole.test.ts, `lapped`); the picture at a jamb (arena-gates.test.ts).
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { cutSink } from '../../../src/world/marks/hole';
import { paintNumbers } from '../../../src/world/marks/index';
import { STRIP } from '../../../src/world/marks/numbers';
import { arena, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The real cut, called through and listened to.
vi.mock('../../../src/world/marks/hole', async (original) => {
  const real = await original<typeof import('../../../src/world/marks/hole')>();
  return { ...real, cutSink: vi.fn(real.cutSink) };
});
const asked = vi.mocked(cutSink);
beforeEach(() => { asked.mockClear(); });

/** The test's own: a ring, the lengths of a point and of a pixel in L. LOCKED alone is the game's: the bit `set` of src/contracts/world.ts (128, "an arena ring that is locked"). */
const RING = { x: 0.7, y: -0.4, r: 6 };
const LOCKED = 128;
const POINTS = [0, 1 / 80];
const PIXELS = [1 / 320, 1 / 160, 1 / 40];
const OPEN = [{ dir: 0.7, open: true }];
const STATES: Partial<WorldItem>[] = [{ form: 'warning', flags: 0, t: 0 }, { form: 'fight', flags: LOCKED, t: 0.5 }, { form: 'fight', flags: LOCKED, t: 1 }, { form: 'dead', flags: LOCKED, t: 0.3 }];

/** The band laid on a recorder, the gates laid on the item by hand; a pixel named on the sink where one is handed. */
function band(gates: unknown, pointL: number, pixel: { pixelL?: number } = {}, more: Partial<WorldItem> = STATES[2]!): { sink: WorldSink; parts: Part[] } {
  const got = recorder(pointL, 0);
  const sink: WorldSink = { ...got.sink, ...pixel } as WorldSink;
  const it2 = item('arena', { x: RING.x, y: RING.y, size: RING.r, ...more });
  arena((gates === undefined ? it2 : { ...it2, gates }) as WorldItem, sink);
  return { sink, parts: got.parts };
}

describe('what the band of a boss\'s ring hands the cut at an unbarred gate (paint.ts, arena; hole.ts, cutSink)', () => {
  it('on a sink that names a pixel: one cut, of the band\'s own sink, with the round cut\'s hair, the lap of that pixel and the most lap, STRIP.lapMost laps; no bar', () => {
    expect(STRIP.lap).toBeGreaterThan(0);
    expect(STRIP.lapMost).toBeGreaterThan(1);
    for (const pointL of POINTS) for (const pixelL of PIXELS) for (const more of STATES) {
      asked.mockClear();
      const got = band(OPEN, pointL, { pixelL }, more);
      expect(got.parts.length).toBeGreaterThan(0);
      expect(asked).toHaveBeenCalledTimes(1);
      const call = asked.mock.calls[0]!;
      expect(call.length).toBe(5);
      expect(call[0]).toBe(got.sink);
      expect(call[2]).toBe(widths(paintNumbers(), pointL, false, pixelL).pale * STRIP.rimOff);
      expect(call[2]).toBeGreaterThan(0);
      expect(call[3]).toBe(pixelL * STRIP.lap);
      expect(call[4]).toBe(pixelL * STRIP.lap * STRIP.lapMost);
      // The most lap is more than the lap: a corner may move further than a side, never less.
      expect(call[4]!).toBeGreaterThan(call[3]!);
    }
  });

  it('where no pixel is named, or one that is none, the lap is 0 and the most lap is 0', () => {
    for (const pixel of [{}, { pixelL: 0 }, { pixelL: -1 / 160 }, { pixelL: NaN }]) {
      asked.mockClear();
      band(OPEN, POINTS[1]!, pixel);
      expect(asked).toHaveBeenCalledTimes(1);
      const call = asked.mock.calls[0]!;
      expect(call[3]).toBe(0);
      expect(call[4]).toBe(0);
      expect(call[2]).toBe(widths(paintNumbers(), POINTS[1]!, false).pale * STRIP.rimOff);
    }
  });

  it('with no unbarred gate no cut is asked: the band is laid on the sink itself, part for part as with no gates', () => {
    const whole = band(undefined, POINTS[1]!, { pixelL: PIXELS[1]! }).parts;
    expect(whole.length).toBeGreaterThan(0);
    expect(asked).toHaveBeenCalledTimes(0);
    for (const gates of [[], [{ dir: 0.7, open: false }], [{ dir: 0.7 }], 'none']) {
      expect(band(gates, POINTS[1]!, { pixelL: PIXELS[1]! }).parts).toEqual(whole);
      expect(asked).toHaveBeenCalledTimes(0);
    }
    // The control of the test's own gate: the same ring with it open is cut (fewer or other parts) and asks.
    expect(band(OPEN, POINTS[1]!, { pixelL: PIXELS[1]! }).parts).not.toEqual(whole);
    expect(asked).toHaveBeenCalledTimes(1);
  });
});
