// T49, THE BARRIER'S WORDS ON THE REAL FIELD (src/sim/contract/types.ts, Barrier.what, Barrier.from,
// BARRIER_WHATS, BARRIER_ENDS; modules.ts, FieldModule.raise and lower; events.ts, barrierEnded; state.ts,
// barrierEnd and barrierStrays; the contract builder's mails of Dec 5, 2026, 11:13 and 11:28 AM MT: "the
// field sends it at both of its endings"). The contract's own test (tests/sim/contract/barrier-words.test.ts)
// holds the words on the stub field; this file holds them on the field itself (src/sim/field/barriers.ts,
// src/sim/field/index.ts). No expected number is typed: the sizes are settings and sums of them, the ticks
// are counted from the clock as it stands, the words are read from the contract's lists.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { BARRIER_ENDS, BARRIER_WHATS, barrierEnd, barrierStrays, solidsOf } from '../../../src/sim/contract/index';
import type { Barrier, BarrierAsk, BarrierLowerHow, SimEvent, SolidShape, Vec } from '../../../src/sim/contract/index';
import { barriersStep, lowerBarrier } from '../../../src/sim/field/barriers';
import { field } from '../../../src/sim/field/index';
import { freePlace } from '../../../src/sim/field/solids';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** A reach wide of every size of this file. */
const WIDE = (R + BODY) * TWO * TWO;
/** A length of time of the plan, for a barrier's `until`: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');

/** A place of the open field with no solid of the level within WIDE of it. */
function clearPlace(f: FieldFixture): Vec {
  return freePlace(f.state, f.ctx, { x: f.state.view.w, y: 0 }, WIDE);
}
const circle = (at: Vec): SolidShape => ({ kind: 'circle', x: at.x, y: at.y, r: R });
/** A ridge: a capsule along x, twice as long as it is wide. */
const ridge = (at: Vec): SolidShape => ({ kind: 'capsule', x: at.x, y: at.y, hx: R * TWO, hy: 0, r: R });
const ask = (f: FieldFixture, shape: SolidShape, over: Partial<BarrierAsk> = {}): BarrierAsk => ({ shape, until: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), owner: 'boss', ...over });
const live = (f: FieldFixture): Barrier[] => f.state.field.barriers ?? [];
const standing = (f: FieldFixture, id: number): Barrier => live(f).find((b) => b.id === id)!;
type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;
const ends = (f: FieldFixture): Ended[] => f.ctx.events.filter((e): e is Ended => e.type === 'barrierEnded');
/** The words an owner may say at a lowering: every way of ending but the field's own. */
const SPENT: (typeof BARRIER_ENDS)[number] = 'spent';
const OWNERS = BARRIER_ENDS.filter((how): how is BarrierLowerHow => how !== SPENT);
const LOWERED: BarrierLowerHow = 'lowered';
const PHASES = ['live', 'settling'] as const;
const never = Number.MAX_SAFE_INTEGER;

/** Step 15 of the next tick. */
function step15(f: FieldFixture): void {
  f.state.clock.tick += 1;
  field.cleanUp(f.state, f.ctx);
}

describe('T49, Barrier.from on the real field: the tick of the raise', () => {
  it('a raise writes the tick it was made in, and the tick never moves while the barrier stands', () => {
    const f = fieldFixture();
    f.state.clock.tick += f.ctx.ticks(A_WHILE_S);
    const raised = f.state.clock.tick;
    const said = ask(f, circle(clearPlace(f)));
    const id = field.raise(f.state, f.ctx, said);
    expect(standing(f, id).from).toBe(raised);
    while (f.state.clock.tick < said.until - 1) {
      step15(f);
      expect(standing(f, id).from).toBe(raised);
      expect(barrierStrays(standing(f, id), f.state.clock.tick)).toBe(false);
    }
    expect(f.state.clock.tick).toBeGreaterThan(raised);
  });

  it('a barrier whose until is already the tick of its raise says that tick too, and strays by nothing', () => {
    const f = fieldFixture();
    const id = field.raise(f.state, f.ctx, ask(f, circle(clearPlace(f)), { until: f.state.clock.tick }));
    expect(standing(f, id).from).toBe(f.state.clock.tick);
    expect(barrierStrays(standing(f, id), f.state.clock.tick)).toBe(false);
  });
});

describe('T49, Barrier.what on the real field: the maker\'s word', () => {
  it('an ask that says no word lays a barrier with no key of it', () => {
    const f = fieldFixture();
    const id = field.raise(f.state, f.ctx, ask(f, ridge(clearPlace(f))));
    expect('what' in standing(f, id)).toBe(false);
  });

  it('the field copies the maker\'s word, each word of the list, onto the barrier it lays', () => {
    expect(BARRIER_WHATS.length).toBeGreaterThan(0);
    for (const what of BARRIER_WHATS) {
      const f = fieldFixture();
      const id = field.raise(f.state, f.ctx, ask(f, ridge(clearPlace(f)), { what }));
      expect(standing(f, id).what, what).toBe(what);
    }
  });
});

describe('T49, barrierEnded on the real field: the end\'s own word, at both of its endings', () => {
  it('a barrier that stands tells nothing; taken off at its until it is told once as spent, in that tick, whatever the run\'s phase', () => {
    for (const phase of PHASES) {
      const f = fieldFixture();
      const [what] = BARRIER_WHATS;
      const said = ask(f, ridge(clearPlace(f)), { what });
      const id = field.raise(f.state, f.ctx, said);
      f.state.run.phase = phase;
      if (phase === 'settling') f.state.run.settleUntil = never;
      while (f.state.clock.tick < said.until - 1) step15(f);
      expect(ends(f), phase).toEqual([]);
      expect(live(f).map((b) => b.id)).toEqual([id]);
      step15(f);
      expect(f.state.clock.tick).toBe(said.until);
      expect(live(f)).toEqual([]);
      expect(ends(f), phase).toEqual([{ type: 'barrierEnded', id, how: SPENT, pos: { x: said.shape.x, y: said.shape.y }, what, tick: said.until }]);
      step15(f);
      expect(ends(f), phase).toHaveLength(1);
    }
  });

  it('the event is the contract\'s own making of the barrier as it stood, and a barrier with no word is told with no key of it', () => {
    const f = fieldFixture();
    const said = ask(f, circle(clearPlace(f)), { until: f.state.clock.tick + 1 });
    const id = field.raise(f.state, f.ctx, said);
    const stood = { ...standing(f, id), shape: { ...standing(f, id).shape } };
    step15(f);
    expect(ends(f)).toEqual([{ ...barrierEnd(stood, SPENT), tick: f.state.clock.tick }]);
    expect('what' in ends(f)[0]!).toBe(false);
  });

  it('barriers that end in one tick are each told once, in the list\'s order, and one that stands beside them is not', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const until = f.state.clock.tick + 1;
    const a = field.raise(f.state, f.ctx, ask(f, circle(at), { until }));
    const stays = field.raise(f.state, f.ctx, ask(f, circle({ x: at.x, y: at.y + WIDE * TWO })));
    const b = field.raise(f.state, f.ctx, ask(f, circle({ x: at.x, y: at.y - WIDE * TWO }), { until }));
    const order = live(f).map((x) => x.id).filter((x) => x !== stays);
    expect([...order].sort()).toEqual([a, b].sort());
    step15(f);
    expect(ends(f).map((e) => e.id)).toEqual(order);
    expect(ends(f).every((e) => e.how === SPENT)).toBe(true);
    expect(live(f).map((x) => x.id)).toEqual([stays]);
  });

  it('lowered before its until it is told once as lowered, in the tick of the lowering; a second lowering tells nothing, and its until tells nothing more', () => {
    const f = fieldFixture();
    const said = ask(f, ridge(clearPlace(f)));
    const id = field.raise(f.state, f.ctx, said);
    f.state.clock.tick += 1;
    const at = f.state.clock.tick;
    expect(field.lower(f.state, f.ctx, id)).toBe(true);
    expect(ends(f)).toEqual([{ type: 'barrierEnded', id, how: LOWERED, pos: { x: said.shape.x, y: said.shape.y }, tick: at }]);
    expect(field.lower(f.state, f.ctx, id)).toBe(false);
    while (f.state.clock.tick < said.until) step15(f);
    expect(ends(f)).toHaveLength(1);
  });

  it('lowered with its owner\'s word it is told once by that word, each word an owner may say', () => {
    expect(OWNERS.length).toBeGreaterThan(1);
    for (const how of OWNERS) {
      const f = fieldFixture();
      const [what] = BARRIER_WHATS;
      const said = ask(f, circle(clearPlace(f)), { what });
      const id = field.raise(f.state, f.ctx, said);
      expect(field.lower(f.state, f.ctx, id, how)).toBe(true);
      expect(ends(f), how).toEqual([{ type: 'barrierEnded', id, how, pos: { x: said.shape.x, y: said.shape.y }, what, tick: f.state.clock.tick }]);
    }
  });

  it('a lowering that finds none tells nothing: an id never laid, and a solid of the level', () => {
    const f = fieldFixture();
    const id = field.raise(f.state, f.ctx, ask(f, circle(clearPlace(f))));
    expect(field.lower(f.state, f.ctx, id - 1)).toBe(false);
    const levelSolid = solidsOf(f.state).find((s) => s.class !== 'barrier');
    if (levelSolid) expect(field.lower(f.state, f.ctx, levelSolid.id)).toBe(false);
    expect(ends(f)).toEqual([]);
    expect(live(f).map((b) => b.id)).toEqual([id]);
  });

  it('in the tick of the event the barrier it names stands no longer, at either ending', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const spent = field.raise(f.state, f.ctx, ask(f, circle(at), { until: f.state.clock.tick + 1 }));
    const lowered = field.raise(f.state, f.ctx, ask(f, circle({ x: at.x, y: at.y + WIDE * TWO })));
    expect(field.lower(f.state, f.ctx, lowered)).toBe(true);
    step15(f);
    expect(ends(f).map((e) => e.id).sort()).toEqual([spent, lowered].sort());
    for (const e of ends(f)) expect(live(f).some((b) => b.id === e.id)).toBe(false);
  });

  it('the taking off alone and the step alone, the doors of barriers.ts that hold no word, tell nothing', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const a = field.raise(f.state, f.ctx, ask(f, circle(at)));
    field.raise(f.state, f.ctx, ask(f, circle({ x: at.x, y: at.y + WIDE * TWO }), { until: f.state.clock.tick + 1 }));
    expect(lowerBarrier(f.state, a)).toBe(true);
    f.state.clock.tick += 1;
    barriersStep(f.state, f.ctx);
    expect(live(f)).toEqual([]);
    expect(ends(f)).toEqual([]);
  });
});
