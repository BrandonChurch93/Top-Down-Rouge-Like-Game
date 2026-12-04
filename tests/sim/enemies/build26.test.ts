// ENEMIES 4, the manager's BUILD-26 (Dec 3, 2026, 5:55 AM MT), points 2b, 2d, 3, 4, 6 and 7, by the lead's
// orders of 6:11, 6:14 and 6:34 AM MT.
// 2b, ENEMIES-behaviours.md l.129: "after approaching the assigned half of the rider's facing line"; "If the
//   intercept would cross a blocked surface, wait and use the next sampled location"; l.141, the second cut:
//   "recheck range, terrain and safe route; skip the follow-up if any fail".
// 2d, l.28: "If Root interrupts a travelling strike, stop the body, clear the unreached mark immediately and
//   enter Recovery at the stop point".
// 3, l.28: "During a planted tell, damage still lands but the feet and locked geometry do not move"; "Ignore
//   external push during authored strike travel"; l.36: "the body stays planted for the tell and the aim
//   stays locked from its first frame"; BALANCE-build.md l.112: "A pose written as planted has zero movement".
// 4, ENEMIES-elites.md l.45: "0.50x push cap on linked regulars while linked".
// 6, ENEMIES-elites.md l.25: "1 speed class up: Slow to Walk, Walk to Run; Run stays Run".
// 7, ENEMIES-behaviours.md l.93: "toward the side on which the first swing finished; never track after
//   lock"; l.82: "drags from the weapon side to the far edge"; the lead's rule of 6:14 AM MT: "the second fan
//   turns to the far side from the weapon hand, turned over with the facing (never toward where the rider is;
//   never tracked after the lock); where the aim is straight up or down the body's own facing decides".
// Every expected number is a card's own measure by its name, a setting or a named number of the data.
import { describe, expect, it } from 'vitest';
import { enemyAttackNumber, pickWord, proseNumber, settingNumber } from '../../../src/data/index';
import { atan2, cos, sin } from '../../../src/core/math';
import { sharedStatus, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Enemy, Solid, Vec } from '../../../src/sim/contract/index';
import { GAITS, radians } from '../../../src/sim/enemies/bodies';
import { charger } from '../../../src/sim/enemies/charger';
import { keysOf } from '../../../src/sim/enemies/hand';
import { handOf } from '../../../src/sim/enemies/hands';
import { bodyDef, bodyId, enemies, gaitSpeed, hostOf, planNumber } from '../../../src/sim/enemies/index';
import { has, num } from '../../../src/sim/enemies/reads';
import { cardOf, hazardsOf, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';
import { makeHandBed } from './handbed';

/** What the rounding may leave between two sums of the same steps: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const LAND = 'LA1';
const HOUND = 'Gargoyle Hound';
const BOAR = 'Boar Raider';
const OGRE = 'Ogre-Knight';
const CUT = 'Cut-in, Pack Flanker';
const PAIR = 'Crossing Pair, elite Pack Flanker';
const RAKING = 'Raking Pair, elite Swarmer';
const RAM = 'Ram, Telegraphed Charger';
const BOLT = 'Single Bolt, Skirmisher';
const SNAP = 'Shell Snap, Splitter';
const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
const KICK = 'Back Kick, Plunderer';

/** The ticks of a stage of the body's own card of the module (its measures are held to the data by cards.test.ts). */
const ticksOf = (bed: Bed, e: Enemy, stage: 'tellS' | 'strikeS' | 'recoveryS'): number => bed.ctx.ticks(bodyDef(bed.data, e.body, e.form).cards[0]![stage]);
/** The contract's enemies.pushShare, as a weapon asks it. */
const shareOf = (bed: Bed, e: Enemy): number => enemies.pushShare!(bed.state, bed.ctx, e);
/** Long enough for a body that stands where its card's "When" holds to begin: its arrival grace and the far delay. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s'));

/** A body set down at a place, where it stands (nothing walks it off the set-up). */
function stand(bed: Bed, name: string, form: 'regular' | 'elite', at: Vec): Enemy {
  const e = bed.put(bodyId(bed.data, LAND, name), form, at);
  e.slowMult = 0;
  return e;
}

/** A Pack Flanker that stands on its own half of the rider's line, in the middle of the Cut-in's range. */
function hound(bed: Bed, form: 'regular' | 'elite'): Enemy {
  const rider = bed.state.rider.pos;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, LAND, HOUND), form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y }));
  e.slowMult = 0;
  return e;
}

/** Step until the body's act says `state` (with `cut`, on that cut of a pair); false when it never does. */
function until(bed: Bed, e: Enemy, state: 'tell' | 'strike' | 'recover', cut = 0): boolean {
  for (let i = waitOf(bed); i > 0; i--) {
    if (e.act?.state === state && (e.ai['cut'] ?? 0) === cut) return true;
    bed.step();
  }
  return e.act?.state === state && (e.ai['cut'] ?? 0) === cut;
}

/** A small prop beside the straight way from `from` to `to`: it touches neither end, and a body cannot pass it. */
function propOnWay(e: Enemy, from: Vec, to: Vec): Solid {
  const r = settingNumber('prop_small_radius_L');
  const len = Math.sqrt((to.x - from.x) * (to.x - from.x) + (to.y - from.y) * (to.y - from.y));
  const u = { x: (to.x - from.x) / len, y: (to.y - from.y) / len };
  // Half way along, and across far enough to clear the body where it stands, yet inside its sweep: half way
  // between the least such distance and the sum of the two radii.
  const sum = r + e.radius;
  const across = (sum + Math.sqrt(Math.max(sum * sum - (len / 2) * (len / 2), 0))) / 2;
  const shape = solidCircle(from.x + u.x * len / 2 - u.y * across, from.y + u.y * len / 2 + u.x * across, r);
  expect(solidGap(shape, from.x, from.y, e.radius), 'the prop does not touch the body where it stands').toBeGreaterThan(0);
  expect(across, 'the prop lies in the body\'s sweep').toBeLessThan(sum);
  return { id: 1, class: 'small', shape };
}

describe('BUILD-26 point 2b: the Cut-in\'s "When" (the assigned half, a clear way to the intercept)', () => {
  it('no first cut from the other half of the rider\'s line; the same body on its own half begins one', () => {
    for (const form of ['regular', 'elite'] as const) {
      const bed = makeBed();
      const e = hound(bed, form);
      const rider = bed.state.rider.pos;
      // Laid over the rider's line: as far from him, on the half that is not its own.
      const twin = makeBed();
      const o = hound(twin, form);
      o.pos = { x: o.pos.x, y: rider.y - (o.pos.y - rider.y) };
      o.prev = { ...o.pos };
      expect(o.pos.y).not.toBe(e.pos.y);
      expect(until(bed, e, 'tell'), `${form}: on its half`).toBe(true);
      expect(until(twin, o, 'tell'), `${form}: on the other half`).toBe(false);
      expect(hazardsOf(twin, o)).toEqual([]);
      // On the line itself: on neither half.
      const third = makeBed();
      const p = stand(third, HOUND, form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
      expect(until(third, p, 'tell'), `${form}: on the line`).toBe(false);
    }
  });

  it('no first cut while a solid lies on the way to the intercept; it begins when the way is clear', () => {
    for (const form of ['regular', 'elite'] as const) {
      const bed = makeBed();
      const e = hound(bed, form);
      const at = { ...e.pos };
      bed.state.field.solids = [propOnWay(e, e.pos, bed.state.rider.pos)];
      expect(until(bed, e, 'tell'), `${form}: the way blocked`).toBe(false);
      expect(e.pos, 'it stood').toEqual(at);
      bed.state.field.solids = [];
      expect(until(bed, e, 'tell'), `${form}: the way clear`).toBe(true);
    }
  });

  it('the second cut of the Crossing Pair is skipped when a solid lies on its way, and made when none does', () => {
    const tells: number[] = [];
    for (const blocked of [false, true]) {
      const bed = makeBed();
      const e = hound(bed, 'elite');
      expect(until(bed, e, 'recover')).toBe(true);
      // The rider rides to the middle of the card's range, square to the first lane.
      const d = nearOf(cardOf('Cut-in'));
      bed.state.rider.pos = { x: e.pos.x - (e.ai['dy'] as number) * d, y: e.pos.y + (e.ai['dx'] as number) * d };
      if (blocked) bed.state.field.solids = [propOnWay(e, e.pos, bed.state.rider.pos)];
      let second = 0;
      for (let i = ticksOf(bed, e, 'recoveryS') + 1; i > 0 && e.act; i--) {
        bed.step();
        if (e.act?.state === 'tell') second += 1;
      }
      tells.push(second);
      if (blocked) expect(e.act, 'the pair is over').toBeUndefined();
      else expect(e.ai['cut']).toBe(1);
    }
    expect(tells[0]).toBeGreaterThan(0);
    expect(tells[1]).toBe(0);
  });
});

describe('BUILD-26 point 2d: a root in a travelling strike', () => {
  it('stops a lane of the module where the body is, spends what is left of its hit and begins the Recovery there', () => {
    for (const { form, heading } of [{ form: 'regular', heading: CUT }, { form: 'elite', heading: PAIR }] as const) {
      const ends: Vec[] = [];
      for (const rooted of [false, true]) {
        const bed = makeBed();
        const e = hound(bed, form);
        expect(until(bed, e, 'strike')).toBe(true);
        bed.step();
        expect(e.act!.state).toBe('strike');
        expect(hazardsOf(bed, e).some((h) => h.phase === 'live'), 'its hit is live').toBe(true);
        const at = { ...e.pos };
        const tick = bed.state.clock.tick;
        if (rooted) sharedStatus(e).rootUntil = tick + ticksOf(bed, e, 'strikeS') + ticksOf(bed, e, 'recoveryS');
        bed.step();
        if (rooted) {
          expect(e.pos, `${heading}: stopped`).toEqual(at);
          expect(e.vel).toEqual({ x: 0, y: 0 });
          expect(e.act!.state).toBe('recover');
          expect(e.act!.since).toBe(tick + 1);
          expect(hazardsOf(bed, e).filter((h) => h.phase !== 'spent'), `${heading}: nothing of the hit is left`).toEqual([]);
          // The Recovery is the card's own, where it stopped.
          bed.step(ticksOf(bed, e, 'recoveryS') - 1, () => expect(e.pos).toEqual(at));
          expect(e.act!.state).toBe('recover');
        } else {
          expect(e.act!.state).toBe('strike');
          expect(e.pos).not.toEqual(at);
        }
        ends.push({ ...e.pos });
      }
      expect(ends[1]).not.toEqual(ends[0]);
    }
  });

  it('stops the Charger\'s Ram where the body is: the lane is cleared and the Recovery begins there', () => {
    const bed = makeHandBed([charger]);
    const { state, ctx } = bed;
    bed.rider({ x: (num(RAM, 'rangeFrom_L') + num(RAM, 'range_L')) / 2, y: 0 });
    const e = bed.put(LAND, 'Battering Rammer', 'regular', { x: 0, y: 0 });
    const k = keysOf(e);
    expect(bed.until(() => k.st === 'strike')).toBe(true);
    bed.step();
    expect(k.st).toBe('strike');
    const at = { ...e.pos };
    expect(at.x).toBeGreaterThan(0);
    sharedStatus(e).rootUntil = state.clock.tick + ctx.ticks(num(RAM, 'strike_s'));
    bed.step();
    expect(e.pos).toEqual(at);
    expect(e.vel).toEqual({ x: 0, y: 0 });
    expect(k.st).toBe('recover');
    expect(k.until).toBe(state.clock.tick + ctx.ticks(num(RAM, 'recovery_s')));
    expect(bed.hazardsOf(e).filter((h) => h.phase !== 'spent')).toEqual([]);
  });
});

/** A push written as a weapon writes it (SharedStatus.push), across the way the body looks. */
function shove(bed: Bed, e: Enemy): Vec {
  const d = bed.data.number('control_push_cap_L');
  const push = { x: 0 - (e.ai['fy'] as number) * d, y: (e.ai['fx'] as number) * d };
  sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
  return push;
}

describe('BUILD-26 point 3: a body that is no elite is planted in its tell, and no push moves a strike that travels', () => {
  it('a card of the module: no share of a push in the tell; the whole class share before it and in the Recovery', () => {
    for (const { name, heading } of [{ name: BOAR, heading: 'Hook, Swarmer' }, { name: OGRE, heading: 'Shield Shove, Heavy Shieldbearer' }, { name: HOUND, heading: CUT }]) {
      const bed = makeBed();
      const { state, ctx } = bed;
      const e = name === HOUND ? hound(bed, 'regular') : stand(bed, name, 'regular', { x: state.rider.pos.x + nearOf(cardOf(heading.split(',')[0]!)), y: state.rider.pos.y });
      const own = e.hpClass === 'Heavy' ? planNumber('heavy_regular_push_share') : 1;
      expect(own).toBeGreaterThan(0);
      expect(shareOf(bed, e), `${heading}: before the tell`).toBe(own);
      expect(until(bed, e, 'tell')).toBe(true);
      const at = { ...e.pos };
      const dir = { ...e.act!.dir };
      let told = 0;
      for (let i = ticksOf(bed, e, 'tellS') - 1; i > 0; i--) {
        expect(shareOf(bed, e), `${heading}: in the tell`).toBe(0);
        // The circle of a push asks the same share: nothing is left to wait on the body.
        enemies.push!(state, ctx, state.rider.pos, state.view.w, ctx.data.number('control_push_cap_L'));
        expect(sharedStatus(e).push).toBeUndefined();
        // A writer that did not ask: the push is taken and moves nothing.
        shove(bed, e);
        bed.step();
        expect(sharedStatus(e).push).toBeUndefined();
        expect(e.pos, `${heading}: the feet`).toEqual(at);
        expect(e.act!.dir, `${heading}: the aim`).toEqual(dir);
        expect(e.act!.state).toBe('tell');
        told += 1;
      }
      expect(told).toBeGreaterThan(0);
      expect(until(bed, e, 'recover')).toBe(true);
      expect(shareOf(bed, e), `${heading}: in the Recovery`).toBe(own);
      const before = { ...e.pos };
      const push = shove(bed, e);
      bed.step();
      // A push that waits is the writer's own product of the share: it is applied whole.
      expect(e.pos.x - before.x).toBeCloseTo(push.x);
      expect(e.pos.y - before.y).toBeCloseTo(push.y);
      expect(Math.abs(push.x) + Math.abs(push.y)).toBeGreaterThan(0);
    }
  });

  it('the Cut-in\'s travel ignores a push: the body keeps its locked line and its step', () => {
    const bed = makeBed();
    const e = hound(bed, 'regular');
    expect(until(bed, e, 'strike')).toBe(true);
    const o = { x: e.ai['ox'] as number, y: e.ai['oy'] as number };
    const d = { x: e.ai['dx'] as number, y: e.ai['dy'] as number };
    const step = enemyAttackNumber(CUT, 'reach_L') / ticksOf(bed, e, 'strikeS');
    let travelled = 0;
    while (e.act?.state === 'strike') {
      const was = (e.pos.x - o.x) * d.x + (e.pos.y - o.y) * d.y;
      expect(shareOf(bed, e)).toBe(0);
      shove(bed, e);
      bed.step();
      if (e.act?.state !== 'strike') break;
      expect(sharedStatus(e).push).toBeUndefined();
      const across = (e.pos.x - o.x) * d.y - (e.pos.y - o.y) * d.x;
      expect(Math.abs(across), 'off its line').toBeLessThanOrEqual(ROUND);
      expect((e.pos.x - o.x) * d.x + (e.pos.y - o.y) * d.y - was).toBeCloseTo(step);
      travelled += 1;
    }
    expect(travelled).toBeGreaterThan(1);
  });

  // The pick that stood here (a cone's strike took its push) was refused by the manager's BUILD-31, item 7 (f),
  // Dec 3, 2026, 12:23 PM MT: the strike is planted as well. Played whole in build31.test.ts.
  it('a cone\'s strike of a body that is no elite stands and takes no push (BUILD-31 item 7 (f))', () => {
    const bed = makeBed();
    const { state } = bed;
    const e = stand(bed, BOAR, 'regular', { x: state.rider.pos.x + nearOf(cardOf('Hook')), y: state.rider.pos.y });
    expect(shareOf(bed, e)).toBe(1);
    expect(until(bed, e, 'strike')).toBe(true);
    expect(shareOf(bed, e)).toBe(0);
  });

  it('a hand\'s card: the Ram in its tell and its travel, a Skirmisher\'s shot, the Shell Snap and the Back Kick in the tell', () => {
    const probe = makeBed();
    const rows = probe.data.tables.rosters.flatMap((land) => land.bodies
      .filter((b) => b.fields['Stats']?.classes?.['health']?.class !== 'Elite')
      .map((b) => ({ land: land.code, name: b.name })));
    /** The first roster body whose regular form plays each card of a hand. */
    const bodyOf = new Map<string, { land: string; name: string }>();
    for (const row of rows) {
      const p = probe.put(bodyId(probe.data, row.land, row.name), 'regular', { x: 0, y: 0 });
      const heading = handOf(p)?.card?.(probe.ctx, p);
      if (heading !== undefined && !bodyOf.has(heading)) bodyOf.set(heading, row);
    }
    for (const heading of [RAM, BOLT, ACID, SNAP]) {
      const row = bodyOf.get(heading);
      expect(row, heading).toBeDefined();
      const bed = makeBed();
      const { state } = bed;
      const band = has(heading, 'range_L') ? heading : BOLT;
      const near = has(band, 'rangeFrom_L') ? (num(band, 'rangeFrom_L') + num(band, 'range_L')) / 2 : num(band, 'range_L') / 2;
      const e = bed.put(bodyId(bed.data, row!.land, row!.name), 'regular', { x: state.rider.pos.x + near, y: state.rider.pos.y });
      e.slowMult = 0;
      expect(until(bed, e, 'tell'), `${heading}: its tell`).toBe(true);
      const at = { ...e.pos };
      let told = 0;
      while (e.act?.state === 'tell') {
        expect(shareOf(bed, e), `${heading}: in the tell`).toBe(0);
        shove(bed, e);
        bed.step();
        if (e.act?.state !== 'tell') break;
        expect(e.pos, `${heading}: the feet`).toEqual(at);
        told += 1;
      }
      expect(told, heading).toBeGreaterThan(0);
      if (heading !== RAM) continue;
      // The Ram's travel: no share, and a push across the lane leaves the body on it.
      let ran = 0;
      while (e.act?.state === 'strike') {
        expect(shareOf(bed, e), 'the Ram\'s travel').toBe(0);
        shove(bed, e);
        bed.step();
        expect(e.pos.y, 'off its lane').toBe(at.y);
        ran += 1;
      }
      expect(ran).toBeGreaterThan(1);
      expect(e.pos.x).not.toBe(at.x);
    }
    // The Back Kick's "When" needs a flight under way: its tell is set as the hand sets it (hand.ts, enter).
    const row = bodyOf.get(KICK)!;
    const bed = makeBed();
    const e = bed.put(bodyId(bed.data, row.land, row.name), 'regular', { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y });
    expect(shareOf(bed, e)).toBe(1);
    keysOf(e).st = 'tell';
    keysOf(e).until = bed.state.clock.tick + bed.ctx.ticks(num(KICK, 'tell_s'));
    expect(shareOf(bed, e)).toBe(0);
  });
});

describe('BUILD-26 point 4: a rally\'s cap on the push of the bodies it links', () => {
  it('the data names the Captain\'s cap, a share under the whole', () => {
    expect(proseNumber('CaptainBraceKnockback')).toBeGreaterThan(0);
    expect(proseNumber('CaptainBraceKnockback')).toBeLessThan(1);
  });

  it('a linked body takes the lower of its class share and the cap while the link lasts, and its own again after', () => {
    const cap = proseNumber('CaptainBraceKnockback');
    for (const name of [BOAR, OGRE]) {
      const bed = makeBed();
      const { state, ctx } = bed;
      const host = hostOf(state, ctx);
      const far = state.view.w;
      const by = stand(bed, OGRE, 'elite', { x: state.rider.pos.x - far, y: state.rider.pos.y });
      const e = stand(bed, name, 'regular', { x: state.rider.pos.x + far, y: state.rider.pos.y });
      const own = e.hpClass === 'Heavy' ? planNumber('heavy_regular_push_share') : 1;
      const share = (): number => shareOf(bed, e);
      const end = state.clock.tick + ctx.ticks(settingNumber('arrival_grace_s'));
      expect(share()).toBe(own);
      // A link with no cap (a Banner's): the class share.
      host.link(by, [e], end, true);
      expect(share()).toBe(own);
      // The Captain's: the lower of the two.
      host.link(by, [e], end, false, cap);
      expect(share(), name).toBe(Math.min(own, cap));
      // The circle of a push leaves that share of the distance to wait on the body.
      const ask = ctx.data.number('control_push_cap_L');
      enemies.push!(state, ctx, state.rider.pos, far + far, ask);
      const left = sharedStatus(e).push!;
      expect(Math.sqrt(left.x * left.x + left.y * left.y)).toBeCloseTo(ask * Math.min(own, cap));
      delete sharedStatus(e).push;
      // A link laid again with no cap takes the cap off.
      host.link(by, [e], end, true);
      expect(share()).toBe(own);
      host.link(by, [e], end, false, cap);
      // A cap above the class share lowers nothing ("an enemy card may only lower it", BALANCE-build.md l.112).
      const above = (own + 1) / 2;
      host.link(by, [e], end, false, above);
      expect(share(), `${name}: a cap above its share`).toBe(Math.min(own, above));
      host.link(by, [e], end, false, cap);
      // The link snapped: its own, and nothing of the cap is left in the body's bag.
      host.unlink(by);
      expect(share()).toBe(own);
      expect(e.ai['rallyPush']).toBeUndefined();
      // The link run out: its own.
      host.link(by, [e], end, false, cap);
      expect(share()).toBe(Math.min(own, cap));
      state.clock.tick = end;
      expect(share()).toBe(own);
    }
  });

  it('a linked body planted in its tell still takes none', () => {
    const bed = makeBed();
    const { state, ctx } = bed;
    const e = stand(bed, BOAR, 'regular', { x: state.rider.pos.x + nearOf(cardOf('Hook')), y: state.rider.pos.y });
    expect(until(bed, e, 'tell')).toBe(true);
    hostOf(state, ctx).link(e, [e], state.clock.tick + ticksOf(bed, e, 'tellS'), false, proseNumber('CaptainBraceKnockback'));
    expect(shareOf(bed, e)).toBe(0);
  });
});

describe('BUILD-26 point 6: a rally\'s class up tops at Run', () => {
  /** ENEMIES-elites.md l.25, word for word: "Slow to Walk, Walk to Run; Run stays Run". */
  const LINKED: Record<string, (typeof GAITS)[number]> = { Slow: 'Walk', Walk: 'Run', Run: 'Run' };

  it('a stride asked by a hand: Slow to Walk, Walk to Run, Run stays Run; a body past Run keeps its own', () => {
    const bed = makeBed();
    const { state, ctx } = bed;
    const host = hostOf(state, ctx);
    const e = bed.put(bodyId(bed.data, LAND, BOAR), 'regular', { x: state.rider.pos.x + state.view.w, y: state.rider.pos.y });
    const speeds = GAITS.map((g) => gaitSpeed(ctx.data, GAITS.indexOf(g)));
    // The gaits rise: a class up is a faster one.
    for (let i = 1; i < speeds.length; i++) expect(speeds[i]!).toBeGreaterThan(speeds[i - 1]!);
    const own = GAITS.map((g) => host.stride(e, g));
    GAITS.forEach((_g, i) => expect(own[i]!).toBeCloseTo(speeds[i]! / ctx.data.stepHz));
    host.link(e, [e], state.clock.tick + ctx.ticks(settingNumber('arrival_grace_s')), true);
    for (const g of GAITS) {
      const to = LINKED[g] ?? g;
      expect(host.stride(e, g), `${g} linked`).toBe(own[GAITS.indexOf(to)]);
    }
    expect(host.stride(e, 'Run'), 'Run stays Run').toBeLessThan(own[GAITS.indexOf('Sprint')]!);
    host.unlink(e);
    GAITS.forEach((g, i) => expect(host.stride(e, g)).toBe(own[i]));
  });

  it('a body of the module in pursuit: the linked Hound runs no faster than Run, the linked Boar Raider at Run', () => {
    for (const name of [HOUND, BOAR, OGRE]) {
      const went: number[] = [];
      let gait = 0;
      for (const linked of [false, true]) {
        const bed = makeBed();
        const { state, ctx } = bed;
        const e = bed.put(bodyId(bed.data, LAND, name), 'regular', { x: state.rider.pos.x + state.view.w, y: state.rider.pos.y });
        gait = bodyDef(bed.data, e.body, e.form).gait;
        if (linked) hostOf(state, ctx).link(e, [e], state.clock.tick + ctx.ticks(settingNumber('arrival_grace_s')), true);
        const at = { ...e.pos };
        bed.step();
        went.push(Math.sqrt((e.pos.x - at.x) * (e.pos.x - at.x) + (e.pos.y - at.y) * (e.pos.y - at.y)));
      }
      const data = makeBed().data;
      const to = GAITS.indexOf(LINKED[GAITS[gait]!] ?? GAITS[gait]!);
      expect(went[0]!, `${name}: its own gait`).toBeCloseTo(gaitSpeed(data, gait) / data.stepHz);
      expect(went[1]!, `${name}: linked`).toBeCloseTo(gaitSpeed(data, to) / data.stepHz);
    }
  });
});

describe('BUILD-26 point 7: the Raking Pair\'s second fan turns to the far side from the weapon hand', () => {
  const HAND = pickWord('elite_boar_raider_weapon_hand');
  const turn = radians(enemyAttackNumber(RAKING, 'secondFanTurn_deg'));
  /**
   * The sign of the turn of the bearing's angle (the screen's y runs down): a body that faces the picture's
   * right with the weapon in its right hand turns to its left hand, the angle falling; the picture turned
   * over with the facing turns the other way.
   */
  const signOf = (facesRight: boolean): number => ((HAND === 'right') === facesRight ? -1 : 1);
  const near = nearOf(cardOf('Hook'));

  /** The two locked bearings of one Raking Pair; `ride` moves the rider as the first Recovery begins. */
  function pair(at: Vec, face: number | null, ride?: (bed: Bed, e: Enemy) => void): { first: Vec; second: Vec } {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = stand(bed, BOAR, 'elite', { x: rider.x + at.x, y: rider.y + at.y });
    // The way the picture looks, where the aim says none (straight up or down): the module keeps it in its
    // bag from the last bearing that looked to a side; set here as the body would have come in.
    if (face !== null) e.ai['face'] = face;
    expect(until(bed, e, 'tell'), 'the first tell').toBe(true);
    const first = { ...e.act!.dir };
    expect(until(bed, e, 'recover')).toBe(true);
    ride?.(bed, e);
    expect(until(bed, e, 'tell', 1), 'the second tell').toBe(true);
    const second = { ...e.act!.dir };
    // Never tracked after the lock: the bearing of the second fan's first tick is its last.
    while (e.act?.state === 'tell') {
      expect(e.act.dir).toEqual(second);
      bed.step();
    }
    return { first, second };
  }

  const turned = (d: Vec, sign: number): Vec => {
    const a = atan2(d.y, d.x) + sign * turn;
    return { x: cos(a), y: sin(a) };
  };

  it('the data names the hand and the turn', () => {
    expect(['right', 'left']).toContain(HAND);
    expect(turn).toBeGreaterThan(0);
    expect(turn).toBeLessThan(Math.PI / 2);
  });

  it('facing the picture\'s right and its left: the far side is the same side of the screen in both', () => {
    for (const facesRight of [true, false]) {
      const { first, second } = pair({ x: facesRight ? 0 - near : near, y: 0 }, null);
      expect(first.x).toBe(facesRight ? 1 : -1);
      const want = turned(first, signOf(facesRight));
      expect(second.x).toBeCloseTo(want.x);
      expect(second.y).toBeCloseTo(want.y);
      // The weapon keeps the screen's lower side for a right hand (the painter), so the fan turns up the screen.
      expect(Math.sign(second.y)).toBe(HAND === 'right' ? -1 : 1);
    }
  });

  it('an aim on a slant turns by the side it looks to', () => {
    for (const at of [{ x: 0 - near, y: near }, { x: near, y: near }, { x: 0 - near, y: 0 - near }, { x: near, y: 0 - near }]) {
      const s = Math.SQRT1_2;
      const { first, second } = pair({ x: at.x * s, y: at.y * s }, null);
      const want = turned(first, signOf(first.x > 0));
      expect(second.x).toBeCloseTo(want.x);
      expect(second.y).toBeCloseTo(want.y);
    }
  });

  it('straight up and straight down: the body\'s own facing decides', () => {
    for (const up of [true, false]) {
      for (const face of [1, -1]) {
        const { first, second } = pair({ x: 0, y: up ? near : 0 - near }, face);
        expect(first.x).toBe(0);
        expect(first.y).toBe(up ? -1 : 1);
        const want = turned(first, signOf(face > 0));
        expect(second.x, `up ${up}, face ${face}`).toBeCloseTo(want.x);
        expect(second.y, `up ${up}, face ${face}`).toBeCloseTo(want.y);
      }
    }
  });

  it('the facing is the side the body last looked to: one that came in from the right turns as one that faces left', () => {
    const bearings: Vec[] = [];
    for (const from of [1, -1]) {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      // It comes in along the rider's row and looks at him: to the left from the right, to the right from the left.
      const e = bed.put(bodyId(bed.data, LAND, BOAR), 'elite', { x: rider.x + from * bed.state.view.w, y: rider.y });
      bed.step();
      // Then it stands straight under him: its aim says no side.
      e.pos = { x: rider.x, y: rider.y + near };
      e.prev = { ...e.pos };
      e.slowMult = 0;
      expect(until(bed, e, 'tell')).toBe(true);
      const first = { ...e.act!.dir };
      expect(first.x).toBe(0);
      expect(until(bed, e, 'tell', 1)).toBe(true);
      const want = turned(first, signOf(from < 0));
      expect(e.act!.dir.x, `from ${from}`).toBeCloseTo(want.x);
      expect(e.act!.dir.y, `from ${from}`).toBeCloseTo(want.y);
      bearings.push({ ...e.act!.dir });
    }
    expect(bearings[0]!.x).toBeCloseTo(0 - bearings[1]!.x);
    expect(bearings[0]!.x).not.toBeCloseTo(bearings[1]!.x);
  });

  it('never toward where the rider is: wherever he rides in the first Recovery, the second fan is the same', () => {
    const still = pair({ x: 0 - near, y: 0 }, null);
    for (const sign of [1, -1]) {
      const rode = pair({ x: 0 - near, y: 0 }, null, (bed, e) => {
        // Round the body by the card's turn, to one side and to the other, as near as he was.
        const to = turned({ x: 1, y: 0 }, sign);
        bed.state.rider.pos = { x: e.pos.x + to.x * near, y: e.pos.y + to.y * near };
      });
      expect(rode.second).toEqual(still.second);
    }
  });
});
