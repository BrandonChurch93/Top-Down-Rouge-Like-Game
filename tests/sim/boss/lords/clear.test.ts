// LORD 009 (kit/addenda/009-a-lords-ring.md, rules 1, 2, 4, 6, 7 and 8; the lead's mails of Dec 3, 2026,
// 3:06, 3:08 and 3:13 AM MT): at the tick a lord's ring locks the frame asks the field to clear every solid
// prop of which any part lies inside the ring's outer edge, and on his walk in the ones under his body.
//
// The clearing itself is the field's (contract 3, `FieldModule.clearSolids?`; B 009). The field here is the
// fixture's stub with a clearing HANDED IN BY THE TEST (fieldClears, below), which writes every call down:
// what is proved in this file is what the frame asks, when, and what it does with the answer; one test at
// the end takes the contract's own stub clearing. The test on the real field of every level 10 is in
// ride-suite.ts, on the field's own clearing.
//
// No number of the game is typed: the ring, the band, the bodies and the props are read from the data.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../../../src/data/index';
import { solidCircle, solidGap, solidsOf } from '../../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../../src/sim/contract/index';
import { LORD_RING_CLEARS_PROPS } from '../../../../src/sim/boss/lords/frame';
import { NEAR, events, hazards, kit, lordBody, lordFixture, own, rideTo, tick, until, warn } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Call { tick: number; x: number; y: number; r: number; ids: number[] }

/**
 * The test's stand-in for B 009, as the lead's mail of 3:08 AM MT writes the call: every solid of which any
 * part lies within r of (x, y) is cleared, at once, and given back in id order. Every call is written down.
 */
function fieldClears(f: LordFixture): Call[] {
  const calls: Call[] = [];
  f.ctx.modules.field.clearSolids = (state, _ctx, x, y, r) => {
    const all = state.field.solids ?? [];
    const cleared = all.filter((s) => solidGap(s.shape, x, y) < r).sort((a, b) => a.id - b.id);
    state.field.solids = all.filter((s) => !cleared.includes(s));
    calls.push({ tick: state.clock.tick, x, y, r, ids: cleared.map((s) => s.id) });
    return cleared;
  };
  return calls;
}

/**
 * A field that has no clearing at all (main before contract 3; from contract 3 the contract's stub field
 * clears, so the test takes the call away from this fixture's own copy of the field).
 */
function fieldClearsNothing(f: LordFixture): void {
  delete f.ctx.modules.field.clearSolids;
}

/** The ring's outer edge: its radius and the stake and wall band (BALANCE-feel.md l.132), each by its name. */
function outerOf(f: LordFixture): number {
  return kit(f).ringR + proseNumber('boss_arena_band_L');
}

const prop = (f: LordFixture): number => f.data.number('prop_small_radius_L');

/** A small prop whose middle stands so far from a place, at a turn round it. */
function propAt(f: LordFixture, id: number, from: Vec, away: number, turn: number): Solid {
  return { id, class: 'small', shape: solidCircle(from.x + Math.cos(turn) * away, from.y + Math.sin(turn) * away, prop(f)) };
}

/** The warning begun, the rider standing: the faint ring's middle and the turn of the gate line round it. */
function warned(land: number): { f: LordFixture; mid: Vec; gate: number } {
  const f = lordFixture({ land });
  warn(f);
  const mid = { ...f.state.rider.pos };
  const b = lordBody(f).pos;
  return { f, mid, gate: Math.atan2(b.y - mid.y, b.x - mid.x) };
}

const toLock = (f: LordFixture): number => until(f, () => f.state.boss!.stage === 'fight', 'the ring locks');

describe('LORD 009: the field is cleared when a lord\'s ring locks (addendum 009)', () => {
  it('rule 7: the switch is on', () => {
    expect(LORD_RING_CLEARS_PROPS).toBe(true);
  });

  for (const land of [1, 2, 3, 4]) {
    it(`land ${land}, rules 2 and 4: at the tick of the lock the field is asked once, with the ring's middle and its outer edge; a prop inside the wall, one across the wall and one that only reaches into the band go, one that touches the outer edge from outside and one far off stay`, () => {
      const { f, mid, gate } = warned(land);
      const calls = fieldClears(f);
      const r = kit(f).ringR;
      const outer = outerOf(f);
      expect(outer).toBeGreaterThan(r);
      // Off the gate line, so that his walk in comes to none of them.
      const quarter = Math.PI / 2;
      f.state.field.solids = [
        propAt(f, 5, mid, outer * 2, gate + quarter),
        propAt(f, 3, mid, r + (outer - r) / 2 + prop(f), gate + quarter * 2),
        propAt(f, 1, mid, r / 2, gate + quarter),
        propAt(f, 4, mid, outer + prop(f) + NEAR, gate - quarter),
        propAt(f, 2, mid, r, gate + quarter * 3 / 2),
      ];
      toLock(f);
      const lockTick = f.state.clock.tick;
      expect(events(f, 'ringLocked').length).toBe(1);
      const ring = f.state.boss!.ring!;
      // Rule 1: the ring locks at the rider's point; nothing slid it.
      expect({ x: ring.x, y: ring.y }).toEqual(mid);
      const atLock = calls.filter((c) => c.r === outer);
      expect(atLock).toEqual([{ tick: lockTick, x: ring.x, y: ring.y, r: outer, ids: [1, 2, 3] }]);
      // His walk in asked for the ground under his body and came to none of them.
      const onWay = calls.filter((c) => c.r !== outer);
      expect(onWay.length).toBeGreaterThan(0);
      for (const c of onWay) expect(c).toMatchObject({ r: lordBody(f).radius, ids: [] });
      expect(own(f).propsCleared).toBe(3);
      expect(own(f).propsClearedOnWay).toBe(0);
      // What the way-out check, the cards' shapes and every body's path read: no part of a prop inside the outer edge.
      expect(solidsOf(f.state).map((s) => s.id).sort()).toEqual([4, 5]);
      for (const s of solidsOf(f.state)) expect(solidGap(s.shape, ring.x, ring.y)).toBeGreaterThanOrEqual(outer);
      // For the rest of the fight the field is asked nothing more.
      const asked = calls.length;
      for (let i = 0; i < f.ctx.ticks(kit(f).warningS) * 4; i++) tick(f);
      expect(calls.length).toBe(asked);
      expect(solidsOf(f.state).map((s) => s.id).sort()).toEqual([4, 5]);
    });
  }

  it('rule 2, from the tick of the lock: a prop over the ring\'s middle that leaves no clear place shuts the first card out where it stands (no mark is laid: the harmless recovery of l.30); cleared at the lock, the first card is told as written', () => {
    const run = (clears: boolean): { fallback: boolean; marks: number; card: string } => {
      const { f, mid } = warned(1);
      if (clears) fieldClears(f);
      else fieldClearsNothing(f);
      // A prop of the test's own size: so wide that between it and the wall no clear disk fits.
      const wide = kit(f).ringR - kit(f).wayOutClearL;
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(mid.x, mid.y, wide) }];
      rideTo(f, { x: mid.x, y: mid.y });
      toLock(f);
      until(f, () => own(f).step === 'tell' || own(f).step === 'recovery', 'the first card is told or given up');
      return { fallback: own(f).fallback, marks: hazards(f).length, card: own(f).card };
    };
    const stands = run(false);
    expect(stands.marks).toBe(0);
    expect(stands.fallback).toBe(true);
    const cleared = run(true);
    expect(cleared.fallback).toBe(false);
    expect(cleared.marks).toBeGreaterThan(0);
    expect(cleared.card).not.toBe('');
  });

  it('rule 6: a prop under his body on the walk in goes at that tick and not before, though the ring locks so far off that the prop\'s place lies whole outside its outer edge; one beside his walk that his body does not come to stays', () => {
    const { f, mid, gate } = warned(1);
    const calls = fieldClears(f);
    const body = lordBody(f);
    const r = kit(f).ringR;
    const outer = outerOf(f);
    // In his way: on the gate line, two of his bodies in from where he appeared. Beside it: a prop's width clear of his body's side.
    const inWay = propAt(f, 1, mid, r - body.radius * 3, gate);
    const side = { x: -Math.sin(gate), y: Math.cos(gate) };
    const besideAway = body.radius + prop(f) * 2;
    const beside: Solid = { id: 2, class: 'small', shape: solidCircle(inWay.shape.x + side.x * besideAway, inWay.shape.y + side.y * besideAway, prop(f)) };
    f.state.field.solids = [inWay, beside];
    // The knight rides straight away from the gate at his plain speed for the whole warning: the faint ring rides with him.
    const stride = kit(f).rideLs / f.data.stepHz;
    let wentAt = -1;
    let under = -1;
    while (f.state.boss!.stage !== 'fight') {
      const at = f.state.rider.pos;
      rideTo(f, { x: at.x - Math.cos(gate) * stride, y: at.y - Math.sin(gate) * stride });
      tick(f);
      if (under < 0 && solidGap(inWay.shape, body.pos.x, body.pos.y) < body.radius) under = f.state.clock.tick;
      if (wentAt < 0 && !solidsOf(f.state).some((s) => s.id === 1)) wentAt = f.state.clock.tick;
    }
    expect(under).toBeGreaterThan(0);
    expect(wentAt).toBe(under);
    expect(wentAt).toBeLessThan(f.state.clock.tick);
    expect(calls.find((c) => c.ids.includes(1))).toMatchObject({ tick: under, r: body.radius, ids: [1] });
    expect(own(f).propsClearedOnWay).toBe(1);
    // Where the ring locked, both props' places lie whole outside its outer edge: the lock cleared none, and the one beside his walk stands.
    const ring = f.state.boss!.ring!;
    expect(solidGap(inWay.shape, ring.x, ring.y)).toBeGreaterThan(outer);
    expect(solidGap(beside.shape, ring.x, ring.y)).toBeGreaterThan(outer);
    expect(own(f).propsCleared).toBe(0);
    expect(solidsOf(f.state).map((s) => s.id)).toEqual([2]);
  });

  it('a field that has no clearing (main before contract 3): the frame asks nothing, the props stand, the ring locks as before', () => {
    const { f, mid, gate } = warned(1);
    fieldClearsNothing(f);
    f.state.field.solids = [propAt(f, 1, mid, kit(f).ringR / 2, gate + Math.PI / 2), propAt(f, 2, mid, kit(f).ringR - lordBody(f).radius * 3, gate)];
    toLock(f);
    expect(events(f, 'ringLocked').length).toBe(1);
    expect(solidsOf(f.state).map((s) => s.id)).toEqual([1, 2]);
    expect(own(f).propsCleared).toBe(0);
    expect(own(f).propsClearedOnWay).toBe(0);
  });

  it('on the contract\'s own stub field (contract 3): the props the lock cleared carry the lock\'s tick in clearedAt, stay in the field\'s list and are left out of solidsOf', () => {
    const { f, mid, gate } = warned(1);
    // Beside the gate line, clear of his walk: one inside the wall, one whole outside the outer edge.
    const outside = outerOf(f) + prop(f) * 2;
    f.state.field.solids = [propAt(f, 1, mid, kit(f).ringR / 2, gate + Math.PI / 2), propAt(f, 2, mid, outside, gate + Math.PI / 2)];
    toLock(f);
    const at = f.state.clock.tick;
    expect(own(f).propsCleared).toBe(1);
    expect(own(f).propsClearedOnWay).toBe(0);
    expect(f.state.field.solids.map((s) => [s.id, s.clearedAt])).toEqual([[1, at], [2, undefined]]);
    expect(solidsOf(f.state).map((s) => s.id)).toEqual([2]);
  });
});
