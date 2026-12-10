// The calls a land rule in a file of its own may take beside the frame's three (game-plan/
// ENEMIES-behaviours.md l.592 to l.612; src/sim/enemies/frame.ts, LandRule): a card's aim, a step that
// carries a body, a start before the body's own, a march; and a cast's place within one tick of the module.
// Every number is read from the data or from the bodies' cards; a test's own geometry is its own.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, State, Vec } from '../../../src/sim/contract/index';
import type { Laid, LandRule } from '../../../src/sim/enemies/frame';
import { charger } from '../../../src/sim/enemies/charger';
import { bodyDef, bodyId, enemies, hostOf, planNumber, warningBudget } from '../../../src/sim/enemies/index';
import { layRule } from '../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS, num } from '../../../src/sim/enemies/reads';
import { RULES, anyRuleAims, anyRuleStarts, rulesAim } from '../../../src/sim/enemies/rules';
import { makeBed, toItsSide } from './driver';
import type { Bed } from './driver';
import { makeHandBed } from './handbed';

const BOLT = 'Single Bolt, Skirmisher';
const RAM = 'Ram, Telegraphed Charger';
const TURNBACK = 'Turnback Ram, elite Telegraphed Charger';
const SNAP = 'Shell Snap, Splitter';
/** A rule of the test's own, under a cap the data names. */
const RULE = 'A rule of the test';
const CAP = 'LandRule.ShatterShardsCap';

/** The rules a test put on the list: taken off again after each test. */
let listed = 0;
afterEach(() => {
  (RULES as LandRule[]).splice(RULES.length - listed, listed);
  listed = 0;
});
function rule(parts: Omit<LandRule, 'rule'>): LandRule {
  const r: LandRule = { rule: RULE, ...parts };
  (RULES as LandRule[]).push(r);
  listed += 1;
  return r;
}

function until(bed: Bed, stop: () => boolean, most = 2000): number {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return n;
  }
  throw new Error('The bed never came to the stop');
}
const near = (a: Vec, b: Vec): void => {
  expect(a.x).toBeCloseTo(b.x);
  expect(a.y).toBeCloseTo(b.y);
};
const put = (bed: Bed, land: string, name: string, form: EnemyForm, dx: number): Enemy => {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, land, name), form, { x: rider.x + dx, y: rider.y });
};
const mid = (h: string): number => (num(h, 'rangeFrom_L') + num(h, 'range_L')) / 2;
const graceOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));
const lockOf = (e: Enemy): Vec => ({ x: e.ai['dx'] as number, y: e.ai['dy'] as number });
const placeOf = (e: Enemy): unknown => e.ai['place'];
const UP: Vec = { x: 0, y: 1 };
const toward = (from: Vec, to: Vec): Vec => {
  const d = Math.sqrt((to.x - from.x) * (to.x - from.x) + (to.y - from.y) * (to.y - from.y));
  return { x: (to.x - from.x) / d, y: (to.y - from.y) / d };
};

/** The three carriers of a start before the body's own: a body of the module's own cards, and two hands'. */
/** `near`: where its card's "When" holds; `reach`: the card's farthest; `far`: beyond it. */
interface Carrier { name: string; land: string; body: string; near: (bed: Bed) => number; reach: (bed: Bed) => number; far: (bed: Bed) => number }
const cutIn = (bed: Bed) => bodyDef(bed.data, bodyId(bed.data, 'LA1', 'Gargoyle Hound'), 'regular').cards[0]!;
const CARRIERS: Carrier[] = [
  { name: 'a Pack Flanker (the module\'s own Cut-in)', land: 'LA1', body: 'Gargoyle Hound', near: (bed) => (cutIn(bed).minL + cutIn(bed).rangeL) / 2, reach: (bed) => cutIn(bed).rangeL, far: (bed) => cutIn(bed).rangeL + cutIn(bed).minL },
  { name: 'a Skirmisher (its hand)', land: 'LA1', body: 'Brigand Crossbowman', near: () => mid(BOLT), reach: () => num(BOLT, 'range_L'), far: () => num(BOLT, 'range_L') + num(BOLT, 'rangeFrom_L') / 2 },
  { name: 'a Splitter (its hand)', land: 'LA4', body: 'Sand Wraith', near: () => num(SNAP, 'range_L') / 2, reach: () => num(SNAP, 'range_L'), far: () => num(SNAP, 'range_L') * 3 },
];
/** A carrier out of its card's reach, held where it stands (a slow of nought). */
const farBody = (bed: Bed, c: Carrier): Enemy => {
  // A Pack Flanker on its assigned half of the rider's line, where alone its first cut locks (l.129).
  const e = toItsSide(bed, put(bed, c.land, c.body, 'regular', c.far(bed)));
  e.slowMult = 0;
  return e;
};
/** The point on the body's own line to the rider where its card's "When" holds. */
const spotOf = (bed: Bed, c: Carrier, e: Enemy): Vec => {
  const rider = bed.state.rider.pos;
  const d = Math.sqrt((e.pos.x - rider.x) * (e.pos.x - rider.x) + (e.pos.y - rider.y) * (e.pos.y - rider.y));
  const at = c.near(bed) / d;
  return { x: rider.x + (e.pos.x - rider.x) * at, y: rider.y + (e.pos.y - rider.y) * at };
};

describe('A land rule\'s say of a card\'s aim (LandRule.aim)', () => {
  it('the host lends the aim and the start only while a rule of the list has one', () => {
    const bed = makeBed();
    // The list's own rules are off it for this test (a rule of the list may bring an aim or a start of its
    // own: Geometric Formation's aim), and back on it at its end: the lending is read with the test's rules.
    const real = (RULES as LandRule[]).splice(0, RULES.length);
    try {
      expect([anyRuleAims(), anyRuleStarts()]).toEqual([false, false]);
      expect([hostOf(bed.state, bed.ctx).aim, hostOf(bed.state, bed.ctx).ruleStart]).toEqual([undefined, undefined]);
      rule({ aim: (_s, _c, _h, _e, _heading, plain) => plain });
      expect([anyRuleAims(), anyRuleStarts()]).toEqual([true, false]);
      expect(hostOf(bed.state, bed.ctx).aim).toBeTypeOf('function');
      expect(hostOf(bed.state, bed.ctx).ruleStart).toBeUndefined();
      rule({ start: () => false });
      expect(anyRuleStarts()).toBe(true);
      expect(hostOf(bed.state, bed.ctx).ruleStart).toBeTypeOf('function');
    } finally {
      // The test's own rules first (the list's end is theirs for afterEach), then the list's own in front.
      (RULES as LandRule[]).splice(0, RULES.length);
      listed = 0;
      (RULES as LandRule[]).unshift(...real);
    }
  });

  it('the rules are asked in the list\'s order, each with the answer of the one before it; null from one, and none after it is asked', () => {
    const bed = makeBed();
    const e = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', mid(BOLT));
    const host = hostOf(bed.state, bed.ctx);
    const got: Vec[] = [];
    let first: Vec | null = UP;
    rule({ aim: (_s, _c, _h, _e, _heading, plain) => { got.push(plain); return first; } });
    rule({ aim: (_s, _c, _h, _e, _heading, plain) => { got.push(plain); return { x: 0 - plain.y, y: plain.x }; } });
    const plain = { x: 1, y: 0 };
    expect(rulesAim(bed.state, bed.ctx, host, e, BOLT, plain)).toEqual({ x: 0 - UP.y, y: UP.x });
    expect(got).toEqual([plain, UP]);
    first = null;
    expect(rulesAim(bed.state, bed.ctx, host, e, BOLT, plain)).toBeNull();
    expect(got.length).toBe(3);
  });

  it('a Skirmisher\'s shot: asked with its card and its own bearing to the rider before its place; the lock and the shot fly on the answer', () => {
    const bed = makeBed();
    const e = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', mid(BOLT));
    const calls: { id: number; heading: string; plain: Vec; at: Vec; st: unknown; place: unknown }[] = [];
    rule({ aim: (_s, _c, _h, b, heading, plain) => { calls.push({ id: b.id, heading, plain: { ...plain }, at: { ...b.pos }, st: b.ai['st'], place: placeOf(b) }); return UP; } });
    // The way out is asked with what the shot would lay: on the rule's bearing.
    const asked: Laid[] = [];
    const rider = bed.ctx.modules.rider;
    Object.assign(rider, { wayOut: (state: State, _ctx: unknown, laid: readonly Laid[]) => { asked.push(...laid); return { place: { ...state.rider.pos }, at: state.clock.tick, still: true }; }, tellWayOut: () => undefined });
    try {
      bed.step(graceOf(bed) - 1);
      // Never before the card would begin: through the arrival grace none is asked.
      expect(calls).toEqual([]);
      until(bed, () => e.ai['st'] === 'tell');
    } finally {
      delete (rider as { wayOut?: unknown }).wayOut;
      delete (rider as { tellWayOut?: unknown }).tellWayOut;
    }
    // Asked once, on the tick the card began.
    expect(calls.length).toBe(1);
    const call = calls[0]!;
    expect([call.id, call.heading, call.st, call.place]).toEqual([e.id, BOLT, 'move', undefined]);
    near(call.plain, toward(call.at, bed.state.rider.pos));
    expect(lockOf(e)).toEqual(UP);
    expect(asked.length).toBeGreaterThan(0);
    for (const l of asked) {
      if (l.shape.kind !== 'capsule') throw new Error('A shot\'s lane is a capsule');
      near({ x: l.shape.x0, y: l.shape.y0 }, e.pos);
      near({ x: l.shape.x1, y: l.shape.y1 }, { x: e.pos.x, y: e.pos.y + num(BOLT, 'shotReach_L') });
    }
    let shot: Hazard | undefined;
    until(bed, () => (shot = bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'live' && h.shape.kind === 'capsule')) !== undefined);
    expect(shot!.own['vx']).toBeCloseTo(0);
    expect(shot!.own['vy'] as number).toBeGreaterThan(0);
    // Through the card no more is asked.
    expect(calls.length).toBe(1);
  });

  it('a Skirmisher with null for an answer begins no shot and strafes on; with its own bearing given back it shoots at the rider', () => {
    const bed = makeBed();
    const e = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', mid(BOLT));
    let say = false;
    let asks = 0;
    rule({ aim: (_s, _c, _h, _e, _heading, plain) => { asks += 1; return say ? plain : null; } });
    const from = { ...e.pos };
    bed.step(graceOf(bed) * 2, () => expect([e.ai['st'], placeOf(e)]).toEqual(['move', undefined]));
    // Asked on every tick the card would begin, and the body moved as one with no place moves.
    expect(asks).toBeGreaterThanOrEqual(graceOf(bed));
    expect(e.pos).not.toEqual(from);
    say = true;
    bed.step();
    expect(e.ai['st']).toBe('tell');
    near(lockOf(e), toward(e.pos, bed.state.rider.pos));
  });

  it('a Charger\'s first leg: the lane is tested, locked and run on the answer; null is no Ram', () => {
    const bed = makeBed();
    const e = put(bed, 'LA1', 'Battering Rammer', 'regular', mid(RAM));
    e.slowMult = 0;
    const calls: { heading: string; plain: Vec; st: unknown; place: unknown }[] = [];
    let answer: Vec | null = null;
    rule({ aim: (_s, _c, _h, b, heading, plain) => { calls.push({ heading, plain: { ...plain }, st: b.ai['st'], place: placeOf(b) }); return answer; } });
    // Never before the card would begin: through the arrival grace none is asked.
    bed.step(graceOf(bed) - 1);
    expect(calls).toEqual([]);
    bed.step(graceOf(bed) * 2, () => expect([e.ai['st'], placeOf(e)]).toEqual(['move', undefined]));
    expect(calls.length).toBeGreaterThanOrEqual(graceOf(bed));
    answer = UP;
    const before = calls.length;
    bed.step();
    expect(e.ai['st']).toBe('tell');
    expect(calls.length).toBe(before + 1);
    const call = calls[before]!;
    expect([call.heading, call.st, call.place]).toEqual([RAM, 'move', undefined]);
    near(call.plain, { x: -1, y: 0 });
    expect(lockOf(e)).toEqual(UP);
    const lane = bed.state.hazards.find((h) => h.ownerId === e.id && h.phase === 'tell');
    // The lane is the card's rectangle (the keeper's row O778), longer than wide: its half vector lies up the answer.
    if (!lane || lane.shape.kind !== 'box') throw new Error('The Ram laid no lane');
    expect(lane.shape.hx).toBeCloseTo(0);
    expect(lane.shape.hy).toBeGreaterThan(lane.shape.w);
    const feet = { ...e.pos };
    e.slowMult = 1;
    until(bed, () => e.ai['st'] === 'recover');
    expect(e.pos.x).toBeCloseTo(feet.x);
    expect(e.pos.y).toBeGreaterThan(feet.y);
    expect(calls.length).toBe(before + 1);
  });

  it('a Charger\'s lane is tested on the answer: a solid on the rule\'s lane and no Ram; a solid on its own way to the rider and the Ram runs', () => {
    const bed = makeHandBed([charger]);
    bed.rider({ x: mid(RAM), y: 0 });
    const e = bed.put('LA1', 'Battering Rammer', 'regular', { x: 0, y: 0 });
    bed.host.aim = () => UP;
    const short = 1 / num(RAM, 'laneLength_L');
    // A solid up the rule's lane, none toward the rider.
    bed.wall = (_e, dx, dy) => (Math.abs(dy) > Math.abs(dx) ? short : 1);
    expect(charger.think(bed.state, bed.ctx, e, bed.host)).toBe('free');
    expect(e.ai['st']).toBe('move');
    // A solid toward the rider, none up the rule's lane.
    bed.wall = (_e, dx, dy) => (Math.abs(dy) > Math.abs(dx) ? 1 : short);
    expect(charger.think(bed.state, bed.ctx, e, bed.host)).toBe('busy');
    expect([e.ai['st'], lockOf(e)]).toEqual(['tell', UP]);
  });

  // The lead's ruling of 10:09 PM MT, Dec 3 (O875): "On land 8 the elite Lancers return leg asks the grid as the
  // first leg does" (ENEMIES-behaviours.md l.215 to l.216, l.605, l.609; "else the return is skipped by l.216").
  it('O875: an elite Charger\'s return leg is asked as its first is, with its card and its bearing to the rider from the feet it landed on', () => {
    const twin = makeBed();
    const t = put(twin, 'LA1', 'Battering Rammer', 'elite', mid(TURNBACK));
    t.slowMult = 0;
    const calls: { heading: string; plain: Vec; at: Vec; leg: unknown; st: unknown }[] = [];
    rule({ aim: (_s, _c, _h, b, heading, plain) => { calls.push({ heading, plain: { ...plain }, at: { ...b.pos }, leg: (b.ai['charger'] as { leg: number }).leg, st: b.ai['st'] }); return plain; } });
    until(twin, () => t.ai['st'] === 'tell');
    t.slowMult = 1;
    expect(calls.length).toBe(1);
    until(twin, () => t.ai['st'] === 'recover');
    const feet = { ...t.pos };
    until(twin, () => t.ai['st'] !== 'recover');
    // The return began from the first leg's recovery, on the one answer it asked for.
    expect(t.ai['st']).toBe('tell');
    expect((t.ai['charger'] as { leg: number }).leg).toBe(1);
    expect(calls.length).toBe(2);
    const back = calls[1]!;
    expect([back.heading, back.leg, back.st]).toEqual([TURNBACK, 0, 'recover']);
    near(back.at, feet);
    near(back.plain, toward(feet, twin.state.rider.pos));
    near(lockOf(t), back.plain);
  });

  it('O875: the return is locked, laid and run on the answer, not on the bearing to the rider', () => {
    const bed = makeHandBed([charger]);
    bed.rider({ x: mid(TURNBACK), y: 0 });
    const e = bed.put('LA1', 'Battering Rammer', 'elite', { x: 0, y: 0 });
    const k = e.ai as { st: string };
    bed.until(() => k.st === 'recover');
    // The rider waits on the far side of the stop, in range; the rule turns the return up its own axis.
    bed.rider({ x: e.pos.x + mid(TURNBACK), y: e.pos.y });
    bed.host.aim = () => UP;
    const feet = { ...e.pos };
    bed.step(bed.ctx.ticks(num(TURNBACK, 'recovery_s')));
    expect([k.st, (e.ai['charger'] as { leg: number }).leg, lockOf(e)]).toEqual(['tell', 1, UP]);
    const lane = bed.hazardsOf(e)[0]!;
    if (lane.shape.kind !== 'box') throw new Error('The return laid no lane');
    expect(lane.shape.hx).toBeCloseTo(0);
    expect(lane.shape.hy).toBeGreaterThan(lane.shape.w);
    bed.until(() => k.st === 'recover');
    near(e.pos, { x: feet.x, y: feet.y + num(TURNBACK, 'returnLength_L') });
  });

  it('O875: null for the return and the return is skipped (l.216): the card ends at the first leg\'s recovery and cools down from there', () => {
    const bed = makeHandBed([charger]);
    bed.rider({ x: mid(TURNBACK), y: 0 });
    const e = bed.put('LA1', 'Battering Rammer', 'elite', { x: 0, y: 0 });
    const k = e.ai as { st: string; cds: number[] };
    bed.until(() => k.st === 'recover');
    bed.rider({ x: e.pos.x, y: e.pos.y + mid(TURNBACK) });
    let asks = 0;
    bed.host.aim = () => { asks += 1; return null; };
    bed.step(bed.ctx.ticks(num(TURNBACK, 'recovery_s')));
    expect(asks).toBe(1);
    expect(k.st).toBe('move');
    expect(k.cds[0]).toBe(bed.state.clock.tick + bed.ctx.ticks(num(TURNBACK, 'cooldown_s')));
    expect(bed.hazardsOf(e)).toEqual([]);
  });

  it('O875: the return\'s way is tested on the answer: a solid on the rule\'s way and no return; a solid on its own way to the rider and the return runs', () => {
    const short = 1 / num(TURNBACK, 'returnLength_L');
    const ends: string[] = [];
    for (const blocked of ['the answer', 'the rider']) {
      const bed = makeHandBed([charger]);
      bed.rider({ x: mid(TURNBACK), y: 0 });
      const e = bed.put('LA1', 'Battering Rammer', 'elite', { x: 0, y: 0 });
      const k = e.ai as { st: string };
      bed.until(() => k.st === 'recover');
      bed.rider({ x: e.pos.x + mid(TURNBACK), y: e.pos.y });
      bed.host.aim = () => UP;
      const up = (dx: number, dy: number): boolean => Math.abs(dy) > Math.abs(dx);
      bed.wall = (_e, dx, dy) => (up(dx, dy) === (blocked === 'the answer') ? short : 1);
      bed.step(bed.ctx.ticks(num(TURNBACK, 'recovery_s')));
      ends.push(k.st);
    }
    expect(ends).toEqual(['move', 'tell']);
  });

  it('O875: the way out is asked for the return\'s lane as the answer lays it (l.39)', () => {
    const bed = makeHandBed([charger]);
    bed.rider({ x: mid(TURNBACK), y: 0 });
    const e = bed.put('LA1', 'Battering Rammer', 'elite', { x: 0, y: 0 });
    const k = e.ai as { st: string };
    bed.until(() => k.st === 'recover');
    bed.rider({ x: e.pos.x + mid(TURNBACK), y: e.pos.y });
    bed.host.aim = () => UP;
    const asked: Laid[] = [];
    bed.host.room = (_e, laid) => { asked.push(...laid); return true; };
    bed.step(bed.ctx.ticks(num(TURNBACK, 'recovery_s')));
    expect(asked.length).toBe(1);
    const shape = asked[0]!.shape;
    if (shape.kind !== 'box') throw new Error('The return asked the way out for no lane');
    expect(shape.hx).toBeCloseTo(0);
    expect(shape.hy).toBeGreaterThan(shape.w);
    expect(bed.hazardsOf(e)[0]!.shape).toEqual(shape);
  });

  it('O875: a rider out of the card\'s range at the first leg\'s end: no return, and the rule is not asked for one', () => {
    const bed = makeHandBed([charger]);
    bed.rider({ x: mid(TURNBACK), y: 0 });
    const e = bed.put('LA1', 'Battering Rammer', 'elite', { x: 0, y: 0 });
    const k = e.ai as { st: string };
    bed.until(() => k.st === 'recover');
    bed.rider({ x: e.pos.x, y: e.pos.y + num(TURNBACK, 'range_L') + num(TURNBACK, 'rangeFrom_L') });
    let asks = 0;
    bed.host.aim = () => { asks += 1; return UP; };
    bed.step(bed.ctx.ticks(num(TURNBACK, 'recovery_s')));
    expect([k.st, asks]).toEqual(['move', 0]);
  });
});

describe('A land rule\'s step and its start before the body\'s own (LandRule.step, LandRule.start)', () => {
  it.each(CARRIERS)('$name: the start is asked once the card is ready, the feet out of reach; ready reads the card where the body stands when asked', (c) => {
    const bed = makeBed();
    const e = farBody(bed, c);
    const spot = spotOf(bed, c, e);
    const feet = { ...e.pos };
    const calls: { tick: number; at: readonly Laid[] | null; there: readonly Laid[] | null; st: unknown; place: unknown }[] = [];
    rule({
      start: (state, _c, _h, b, ready) => {
        if (b.id !== e.id) return false;
        const at = ready();
        b.pos = { ...spot };
        const there = ready();
        b.pos = { ...feet };
        calls.push({ tick: state.clock.tick, at, there, st: b.ai['st'], place: placeOf(b) });
        return false;
      },
    });
    bed.step(graceOf(bed) - 1);
    // Not before the arrival grace is over: the card is not ready.
    expect(calls).toEqual([]);
    bed.step(graceOf(bed));
    expect(calls.length).toBeGreaterThanOrEqual(graceOf(bed) - 1);
    expect(calls.map((x) => x.tick)).toEqual(calls.map((_x, i) => calls[0]!.tick + i));
    for (const call of calls) {
      expect([call.st, call.place]).toEqual(['move', undefined]);
      // Out of reach at the feet; the card's shapes from the spot, each from there, each in the time to come.
      expect(call.at).toBeNull();
      expect(call.there!.length).toBeGreaterThan(0);
      for (const l of call.there!) {
        expect(l.from).toBeGreaterThan(call.tick);
        expect(l.to).toBeGreaterThan(l.from);
        // A shot's lane begins at the body: at the spot, never at the feet.
        if (c.body === 'Brigand Crossbowman' && l.shape.kind === 'capsule') near({ x: l.shape.x0, y: l.shape.y0 }, spot);
      }
    }
    // The rule said false every time: the body is where it stood, with no card and no place.
    expect([e.ai['st'], placeOf(e), e.pos]).toEqual(['move', undefined, feet]);
  });

  it.each(CARRIERS)('$name: a step the rule began carries the body with its place and no touch, no card and no pursuit; at its end the card begins from the new feet with that place', (c) => {
    const bed = makeBed();
    const e = farBody(bed, c);
    const spot = spotOf(bed, c, e);
    const feet = { ...e.pos };
    const steps = graceOf(bed);
    let began = -1;
    let left = 0;
    const stepped: number[] = [];
    rule({
      start: (state, _c, host, b, ready) => {
        if (b.id !== e.id || began >= 0) return false;
        b.pos = { ...spot };
        const laid = ready();
        b.pos = { ...feet };
        if (!laid || !host.place!(b, () => laid)) throw new Error('The bed\'s one body was refused its place');
        began = state.clock.tick;
        left = steps;
        // From here the body would walk, were it its own.
        b.slowMult = 1;
        return true;
      },
      step: (state, _c, _h, b) => {
        if (b.id !== e.id || left === 0) return false;
        left -= 1;
        stepped.push(state.clock.tick);
        const share = (steps - left) / steps;
        b.pos = left === 0 ? { ...spot } : { x: feet.x + (spot.x - feet.x) * share, y: feet.y + (spot.y - feet.y) * share };
        return true;
      },
    });
    until(bed, () => began >= 0);
    // The tick the step began: nothing more of the body, no touch, the place its own.
    expect([e.ai['st'], e.contact, e.pos]).toEqual(['move', false, feet]);
    const place = placeOf(e);
    expect(place).not.toBeUndefined();
    bed.step(steps, () => {
      expect([e.ai['st'], e.contact, placeOf(e)]).toEqual(['move', false, place]);
      const share = (steps - left) / steps;
      near(e.pos, { x: feet.x + (spot.x - feet.x) * share, y: feet.y + (spot.y - feet.y) * share });
    });
    // Asked once a tick from the tick after the start.
    expect(stepped).toEqual(Array.from({ length: steps }, (_x, i) => began + 1 + i));
    expect(e.pos).toEqual(spot);
    // The first tick the rule says false: the body's own card, from where it stands, with the place it held.
    bed.step();
    expect([e.ai['st'], placeOf(e)]).toEqual(['tell', place]);
    expect(e.pos).toEqual(spot);
  });

  it.each(CARRIERS)('$name: a step that ends where the card cannot begin gives the place back on that tick', (c) => {
    const bed = makeBed();
    const e = farBody(bed, c);
    const spot = spotOf(bed, c, e);
    const feet = { ...e.pos };
    let began = false;
    let left = graceOf(bed);
    rule({
      start: (_s, _c, host, b, ready) => {
        if (b.id !== e.id || began) return false;
        b.pos = { ...spot };
        const laid = ready();
        b.pos = { ...feet };
        began = laid !== null && host.place!(b, () => laid);
        return began;
      },
      // The step goes nowhere: it ends at the far feet.
      step: (_s, _c, _h, b) => b.id === e.id && began && left-- > 0,
    });
    until(bed, () => began);
    bed.step(graceOf(bed), () => expect(placeOf(e)).not.toBeUndefined());
    bed.step();
    expect([e.ai['st'], placeOf(e)]).toEqual(['move', undefined]);
  });

  it.each(CARRIERS)('$name: a rule that takes the tick with no place (it waits for one) holds the card back, and the body moves and touches as ever', (c) => {
    const bed = makeBed();
    // Out of its card's reach and free to walk: its pursuit brings it in.
    const e = toItsSide(bed, put(bed, c.land, c.body, 'regular', c.far(bed)));
    let wait = true;
    let asks = 0;
    rule({ start: (_s, _c, _h, b) => { if (b.id === e.id) asks += 1; return b.id === e.id && wait; } });
    bed.step(graceOf(bed));
    const from = { ...e.pos };
    const rider = bed.state.rider.pos;
    const gap = (): number => Math.sqrt((e.pos.x - rider.x) * (e.pos.x - rider.x) + (e.pos.y - rider.y) * (e.pos.y - rider.y));
    let inReach = 0;
    // It comes where the card would begin, and begins none; it keeps its touch and takes no place.
    bed.step(graceOf(bed) * 4, () => {
      expect([e.ai['st'], placeOf(e), e.contact]).toEqual(['move', undefined, true]);
      if (gap() <= c.reach(bed)) inReach += 1;
    });
    expect(asks).toBeGreaterThanOrEqual(graceOf(bed) * 4);
    expect(e.pos).not.toEqual(from);
    expect(inReach).toBeGreaterThan(graceOf(bed));
    // The card begins once the rule lets go.
    wait = false;
    until(bed, () => e.ai['st'] === 'tell');
    expect(placeOf(e)).not.toBeUndefined();
  });

  // The lead's ruling of Dec 4, 2026, 6:12 AM MT (the mapper's rows O1029 and O1099; Fae Glamour, a
  // Will-o'-Wisp whose copy's point is out of its card's range): "the carrier goes on approaching until the
  // point is in range". The land rules' ask of 6:36 AM MT: in its band the body goes on at its pursuit
  // toward the rider, not at its strafe, until the rule steps or lets go.
  it('a Skirmisher in its band while a rule waits for a place: it goes on toward the rider at its pursuit and does not strafe; nearer than its band it backs away as ever', () => {
    const bed = makeBed();
    const e = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', mid(BOLT));
    let asks = 0;
    rule({ start: (_s, _c, _h, b) => { if (b.id === e.id) asks += 1; return b.id === e.id; } });
    until(bed, () => asks > 0);
    const rider = bed.state.rider.pos;
    const gap = (): number => Math.sqrt((e.pos.x - rider.x) * (e.pos.x - rider.x) + (e.pos.y - rider.y) * (e.pos.y - rider.y));
    const line = toward(rider, e.pos);
    const from = num(BOLT, 'rangeFrom_L');
    expect(gap()).toBeGreaterThan(from);
    let steps = 0;
    // In the band: nearer on every tick, along its own line to the rider (a strafe goes across it).
    while (gap() >= from) {
      const was = gap();
      bed.step();
      steps += 1;
      expect(gap()).toBeLessThan(was);
      near(toward(rider, e.pos), line);
      expect([e.ai['st'], placeOf(e), e.contact]).toEqual(['move', undefined, true]);
    }
    expect(steps).toBeGreaterThan(1);
    // Nearer than the band: "retreat at Run directly away" (l.238), the rule waiting or not.
    const was = gap();
    bed.step();
    expect(gap()).toBeGreaterThan(was);
    near(toward(rider, e.pos), line);
  });

  it.each(CARRIERS)('$name: a step begun where the body\'s own card or its own move would run: nothing of its own on that tick', (c) => {
    const bed = makeBed();
    // A Skirmisher nearer than its band (it would back away); a Flanker and a Splitter where their cards begin.
    const skirmisher = c.body === 'Brigand Crossbowman';
    const e = toItsSide(bed, put(bed, c.land, c.body, 'regular', skirmisher ? num(BOLT, 'rangeFrom_L') / 2 : c.near(bed)));
    e.slowMult = 0;
    const feet = { ...e.pos };
    const spot = spotOf(bed, c, e);
    let began = -1;
    let atFeet: readonly Laid[] | null = null;
    rule({
      start: (state, _c, host, b, ready) => {
        if (b.id !== e.id || began >= 0) return false;
        atFeet = ready();
        b.pos = { ...spot };
        const laid = ready();
        b.pos = { ...feet };
        if (!laid || !host.place!(b, () => laid)) throw new Error('The bed\'s one body was refused its place');
        began = state.clock.tick;
        b.slowMult = 1;
        return true;
      },
      step: (_s, _c, _h, b) => b.id === e.id && began >= 0,
    });
    until(bed, () => began >= 0);
    // Too near for a shot at the feet; the Flanker's and the Splitter's cards would begin where they stand.
    expect(atFeet === null).toBe(skirmisher);
    expect([e.ai['st'], e.contact, e.pos]).toEqual(['move', false, feet]);
    expect(placeOf(e)).not.toBeUndefined();
    bed.step(graceOf(bed), () => expect([e.ai['st'], e.contact, e.pos]).toEqual(['move', false, feet]));
  });

  it('the module\'s own card whose cap is full is not ready: the start is not asked while another body of the card is under way', () => {
    const bed = makeBed();
    // The first lesson beat of the role: its cap, as the director keeps its end.
    bed.state.director.own['lessonUntil'] = bed.state.clock.tick + bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
    const cap = planNumber('cut_in_active_cap_lesson');
    const c = CARRIERS[0]!;
    const others: Enemy[] = [];
    for (let i = 0; i < cap; i++) {
      const o = toItsSide(bed, put(bed, c.land, c.body, 'regular', c.near(bed) + i * cutIn(bed).minL / 4));
      o.slowMult = 0;
      others.push(o);
    }
    const e = farBody(bed, c);
    const underWay = (): number => others.filter((o) => o.ai['st'] !== 'move').length;
    const calls: number[] = [];
    rule({ start: (_s, _c, _h, b) => { if (b.id === e.id) calls.push(underWay()); return false; } });
    let full = 0;
    let free = 0;
    until(bed, () => {
      const ready = bed.state.clock.tick > e.onScreenTick + graceOf(bed);
      if (ready && underWay() >= cap) full += 1;
      else if (ready) free += 1;
      return full > 0 && free > graceOf(bed);
    });
    // Asked while the cap was free, never while it was full.
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.every((n) => n < cap)).toBe(true);
  });

  it('a freeze or a stun that catches a step: the rule is not asked, the place is kept, and the step goes on at the thaw', () => {
    const c = CARRIERS[1]!;
    const bed = makeBed();
    const e = farBody(bed, c);
    const spot = spotOf(bed, c, e);
    const feet = { ...e.pos };
    let began = false;
    let asks = 0;
    let on = true;
    rule({
      start: (_s, _c, host, b, ready) => {
        if (b.id !== e.id || began) return false;
        b.pos = { ...spot };
        const laid = ready();
        b.pos = { ...feet };
        began = laid !== null && host.place!(b, () => laid);
        return began;
      },
      step: (_s, _c, _h, b) => { if (b.id !== e.id || !began) return false; asks += 1; return on; },
    });
    until(bed, () => began);
    bed.step(3);
    expect(asks).toBe(3);
    const place = placeOf(e);
    const hold = graceOf(bed);
    e.stunUntil = bed.state.clock.tick + 1 + hold;
    bed.step(hold, () => expect(placeOf(e)).toBe(place));
    expect(asks).toBe(3);
    bed.step(2);
    expect(asks).toBe(3 + 2);
    expect(placeOf(e)).toBe(place);
    // A step that stood through no hold is not kept by one: the rule lets go, a stun follows, the place is given back.
    on = false;
    bed.step();
    e.stunUntil = bed.state.clock.tick + 1 + hold;
    bed.step(2);
    expect(placeOf(e)).toBeUndefined();
  });
});

describe('A land rule\'s march (LandRule.march)', () => {
  it('a body of the module\'s own cards between its cards: asked once a tick, after the step; while it says true no card begins, no pursuit runs, and the touch stands', () => {
    const bed = makeBed();
    const hook = bodyDef(bed.data, bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular').cards[0]!;
    const e = put(bed, 'LA1', 'Boar Raider', 'regular', (hook.minL + hook.rangeL) / 2);
    let on = true;
    let stepping = false;
    const marches: { tick: number; st: unknown }[] = [];
    let steps = 0;
    rule({
      step: (_s, _c, _h, b) => { if (b.id === e.id) steps += 1; return b.id === e.id && stepping; },
      march: (state, _c, host, b) => {
        if (b.id !== e.id) return false;
        marches.push({ tick: state.clock.tick, st: b.ai['st'] });
        // The rule's own move of the body: a step of its Walk, straight up.
        if (on) host.step(b, 0, host.stride(b, 'Walk'));
        return on;
      },
    });
    const from = { ...e.pos };
    const n = graceOf(bed) * 2;
    bed.step(n, () => {
      expect(e.ai['st']).toBe('move');
      expect(e.contact).toBe(bed.state.clock.tick >= e.onScreenTick + graceOf(bed));
    });
    expect(marches.map((m) => m.tick)).toEqual(Array.from({ length: n }, (_x, i) => marches[0]!.tick + i));
    expect(steps).toBe(n);
    // The rule's move alone: straight up by its Walk, never toward the rider.
    expect(e.pos.x).toBe(from.x);
    expect(e.pos.y).toBeGreaterThan(from.y);
    // A step that carries the body comes first: the march is not asked.
    stepping = true;
    bed.step(2);
    expect(marches.length).toBe(n);
    stepping = false;
    // Released, the body is its own again: it comes back to its card and begins it; through the card none is asked.
    on = false;
    until(bed, () => e.ai['st'] === 'tell');
    const asked = marches.length;
    until(bed, () => e.ai['st'] === 'recover');
    expect(marches.length).toBe(asked);
    expect(marches.every((m) => m.st === 'move')).toBe(true);
  });
});

describe('A cast\'s place within one tick of the module (Host.cast, Host.follow)', () => {
  it('a rule that lays its effect when a card ends: on no tick more places in use than the land has, a waiting body beside it', () => {
    const bed = makeBed();
    const budget = warningBudget(bed.state.meta.level.land);
    const rider = bed.state.rider.pos;
    const hook = bodyDef(bed.data, bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular').cards[0]!;
    // More ready bodies of two behaviours than the land has places, each held where its card begins.
    const bodies: Enemy[] = [];
    for (let i = 0; i <= budget; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const raider = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: rider.x + side * (hook.minL + hook.rangeL) / 2, y: rider.y + (i - budget / 2) * hook.rangeL / 4 });
      const hound = toItsSide(bed, bed.put(bodyId(bed.data, 'LA1', 'Gargoyle Hound'), 'regular', { x: rider.x + side * CARRIERS[0]!.near(bed), y: rider.y + (i + 1) * side }));
      raider.slowMult = 0;
      hound.slowMult = 0;
      bodies.push(raider, hound);
    }
    const far = { x: rider.x + 40, y: rider.y + 40 };
    let casts = 0;
    const life = bed.ctx.ticks(hook.strikeS + hook.recoveryS) * 2;
    rule({
      ended: (state, ctx, host, e) => {
        const at = { x: far.x + casts * 4, y: far.y };
        const tick = state.clock.tick;
        const laid = layRule(state, ctx, host, e, CAP, [{
          ownerId: e.id, owner: 'enemies', attack: RULE, class: NEUTRAL_CLASS, phase: 'tell',
          shape: { kind: 'circle', x: at.x, y: at.y, r: e.radius }, liveAt: tick + life, endAt: tick + life + life, once: true, raw: 0,
          effect: 'none', own: { hand: 'test.disk', stays: true },
        }]);
        if (laid) casts += 1;
      },
    });
    const standing = (): number => bed.state.hazards.filter((h) => h.attack === RULE && h.own['place'] === true && h.phase !== 'spent' && bed.state.clock.tick < h.endAt).length;
    const holding = (): number => bodies.filter((e) => !e.gone && placeOf(e) !== undefined).length;
    let full = 0;
    bed.step(life * 8 * (budget + 1), () => {
      const used = standing() + holding();
      expect(used, `places in use at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budget);
      if (standing() > 0 && used === budget) full += 1;
    });
    // The scene bit: effects were laid, and they stood with every place of the land in use.
    expect(casts).toBeGreaterThan(1);
    expect(full).toBeGreaterThan(0);
  });
});

describe('A land rule hears of each hazard of its own that leaves (LandRule.spent; O771)', () => {
  // The lords' agent's line of Dec 3, 2026, 4:32 PM MT: a rule's hazard that another hand spends after the
  // enemies' move leaves the list in the clean-up of the same tick, and the rule's tick never sees it.
  const mark = (bed: Bed, e: Enemy, name: string): Hazard => {
    const tick = bed.state.clock.tick;
    const far = bed.state.view.w;
    return addHazard(bed.state, {
      ownerId: e.id, owner: 'enemies', attack: name, class: NEUTRAL_CLASS, phase: 'live',
      shape: { kind: 'circle', x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y + far, r: e.radius },
      liveAt: tick, endAt: tick + graceOf(bed) * graceOf(bed), once: true, raw: 0, effect: 'none', own: { rule: name, stays: true },
    });
  };

  it('a hazard of the rule that another hand spends after the move: the rule is told in that tick\'s clean-up, once, while the hazard is still on the list', () => {
    const bed = makeBed();
    const e = put(bed, 'LA1', 'Boar Raider', 'regular', 0 - bed.state.view.w);
    const heard: { id: number; listed: boolean; phase: string; tick: number }[] = [];
    rule({ spent: (state, _ctx, _host, h) => void heard.push({ id: h.id, listed: state.hazards.includes(h), phase: h.phase, tick: state.clock.tick }) });
    const own = mark(bed, e, RULE);
    const kept = mark(bed, e, RULE);
    const others = mark(bed, e, 'Another rule');
    bed.step();
    expect(heard).toEqual([]);
    // Another hand's step, after the enemies' move and before their clean-up.
    bed.state.clock.tick += 1;
    enemies.move(bed.state, bed.ctx);
    own.phase = 'spent';
    others.phase = 'spent';
    enemies.cleanUp(bed.state, bed.ctx);
    expect(heard).toEqual([{ id: own.id, listed: true, phase: 'spent', tick: bed.state.clock.tick }]);
    // The spent ones have left; the one that stands was not named.
    expect(bed.state.hazards.includes(own)).toBe(false);
    expect(bed.state.hazards.includes(others)).toBe(false);
    expect(bed.state.hazards.includes(kept)).toBe(true);
    bed.step();
    expect(heard.length).toBe(1);
  });

  it('a hazard of the rule that the module\'s own move spends is told the same way, once', () => {
    const bed = makeBed();
    const e = put(bed, 'LA1', 'Boar Raider', 'regular', 0 - bed.state.view.w);
    const heard: number[] = [];
    rule({ spent: (_state, _ctx, _host, h) => void heard.push(h.id) });
    const own = mark(bed, e, RULE);
    own.phase = 'spent';
    bed.step();
    expect(heard).toEqual([own.id]);
    bed.step();
    expect(heard).toEqual([own.id]);
  });
});

