// How often the loop of each boss of LA1.1 offers the rider an opening, in ticks of fight, against a rider
// who does what the cards ask of him and against a rider who only kites (the lead's question of 7:06 PM, Dec 2).
// The rider here is the stub, moved by the test at knight_ride_speed_L_s; the module's wall holds him.
// Every expected number is computed from the data: the settings, the kit cards, the card Giant Hook.
import { describe, expect, it } from 'vitest';
import { bossBody, bossFixture, enter, events, hookMeasure, own, planNumber, rideTo, tick, tickWithWall, until } from './helpers';
import type { BossFixture } from './helpers';
import type { Vec } from '../../../src/sim/contract/index';

type Steer = (f: BossFixture) => Vec;

function unit(x: number, y: number): Vec {
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
}

/** He rides up to the boss and stays inside the reach of its close attack. */
function staysClose(reach: number): Steer {
  return (f) => {
    const b = bossBody(f).pos;
    const r = f.state.rider.pos;
    return Math.hypot(b.x - r.x, b.y - r.y) > reach / 2 ? unit(b.x - r.x, b.y - r.y) : { x: 0, y: 0 };
  };
}

/** He keeps inside the reach of the boss's close attack, on the boss's side toward the ring's middle, so that no charge carries him to the wall. */
function staysCloseInside(reach: number): Steer {
  return (f) => {
    const ring = f.state.boss!.ring!;
    const b = bossBody(f).pos;
    const r = f.state.rider.pos;
    const to = unit(ring.x - b.x, ring.y - b.y);
    const side = to.x === 0 && to.y === 0 ? unit(r.x - b.x, r.y - b.y) : to;
    const at = { x: b.x + side.x * (reach / 2), y: b.y + side.y * (reach / 2) };
    const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
    return Math.hypot(at.x - r.x, at.y - r.y) > stride ? unit(at.x - r.x, at.y - r.y) : { x: 0, y: 0 };
  };
}

/**
 * He only kites, at full speed, always: straight out to the ring wall on the side away from the boss, then
 * round the wall. The wall turns what he rides into it into a ride along it.
 */
const kites: Steer = (f) => {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const r = f.state.rider.pos;
  const out = unit(r.x - ring.x, r.y - ring.y);
  if (out.x === 0 && out.y === 0) return unit(r.x - b.x, r.y - b.y);
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const wall = ring.r - f.data.number('rider_body_radius_L');
  if (Math.hypot(r.x - ring.x, r.y - ring.y) < wall - stride) return out;
  return unit(out.x - out.y, out.y + out.x);
};

/** One tick: the rider's stride of the steering, the rider module's hold at the ring's wall, then the boss's step. */
function ride(f: BossFixture, steer: Steer): void {
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const way = steer(f);
  const r = f.state.rider.pos;
  rideTo(f, { x: r.x + way.x * stride, y: r.y + way.y * stride });
  tickWithWall(f);
}

/** Ride until the boss has played so many whole loops. Gives the ticks ridden; throws if it never does. */
function rideLoops(f: BossFixture, steer: Steer, loops: number): number {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (own(f).loop >= loops) return i;
    ride(f, steer);
  }
  throw new Error(`the boss did not play ${loops} loops in the length of a level`);
}

/** The ticks at which the boss came open and closed again, in order. */
function openings(f: BossFixture): { from: number; ticks: number }[] {
  const out: { from: number; ticks: number }[] = [];
  for (const e of events(f, 'bossOpen')) {
    if (e.type !== 'bossOpen') continue;
    if (e.open) out.push({ from: e.tick, ticks: 0 });
    else out[out.length - 1]!.ticks = e.tick - out[out.length - 1]!.from;
  }
  return out;
}

/** The ticks of one loop of the giant after its first: two Hooks, two rests, the Warcry, the opening. */
function giantLoopTicks(f: BossFixture): number {
  const T = (s: number) => f.ctx.ticks(s);
  const hook = T(hookMeasure('Tell', 's')) + T(hookMeasure('Strike', 's')) + T(hookMeasure('Recovery', 's'));
  const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
  const cry = T(planNumber('giant.warcry.tell_s')) + T(planNumber('giant.warcry.strike_s')) + T(planNumber('giant.warcry.recovery_s'));
  return hook + rest + hook + rest + cry + T(f.data.number('boss_opening_s'));
}

/** The span of the test that addendum 005 names in its rule 7 (kit/addenda/005-a-giants-loop.md): a length of a test, no number of the game. */
const ADDENDUM_SPAN_S = 300;

/** The ticks an inherited slot of the giant's loop stays open: its move's tell, strike and recovery, plain (addendum 005, rule 1). */
function slotTicks(f: BossFixture): number {
  const T = (s: number) => f.ctx.ticks(s);
  return T(hookMeasure('Tell', 's')) + T(hookMeasure('Strike', 's')) + T(hookMeasure('Recovery', 's'));
}

/** Put the rider at the ring wall on the far side of the ring's centre from the boss: out of the Hook's range. */
function farSide(f: BossFixture): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const wall = ring.r - f.data.number('rider_body_radius_L');
  const from = unit(ring.x - b.x, ring.y - b.y);
  const side = from.x === 0 && from.y === 0 ? { x: 1, y: 0 } : from;
  rideTo(f, { x: ring.x + side.x * wall, y: ring.y + side.y * wall });
}

/** Put the rider in the Hook's range, on the side of the boss toward the ring's centre (so the ring wall shuts no way out of the cry). */
function inRange(f: BossFixture): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const to = unit(ring.x - b.x, ring.y - b.y);
  const side = to.x === 0 && to.y === 0 ? { x: 1, y: 0 } : to;
  const away = hookMeasure('When', 'L') / 2;
  rideTo(f, { x: b.x + side.x * away, y: b.y + side.y * away });
}

describe('the pace of the giant\'s openings', () => {
  it('a rider who stays within the Hook\'s range is offered one opening of boss_opening_s in every loop, a loop apart', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const LOOPS = 4;
    rideLoops(f, staysClose(hookMeasure('When', 'L')), LOOPS);
    const got = openings(f);
    expect(got.length).toBe(LOOPS);
    for (const o of got) expect(o.ticks).toBe(f.ctx.ticks(f.data.number('boss_opening_s')));
    // From the second loop on the loop is the same length: the giant never waits for a rider in its range.
    const loop = giantLoopTicks(f);
    for (let i = 2; i < got.length; i++) expect(got[i]!.from - got[i - 1]!.from).toBe(loop);
    // The first loop is longer by its three longer tells, no more.
    expect(got[1]!.from - got[0]!.from).toBe(loop);
    const fightStart = f.state.stats.bossStartTicks[0]!;
    const firstLoop = loop + f.ctx.ticks(f.data.number('boss_first_loop_extra_tell_s')) * 3;
    const walkUp = got[0]!.from + f.ctx.ticks(f.data.number('boss_opening_s')) - fightStart - f.ctx.ticks(planNumber('giant.entry_s')) - firstLoop;
    // What is left over is the walk up to him at the start: less than the ring's width at Walk.
    expect(walkUp).toBeGreaterThanOrEqual(0);
    const walk = f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s');
    expect(walkUp).toBeLessThan(f.ctx.ticks(f.data.number('boss_arena_radius_L') / walk));
  });

  it('addendum 005, rules 1 to 3: a slot whose move does not start is open for the length of the move, the giant walking at the rider, and is then passed: the rest, then the next place', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const T = (s: number) => f.ctx.ticks(s);
    const slot = slotTicks(f);
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const extra = f.data.number('boss_first_loop_extra_tell_s');
    const log: { phase: string; attack: string; ticks: number }[] = [];
    const b = bossBody(f);
    while (own(f).phase === 'entry') {
      farSide(f);
      tick(f);
    }
    while (own(f).loop < 2) {
      const o = own(f);
      const last = log[log.length - 1];
      if (last && last.phase === o.phase && own(f).step === (last as { step?: number }).step) last.ticks += 1;
      else log.push(Object.assign({ phase: o.phase, attack: o.attack, ticks: 1 }, { step: o.step }));
      const before = { ...b.pos };
      farSide(f);
      tick(f);
      // While a slot is open the giant walks at the rider.
      if (o.phase === 'approach' && own(f).phase === 'approach') expect(b.pos).not.toEqual(before);
    }
    const loop = (more: number): [string, string, number][] => [
      ['approach', 'hook', slot], ['rest', 'hook', rest], ['approach', 'hook', slot], ['rest', 'hook', rest],
      ['tell', 'warcry', T(planNumber('giant.warcry.tell_s') + more)],
      ['strike', 'warcry', T(planNumber('giant.warcry.strike_s'))],
      ['recovery', 'warcry', T(planNumber('giant.warcry.recovery_s'))],
      ['opening', 'warcry', T(f.data.number('boss_opening_s'))],
    ];
    expect(log.map((l) => [l.phase, l.attack, l.ticks])).toEqual([...loop(extra), ...loop(0)]);
    // Rule 4: a loop with both slots passed is as long as a loop with both moves started on the first tick.
    expect(loop(0).reduce((sum, l) => sum + l[2], 0)).toBe(giantLoopTicks(f));
  });

  it('addendum 005, rules 2 and 4: a move that starts later in its slot plays whole, and the loop is longer by the time the slot had been open', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const slot = slotTicks(f);
    // The second loop (plain tells): the rider keeps away for part of the first slot, then stands in range.
    while (own(f).loop < 1) {
      farSide(f);
      tick(f);
    }
    const start = f.state.clock.tick;
    expect(own(f).phase).toBe('approach');
    const late = Math.floor(slot / 2);
    for (let i = 0; i < late; i++) {
      farSide(f);
      tick(f);
    }
    expect(own(f).phase).toBe('approach');
    inRange(f);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('hook');
    expect(f.state.clock.tick - start).toBe(late + 1);
    // He stays in range: the second Hook starts on its slot's first tick, and the loop ends late + 1 ticks late.
    let cries = 0;
    while (own(f).loop < 2) {
      inRange(f);
      const was = own(f).attack;
      tick(f);
      if (own(f).attack === 'warcry' && was !== 'warcry') cries += 1;
    }
    expect(cries).toBe(1);
    expect(f.state.clock.tick - start).toBe(giantLoopTicks(f) + late + 1);
    expect(late + 1).toBeLessThanOrEqual(slot);
  });

  it('addendum 005, rule 7: the rider who only rides away for 300 s meets the Warcry Rally and an opening in every loop', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const span = f.ctx.ticks(ADDENDUM_SPAN_S);
    const slot = slotTicks(f);
    const loop = giantLoopTicks(f);
    let cries = 0;
    let hooks = 0;
    let before = `${own(f).phase}/${own(f).attack}`;
    const start = f.state.clock.tick;
    for (let i = 0; i < span; i++) {
      ride(f, kites);
      const now = `${own(f).phase}/${own(f).attack}`;
      if (now !== before && now === 'tell/warcry') cries += 1;
      if (now !== before && now === 'tell/hook') hooks += 1;
      before = now;
    }
    const got = openings(f).filter((o) => o.ticks > 0);
    const loops = own(f).loop;
    // An opening and a Warcry Rally in every loop, each opening boss_opening_s long.
    expect(loops).toBeGreaterThan(0);
    expect(got.length).toBe(loops);
    expect(cries).toBeGreaterThanOrEqual(loops);
    expect(cries).toBeLessThanOrEqual(loops + 1);
    for (const o of got) expect(o.ticks).toBe(f.ctx.ticks(f.data.number('boss_opening_s')));
    // The loop comes round at the plan's pace: never shorter than the loop, never longer by more than a slot twice.
    for (let i = 1; i < got.length; i++) {
      expect(got[i]!.from - got[i - 1]!.from).toBeGreaterThanOrEqual(loop);
      expect(got[i]!.from - got[i - 1]!.from).toBeLessThanOrEqual(loop + slot + slot);
    }
    // So in the span there are at least as many loops as loops of the longest kind fit in it.
    const firstExtra = f.ctx.ticks(f.data.number('boss_first_loop_extra_tell_s')) * 3;
    expect(loops).toBeGreaterThanOrEqual(Math.floor((span - firstExtra) / (loop + slot + slot)));
    expect(loops).toBeLessThanOrEqual(Math.ceil(span / loop));
    // The helpers of the cry are called.
    expect(f.calls.spawned.length).toBeGreaterThan(0);
    // The reading for the review, printed when asked for: PACE_READING=1 npx vitest run tests/sim/boss/pace.test.ts
    if (process.env['PACE_READING']) {
      const gaps = got.slice(1).map((o, i) => o.from - got[i]!.from);
      console.log(`READING kiter ${ADDENDUM_SPAN_S} s: openings ${got.length}, loops ${loops}, Warcry tells ${cries}, Hook tells ${hooks}, helpers called ${f.calls.spawned.length}, loop ticks least ${Math.min(...gaps)} most ${Math.max(...gaps)} (plain loop ${loop}, slot ${slot}), from tick ${start}`);
    }
  });

  it('addendum 005, rule 7: the rider in range reads as before over the same 300 s: an opening every loop, a loop apart', () => {
    const f = bossFixture({ rider: true });
    enter(f, 0);
    const span = f.ctx.ticks(ADDENDUM_SPAN_S);
    const loop = giantLoopTicks(f);
    for (let i = 0; i < span; i++) ride(f, staysClose(hookMeasure('When', 'L')));
    const got = openings(f).filter((o) => o.ticks > 0);
    expect(got.length).toBe(own(f).loop);
    for (let i = 2; i < got.length; i++) expect(got[i]!.from - got[i - 1]!.from).toBe(loop);
    expect(got.length).toBeGreaterThanOrEqual(Math.floor(span / loop) - 1);
    if (process.env['PACE_READING']) {
      const gaps = got.slice(1).map((o, i) => o.from - got[i]!.from);
      console.log(`READING in range ${ADDENDUM_SPAN_S} s: openings ${got.length}, loop ticks least ${Math.min(...gaps)} most ${Math.max(...gaps)} (plain loop ${loop})`);
    }
  });
});

describe('the pace of the Ogre\'s openings', () => {
  it('the Ogre does not wait for the rider: against a rider who only kites every loop still ends in its opening', () => {
    const f = bossFixture({ rider: true });
    enter(f, 1);
    const LOOPS = 3;
    const seen = new Set<string>();
    let endings = 0;
    let before = own(f).phase;
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && own(f).loop < LOOPS; i++) {
      ride(f, kites);
      const now = own(f).phase;
      seen.add(now);
      if (now === 'opening' && before !== 'opening') endings += 1;
      before = now;
    }
    expect(own(f).loop).toBe(LOOPS);
    expect(endings).toBe(LOOPS);
    expect(seen.has('approach')).toBe(false);
    // Each loop gave him the opening of boss_opening_s, whatever else came open besides.
    const whole = openings(f).filter((o) => o.ticks === f.ctx.ticks(f.data.number('boss_opening_s')));
    expect(whole.length).toBeGreaterThanOrEqual(LOOPS);
  });

  it('a rider who stays within the Smash\'s range is offered two openings a loop or more: the Smash\'s recovery and the loop\'s end', () => {
    const f = bossFixture({ rider: true });
    enter(f, 1);
    const LOOPS = 3;
    const ticksRidden = rideLoops(f, staysCloseInside(f.data.number('breaker.smash.range_L')), LOOPS);
    const got = openings(f);
    expect(got.length).toBeGreaterThanOrEqual(LOOPS * 2);
    // The open Smash recovery of the card, once a loop.
    const smash = got.filter((o) => o.ticks === f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    expect(smash.length).toBe(LOOPS);
    // A loop is never longer than its parts at their longest: three attacks, two rests, the opening.
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const extra = T(n('boss_first_loop_extra_tell_s'));
    const charge = T(n('breaker.charge.tell_s')) + extra + T(n('breaker.charge.length_L') / n('breaker.charge.pace_L_per_s')) + Math.max(T(planNumber('breaker.charge.recovery_s')) + rest, T(n('breaker.wall_stun_s')));
    const smashAll = T(n('breaker.smash.tell_s')) + extra + T(planNumber('breaker.smash.strike_s')) + T(planNumber('breaker.smash.recovery_s')) + rest;
    const quake = T(n('breaker.quake.tell_s')) + extra + T(planNumber('breaker.quake.strike_s')) + T(planNumber('breaker.quake.recovery_s'));
    const longest = charge + Math.max(charge, smashAll) + quake + T(n('ogre.wrongfoot_open_s')) + T(n('boss_opening_s'));
    expect(ticksRidden).toBeLessThanOrEqual(T(planNumber('boss.entry_s')) + longest * LOOPS);
  });

  // Found on Dec 3, 2026 (measured by B on 6424912 + 191d7c17): the rider's soft shove carries a knight who
  // stands still before the Ogre to the ring's wall, and the wall holds him 0.52 L inside the Ogre's body. The
  // way-out check, with the body as a block, finds no way out from inside it. The manager's addendum 007, rule
  // 1: ENEMIES-bosses.md l.145 holds as written ("the knight pinned against a wall by a block ... the boss
  // takes its rest instead"). The rider of the test above was moved off that line (staysCloseInside).
  it('a knight pinned against the wall by the boss\'s body is told no attack and the boss rests; once a ride along the wall has carried him clear the next attack is told', () => {
    for (let k = 0; k < 8; k++) {
      const f = bossFixture();
      enter(f, 1);
      until(f, () => own(f).loop >= 1 && own(f).phase === 'rest', 'a rest of a loop with plain tells');
      until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
      const ring = f.state.boss!.ring!;
      const b = bossBody(f);
      const body = f.data.number('rider_body_radius_L');
      const a = (k * Math.PI) / 4;
      // The Ogre's edge on the wall, the knight's edge on the wall beside its middle: he stands in its body.
      const ogre = { x: ring.x + Math.cos(a) * (ring.r - b.radius), y: ring.y + Math.sin(a) * (ring.r - b.radius) };
      const pinned = { x: ring.x + Math.cos(a) * (ring.r - body), y: ring.y + Math.sin(a) * (ring.r - body) };
      expect(Math.hypot(ogre.x - pinned.x, ogre.y - pinned.y)).toBeLessThan(b.radius);
      const told = () => f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length;
      // Pinned for a loop's length and more: no tell is laid; where an attack was due the rest is taken in its
      // place, and the loop still ends in its opening (the Ogre does not wait for the rider).
      const rest = f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
      const opening = f.ctx.ticks(f.data.number('boss_opening_s'));
      let rests = 0;
      let endsAt = own(f).until;
      for (let i = 0; i < rest * 4 + opening; i++) {
        b.pos = { ...ogre };
        b.prev = { ...ogre };
        rideTo(f, pinned);
        rideTo(f, pinned);
        tick(f);
        expect(['rest', 'opening']).toContain(own(f).phase);
        expect(told()).toBe(0);
        // A rest that began on this tick: the one taken in an attack's place names no attack; the loop's own
        // rest follows it.
        if (own(f).phase === 'rest' && own(f).until !== endsAt) {
          expect(own(f).until - f.state.clock.tick).toBe(rest);
          if (own(f).attack === '') rests += 1;
        }
        endsAt = own(f).until;
      }
      expect(rests).toBeGreaterThanOrEqual(2);
      // Carried along the wall until his body is clear of the Ogre's by way_out_clear_L: the next attack is told
      // when the rest or the opening he is in ends.
      const clearOf = b.radius + body + f.data.number('way_out_clear_L');
      let turn = 0;
      const along = () => ({ x: ring.x + Math.cos(a + turn) * (ring.r - body), y: ring.y + Math.sin(a + turn) * (ring.r - body) });
      const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
      while (Math.hypot(along().x - ogre.x, along().y - ogre.y) < clearOf) turn += stride / (ring.r - body);
      rideTo(f, along());
      rideTo(f, along());
      const waited = until(f, () => own(f).phase === 'tell', 'the next attack is told');
      expect(waited).toBeLessThanOrEqual(rest + opening);
      expect(told()).toBe(1);
    }
  });
});
