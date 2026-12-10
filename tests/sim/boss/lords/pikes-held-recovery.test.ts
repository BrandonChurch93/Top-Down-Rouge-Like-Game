// THE PIKE ROWS OF A LORD HELD IN HIS RECOVERY, ON THE REAL LOOP (the lords' own NOT DONE of LORD 50, "STATED,
// not measured: a second way in, a lord held in recovery"; the lead's row of Dec 6, 2026, 12:21 AM MT).
//
// game-plan/ENEMIES-lords.md l.88, l.89 (V3 Pike Wall): "Upright pikes block but do not hurt"; "the pikes sink
// before the next tell": the rows stand to the recovery's end (vane.ts). l.40 (LR67, LR80): a Freeze "can hold
// locomotion, rest or recovery": the frame lengthens a held recovery by the ticks it is held (frame.ts,
// frozen). The rows are laid with the field as barriers with an `until` (frame.ts, standProp), and the field
// takes a barrier off at its `until` by itself, told 'spent' (src/sim/field/barriers.ts).
//
// So a recovery that is held must hold its rows with it. One clause, one test:
//   1. THE ROWS STAND THROUGH A HELD RECOVERY: on every tick he is in the Pike Wall's recovery the field
//      holds both rows, and every prop of his list that names a barrier names one the field holds;
//   2. THEIR END IS HIS: told 'lowered' with the word 'pikes', once a row, on the tick his recovery ends and
//      never 'spent'; that tick is later than the `until` the rows were raised with by the ticks he was held;
//   3. ONE END, TWICE SAID: on every tick of it the end his own prop names (the picture's) is the end the
//      field holds for its barrier, and both are the end of his recovery.
//
// The fight is Vane's of LA1.10 on the real loop (union-ride.ts, lordRide), struck to Phase II; the card is
// its first V3 Pike Wall. The hold is laid as the weapons lay it, on the body's stunUntil, on the first tick
// of the recovery, for as many ticks as the recovery was to last: a relation, no number of the game.
//
// RED FIRST, MEASURED on b4f3b956 (Dec 6, 2026, between my clock reads of 12:23 and 12:25 AM MT), tests 1
// and 2: the recovery began at tick 397 with the rows' until 455; held 58 ticks he left it at tick 513; the field took both rows off 'spent' on 455,
// and 58 ticks of his recovery stood without them while his own list still held the two props. The cure is
// the frame's (frame.ts, holdProps). Test 3 holds the cure whole: red with the half of it that moves the
// field's tick and not his own prop's.
import { describe, expect, it, vi } from 'vitest';
import type { Barrier, SimEvent } from '../../../../src/sim/contract/index';
import { VANE_LAND } from '../../../../src/sim/boss/lords/vane';
import { lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'V3';
const WORD = 'pikes';
type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;

const rows = (r: LordRide): Barrier[] => r.state.field.barriers ?? [];
const ended = (r: LordRide): Ended[] => r.events.filter((e): e is Ended => e.type === 'barrierEnded');

interface Held {
  r: LordRide;
  stood: Barrier[];
  /** The tick the recovery began, the tick it was to end, and the ticks of the hold laid on him. */
  began: number;
  plain: number;
  hold: number;
  /** The ticks of his recovery, those on which the field held fewer rows than two, and the first such. */
  ticks: number;
  bare: number;
  firstBare: number;
  /** The ticks on which a prop of his list named a barrier the field did not hold. */
  orphans: number;
  /** The ticks on which a prop's `until`, its barrier's and his recovery's were not one tick. */
  apart: number;
  /** The tick on which he was first out of the recovery. */
  out: number;
}

/** Vane held on the first tick of the recovery of his first Pike Wall, ridden to the recovery's end. */
function held(): Held {
  const r = lordRide(VANE_LAND, 1);
  r.strike();
  r.until(() => r.own().phase === 2 && r.own().card === CARD && r.own().step === 'recovery', 'the recovery of the first Pike Wall');
  const stood = rows(r).map((b) => ({ ...b }));
  expect(stood).toHaveLength(2);
  for (const b of stood) expect(b).toMatchObject({ owner: 'boss', what: WORD });
  const began = r.state.clock.tick;
  const plain = r.own().until;
  const hold = plain - began;
  expect(hold).toBeGreaterThan(0);
  expect(stood.map((b) => b.until)).toEqual([plain, plain]);
  // The tick read is the one just stepped: the first tick a hold can hold is the next, so a hold that ends
  // `hold` ticks after that one holds him `hold` ticks (the frame holds while the tick is before stunUntil).
  r.body().stunUntil = began + 1 + hold;
  const out: Held = { r, stood, began, plain, hold, ticks: 0, bare: 0, firstBare: -1, orphans: 0, apart: 0, out: -1 };
  r.until(() => {
    if (r.own().step !== 'recovery' || r.own().card !== CARD) return true;
    out.ticks += 1;
    const ids = rows(r).map((b) => b.id);
    if (stood.some((b) => !ids.includes(b.id))) { out.bare += 1; if (out.firstBare < 0) out.firstBare = r.state.clock.tick; }
    if (r.own().props.some((p) => p.barrier !== undefined && !ids.includes(p.barrier))) out.orphans += 1;
    const end = r.own().until;
    if (r.own().props.some((p) => p.until !== end) || rows(r).some((b) => b.until !== end)) out.apart += 1;
    return false;
  }, 'the end of the held recovery');
  out.out = r.state.clock.tick;
  return out;
}

const said = (n: number, h: Held): void => {
  const told = ended(h.r);
  console.log(`PIKES HELD ${n}: the recovery began at tick ${h.began}, to end at ${h.plain} (the rows' until); held ${h.hold} ticks; he left it at tick ${h.out}, ${h.ticks} ticks in it; ticks of it without both rows ${h.bare}${h.firstBare < 0 ? '' : `, the first ${h.firstBare}`}; ticks with a prop of his whose barrier the field does not hold ${h.orphans}; ticks with the three ends apart ${h.apart}; told ${told.map((e) => `'${e.how}' on ${e.tick}`).join(', ') || 'nothing'}`);
};

describe('the pike rows of a lord held in his recovery stand with it, on the real loop (ENEMIES-lords.md l.40, l.88, l.89)', () => {
  it('1. the rows stand through a held recovery: the field holds both on every tick of it, and no prop of his names a barrier the field does not hold', () => {
    const h = held();
    said(1, h);
    // The hold did lengthen the recovery: the test's own teeth.
    expect(h.out).toBeGreaterThan(h.plain);
    expect({ bare: h.bare, orphans: h.orphans }).toEqual({ bare: 0, orphans: 0 });
  });

  it('2. their end is his: told lowered with the word, once a row, on the tick his recovery ends, later than the until they were raised with by the ticks he was held; never spent', () => {
    const h = held();
    said(2, h);
    const told = ended(h.r);
    expect(told.map((e) => e.id).sort()).toEqual(h.stood.map((b) => b.id).sort());
    for (const e of told) expect(e).toMatchObject({ how: 'lowered', what: WORD });
    expect(told.map((e) => e.tick)).toEqual([h.out, h.out]);
    expect(h.out).toBe(h.plain + h.hold);
  });

  it('3. one end, twice said: on every tick of the held recovery the end his prop names, the end the field holds for its barrier and the end of his recovery are one tick', () => {
    const h = held();
    said(3, h);
    expect(h.ticks).toBe(h.plain - h.began + h.hold);
    expect(h.apart).toBe(0);
  });
});
