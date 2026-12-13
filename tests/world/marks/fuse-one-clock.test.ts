// THE FUSE MARKS WHERE ONLY THE ITEM OR ONLY THE SINK SAYS NO CLOCK (MARKS, Dec 12, 2026; the keeper's rows
// O2686, O2699: the changed copies of src/world/marks/paint.ts, fusesOf, that stood every test reaching them).
// The file's own words (paint.ts, fusesOf): "How many are left is counted back from the tick the mark goes
// live on (PICK 41); with no clock, the tell's own share parted evenly among them. Never a throw."
// tests/world/marks/fuse.test.ts asks it of an item AND a sink that both say no clock; HERE of each alone:
// an item that names no tick on a sink that says its own, an item that names its tick on a sink that says
// none, and a tick that is no number. Each is a law of sameness with the marks the clock lays for the same
// time left; no picture is read and no look is judged (the GUARD). The count of the marks, the time of each
// and the ring's radius are the data's by name (as fuse.test.ts reads them); the place and ticks the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { kitCardNumber, kitNumber, settingNumber } from '../../../src/data/index';
import { FUSE } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, the item's place, the tick it goes live on, a tick of a sink that is no tick of the item's, the shares asked.
const POINT_L = 1 / 80;
const AT = { x: -2.3, y: 1.9 };
const LIVE_AT = 400;
const SOME_TICK = 123;
// Each share is a whole number of eighths, so that the time left is the same number by the clock and by the share to the last digit.
const SHARES = [0, 0.25, 0.5, 0.875];

// The card's, by the names the role reads them by (as tests/world/marks/fuse.test.ts).
const COUNT = kitNumber(FUSE.card, 'Tell', 'count');
const R = kitCardNumber(FUSE.card, 'Tell', 'radius_L');
const EACH = Math.max(1, Math.round(kitCardNumber(FUSE.card, 'Tell', 'time_s') * settingNumber('sim_step_hz')));

const barrel = (more: Partial<WorldItem> = {}): WorldItem => item('hazard', { look: 'circle.Heavy', form: 'tell', ...AT, size: R, t: 0.5, liveAt: LIVE_AT, mark: FUSE.word, ...more });
/** A sink that says the tick `now`; with none, a sink that says no tick. */
function sinkOf(now?: number): { sink: WorldSink; parts: Part[] } {
  const got = recorder(POINT_L, now ?? 0);
  if (now !== undefined) return got;
  const { now: _now, ...sink } = got.sink;
  return { sink, parts: got.parts };
}
/** The fuse marks alone: the parts of the marked item that the same item with no word does not lay on a sink of the same kind. */
function marks(it0: WorldItem, now?: number): Part[] {
  const fused = sinkOf(now);
  hazard(it0, fused.sink);
  const plain = sinkOf(now);
  hazard({ ...it0, mark: undefined }, plain.sink);
  const seen = new Set(plain.parts.map((p) => JSON.stringify(p)));
  return fused.parts.filter((p) => !seen.has(JSON.stringify(p)));
}
/** The marks the clock lays at the share `t` of the tell, with the same share of the marks' time left. */
const byClock = (t: number): Part[] => marks(barrel({ t }), LIVE_AT - COUNT * (1 - t) * EACH);

describe('the fuse marks where only the item or only the sink says no clock', () => {
  it('the test\'s own: the clock lays marks, and another picture at every share asked', () => {
    const seen = new Set<string>();
    for (const t of SHARES) {
      const got = byClock(t);
      expect(got.length, `at the share ${t}`).toBeGreaterThan(0);
      seen.add(JSON.stringify(got));
    }
    expect(seen.size).toBe(SHARES.length);
  });

  it('an item that names no tick, on a sink that says its own: the tell\'s own share among the marks', () => {
    for (const t of SHARES) expect(marks(barrel({ t, liveAt: undefined }), SOME_TICK), `at the share ${t}`).toEqual(byClock(t));
  });

  it('an item that names its tick, on a sink that says none: the tell\'s own share among the marks', () => {
    for (const t of SHARES) expect(marks(barrel({ t })), `at the share ${t}`).toEqual(byClock(t));
  });

  it('a tick that is no number is no clock: the tell\'s own share among the marks, and no throw', () => {
    for (const no of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      for (const t of SHARES) expect(marks(barrel({ t, liveAt: no }), SOME_TICK), `a tick of ${no} at the share ${t}`).toEqual(byClock(t));
    }
  });
});
