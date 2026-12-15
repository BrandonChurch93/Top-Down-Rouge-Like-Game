// THE MOST BOXES OF THE DOOR: WHERE THE WALK OF paint.ts, edgesOf, ENDS (the keeper's row O2699).
//
// THE HOLE: in the sweep of paint.ts (ride B, Dec 12, 2026) ten changed copies of the walk (l.1621 to l.1626)
// stood the quick tests and were not ridden against the slow files that hold it. Ridden now against
// edge-fade.test.ts, six are caught; three never leave the walk and could not be ridden there; ONE stood:
// `i > EDGE_FADE.mostBoxes` written `>=` (n 2603). No test said on which side of the bound the most itself lies.
// THE LAW, by the painter's own head (paint.ts l.1596 to l.1609) and numbers.ts (`mostBoxes`: "the most boxes
// read of the sink's list ... for one mark"):
//   - a door of EXACTLY the most boxes, then null: every box is read and the lines are laid;
//   - a door of ONE MORE: "the walk ends past EDGE_FADE.mostBoxes and NOTHING is laid";
//   - a door that never says null: the same, and it is asked the most and one more times, no more.
// The door here says what it is asked: a number out of its turn, or one past the bound, is a throw. So a walk
// that would never end is a red test and not a ride without end.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { cardOf } from '../../../src/world/marks/index';
import { ACCENT_TICKS, EDGE_FADE } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own, no number of the game: the length of a point in L; the tick the strike went live and a
// moment well after it; a ring and its place; how far from the ring the boxes that touch nothing begin (L),
// their step and their size.
const POINT_L = 1 / 80;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const AT = { x: 10.3, y: 8.1 } as const;
const MARK = item('hazard', { look: 'ring.Heavy', ...AT, size: 1.5, size2: 0.6, form: 'live', t: 1, liveAt: LIVE_AT });
const FAR = { from: 40, step: 0.5, half: 0.15, high: 0.2 } as const;

type Sink = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** The parts of the edges' listing of the ring on a sink with these words more. */
function edges(more: Partial<WorldSink>): Part[] {
  const got = recorder(POINT_L, LATER);
  const sink = got.sink as Sink;
  sink.flashing = 'on';
  Object.assign(sink, more);
  hazard({ ...MARK, line: true, edges: true } as WorldItem, sink);
  return got.parts;
}

/** A body's box on the ring's rim: it cuts the lines. */
function onRim(): LaidBox {
  const card = cardOf(MARK);
  return { x0: card.x + card.r * 0.8 - 0.45, y0: card.y + 0.1 - 0.6, x1: card.x + card.r * 0.8 + 0.45, y1: card.y + 0.1 + 0.6 };
}

/** The box of the number `i` far to the ring's right: it reaches no line. */
const far = (i: number): LaidBox => {
  const x = AT.x + FAR.from + i * FAR.step;
  return { x0: x - FAR.half, y0: AT.y - FAR.high, x1: x + FAR.half, y1: AT.y + FAR.high };
};

/**
 * A door of `count` boxes, the first on the rim and the rest far off, then null. It throws where it is asked
 * a number out of its turn, or a number past the bound: the walk asks 0, 1, 2 ... and never past the most.
 */
function door(count: number): { sink: Partial<WorldSink>; asked: () => number } {
  let next = 0;
  const first = onRim();
  const coverBox = (i: number): LaidBox | null => {
    if (i !== next) throw new Error(`the door is asked ${i} where ${next} is next`);
    if (i > EDGE_FADE.mostBoxes) throw new Error(`the door is asked ${i}, past the most (${EDGE_FADE.mostBoxes})`);
    next += 1;
    if (i >= count) return null;
    return i === 0 ? first : far(i);
  };
  return { sink: { riderBox: () => null, coverBox } as Partial<WorldSink>, asked: () => next };
}

describe('the most boxes of the door (numbers.ts, EDGE_FADE.mostBoxes; paint.ts, edgesOf)', () => {
  it('a door of exactly the most boxes, then null: each is read, and the lines are laid as with the one box that lies on them', () => {
    const whole = edges(door(0).sink);
    const one = edges(door(1).sink);
    // The fixture's own guard: the lines are there, and the box on the rim cuts them.
    expect(whole.length).toBeGreaterThan(0);
    expect(one.length).toBeGreaterThan(0);
    expect(one).not.toEqual(whole);
    const most = door(EDGE_FADE.mostBoxes);
    expect(edges(most.sink)).toEqual(one);
    // Every box, and the null after the last.
    expect(most.asked()).toBe(EDGE_FADE.mostBoxes + 1);
  });

  it('a door of one more than the most, then null: NOTHING is laid, and the door is not asked for its null', () => {
    const more = door(EDGE_FADE.mostBoxes + 1);
    expect(edges(more.sink)).toEqual([]);
    expect(more.asked()).toBe(EDGE_FADE.mostBoxes + 1);
  });

  it('a door that never says null: asked the most and one more times, each number once, and NOTHING is laid', () => {
    const never = door(Infinity);
    expect(edges(never.sink)).toEqual([]);
    expect(never.asked()).toBe(EDGE_FADE.mostBoxes + 1);
  });
});
