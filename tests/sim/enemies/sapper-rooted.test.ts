// AN ARMED SAPPER IS ROOTED: NO PUSH MOVES IT (the lead's ruling en54 of Dec 10, 2026, 11:56 PM MT, on the
// contract builder's four rides of tests/sim/integration/fuse-ride.test.ts: "rooted means no push moves an
// armed Sapper"). game-plan/ENEMIES-behaviours.md l.280: "Once armed it stays rooted and targetable"; l.281:
// "outer outline stays fixed"; l.283: "0.12 s inside radius 1.35 L, Heavy to rider and enemies"; l.291, of the
// elite: "Once armed it is rooted and cannot abandon the tell voluntarily"; BALANCE-build.md l.112: "A pose
// written as planted has zero movement".
// THE FAULT, as it stood: a regular Sapper said nothing of its pose (Hand.planted), so a push that waited on
// it in its fuse moved it by its class's share while its ring lay where the fuse was lit: the strike's beat
// and the ring that hurts the knight were at the old place, and the wave was hit about the new one.
// One clause a test:
//   the share of a push a Sapper takes is its class's own before its fuse and nought in it, the regular and
//     the elite;
//   a push written on every tick of the real fuse moves neither the body nor its ring, the regular and the
//     elite;
//   a blast has one middle: the strike's beat is at the ring's middle, the body stood there, and after a push
//     written on the fuse's last tick the wave is hit about that place: a body on the ring's rim is hit, from
//     the ring's middle, and a body past the rim, on the side the push went, is not.
// The module is the real one (./driver.ts), at a view of 1 by name. No number of the game is typed: the
// card's measures by name, the push by the setting `control_push_cap_L`, every share by its name in the data.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumber } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard, SimEvent, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const LIT = 'Lit Fuse, Sapper';
const DEEP = 'Deep Fuse, elite Sapper';
const LAND = 'LA1';
const BODY = 'Siege Sapper';
const WAVE = 'Boar Raider';
const BLAST = 'sapper.blast';
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
type Hit = Extract<SimEvent, { type: 'enemyHit' }>;

const FORMS: readonly (readonly [EnemyForm, string])[] = [['regular', LIT], ['elite', DEEP]];

/** The share of a push the class of a body takes while it moves (BALANCE-build.md l.100 to l.103). */
function classShare(e: Enemy): number {
  if (e.form === 'elite') return proseNumber('other_elite_push_share_most');
  return e.hpClass === 'Heavy' ? proseNumber('heavy_regular_push_share') : 1;
}

/** The steps a body may take from its spawn to its fuse: the arrival's grace and the fuse's own time, a bound of the test's loop. */
const bound = (bed: Bed, heading: string): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(num(heading, 'tell_s'));

/** A Sapper set within its card's range of the knight, stepped until its fuse is lit. */
function armed(bed: Bed, form: EnemyForm, heading: string): Enemy {
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, BODY), form, { x: rider.x + num(heading, 'range_L') / 2, y: rider.y });
  for (let i = bound(bed, heading); i > 0 && keysOf(e).st !== 'tell'; i--) bed.step();
  expect(keysOf(e).st, 'the fuse is lit').toBe('tell');
  return e;
}

/** The shapes of a Sapper's fuse that are not spent. */
const ringsOf = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === BLAST && h.phase !== 'spent');
const middleOf = (h: Hazard): Vec => {
  if (h.shape.kind !== 'circle' && h.shape.kind !== 'ring') throw new Error(`a fuse's shape is a circle or a ring, not ${h.shape.kind}`);
  return { x: h.shape.x, y: h.shape.y };
};

/** A push written as a weapon writes it (SharedStatus.push), the control's cap long, along +y. */
function shove(bed: Bed, e: Enemy): number {
  const d = bed.data.number('control_push_cap_L');
  sharedStatus(e).push = { x: 0, y: d, tick: bed.state.clock.tick };
  return d;
}

describe('an armed Sapper is rooted: no push moves it (ENEMIES-behaviours.md l.280, l.281, l.291; the lead\'s en54)', () => {
  for (const [form, heading] of FORMS) {
    it(`the ${form}: the share of a push is the class's own before the fuse and nought in it`, { timeout: RIDE_LIMIT_MS }, () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const rider = bed.state.rider.pos;
      const far = bed.put(bodyId(bed.data, LAND, BODY), form, { x: rider.x - bed.state.view.w * 3, y: rider.y - bed.state.view.h * 3 });
      expect(keysOf(far).st).not.toBe('tell');
      expect(classShare(far)).toBeGreaterThan(0);
      expect(enemies.pushShare!(bed.state, bed.ctx, far)).toBe(classShare(far));
      const e = armed(bed, form, heading);
      expect(enemies.pushShare!(bed.state, bed.ctx, e)).toBe(0);
    });

    it(`the ${form}: a push written on every tick of the real fuse moves neither the body nor its ring`, { timeout: RIDE_LIMIT_MS }, () => {
      const bed = makeBed(undefined, VIEW_OF_ONE);
      const e = armed(bed, form, heading);
      const at = { ...e.pos };
      const rings = ringsOf(bed, e);
      expect(rings.length).toBeGreaterThan(0);
      for (const h of rings) expect(middleOf(h)).toEqual(at);
      let pushed = 0;
      for (let i = bound(bed, heading); i > 0 && keysOf(e).st === 'tell' && !e.gone; i--) {
        expect(shove(bed, e)).toBeGreaterThan(0);
        bed.step();
        pushed += 1;
        expect(e.pos, `after the push of step ${pushed}`).toEqual(at);
        for (const h of rings) expect(middleOf(h)).toEqual(at);
      }
      // The whole fuse was ridden: every tick of it but the first, on which it was lit.
      expect(pushed).toBe(bed.ctx.ticks(num(heading, 'tell_s')));
      expect(e.gone, 'the fuse ran out in its blast').toBe(true);
    });
  }

  it('a blast has one middle: after a push on the fuse\'s last tick the beat, the body and the hits of the wave are about the ring\'s middle', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = armed(bed, 'regular', LIT);
    const [ring] = ringsOf(bed, e);
    expect(ring).toBeDefined();
    const middle = middleOf(ring!);
    const r = num(LIT, 'radius_L');
    const d = bed.data.number('control_push_cap_L');
    // Two bodies of the wave, stood still: one on the ring's rim, on the side the push comes from; one past
    // the rim on the side the push goes, further than its hurt circle reaches and nearer than the push is long.
    const wave = bodyId(bed.data, LAND, WAVE);
    const onRim = bed.put(wave, 'regular', { x: middle.x, y: middle.y - r });
    const past = bed.put(wave, 'regular', { x: middle.x, y: middle.y + r + onRim.hurtRadius + d / 2 });
    onRim.slowMult = 0;
    past.slowMult = 0;
    // The stage says something: the push is longer than a hurt circle reaches, so a blast about the pushed
    // place would miss the first body and reach the second.
    expect(d).toBeGreaterThan(onRim.hurtRadius);
    const places = [{ ...onRim.pos }, { ...past.pos }];
    for (let i = bound(bed, LIT); i > 0 && bed.state.clock.tick < ring!.liveAt - 1; i--) bed.step();
    expect(bed.state.clock.tick).toBe(ring!.liveAt - 1);
    expect([onRim.pos, past.pos], 'the two bodies of the wave stood').toEqual(places);
    expect(e.gone).toBe(false);
    shove(bed, e);
    const before = bed.events.length;
    bed.step();
    const told = bed.events.slice(before);
    const tick = bed.state.clock.tick;
    expect(tick).toBe(ring!.liveAt);
    const beats = told.filter((v): v is Beat => v.type === 'attackBeat' && v.id === e.id && v.beat === 'strike');
    expect(beats.map((b) => [b.tick, b.hazard, b.pos])).toEqual([[tick, ring!.id, middle]]);
    // The body stood on the ring's middle when it went off.
    expect(e.gone).toBe(true);
    expect(e.pos).toEqual(middle);
    // The wave is hit about the ring's middle.
    const hits = told.filter((v): v is Hit => v.type === 'enemyHit' && v.source === 'enemy');
    expect(hypot(onRim.pos.x - middle.x, onRim.pos.y - middle.y)).toBeLessThanOrEqual(r + onRim.hurtRadius);
    expect(hypot(past.pos.x - middle.x, past.pos.y - middle.y)).toBeGreaterThan(r + past.hurtRadius);
    expect(hits.map((h) => [h.id, h.from])).toEqual([[onRim.id, middle]]);
  });
});
