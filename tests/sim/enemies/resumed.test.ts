// O158, THE ENEMIES' CLAUSE: A RIDE TAKEN UP FROM THE STORE FINDS ITS BODIES LAID ANEW (the door `resumed` of
// the contract's `Resumable`, called by the loop's `resumeRide` alone, the enemies' before the director's).
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md:
//   l.119, H1: "Do not attempt to save moving attack shots or tell progress for resuming combat."
//   l.125, H4: "For waves, place the saved enemy counts at legal screen-edge positions, in stable order ...
//     Respawn them with their matching saved type and current health".
// THE ROW (work/INTEGRATION.md, O158, clause 2, as the contract's builder gave it on Dec 12, 2026, 6:48 PM MT):
//   "every body is moved to the directors own spawn place at the screens edge, body after body in id order,
//   its id, kind and health kept; its strike in progress, a status on it and a knock on it are dropped ("a
//   respawn by H4")". WHERE a body stands after is the director's half (tests/sim/director/resumed.test.ts).
// One clause a test, on the enemies' own bed (the real enemies, a stub for every other module):
//   1. no hazard of the enemies stands after the door, whoever of them laid it and whether it outlives its
//      body; a hazard of another owner stands as it was;
//   2. every body keeps its id, its kind, its health and its place in the list; no number of a body is
//      given out, no coin is drawn and no event is sent;
//   3. a strike in progress is dropped: the body is in no tell, strike or recovery, and plays on;
//   4. a status and a knock on a body are dropped, a slow and a stun with them;
//   5. what a body IS stays: a Small Child is a Small Child (it pays nothing and does not split);
//   6. a summon is a summon;
//   7. a Plunderer that has kicked has kicked;
//   8. a thing an elite planted (a part) goes with the strike that planted it, with no word;
//   9. a Crow of a sweep that was launched flies no second sweep: it rests its card's recovery and leaves;
//  10. what stands in the field for a hazard of a land rule is let go with the hazard (LandRule.spent);
//  11. the same save taken up twice gives the same state.
// THE KEEPER'S ROW O3475, behind O158 (Dec 12, 2026: "a crow flock not launched at the save is warned again
// whole and sweeps once"; exact-rules l.119, H1, "Do not attempt to save ... tell progress": the tell is not
// kept, the sweep is). Clause 9 stood on a flock in its warning and held the opposite; it is turned to a flock
// that was launched, and three clauses stand beside it:
//  12. a flock not launched at the door is warned again whole: no band after the door; on the enemies' next
//      step one band stands in its tell, the same lane, a whole warning of the stampede long from that step,
//      and every crow stands where it stood, in its tell;
//  13. that flock sweeps once: it is launched, its band goes live, it crosses and leaves with no kill and no
//      drop, and no second band is laid;
//  14. a crow held back while its flock was launched goes with its flock, be it the first of the list or
//      the last: no band is laid again, it rests and leaves (green before the cure and after: the guard of
//      the flock's reading, which reads a body before it in the list by its new bag and one after it by the
//      bag of the save).
// NOT HELD HERE: where a body stands (the director's file); the boss's bodies and hazards, the weapons'
// shapes, the rider (each owner's clause); the elites' second hand (src/sim/enemies/elites, its owner's).
// Not a test of the view: every bed is laid at a view of 1 by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, hashState, sharedStatus, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, SimEvent } from '../../../src/sim/contract/index';
import { attacking, bodyId, enemies } from '../../../src/sim/enemies/index';
import { playOf } from '../../../src/sim/enemies/plunderer';
import { num } from '../../../src/sim/enemies/reads';
import { RIDGE, RIDGE_RULE } from '../../../src/sim/enemies/ridges';
import { isSummon } from '../../../src/sim/enemies/summoner';
import { resumeRide } from '../../../src/sim/loop/index';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
/** The bound of a loop of this file, in steps: a length of the test's patience, no number of the game. */
const BOUND = 2_000;
/** A share of the test's own: a body hurt to this much of its health. */
const HURT_TO = 1 / 2;
/** A share of the test's own: how far below the rider a flock's lane lies, of the view's height. */
const LANE_BELOW = 1 / 4;
/** A number of a barrier, as the field would give one: any whole number. */
const A_SOLID = 7;

const FUSE = 'Lit Fuse, Sapper';
const RAISE = 'Raise, Summoner';
const SPLIT = 'Split, Splitter on death';
const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';
const SAPPER = { land: 'LA1', name: 'Siege Sapper' };
const SWARM = { land: 'LA2', name: 'Briar Thrall' };
const CASTER = { land: 'LA2', name: 'Coven Hexer' };
const SPLITTER = { land: 'LA4', name: 'Sand Wraith' };
const RUNNER = { land: 'LA1', name: 'Camp Looter' };
const CROW = { land: 'LA1', name: 'Carrion Crow-Swarm' };

const bed1 = (): Bed => makeBed(undefined, VIEW_OF_ONE);
/** The rider's own radius, by the data's name. */
const riderR = (bed: Bed): number => bed.data.number('rider_body_radius_L');
const grace = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));
const mine = (bed: Bed): Enemy[] => bed.state.enemies.filter((e) => e.owner === 'enemies' && !e.gone);
const of = <T extends SimEvent['type']>(events: readonly SimEvent[], type: T): SimEvent[] => events.filter((ev) => ev.type === type);

/** A body of a land's roster, `d` to the right of the rider. */
function put(bed: Bed, who: { land: string; name: string }, form: Enemy['form'], d: number, dy = 0): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, who.land, who.name), form, { x: rider.x + d, y: rider.y + dy });
}

/** The door, as the loop calls it: on the state and the ctx of the bed. The events it sent. */
function door(bed: Bed): SimEvent[] {
  bed.ctx.takeEvents();
  if (enemies.resumed === undefined) throw new Error('the enemies have no door `resumed` (O158, clause 2)');
  enemies.resumed(bed.state, bed.ctx);
  return bed.ctx.takeEvents();
}

/** Step until `stop` holds; true when it did within the bound. */
function until(bed: Bed, stop: () => boolean): boolean {
  for (let i = 0; i < BOUND && !stop(); i++) bed.step();
  return stop();
}

/** A Sapper in the middle of its fuse's range, held where it stands, with its fuse lit: a hazard of its own stands. */
function lit(bed: Bed): Enemy {
  const e = put(bed, SAPPER, 'regular', num(FUSE, 'range_L') * HURT_TO);
  e.slowMult = 0;
  expect(until(bed, () => attacking(e) && hazardsOf(bed, e).length > 0), 'the witness: a fuse is lit').toBe(true);
  return e;
}

/** The lane of a band: where it lies, its heading, its length and the sweep it is of. */
const laneOf = (h: Hazard) => ({ x: h.own['x'], y: h.own['y'], dx: h.own['dx'], dy: h.own['dy'], len: h.own['len'], sweep: h.own['sweep'], fly: h.own['fly'] });

/**
 * A flock of two formed outside the left edge, heading right, its lane through the view and clear of the
 * rider (below him by a quarter of the view's height, a share of the test's own), its lane told and half of
 * the way from the telling to its launch gone: every crow in its tell.
 */
function warnedFlock(): { bed: Bed; flock: Enemy[]; band: () => Hazard[]; told: Hazard } {
  const bed = bed1();
  const { state } = bed;
  const out = state.view.w / 2 + bed.data.number('spawn_ring_margin_L');
  const crow = bodyId(bed.data, CROW.land, CROW.name);
  const flock = [0, 1].map((rank) => bed.put(crow, 'event', { x: state.view.x - out - rank * riderR(bed), y: state.view.y + state.view.h * LANE_BELOW }, 1, { x: 1, y: 0 }));
  const band = (): Hazard[] => state.hazards.filter((h) => h.own['hand'] === 'crow.band' && h.phase !== 'spent');
  expect(until(bed, () => band().length > 0), 'the witness: the sweep is told').toBe(true);
  expect(band()[0]!.own['len'], 'the witness: the lane crosses the view').toBeGreaterThan(0);
  expect(state.view.h * LANE_BELOW, 'the witness: the rider stands clear of the lane').toBeGreaterThan(num(SWEEP, 'laneWidth_L') / 2 + riderR(bed));
  const launch = band()[0]!.own['launch'] as number;
  bed.step(Math.floor((launch - state.clock.tick) * HURT_TO));
  expect(state.clock.tick, 'the witness: before the launch').toBeLessThan(launch);
  expect(flock.map((o) => o.act?.state), 'the witness: every crow in its tell').toEqual(flock.map(() => 'tell'));
  return { bed, flock, band, told: structuredClone(band()[0]!) };
}

/** A hazard of the test's own, in its tell for the length of the bound. */
function laid(bed: Bed, owner: Hazard['owner'], ownerId: number, own: Hazard['own']): Hazard {
  const tick = bed.state.clock.tick;
  const at = bed.state.rider.pos;
  return addHazard(bed.state, {
    ownerId, owner, attack: 'a mark of the test', class: 'Graze', phase: 'tell', shape: { kind: 'circle', x: at.x, y: at.y, r: riderR(bed) },
    liveAt: tick + BOUND, endAt: tick + BOUND, once: false, raw: 0, own,
  });
}

describe('O158, the enemies\' clause: a ride taken up from the store finds its bodies laid anew (exact-rules l.119, l.125)', () => {
  it('1. no hazard of the enemies stands after the door: a strike under way, a mark of no body, one that outlives its body; another owner\'s stands as it was', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const e = lit(bed);
    laid(bed, 'enemies', -1, { event: 'ambush' });
    laid(bed, 'enemies', e.id, { stays: true });
    const other = laid(bed, 'boss', -1, {});
    const was = structuredClone(other);
    expect(bed.state.hazards.filter((h) => h.owner === 'enemies').length, 'the witness').toBeGreaterThan(2);
    door(bed);
    expect(bed.state.hazards.filter((h) => h.owner === 'enemies')).toEqual([]);
    expect(bed.state.hazards).toEqual([was]);
  });

  it('2. every body keeps its id, its kind, its health and its place in the list; no number is given out, no coin drawn, no event sent', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const a = lit(bed);
    const b = put(bed, SWARM, 'event', bed.state.view.w);
    const c = put(bed, SAPPER, 'elite', bed.state.view.w, bed.state.view.h);
    const d = put(bed, SWARM, 'helper', 0 - bed.state.view.w);
    b.hp = b.maxHp * HURT_TO;
    c.hp = c.maxHp * HURT_TO;
    const kept = (e: Enemy) => ({
      id: e.id, body: e.body, role: e.role, hpClass: e.hpClass, form: e.form, owner: e.owner, hp: e.hp, maxHp: e.maxHp, radius: e.radius,
      hurtRadius: e.hurtRadius, contactClass: e.contactClass, carriesGold: e.carriesGold, spawnTick: e.spawnTick, gone: e.gone,
    });
    const before = bed.state.enemies.map(kept);
    expect(before.map((k) => k.id)).toEqual([a.id, b.id, c.id, d.id]);
    const next = structuredClone(bed.state.nextId);
    const coins = bed.ctx.stream('gold.carrier').draws;
    const sent = door(bed);
    expect(bed.state.enemies.map(kept)).toEqual(before);
    expect(bed.state.nextId.enemy).toBe(next.enemy);
    expect(bed.ctx.stream('gold.carrier').draws).toBe(coins);
    expect(sent).toEqual([]);
  });

  it('3. a strike in progress is dropped: the body is in no tell, strike or recovery, shows none, stands still, and plays on to its next', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const e = lit(bed);
    expect(e.act, 'the witness: the body shows its strike').toBeDefined();
    door(bed);
    expect(attacking(e)).toBe(false);
    expect(e.act).toBeUndefined();
    expect(e.pose).toBeUndefined();
    expect(e.vel).toEqual({ x: 0, y: 0 });
    expect(e.targetable).toBe(true);
    expect(e.contact).toBe(false);
    expect(e.onScreenTick).toBeLessThan(0);
    // And it plays on: the arrival grace anew, then its fuse again.
    expect(until(bed, () => attacking(e) && hazardsOf(bed, e).length > 0)).toBe(true);
  });

  it('4. a status and a knock on a body are dropped, and a slow and a stun with them', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const e = put(bed, SWARM, 'regular', riderR(bed));
    bed.step();
    enemies.push!(bed.state, bed.ctx, bed.state.rider.pos, bed.state.view.w, riderR(bed));
    expect(sharedStatus(e).push, 'the witness: a knock waits on the body').toBeDefined();
    e.status['a status of the test'] = { until: bed.state.clock.tick + BOUND };
    e.slowMult = HURT_TO;
    e.stunUntil = bed.state.clock.tick + BOUND;
    door(bed);
    expect(e.status).toEqual({});
    expect(e.slowMult).toBe(1);
    expect(e.stunUntil).toBe(0);
  });

  it('5. a Small Child is a Small Child after the door: it names its parent, pays nothing and does not split', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const e = put(bed, SPLITTER, 'regular', riderR(bed));
    bed.step();
    enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(until(bed, () => mine(bed).length > 0), 'the witness: the brood rose').toBe(true);
    bed.step(bed.ctx.ticks(num(SPLIT, 'rise_s')));
    const brood = mine(bed);
    door(bed);
    expect(mine(bed).map((o) => o.id)).toEqual(brood.map((o) => o.id));
    for (const child of brood) {
      expect(child.ai['small'], `the child ${child.id}`).toBe(1);
      expect(child.ai['parent']).toBe(e.id);
      expect(child.parent).toBe(e.id);
    }
    const drops = bed.calls.drops.length;
    const count = bed.state.enemies.length;
    enemies.kill(bed.state, bed.ctx, brood[0]!.id, null);
    bed.step(bed.ctx.ticks(num(SPLIT, 'tell_s')) + bed.ctx.ticks(num(SPLIT, 'rise_s')) + grace(bed));
    expect(bed.calls.drops.length).toBe(drops);
    expect(bed.state.hazards.filter((h) => typeof h.own['hand'] === 'string' && h.own['hand'].startsWith('splitter.'))).toEqual([]);
    // One body the fewer, the child killed above: counted off the list of the killed.
    const killed = [brood[0]];
    expect(mine(bed).length).toBe(count - killed.length);
  });

  it('6. a summon is a summon after the door', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const caster = put(bed, CASTER, 'regular', (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) * HURT_TO);
    caster.slowMult = 0;
    const adds = (): Enemy[] => mine(bed).filter((o) => o.parent === caster.id);
    expect(until(bed, () => adds().length > 0), 'the witness: the Raise bore its children').toBe(true);
    const born = adds();
    expect(born.every((o) => isSummon(o)), 'the witness').toBe(true);
    door(bed);
    expect(adds().map((o) => o.id)).toEqual(born.map((o) => o.id));
    expect(born.every((o) => isSummon(o))).toBe(true);
  });

  it('7. a Plunderer that has kicked has kicked after the door, and its other clocks are new', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const e = put(bed, RUNNER, 'regular', riderR(bed));
    bed.step();
    // The hand's own word of its one kick, as its `think` writes it (plunderer.ts, Play.kicked).
    playOf(e).kicked = true;
    expect(playOf(e).seenAt, 'the witness: the runner was seen').toBeGreaterThanOrEqual(0);
    door(bed);
    expect(playOf(e).kicked).toBe(true);
    expect(playOf(e).seenAt).toBeLessThan(0);
  });

  it('8. a thing an elite planted goes with the strike that planted it: it is off the list, with no kill, no drop and no word', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const holder = put(bed, SAPPER, 'elite', bed.state.view.w);
    const part = enemies.spawn(bed.state, bed.ctx, {
      body: holder.body, form: 'part', pos: { x: holder.pos.x, y: holder.pos.y + holder.radius + holder.radius }, hpMult: 1, hp: null, slot: -1, parent: holder.id,
    });
    const kills = bed.state.stats.kills;
    const sent = door(bed);
    expect(bed.state.enemies.map((o) => o.id)).toEqual([holder.id]);
    expect(part.gone).toBe(true);
    expect(holder.gone).toBe(false);
    expect(bed.state.stats.kills).toBe(kills);
    expect(bed.calls.drops).toEqual([]);
    expect(sent).toEqual([]);
  });

  it('9. a Crow of a sweep that was launched flies no second sweep: no band is laid again, it rests its card\'s recovery and leaves with no kill and no drop', { timeout: LIMIT_MS }, () => {
    const { bed, flock, band } = warnedFlock();
    const { state } = bed;
    expect(until(bed, () => flock.every((o) => o.act?.state === 'strike')), 'the witness: the flock is launched').toBe(true);
    const kills = state.stats.kills;
    door(bed);
    expect(band()).toEqual([]);
    expect(flock.map((o) => o.gone)).toEqual([false, false]);
    bed.events.length = 0;
    const rest = bed.ctx.ticks(num(SWEEP, 'recovery_s'));
    bed.step(rest - 1, () => expect(band()).toEqual([]));
    expect(flock.map((o) => o.gone), 'through its recovery').toEqual([false, false]);
    // Two steps more: the last tick of the recovery, and the tick after it on which the body leaves.
    const leaving = ['the last tick of the recovery', 'the tick it leaves on'];
    bed.step(leaving.length, () => expect(band()).toEqual([]));
    expect(flock.map((o) => o.gone)).toEqual([true, true]);
    expect(state.stats.kills).toBe(kills);
    expect(of(bed.events, 'enemyKilled')).toEqual([]);
    expect(bed.calls.drops).toEqual([]);
  });

  it('12. a flock not launched at the door is warned again whole: no band after the door; on the next step one band in its tell, the same lane, a whole warning long, every crow where it stood and in its tell', { timeout: LIMIT_MS }, () => {
    const { bed, flock, band, told } = warnedFlock();
    const stood = flock.map((o) => ({ ...o.pos }));
    door(bed);
    expect(band()).toEqual([]);
    bed.step();
    const again = band();
    expect(again.map(laneOf)).toEqual([laneOf(told)]);
    const whole = bed.ctx.ticks(bed.data.number('ev_stampede_warn_s'));
    expect(again.map((h) => [h.phase, h.liveAt - (h.mark?.from ?? NaN)])).toEqual([['tell', whole]]);
    expect(again[0]!.liveAt, 'the witness: the first warning would have ended sooner').toBeGreaterThan(told.liveAt);
    expect(flock.map((o) => ({ ...o.pos }))).toEqual(stood);
    expect(flock.map((o) => o.act?.state)).toEqual(flock.map(() => 'tell'));
  });

  it('13. a flock not launched at the door sweeps once: it is launched, its band goes live, it crosses and leaves with no kill and no drop, and no second band is laid', { timeout: LIMIT_MS }, () => {
    const { bed, flock, band } = warnedFlock();
    const kills = bed.state.stats.kills;
    door(bed);
    bed.events.length = 0;
    const seen = new Set<number>();
    let live = false;
    let struck = false;
    for (let i = 0; i < BOUND && flock.some((o) => !o.gone); i++) {
      bed.step();
      for (const h of band()) {
        seen.add(h.id);
        if (h.phase === 'live') live = true;
      }
      if (flock.every((o) => o.act?.state === 'strike')) struck = true;
    }
    expect(struck, 'the flock was launched').toBe(true);
    expect(live, 'its band was live').toBe(true);
    expect(flock.map((o) => o.gone), 'the flock left').toEqual([true, true]);
    expect(seen.size, 'one band and no second').toBe(1);
    expect(bed.state.stats.kills).toBe(kills);
    expect(of(bed.events, 'enemyKilled')).toEqual([]);
    expect(bed.calls.drops).toEqual([]);
  });

  it.each([['the last of the list', 1], ['the first of the list', 0]] as const)('14. a crow held back while its flock was launched goes with its flock (%s): no band is laid again, it rests its card\'s recovery and leaves', { timeout: LIMIT_MS }, (_which, at) => {
    const { bed, flock, band } = warnedFlock();
    const held = flock[at];
    const first = flock[1 - at];
    // Held past the launch by a stun of the test's own, the length of the bound.
    held!.stunUntil = bed.state.clock.tick + BOUND;
    expect(until(bed, () => first!.act?.state === 'strike'), 'the witness: the flock is launched').toBe(true);
    expect(held!.act?.state, 'the witness: the held crow is not').toBe('tell');
    door(bed);
    const rest = bed.ctx.ticks(num(SWEEP, 'recovery_s'));
    let laid = 0;
    // The recovery, and the tick after it on which a body leaves.
    for (let i = 0; i <= rest; i++) {
      bed.step();
      laid += band().length;
    }
    expect(laid).toBe(0);
    expect(flock.map((o) => o.gone)).toEqual([true, true]);
  });

  it('10. what stands in the field for a hazard of a land rule is let go with it: a ridge\'s crest is lowered, once, by the field\'s own door', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    const lowered: number[] = [];
    bed.modules.field = { ...bed.modules.field, lower: (_s, _c, id) => { lowered.push(id); return true; } };
    // A ridge that stands, as its rule keeps it (ridges.ts: the rule's name, the hand's word, the number of its crest).
    laid(bed, 'enemies', -1, { rule: RIDGE_RULE, hand: RIDGE, solid: A_SOLID });
    door(bed);
    expect(lowered).toEqual([A_SOLID]);
    expect(bed.state.hazards).toEqual([]);
  });

  it('11. the same save taken up twice gives the same state, and a save taken up is not the save', { timeout: LIMIT_MS }, () => {
    const bed = bed1();
    lit(bed);
    put(bed, SWARM, 'event', bed.state.view.w);
    const modules = { ...stubModules(), enemies };
    const save = structuredClone(bed.state);
    const first = resumeRide(structuredClone(save), modules);
    const second = resumeRide(structuredClone(save), modules);
    expect(first.hash()).toBe(second.hash());
    expect(first.state).toEqual(second.state);
    expect(first.hash()).not.toBe(hashState(save));
  });
});
