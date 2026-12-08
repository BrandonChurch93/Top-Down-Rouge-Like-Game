// A HELPER ITS BOSS SENDS, AND ONE IT STANDS STILL, IN THE MODULE'S OWN WALK (OWED O297; the contract's
// words `Enemy.goTo` and `Enemy.pausedUntil` of src/sim/contract/types.ts, read through `sentTo` and
// `pausedAt` of src/sim/contract/sent.ts; the lead's order of Dec 6, 2026, 10:11 PM MT: "a body with goTo
// walks to the place and stands there; a body with pausedUntil stands still until that tick; a body with
// neither key takes every step as today"). The plan's two lines: game-plan/boss-cards/LA3-blighted-mire.md
// l.141, "Already risen guards walk to the indicated bank"; game-plan/boss-cards/LA4-scorched-wastes.md
// l.158, "pauses that opposite flank's guards for 1.0 s".
// The words are written here as the boss writes them: on the body, beside `Enemy.holdAttackUntil` ("which
// the same boss writes beside it", types.ts), and taken off by a delete. The real module walks the body.
// Not a test of the view of the field: every bed is laid at a view of 1 by name. No number of the game is
// typed here: a length is a length of the plan, a count of ticks is of a time of the plan.
import { describe, expect, it } from 'vitest';
import { pausedAt, sentTo } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const LAND = 'LA3';
const dist = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const told = (bed: Bed, e: Enemy): boolean => e.act?.state === 'tell' || hazardsOf(bed, e).length > 0;

/** The land's body of a behaviour that plays the module's own cards, by the roster's word. */
function nameOf(bed: Bed, role: string): string {
  const land = bed.data.tables.rosters.find((l) => l.code === LAND);
  const row = land?.bodies.find((b) => b.fields['Behaviour']?.raw === role && bodyDef(bed.data, bodyId(bed.data, LAND, b.name), 'helper').cards.length > 0);
  if (!row) throw new Error(`The roster holds no ${LAND} body of the behaviour ${role}`);
  return row.name;
}

/** A tick's stride of the body at its own gait. */
function stride(bed: Bed, e: Enemy): number {
  return gaitSpeed(bed.data, bodyDef(bed.data, e.body, e.form).gait) / bed.data.stepHz;
}

/** The ticks of the arrival grace and one whole card of the body: long enough for a card to begin and end. */
function whole(bed: Bed, e: Enemy): number {
  const card = bodyDef(bed.data, e.body, e.form).cards[0]!;
  return bed.ctx.ticks(bed.data.number('arrival_grace_s') + card.tellS + card.strikeS + card.recoveryS + card.cooldownS) + 1;
}

/** The length of the plan the tests walk: how far a bank's stand sits inside the ring (LA3-blighted-mire.md l.140). */
const far = (bed: Bed): number => bed.data.number('bellcaptain.bank.inset_L');

/** A guard of the land west of the rider, twice the plan's length off: the rider is east of it, out of its stride for the test's time. */
function guard(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, LAND, nameOf(bed, 'Swarmer')), 'helper', { x: rider.x - far(bed) - far(bed), y: rider.y });
}

/** As its boss does beside a sending or a pause: no new tell before the tick. */
const holdBack = (e: Enemy, until: number): void => void (e.holdAttackUntil = until);

describe('a helper its boss sends walks to the place and stands there (Enemy.goTo; LA3-blighted-mire.md l.141)', () => {
  it('walks straight to the place at its own gait and not at the rider, a stride a tick, the last step onto the very place, facing the way it walks', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = guard(bed);
    const from = { ...e.pos };
    // A place north of it: the rider lies east, so a step at the rider is no step at the place.
    const place: Vec = { x: from.x, y: from.y - far(bed) };
    const step = stride(bed, e);
    const ticks = Math.ceil(dist(from, place) / step);
    holdBack(e, bed.state.clock.tick + ticks + ticks);
    e.goTo = place;
    expect(sentTo(e)).toBe(place);
    let left = dist(e.pos, place);
    for (let i = 0; i < ticks; i++) {
      bed.step();
      const now = dist(e.pos, place);
      expect(left - now).toBeCloseTo(Math.min(step, left));
      expect(e.pos.x).toBe(from.x);
      if (now > 0) expect(e.facing).toEqual({ x: 0, y: -1 });
      left = now;
    }
    expect(e.pos).toEqual({ x: place.x, y: place.y });
    // The word is its boss's: the walk reads it and never writes it or takes it off.
    expect(e.goTo).toBe(place);
    expect(place).toEqual({ x: from.x, y: from.y - far(bed) });
  }, RIDE_LIMIT_MS);

  it('stands on the place for as long as it is sent, its speed nought, facing the rider, however the rider moves', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = guard(bed);
    const place: Vec = { x: e.pos.x, y: e.pos.y - stride(bed, e) };
    const ticks = whole(bed, e);
    holdBack(e, bed.state.clock.tick + ticks + ticks);
    e.goTo = place;
    bed.step();
    expect(e.pos).toEqual({ x: place.x, y: place.y });
    bed.step(ticks, () => {
      // The rider rides on east, away from it: a body in its chase would follow.
      bed.state.rider.pos = { x: bed.state.rider.pos.x + stride(bed, e), y: bed.state.rider.pos.y };
      expect(e.pos).toEqual({ x: place.x, y: place.y });
      expect(e.vel).toEqual({ x: 0, y: 0 });
    });
    const r = dist(e.pos, bed.state.rider.pos);
    expect(e.facing!.x).toBeCloseTo((bed.state.rider.pos.x - e.pos.x) / r);
    expect(e.facing!.y).toBeCloseTo((bed.state.rider.pos.y - e.pos.y) / r);
  }, RIDE_LIMIT_MS);

  it('chases the rider again from the tick after the word is taken off', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = guard(bed);
    const place: Vec = { x: e.pos.x, y: e.pos.y - stride(bed, e) };
    holdBack(e, bed.state.clock.tick + whole(bed, e));
    e.goTo = place;
    bed.step();
    expect(e.pos).toEqual({ x: place.x, y: place.y });
    delete e.goTo;
    const before = dist(e.pos, bed.state.rider.pos);
    bed.step();
    expect(before - dist(e.pos, bed.state.rider.pos)).toBeCloseTo(stride(bed, e));
  }, RIDE_LIMIT_MS);
});

describe('a helper its boss stands still does not walk before the tick (Enemy.pausedUntil; LA4-scorched-wastes.md l.158)', () => {
  it('stands where it is on every tick before the one the word names, its speed nought, and takes its stride at the rider on that tick', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = guard(bed);
    const from = { ...e.pos };
    const ticks = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    const until = bed.state.clock.tick + ticks + 1;
    holdBack(e, until + ticks);
    e.pausedUntil = until;
    for (let i = 0; i < ticks; i++) {
      bed.step();
      expect(pausedAt(e, bed.state.clock.tick)).toBe(true);
      expect(e.pos).toEqual(from);
      expect(e.vel).toEqual({ x: 0, y: 0 });
    }
    bed.step();
    expect(bed.state.clock.tick).toBe(until);
    expect(dist(from, e.pos)).toBeCloseTo(stride(bed, e));
    expect(dist(e.pos, bed.state.rider.pos)).toBeLessThan(dist(from, bed.state.rider.pos));
    // The word is left to pass: the walk does not take it off.
    expect(e.pausedUntil).toBe(until);
  }, RIDE_LIMIT_MS);

  it('a paused body that is also sent stands until the pause ends and walks to the place then (types.ts, the PICK at pausedUntil)', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = guard(bed);
    const from = { ...e.pos };
    const place: Vec = { x: from.x, y: from.y - far(bed) };
    const ticks = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    const until = bed.state.clock.tick + ticks + 1;
    holdBack(e, until + ticks);
    e.pausedUntil = until;
    e.goTo = place;
    bed.step(ticks, () => expect(e.pos).toEqual(from));
    bed.step();
    expect(dist(from, e.pos)).toBeCloseTo(stride(bed, e));
    expect(dist(from, place) - dist(e.pos, place)).toBeCloseTo(stride(bed, e));
  }, RIDE_LIMIT_MS);

  it('the crowd does not shift a paused body: one that stands on the same spot gives way, the paused one keeps its place', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = guard(bed);
    const from = { ...e.pos };
    const other = bed.put(e.body, 'helper', { x: from.x, y: from.y });
    const ticks = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
    const until = bed.state.clock.tick + ticks + 1;
    for (const o of [e, other]) holdBack(o, until + ticks);
    e.pausedUntil = until;
    bed.step(ticks, () => expect(e.pos).toEqual(from));
    expect(dist(other.pos, from)).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it('a push of the rider\'s moves a paused body as on any tick (types.ts: "It is no stun ... a push or a carry of the rider\'s moves the body"): it goes as far as a twin that walks the push\'s way, less the twin\'s own stride', () => {
    const paused = makeBed(undefined, VIEW_OF_ONE);
    const plain = makeBed(undefined, VIEW_OF_ONE);
    const moved: number[] = [];
    for (const bed of [paused, plain]) {
      const e = guard(bed);
      const from = { ...e.pos };
      const ticks = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
      holdBack(e, bed.state.clock.tick + ticks + ticks);
      // The twin is sent west, the way the push goes and past where it ends, so that its stride and the push lie on one line.
      const push = bed.data.number('control_push_cap_L');
      if (bed === paused) e.pausedUntil = bed.state.clock.tick + ticks;
      else e.goTo = { x: from.x - push - far(bed), y: from.y };
      bed.modules.enemies.push!(bed.state, bed.ctx, { x: from.x + push, y: from.y }, push + push, push);
      bed.step();
      expect(e.pos.y).toBe(from.y);
      moved.push(from.x - e.pos.x);
    }
    expect(moved[0]).toBeGreaterThan(0);
    expect(moved[1]! - moved[0]!).toBeCloseTo(gaitSpeed(paused.data, bodyDef(paused.data, paused.state.enemies[0]!.body, 'helper').gait) / paused.data.stepHz);
  }, RIDE_LIMIT_MS);
});

describe('a body with neither word takes every step as before (the lead\'s order of Dec 6, 2026, 10:11 PM MT)', () => {
  it('a body whose pause has passed and that is sent nowhere walks, tells and strikes tick for tick as its twin that says no word', () => {
    const beds = [makeBed(undefined, VIEW_OF_ONE), makeBed(undefined, VIEW_OF_ONE)];
    const [a, b] = beds.map((bed) => guard(bed)) as [Enemy, Enemy];
    a.pausedUntil = beds[0]!.state.clock.tick;
    const ticks = whole(beds[0]!, a) + beds[0]!.ctx.ticks((far(beds[0]!) + far(beds[0]!)) / gaitSpeed(beds[0]!.data, bodyDef(beds[0]!.data, a.body, a.form).gait));
    let tells = 0;
    for (let i = 0; i < ticks; i++) {
      for (const bed of beds) bed.step();
      expect(a.pos).toEqual(b.pos);
      expect(a.vel).toEqual(b.vel);
      expect(a.facing).toEqual(b.facing);
      expect(a.act).toEqual(b.act);
      if (told(beds[1]!, b)) tells += 1;
    }
    // The ride was no idle one: the twin walked up to the rider and began its card.
    expect(tells).toBeGreaterThan(0);
    expect(dist(b.pos, beds[1]!.state.rider.pos)).toBeLessThan(far(beds[1]!));
  }, RIDE_LIMIT_MS);
});
