// The rule of a swept fan as a function (T52; the contract's sentences at DANGER_MARK_KINDS of
// src/sim/contract/types.ts and at WorldItem.part of src/contracts/world.ts): the mark's shape is the WHOLE
// fan, and on a live tick the shape that hurts is a part of that fan, a sector from the same point between
// the same two edges, so that the scene can copy its `dir` and `halfAngle` into WorldItem.part. sweepStrays
// names what a hazard breaks of it; the bed asks it of every hazard of every ride (bed.ts, stateFaults).
// No number is typed: the fan is a body long and a quarter turn wide, the strike's length is the fixture's
// ticks of a body's radius read as seconds, and the two turns are the two signs.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_MARK_KINDS, addHazard, makeFixture, sweepStrays, sweepTurnOf, sweepWordOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardMarkKind, State } from '../../../src/sim/contract/index';
import { PI, TAU } from '../../../src/core/math';
import { readLimit } from '../integration/limits';

readLimit();

/** His body's radius: the reach of this file's fan. */
const BODY = settingNumber('rider_body_radius_L');
/** The two ways a blade crosses: with the state's growing angle and against it. */
const TURNS = [1, -1] as const;
/** The whole angle of this file's fan: a quarter turn. */
const FULL = PI / TURNS.length;
type Sector = Extract<Hazard['shape'], { kind: 'sector' }>;

/** The whole fan from the rider's place down an aim. */
function fan(state: State, aim: number): Sector {
  const at = state.rider.pos;
  return { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: BODY, dir: aim, halfAngle: FULL / TURNS.length };
}

/** A fan in its tell with the word of a turn, its mark the whole fan from this tick. */
function lay(state: State, turn: 1 | -1, aim: number): Hazard {
  const f = makeFixture();
  const tick = state.clock.tick;
  const whole = fan(state, aim);
  const h = addHazard(state, {
    ownerId: -1, owner: 'boss', attack: sweepWordOf(turn), class: 'Hit', phase: 'tell', shape: whole, liveAt: tick + f.ctx.ticks(BODY), endAt: tick + f.ctx.ticks(BODY) + f.ctx.ticks(BODY),
    once: true, own: {},
  });
  h.mark = { kind: sweepWordOf(turn), shape: { ...whole }, from: tick };
  return h;
}

/**
 * The part a blade of that turn has crossed at tick `t` of a strike of `of` ticks, as the lords' maker writes
 * it today (src/sim/boss/lords/cards.ts, fanCard: from the edge the blade entered at to its leading edge).
 */
function crossed(whole: Sector, turn: 1 | -1, t: number, of: number): Sector {
  const full = whole.halfAngle * TURNS.length;
  const swept = (full * (t + 1)) / of;
  return { ...whole, dir: whole.dir + turn * (swept / TURNS.length - full / TURNS.length), halfAngle: swept / TURNS.length };
}

/** The aims of this file: down the growing angle's nought, and three more a quarter turn apart, each a little off the axis. */
const AIMS = [0, 1, 2, 3].map((quarter) => quarter * FULL + FULL / PI);

describe('sweepStrays: a swept fan\'s mark is the whole fan, and the part that hurts on a live tick lies in it', () => {
  it('a hazard without a mark, and one of every other word, breaks nothing, whatever its shape (here a circle)', () => {
    const { state } = makeFixture();
    const h = lay(state, 1, 0);
    const box: Hazard['shape'] = { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY };
    for (const word of (HAZARD_MARK_KINDS as readonly string[]).filter((w) => sweepTurnOf(w) === 0)) {
      h.mark = { kind: word as HazardMarkKind, shape: box, from: state.clock.tick };
      h.shape = box;
      h.phase = 'live';
      expect([word, sweepStrays(h)]).toEqual([word, []]);
    }
    delete h.mark;
    expect(sweepStrays(h)).toEqual([]);
  });

  it('in its tell a fan of either word, laid whole, breaks nothing', () => {
    for (const turn of TURNS) for (const aim of AIMS) {
      const { state } = makeFixture();
      expect([turn, aim, sweepStrays(lay(state, turn, aim))]).toEqual([turn, aim, []]);
    }
  });

  it('through every tick of a strike the part the blade has crossed breaks nothing, for both turns and four aims, to the whole fan at the last tick', () => {
    const of = makeFixture().ctx.ticks(BODY);
    expect(of).toBeGreaterThan(1);
    for (const turn of TURNS) for (const aim of AIMS) {
      const { state } = makeFixture();
      const h = lay(state, turn, aim);
      const whole = h.mark!.shape as Sector;
      h.phase = 'live';
      for (let t = 0; t < of; t++) {
        h.shape = crossed(whole, turn, t, of);
        expect([turn, aim, t, sweepStrays(h)]).toEqual([turn, aim, t, []]);
      }
      // The last part is the whole fan but for the rounding of its own sums: no wider by more than it is narrower at the tick before.
      expect(whole.halfAngle - (h.shape as Sector).halfAngle).toBeLessThan(whole.halfAngle / of);
      expect((h.shape as Sector).halfAngle).toBeGreaterThan(crossed(whole, turn, of - TURNS.length, of).halfAngle);
    }
  });

  it('a part told a whole turn off is the same part: the angles are read round the circle', () => {
    for (const turn of TURNS) {
      const { state } = makeFixture();
      const h = lay(state, turn, AIMS[0]!);
      const whole = h.mark!.shape as Sector;
      h.phase = 'live';
      const part = crossed(whole, turn, 0, TURNS.length);
      for (const off of [TAU, -TAU]) {
        h.shape = { ...part, dir: part.dir + off };
        expect([turn, off, sweepStrays(h)]).toEqual([turn, off, []]);
      }
    }
  });

  it('a mark of either word whose shape is no sector strays, in the tell and live', () => {
    for (const turn of TURNS) for (const phase of ['tell', 'live'] as const) {
      const { state } = makeFixture();
      const h = lay(state, turn, 0);
      h.phase = phase;
      h.mark = { ...h.mark!, shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY } };
      expect([turn, phase, sweepStrays(h).length]).toEqual([turn, phase, 1]);
    }
  });

  it('a live shape that is no sector strays: the scene could copy no angle of it', () => {
    const { state } = makeFixture();
    const h = lay(state, 1, 0);
    h.phase = 'live';
    h.shape = { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY };
    expect(sweepStrays(h).length).toBe(1);
  });

  it('a live part from another point, or between other edges than the whole fan\'s, strays: one fault for each key that moved', () => {
    const { state } = makeFixture();
    const h = lay(state, 1, 0);
    const whole = h.mark!.shape as Sector;
    h.phase = 'live';
    const part = crossed(whole, 1, 0, TURNS.length);
    for (const key of ['x', 'y', 'rInner', 'rOuter'] as const) {
      h.shape = { ...part, [key]: part[key] + BODY };
      expect([key, sweepStrays(h).length]).toEqual([key, 1]);
    }
  });

  it('a live part that reaches past a side of the whole fan strays, on either side', () => {
    for (const turn of TURNS) for (const side of TURNS) {
      const { state } = makeFixture();
      const h = lay(state, turn, AIMS[1]!);
      const whole = h.mark!.shape as Sector;
      h.phase = 'live';
      // Half the fan, turned a whole fan's half angle to one side: half of it lies outside.
      h.shape = { ...whole, dir: whole.dir + side * whole.halfAngle, halfAngle: whole.halfAngle / TURNS.length };
      expect([turn, side, sweepStrays(h).length]).toEqual([turn, side, 1]);
    }
  });

  it('a live part wider than the whole fan, or of no width, strays', () => {
    const { state } = makeFixture();
    const h = lay(state, 1, 0);
    const whole = h.mark!.shape as Sector;
    h.phase = 'live';
    h.shape = { ...whole, halfAngle: whole.halfAngle * TURNS.length };
    expect(sweepStrays(h).length).toBe(1);
    h.shape = { ...whole, halfAngle: 0 };
    expect(sweepStrays(h).length).toBe(1);
  });

  it('in the tell the shape is not asked: only a live tick has a part', () => {
    const { state } = makeFixture();
    const h = lay(state, -1, 0);
    h.shape = { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY };
    expect(sweepStrays(h)).toEqual([]);
  });
});
