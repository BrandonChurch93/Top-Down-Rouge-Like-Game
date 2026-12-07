// The end of a Skirmisher's shot, said to the listeners (the contract's event `hazardEnded`, V2 and V7:
// "a hazard is over: a shot ended, hit or missed"; game-plan/SOUND.md l.453, E066, "A shot stops on the
// ground or a wall": "A bolt, javelin, glob or bolt of light that missed ends at a wall or at its longest
// reach"). The real module on the contract's fixture; the last test is the real loop with the real rider.
// Every length and time is read from the data.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { firstRideStart, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, Modules, SimEvent, Solid } from '../../../src/sim/contract/index';
import { settingNumber } from '../../../src/data/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { createSim } from '../../../src/sim/loop/index';
import { rider as riderModule } from '../../../src/sim/rider/index';
import { SEED } from '../director/driver';
import { makeBed } from './driver';
import type { Bed } from './driver';

const BOLT = 'Single Bolt, Skirmisher';
const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
const SHOT = 'skirmisher.shot';
const REACH = num(BOLT, 'shotReach_L');
const MID = (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;

type Ended = Extract<SimEvent, { type: 'hazardEnded' }>;
const ended = (events: readonly SimEvent[]): Ended[] => events.filter((e): e is Ended => e.type === 'hazardEnded');
const shots = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === SHOT);
const most = (bed: Bed): number => bed.ctx.ticks(settingNumber('despawn_far_delay_s'));

/** A shooter on the rider's line, in the middle of its band, played to the tick its shot leaves. */
function released(land = 'LA1', name = 'Brigand Crossbowman', form: EnemyForm = 'regular'): { bed: Bed; e: Enemy; first: Hazard[] } {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, land, name), form, { x: rider.x + MID, y: rider.y });
  let left = most(bed);
  while (shots(bed, e).length === 0 && left-- > 0) bed.step();
  const first = shots(bed, e);
  expect(first.length).toBeGreaterThan(0);
  expect(ended(bed.events)).toEqual([]);
  return { bed, e, first };
}

/** The rider off every shot's line, farther than a shot reaches. */
function rideOff(bed: Bed): void {
  bed.state.rider.pos = { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y + REACH + REACH };
  bed.state.rider.prev = { ...bed.state.rider.pos };
}

/** Play on until no shot of the body is in the list; the tick the last one left it. */
function toTheEnd(bed: Bed, e: Enemy): number {
  let left = most(bed);
  while (shots(bed, e).length > 0 && left-- > 0) bed.step();
  expect(shots(bed, e)).toEqual([]);
  return bed.state.clock.tick;
}

describe('hazardEnded: the end of a Skirmisher\'s shot (SOUND.md E066)', () => {
  it('a bolt that flies to its reach: one event, a miss, its shooter\'s, on the tick it leaves the list', () => {
    const { bed, e, first } = released();
    rideOff(bed);
    const endAt = first[0]!.endAt;
    const at = toTheEnd(bed, e);
    expect(at).toBe(endAt);
    const said = ended(bed.events);
    expect(said.length).toBe(1);
    expect(said[0]).toMatchObject({ type: 'hazardEnded', attack: first[0]!.attack, hit: false, id: e.id, body: e.body, tick: at });
  });

  it('a bolt a wall ends: one event, a miss, before its reach\'s time', () => {
    const { bed, e, first } = released();
    rideOff(bed);
    // A wall across the bolt's own line, half its reach on.
    const from = first[0]!.prev!;
    const step = hypot(first[0]!.own['vx'] as number, first[0]!.own['vy'] as number);
    const dir = { x: (first[0]!.own['vx'] as number) / step, y: (first[0]!.own['vy'] as number) / step };
    const wall: Solid = { id: 1, class: 'wall', shape: { kind: 'circle', x: from.x + dir.x * (REACH / 2), y: from.y + dir.y * (REACH / 2), r: num(BOLT, 'shotDiameter_L') } };
    bed.state.field.solids = [wall];
    const at = toTheEnd(bed, e);
    expect(at).toBeLessThan(first[0]!.endAt);
    const said = ended(bed.events);
    expect(said.length).toBe(1);
    expect(said[0]).toMatchObject({ attack: first[0]!.attack, hit: false, id: e.id, body: e.body, tick: at });
  });

  it('a bolt the rider\'s step spent (it landed): one event, a hit', () => {
    const { bed, e, first } = released();
    // As the rider's step does on a landed hit, between two moves of the enemies (src/sim/rider/index.ts,
    // "A shot is spent by its first landed hit").
    first[0]!.phase = 'spent';
    bed.step();
    const said = ended(bed.events);
    expect(said.length).toBe(1);
    expect(said[0]).toMatchObject({ attack: first[0]!.attack, hit: true, id: e.id, body: e.body, tick: bed.state.clock.tick });
    bed.step(bed.ctx.ticks(num(BOLT, 'recovery_s')));
    expect(ended(bed.events).length).toBe(1);
  });

  it('a bolt spent between the enemies\' move and their clean-up, where the rider\'s takeHits stands in a tick: a hit', () => {
    const { bed, e, first } = released();
    bed.state.clock.tick += 1;
    enemies.move(bed.state, bed.ctx);
    expect(first[0]!.phase).toBe('live');
    first[0]!.phase = 'spent';
    enemies.cleanUp(bed.state, bed.ctx);
    const said = ended(bed.ctx.takeEvents());
    expect(said.length).toBe(1);
    expect(said[0]).toMatchObject({ attack: first[0]!.attack, hit: true, id: e.id, body: e.body, tick: bed.state.clock.tick });
    expect(shots(bed, e)).toEqual([]);
  });

  it('a fan that misses: each ray its own event, a miss; a fan of which one ray landed: each ray one event, a hit', () => {
    const miss = released('LA1', 'Brigand Crossbowman', 'elite');
    expect(miss.first.length).toBeGreaterThan(1);
    rideOff(miss.bed);
    toTheEnd(miss.bed, miss.e);
    expect(ended(miss.bed.events).map((x) => x.hit)).toEqual(miss.first.map(() => false));

    const hit = released('LA1', 'Brigand Crossbowman', 'elite');
    hit.first[0]!.phase = 'spent';
    toTheEnd(hit.bed, hit.e);
    const said = ended(hit.bed.events);
    expect(said.map((x) => x.hit)).toEqual(hit.first.map(() => true));
    expect(said.every((x) => x.id === hit.e.id && x.body === hit.e.body)).toBe(true);
  });

  it('a bolt that goes with its shooter was cancelled: no event', () => {
    const { bed, e } = released();
    rideOff(bed);
    enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.step(bed.ctx.ticks(num(BOLT, 'recovery_s')));
    expect(bed.state.hazards.filter((h) => h.own['hand'] === SHOT)).toEqual([]);
    expect(ended(bed.events)).toEqual([]);
  });

  it('a Toad\'s glob outlives its Toad (l.269) and ends at its reach: one event, a miss, in the dead Toad\'s name', () => {
    const { bed, e, first } = released('LA3', 'Venom Toad');
    rideOff(bed);
    const { id, body } = e;
    enemies.kill(bed.state, bed.ctx, id, null);
    let left = most(bed);
    while (bed.state.hazards.some((h) => h.own['hand'] === SHOT) && left-- > 0) bed.step();
    const said = ended(bed.events);
    expect(said.length).toBe(first.length);
    expect(said[0]).toMatchObject({ attack: first[0]!.attack, hit: false, id, body });
  });

  it('a shot the rider\'s rise cleared was cancelled: no event', () => {
    const { bed, e, first } = released();
    // As the rider's rise does (src/sim/rider/index.ts, rise: "Every enemy shot in flight and every tell or
    // mark is cleared").
    bed.state.stats.rises += 1;
    for (const h of first) h.phase = 'spent';
    bed.step(bed.ctx.ticks(num(BOLT, 'recovery_s')));
    expect(shots(bed, e)).toEqual([]);
    expect(ended(bed.events)).toEqual([]);
  });

  it('no other hazard of the enemies says it: a Toad\'s pool and its marks end with no event', () => {
    const { bed, e, first } = released('LA3', 'Venom Toad');
    rideOff(bed);
    toTheEnd(bed, e);
    expect(ended(bed.events).length).toBe(first.length);
    // On until the pool the glob left, and every mark of the Toad, is over.
    let left = most(bed);
    let pools = 0;
    while (left-- > 0) {
      const mine = bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] !== SHOT);
      pools = Math.max(pools, mine.length);
      if (pools > 0 && mine.length === 0) break;
      e.slowMult = 0;
      bed.step();
      if (shots(bed, e).length > 0) break;
    }
    expect(pools).toBeGreaterThan(0);
    expect(ended(bed.events).length).toBe(first.length);
    expect(ended(bed.events).every((x) => x.attack === first[0]!.attack)).toBe(true);
    expect(ACID.startsWith(first[0]!.attack)).toBe(true);
  });

  it('the real loop and the real rider: a bolt that lands on the standing knight says a hit, with his riderHit before it', () => {
    const modules: Modules = { ...stubModules(), enemies, rider: riderModule };
    const sim = createSim(firstRideStart(), SEED, 'computer', modules);
    // The lead's addendum 042 (kit/addenda/042-no-hurt-before-the-first-steer.md; the rider's builder's mail of
    // Dec 6, 2026, 11:07 AM MT): no hit lands on the knight from a level's first step until his first steer
    // that is not nought, or until ticks(teach_ride_caption_s) of the level. This knight stands, so the level
    // is ridden past that caption before the Crossbowman is born; without the addendum the wait changes
    // nothing (the director is a stub and no body is in play).
    const stood = { x: sim.state.rider.pos.x, y: sim.state.rider.pos.y };
    for (let i = sim.ctx.ticks(settingNumber('teach_ride_caption_s')); i > 0; i--) sim.step();
    expect(sim.state.rider.pos).toEqual(stood);
    const rider = sim.state.rider.pos;
    const e = enemies.spawn(sim.state, sim.ctx, { body: bodyId(sim.data, 'LA1', 'Brigand Crossbowman'), form: 'regular', pos: { x: rider.x + MID, y: rider.y }, hpMult: 1, hp: null, slot: -1 });
    const events: SimEvent[] = [];
    let left = sim.ctx.ticks(settingNumber('despawn_far_delay_s'));
    while (ended(events).length === 0 && left-- > 0) events.push(...sim.step().events);
    const said = ended(events);
    expect(said.length).toBe(1);
    expect(said[0]).toMatchObject({ hit: true, id: e.id, body: e.body });
    const hurt = events.filter((x) => x.type === 'riderHit' && x.from === e.id);
    expect(hurt.length).toBe(1);
    expect(hurt[0]!.tick).toBeLessThanOrEqual(said[0]!.tick);
    expect(said[0]!.tick - hurt[0]!.tick).toBeLessThanOrEqual(1);
  });
});
