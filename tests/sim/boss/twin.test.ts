// The stronger Breaker's added attack, card B4 Twin Charge (game-plan/ENEMIES-bosses.md l.289 to l.298;
// l.203 "One added attack, slotted into the loop at a fixed place (it never replaces a plain attack)"):
// its place in the loop, its two tells and two runs, the Wall Stun after either run, the skid, and the second
// lane cancelled where it leaves no way out.
// Every expected number is read from the settings or from the plan's own line (plan-kit.ts).
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, hazard, hit, inside, laneOf, own, phaseLog, planNumber, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A hit a test builds: any amount under the boss's health; no number of the game. */
const HIT = 10;

/** The first fight of the stronger Breaker in a land: its level and its place among the level's fights. */
function dreadFight(land: number): { level: LevelId; fight: number } | null {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm === true);
    if (fight >= 0) return { level: `LA${land}.${lv.level}`, fight };
  }
  return null;
}

/** The Dread Ogre in the ring (land 1); the rider stands at the ring's middle, where the fixture put him. */
function dread(land = 1): BossFixture {
  const where = dreadFight(land);
  if (where === null) throw new Error(`land ${land} has no stronger Breaker`);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).kind).toBe('breaker');
  expect(own(f).strong).toBe(true);
  return f;
}

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

function place(f: BossFixture, pos: Vec): void {
  const b = bossBody(f);
  b.pos = { ...pos };
  b.prev = { ...pos };
}

/** The last tick of the rest that follows the Quake Stomp: the next tick tells the Twin Charge. */
function restBeforeTwin(f: BossFixture): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest after the Quake Stomp');
}

/** The Twin Charge told from a place of the test's, at a rider at a place of the test's. */
function tellTwin(f: BossFixture, ogreAt: Vec, riderAt: Vec): void {
  restBeforeTwin(f);
  place(f, ogreAt);
  rideTo(f, riderAt);
  // The tell locks at the top of the tick, before any walk: the two are where the test put them.
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('twin');
  expect(own(f).run).toBe(0);
  expect(bossBody(f).pos).toEqual(ogreAt);
  // The Ogre is not open when it tells: the Smash's open recovery is long over.
  expect(f.state.boss!.open).toBe(false);
}

/** The openings and closings since an event of the run, in order. */
function opensSince(f: BossFixture, since: number): boolean[] {
  return f.ctx.events.slice(since).flatMap((e) => (e.type === 'bossOpen' ? [e.open] : []));
}

/** Run to the last tick of the phase under way. */
function lastTickOf(f: BossFixture): void {
  until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the phase');
}

/**
 * A run laid with its middle on the ring's middle: it is whole, and so is a run back along it. The Ogre
 * stands half the Charge's length from the ring's middle. The ring holds the whole of such a lane.
 */
function half(f: BossFixture): number {
  const length = f.data.number('breaker.charge.length_L');
  expect(length / 2 + f.data.number('enemy_boss_hurt_radius_L')).toBeLessThan(ringOf(f).r);
  return length / 2;
}

function twinMarks(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.attack === 'Twin Charge');
}

describe('the loop of the stronger Breaker (ENEMIES-bosses.md l.289)', () => {
  it('plays the Twin Charge after the Quake Stomp and a rest, before the opening; the plain attacks keep their places', () => {
    const f = dread();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const extra = n('boss_first_loop_extra_tell_s');
    const restT = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const before = phaseLog(f, () => own(f).attack === 'twin');
    expect(before.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
      ['entry', '', T(planNumber('boss.entry_s'))],
      ['tell', 'charge', T(n('breaker.charge.tell_s') + extra)],
      ['strike', 'charge', T(n('breaker.charge.length_L') / n('breaker.charge.pace_L_per_s'))],
      ['recovery', 'charge', T(planNumber('breaker.charge.recovery_s'))],
      ['rest', 'charge', restT],
      ['tell', 'smash', T(n('breaker.smash.tell_s') + extra)],
      ['strike', 'smash', T(planNumber('breaker.smash.strike_s'))],
      ['recovery', 'smash', T(planNumber('breaker.smash.recovery_s'))],
      ['rest', 'smash', restT],
      ['tell', 'quake', T(n('breaker.quake.tell_s') + extra)],
      ['strike', 'quake', T(planNumber('breaker.quake.strike_s'))],
      ['recovery', 'quake', T(planNumber('breaker.quake.recovery_s'))],
      ['rest', 'quake', restT],
    ]);
    // The rider stood at the ring's middle all along, and the Ogre walked at him: the first lane ends in the wall.
    expect(own(f).phase).toBe('tell');
    expect(own(f).step).toBe(before.filter((p) => p.phase === 'tell').length);
    expect(own(f).toWall).toBe(true);
    const run = Math.max(1, T(own(f).lane / n('breaker.charge.pace_L_per_s')));
    const after = phaseLog(f, () => own(f).loop === 1);
    expect(after.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
      ['tell', 'twin', T(n('breaker.twin.tell_s') + extra)],
      ['strike', 'twin', run],
      ['wallStun', 'twin', T(n('breaker.wall_stun_s'))],
      ['opening', 'twin', T(n('boss_opening_s'))],
    ]);
    // The loop starts again with the Charge.
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).step).toBe(0);
  });

  it('the plain Breaker of the same land never plays it', () => {
    const land = levels.find((l) => l.number === 1)!;
    let level: LevelId | null = null;
    let fight = -1;
    for (const lv of land.levels) {
      fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
      if (fight >= 0) {
        level = `LA1.${lv.level}`;
        break;
      }
    }
    expect(level).not.toBeNull();
    const f = bossFixture({ level: level! });
    enter(f, fight);
    expect(own(f).strong).toBe(false);
    const log = phaseLog(f, () => own(f).loop === 2);
    expect(log.some((p) => p.attack === 'twin')).toBe(false);
    expect(twinMarks(f)).toEqual([]);
  });

  it('the stronger Breaker of every land that has one plays it, by its card\'s name', () => {
    let lands = 0;
    for (const land of levels) {
      if (dreadFight(land.number) === null) continue;
      lands += 1;
      const f = dread(land.number);
      until(f, () => own(f).attack === 'twin' && own(f).phase === 'tell', `land ${land.number}: the Twin Charge's tell`);
      expect(hazard(f).attack).toBe('Twin Charge');
      expect(hazard(f).class).toBe('Heavy');
    }
    expect(lands).toBeGreaterThan(0);
    console.log(`Twin Charge: told by the stronger Breaker of ${lands} lands`);
  });
});

describe('Twin Charge (card B4)', () => {
  it('its first lane is the Charge\'s lane, told for breaker.twin.tell_s; the first run is the Charge\'s run', () => {
    const f = dread();
    const ring = ringOf(f);
    const n = f.data.number;
    const a = half(f);
    const from = { x: ring.x - a, y: ring.y };
    tellTwin(f, from, { x: ring.x, y: ring.y });
    const h = hazard(f);
    const hurt = n('enemy_boss_hurt_radius_L');
    const length = n('breaker.charge.length_L');
    expect(h.phase).toBe('tell');
    // The lane is the card's rectangle, from the Ogre's front (the ruling BUILD-36); the shape it is told by
    // is that rectangle, the contract's box (lane.ts, laneTold; the row O779).
    const lane = laneOf(h);
    const want = { x0: from.x + hurt, y0: from.y, x1: from.x + hurt + length, y1: from.y, r: hurt };
    for (const k of ['x0', 'y0', 'x1', 'y1', 'r'] as const) expect(lane[k]).toBeCloseTo(want[k]);
    expect(h.shape.kind).toBe('box');
    if (h.shape.kind !== 'box') return;
    const drawn = { x: (want.x0 + want.x1) / 2, y: (want.y0 + want.y1) / 2, hx: (want.x1 - want.x0) / 2, hy: (want.y1 - want.y0) / 2, w: hurt };
    for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(h.shape[k]).toBeCloseTo(drawn[k]);
    // The first loop of the fight tells longer (l.146); never shorter than B1's tell (l.292).
    const tell = n('breaker.twin.tell_s') + n('boss_first_loop_extra_tell_s');
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(tell));
    expect(n('breaker.twin.tell_s')).toBeGreaterThanOrEqual(n('breaker.charge.tell_s'));
    expect(own(f).toWall).toBe(false);
    // The aim is locked: the rider rides off, the lane stays, the Ogre stands.
    rideTo(f, { x: ring.x, y: ring.y + a });
    until(f, () => own(f).phase === 'strike', 'the first run');
    expect(bossBody(f).pos.y).toBe(from.y);
    // The run: the whole lane at the Charge's pace; only the leading edge hurts.
    const runTicks = f.ctx.ticks(length / n('breaker.charge.pace_L_per_s'));
    expect(own(f).until - own(f).from).toBe(runTicks);
    lastTickOf(f);
    const b = bossBody(f);
    expect(b.pos.x).toBeCloseTo(from.x + length);
    expect(b.pos.y).toBeCloseTo(from.y);
    const edge = hazard(f).shape;
    expect(hazard(f).phase).toBe('live');
    // The front boss_leading_edge_L of the lane at that moment (card B1), and not the lane behind it.
    const deep = n('boss_leading_edge_L');
    expect(inside(edge, { x: b.pos.x + hurt - deep / 2, y: b.pos.y })).toBe(true);
    expect(inside(edge, { x: b.pos.x + hurt - deep - NEAR, y: b.pos.y })).toBe(false);
    expect(inside(edge, { x: from.x + hurt, y: from.y })).toBe(false);
  });

  it('when the first run ends a second lane appears at once from where the Ogre stopped, aimed at the rider then; a second run that stops short of the wall ends in the skid', () => {
    const f = dread();
    const ring = ringOf(f);
    const n = f.data.number;
    const T = (s: number) => f.ctx.ticks(s);
    const a = half(f);
    const from = { x: ring.x - a, y: ring.y };
    tellTwin(f, from, { x: ring.x, y: ring.y });
    const since = f.ctx.events.length;
    const first = hazard(f);
    until(f, () => own(f).phase === 'strike', 'the first run');
    lastTickOf(f);
    // The rider is back where the Ogre started when the first run ends: the second lane runs back.
    rideTo(f, from);
    const log = phaseLog(f, () => own(f).phase === 'opening');
    const extra = n('boss_first_loop_extra_tell_s');
    const run = T(n('breaker.charge.length_L') / n('breaker.charge.pace_L_per_s'));
    // No recovery between the runs; after the second, the skid, which the plan's line gives no name.
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
      ['strike', 'twin', 1],
      ['tell', 'twin', T(n('breaker.twin.tell_s') + extra)],
      ['strike', 'twin', run],
      ['recovery', 'twin', T(planNumber('breaker.twin.skid_s'))],
    ]);
    // Two lanes, one after the other: the first spent when the second showed.
    const marks = twinMarks(f);
    expect(marks.length).toBe(2);
    expect(marks[0]!.id).toBe(first.id);
    expect(marks.every((h) => h.phase === 'spent')).toBe(true);
    // Each run keeps its told lane on its hazard as the printed footprint (the contract's Hazard.mark), from
    // the tick its tell began: the middle of the line the Ogre ran out and back is in both.
    const middle = { x: from.x + n('breaker.charge.length_L') / 2, y: from.y };
    for (const h of marks) {
      expect(h.mark!.kind).toBe('lane');
      expect(h.mark!.from).toBe(h.tellAt);
      expect(h.liveAt - h.tellAt!).toBe(T(n('breaker.twin.tell_s') + extra));
      expect(inside(h.mark!.shape, middle)).toBe(true);
    }
    expect(marks[1]!.tellAt).toBe(marks[0]!.endAt);
    // It ran back to where it started, and was never open before the loop's own opening.
    expect(bossBody(f).pos.x).toBeCloseTo(from.x);
    expect(bossBody(f).pos.y).toBeCloseTo(from.y);
    expect(opensSince(f, since)).toEqual([true]);
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).loop).toBe(0);
  });

  it('the second lane is locked at the rider\'s place of the tick the first run ends, from the Ogre\'s front there', () => {
    const f = dread();
    const ring = ringOf(f);
    const n = f.data.number;
    const a = half(f);
    const from = { x: ring.x - a, y: ring.y };
    tellTwin(f, from, { x: ring.x, y: ring.y });
    until(f, () => own(f).phase === 'strike', 'the first run');
    lastTickOf(f);
    tick(f);
    // The tick the run ended: the second tell, on the same tick.
    expect(own(f).phase).toBe('tell');
    expect(own(f).run).toBe(1);
    const stop = { ...bossBody(f).pos };
    const rider = { ...f.state.rider.pos };
    const aim = Math.atan2(rider.y - stop.y, rider.x - stop.x);
    expect(own(f).aim).toBeCloseTo(aim);
    const hurt = n('enemy_boss_hurt_radius_L');
    const h = hazard(f);
    expect(h.phase).toBe('tell');
    const start = at(stop, aim, hurt);
    // The rider rides off through the tell: the lane does not follow, the Ogre does not move.
    const lane = laneOf(h);
    expect(lane.x0).toBeCloseTo(start.x);
    expect(lane.y0).toBeCloseTo(start.y);
    expect(lane.r).toBe(hurt);
    rideTo(f, { x: ring.x, y: ring.y - a });
    until(f, () => own(f).phase === 'strike', 'the second run');
    expect(hazard(f).id).toBe(h.id);
    expect(own(f).aim).toBeCloseTo(aim);
    expect(Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0)).toBeCloseTo(own(f).lane);
  });

  it('a second run that reaches the wall ends in the Wall Stun in the skid\'s place, open with the opening bonus', () => {
    const f = dread();
    const ring = ringOf(f);
    const n = f.data.number;
    const T = (s: number) => f.ctx.ticks(s);
    const a = half(f);
    const from = { x: ring.x - a, y: ring.y };
    tellTwin(f, from, { x: ring.x, y: ring.y });
    until(f, () => own(f).phase === 'strike', 'the first run');
    lastTickOf(f);
    // The rider stands on from where the Ogre stops, toward the wall behind it: a short second lane.
    rideTo(f, { x: ring.x + a + (ring.r - a) / 2, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).run).toBe(1);
    expect(own(f).toWall).toBe(true);
    expect(own(f).lane).toBeLessThan(n('breaker.charge.length_L'));
    const run = Math.max(1, T(own(f).lane / n('breaker.charge.pace_L_per_s')));
    const log = phaseLog(f, () => own(f).phase === 'opening');
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
      ['tell', 'twin', T(n('breaker.twin.tell_s') + n('boss_first_loop_extra_tell_s'))],
      ['strike', 'twin', run],
      ['wallStun', 'twin', T(n('breaker.wall_stun_s'))],
    ]);
    // Its front stands at the ring wall.
    const b = bossBody(f);
    expect(Math.hypot(b.pos.x - ring.x, b.pos.y - ring.y) + n('enemy_boss_hurt_radius_L')).toBeCloseTo(ring.r);
  });

  it('a first run that reaches the wall ends in the Wall Stun: the second run is cancelled before its lane shows, and the loop goes on to the opening', () => {
    const f = dread();
    const ring = ringOf(f);
    const n = f.data.number;
    // The Ogre at the ring's middle, the rider between it and the wall.
    tellTwin(f, { x: ring.x, y: ring.y }, { x: ring.x + ring.r / 2, y: ring.y });
    const since = f.ctx.events.length;
    expect(own(f).toWall).toBe(true);
    until(f, () => own(f).phase === 'wallStun', 'the Wall Stun');
    expect(f.state.boss!.open).toBe(true);
    expect(hit(f, HIT).dealt).toBeCloseTo(HIT * (1 + n('open_bonus_boss')));
    // Open on every tick from the stun's first to the opening's last.
    const log = phaseLog(f, () => {
      if (own(f).loop === 1) return true;
      expect(f.state.boss!.open).toBe(true);
      return false;
    });
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
      ['wallStun', 'twin', f.ctx.ticks(n('breaker.wall_stun_s'))],
      ['opening', 'twin', f.ctx.ticks(n('boss_opening_s'))],
    ]);
    // One lane of the Twin Charge was ever shown.
    expect(twinMarks(f).length).toBe(1);
    expect(own(f).run).toBe(0);
    // The stun's end and the opening's start fall on one tick: ONE stretch of open, one true at the stun's
    // start and one false at the opening's end (the lead's en20 of Dec 9, 2026: "one bossOpen true at the
    // start of a stretch of open and one false at its end, none between while state.boss.open stays true").
    // This line held [true, false, true, false] before that ruling: it was the fault, written down.
    expect(opensSince(f, since)).toEqual([true, false]);
    expect(f.state.boss!.open).toBe(false);
  });

  it('a second lane that would leave no way out is cancelled the same way, with the skid', () => {
    const f = dread();
    const ring = ringOf(f);
    const n = f.data.number;
    const a = half(f);
    const from = { x: ring.x - a, y: ring.y };
    tellTwin(f, from, { x: ring.x, y: ring.y });
    const since = f.ctx.events.length;
    until(f, () => own(f).phase === 'strike', 'the first run');
    lastTickOf(f);
    // The ring is made too small for a clear disk on the tick the first run ends (the test's own doing): no
    // place of the ring is a way out of any lane.
    const whole = ring.r;
    ring.r = n('way_out_clear_L') / 2 - NEAR;
    rideTo(f, from);
    tick(f);
    ring.r = whole;
    expect(own(f).run).toBe(1);
    expect(own(f).phase).toBe('recovery');
    expect(own(f).hazard).toBe(-1);
    expect(twinMarks(f).length).toBe(1);
    const log = phaseLog(f, () => own(f).phase !== 'recovery');
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([['recovery', 'twin', f.ctx.ticks(planNumber('breaker.twin.skid_s'))]]);
    expect(own(f).phase).toBe('opening');
    // Not open in the skid: open in the loop's own opening alone.
    expect(opensSince(f, since)).toEqual([true]);
  });

  it('a first lane that leaves no way out is not told: the Ogre plays its plain attack, checked in its turn, and rests in its place', () => {
    const f = dread();
    const ring = ringOf(f);
    restBeforeTwin(f);
    const whole = ring.r;
    ring.r = f.data.number('way_out_clear_L') / 2 - NEAR;
    place(f, { x: ring.x, y: ring.y });
    rideTo(f, { x: ring.x + ring.r / 2, y: ring.y });
    tick(f);
    ring.r = whole;
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(twinMarks(f)).toEqual([]);
    // The loop goes on from that place: the opening.
    until(f, () => own(f).phase !== 'rest', 'the end of the rest');
    expect(own(f).phase).toBe('opening');
  });

  it('a Rise again in the second tell spends the lane and starts the loop again from the Charge', () => {
    const f = dread();
    const ring = ringOf(f);
    const a = half(f);
    const from = { x: ring.x - a, y: ring.y };
    tellTwin(f, from, { x: ring.x, y: ring.y });
    until(f, () => own(f).phase === 'tell' && own(f).run === 1, 'the second tell');
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(f.state.hazards.every((h) => h.phase === 'spent')).toBe(true);
    expect(own(f).phase).toBe('rest');
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).step).toBe(0);
  });
});
