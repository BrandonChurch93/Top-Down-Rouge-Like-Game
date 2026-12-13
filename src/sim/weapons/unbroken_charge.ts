// The fusion Unbroken Charge, Knight's Lance + Iron Bulwark (game-plan/BALANCE-weapons.md l.1097 to l.1102).
// It keeps the Lance's jab and couched thrust on the facing (couched after f_unbroken_couch_s straight,
// Smite on couched hits, pierce all, f_unbroken_far_share past the Lance's reach) and the Bulwark's wave and
// block: each lance attack that hits at least one foe sends one wave round the knight (one an attack, not
// one a foe); while couched the shield blocks one enemy hit every f_unbroken_block_every_s.
import { proseNumber } from '../../data/index';
import type { AnyShape, Json } from '../contract/index';
import {
  animScale, beat, byNearThenOld, cycle, dist, wayForward, foes, hit, inCapsule, inCircle, inWindow, num, nums, ownList,
  ownNumber, periodS, push, row, show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { couchClock, lanceTimes } from './knight_lance';
import { radial, sized } from './shapes';

/**
 * The tick straight riding began, or -1: the couch clock of the Lance, not started again by a thrust.
 * PICK (WPN l.1100, "while couched"): the knight is couched for the shield while he has ridden straight for
 * the couch time, thrust or no thrust; a turn past the Lance's couch angle or a slow ends it.
 */
function rideClock(f: Fire, couchFrom: number): number {
  let ride = ownNumber(f.own, 'rideFrom', -1);
  if (couchFrom < 0) ride = -1;
  else if (ride < 0 || couchFrom === f.now) ride = f.now;
  f.own['rideFrom'] = ride;
  return ride;
}

function tick(f: Fire): void {
  const r = f.state.rider;
  // The facing (frame.ts, wayForward): the lanes lie on the direction last ridden, not on one of two sides.
  // `way` is the way of this tick: the couched lane that waits (`couched@`, below) lies on it.
  const way = wayForward(f.state);
  const couch = couchClock(f);
  rideClock(f, couch.from);
  const cooldown = row(f, 'cooldown_s');
  // The beats of the Lance it keeps (knight_lance.ts; game-plan/SOUND.md l.277 to l.279): `couched` on the
  // first tick the couch clock is full, and `couchedThrust` in place of `fire` for an attack that starts couched.
  const ready = couch.from >= 0 && f.now - couch.from >= f.ctx.ticks(row(f, 'couch_s'));
  if (ready && f.own['couchTold'] !== true) beat(f, 'couched', r.pos);
  f.own['couchTold'] = ready;
  if (cycle(f, cooldown, true, null)) {
    const couched = ready;
    beat(f, couched ? 'couchedThrust' : 'fire', r.pos);
    f.own['couched'] = couched;
    f.own['hitIds'] = [];
    f.own['waved'] = false;
    // THE WAY OF THE THRUST, TAKEN ONCE, as the Lance takes it (knight_lance.ts; kit/addenda/051-at-a-let-go-
    // his-picture-goes-back-whole-and-a-tell-is-the-firing.md l.29, rule 5: "a weapon fires on the tick its
    // tell is born. What that firing brings, the cut and every shape of it, falls where the tell lay and goes
    // the way he had on the tell's tick"; l.31, rule 7: "nothing is turned after its firing"; the contract
    // builder's finding of Dec 12, 2026, 1:03 PM MT, tests/sim/integration/charge-roll-ride.test.ts). The
    // attack starts on this tick and its tell stands from this tick (below, `from: startAt`): the way he has
    // now is kept in the slot for the thrust's tell and its lane. To undo: this line and the read of `kept`.
    f.own['way'] = { x: way.x, y: way.y };
    if (couched) {
      f.own['couchFrom'] = f.now;
      f.own['couchHeading'] = couch.heading;
    }
  }
  // For the scene (the lead's mails of Dec 5, 2026, 5:46 AM, 6:08 AM and 6:50 AM MT, O1493; contract 3, W1,
  // WeaponShape.phase, "'armed' while it waits"): while the Charge is couched, the lane the couched thrust will
  // be, as it lies from the knight on this tick, a shape of its own from the tick the couch filled (the tick
  // of the beat `couched`) to the tick the couch ends. No rule reads the shapes' list: no hit moves by it.
  // PICK (WPN l.1099, "couched after f_unbroken_couch_s straight"; l.193): "couched" is the clock the beat
  // `couched` tells, which a couched thrust starts again, not the shield's ride clock (rideClock): the shape
  // is not said on the tick the couched thrust starts (its tell stands from that tick). To undo: read `ready`.
  // PICK (src/sim/contract/types.ts, WeaponShape, "`until`: the last tick it is live"; the plan has no line):
  // the couch's end is not known ahead, so `until` is the tick it is said on, as a shot in flight says it.
  const couchedFrom = ownNumber(f.own, 'couchFrom', -1);
  const couchTicks = f.ctx.ticks(row(f, 'couch_s'));
  if (couchedFrom >= 0 && f.now - couchedFrom >= couchTicks) {
    const since = couchedFrom + couchTicks;
    const reach = sized(f, row(f, 'couch_length_L'));
    show(
      f, `couched@${since}`,
      { kind: 'capsule', x0: r.pos.x, y0: r.pos.y, x1: r.pos.x + way.x * reach, y1: r.pos.y + way.y * reach, r: sized(f, num('w_lance_lane_width_L')) / 2 },
      { from: since, until: f.now, phase: 'armed' },
    );
  }
  const startAt = ownNumber(f.own, 'startAt', -1);
  if (startAt < 0) return;
  // PICK (WPN l.1099, "keeps from the Lance"): what the fusion's row does not set is the Lance's: its three
  // timing settings, its lane width, its jab pierce, and the last rank's jab length and couched reach.
  const couched = f.own['couched'] === true;
  // The thrust's way: the one kept at its start (above), on every tick of its tell and its lane; the lane's
  // place is the knight's on every tick (game-plan/BALANCE-weapons.md l.125).
  // PICK (the addendum 051 named above, l.29 and l.31, says nothing of a thrust that began before the way was
  // kept: a state made before this key): such a thrust takes the way of the tick, as it did. To undo: the
  // `??` and what follows it.
  const kept = (f.own['way'] as { x: number; y: number } | undefined) ?? way;
  const times = lanceTimes(couched);
  const scale = animScale(periodS(f, cooldown), times.end);
  const half = sized(f, num('w_lance_lane_width_L')) / 2;
  const length = sized(f, couched ? row(f, 'couch_length_L') : nums('w_lance_jab_length_L').at(-1)!);
  const lane: AnyShape = { kind: 'capsule', x0: r.pos.x, y0: r.pos.y, x1: r.pos.x + kept.x * length, y1: r.pos.y + kept.y * length, r: half };
  const hitFrom = startAt + f.ctx.ticks(times.from * scale);
  if (f.now < hitFrom) {
    // The manager's BUILD-37, 9 (a), of Dec 3, 2026: "the fusion shows its wind-up as its parents do"
    // (game-plan/BALANCE-weapons.md l.1239, "Unbroken Charge as Lance and Bulwark"; l.1099, "Keeps from the
    // Lance"; l.125, "Couched thrust: wind-up 0.08 s"). For the scene (contract 3, W1; WeaponShape.phase,
    // "'tell' before it can hit"): the wind-up of this thrust, from the attack's start to the tick before its
    // hit window opens, as the Lance tells it (knight_lance.ts, its PICK at `tell@`): the lane the thrust
    // will be, as it lies from the knight on this tick, a shape of its own beside the lane. No rule reads the
    // shapes' list: no hit moves by it.
    show(f, `tell@${startAt}`, lane, { from: startAt, until: hitFrom - 1, phase: 'tell' });
  }
  if (inWindow(f, startAt, times.from * scale, times.to * scale)) {
    // "half damage past 4.5 L" (WPN l.1101), the data's view; PICK: scaled by Area with the lane it lies in.
    const near = sized(f, proseNumber('f_unbroken_far_past_L'));
    const taken = ownList<number>(f.own, 'hitIds');
    // For the scene (contract 3, W1): the lane while the thrust hits, from the knight to its end, as the Lance's.
    show(f, `lane@${startAt}`, lane, { from: hitFrom, until: startAt + f.ctx.ticks(times.to * scale) - 1 });
    const inLane = foes(f.state).filter((e) => !taken.includes(e.id) && inCapsule(e, r.pos.x, r.pos.y, r.pos.x + kept.x * length, r.pos.y + kept.y * length, half)).sort(byNearThenOld(r.pos));
    strikeProps(f, (b) => inCapsule(b, r.pos.x, r.pos.y, r.pos.x + kept.x * length, r.pos.y + kept.y * length, half));
    const most = couched ? Infinity : 1 + num('w_lance_jab_pierce');
    for (const e of inLane) {
      if (taken.length >= most) break;
      taken.push(e.id);
      // For a guard: a thrust from the knight's place, direct; couched it pierces all, a jab by the Lance's
      // jab pierce.
      if (couched) hit(f, e, row(f, 'couch_damage'), { local: dist(e.pos, r.pos) > near ? row(f, 'far_share') : 1, smite: true, from: r.pos, pierces: true });
      else hit(f, e, row(f, 'jab_damage'), { from: r.pos, pierces: num('w_lance_jab_pierce') > 0 });
    }
    f.own['hitIds'] = taken as Json;
    if (taken.length > 0 && f.own['waved'] !== true) {
      // One wave an attack that hits. PICK (WPN l.1100): the wave takes the Bulwark's wind-up and hit span.
      f.own['waved'] = true;
      // PICK (game-plan/SOUND.md l.346, "the lance lands and the shield answers"; src/sim/contract/events.ts,
      // WEAPON_BEATS): the beat `land`, once an attack, on the tick its first hit lands and the wave is called.
      beat(f, 'land', r.pos);
      f.own['waveAt'] = f.now + f.ctx.ticks(num('w_bulwark_windup_s'));
      f.own['waveIds'] = [];
    }
  }
  const waveAt = ownNumber(f.own, 'waveAt', -1);
  if (waveAt >= 0 && f.now < waveAt) {
    // BUILD-37, 9 (a) (BALANCE-weapons.md l.1099, "From the Bulwark: the shockwave"; l.133, the wave's wind-up
    // 0.10 s): the wind-up of this wave, from the tick it was called to the tick before it hits, as the
    // Bulwark tells it (iron_bulwark.ts, its PICK at `tell@`): the whole circle the wave will reach, round the
    // knight on this tick, a shape of its own beside the wave.
    // Nothing more is kept in the slot for it: the tick of the call is the wave's tick less that wind-up.
    const called = waveAt - f.ctx.ticks(num('w_bulwark_windup_s'));
    show(f, `waveTell@${called}`, { kind: 'circle', x: r.pos.x, y: r.pos.y, r: radial(f, row(f, 'wave_radius_L')) }, { from: called, until: waveAt - 1, phase: 'tell' });
  }
  if (waveAt >= 0 && f.now >= waveAt && f.now < waveAt + f.ctx.ticks(num('w_bulwark_hit_s'))) {
    const radius = radial(f, row(f, 'wave_radius_L'));
    const taken = ownList<number>(f.own, 'waveIds');
    // For the scene (contract 3, W1): the wave's circle while it hits.
    show(f, `wave@${waveAt}`, { kind: 'circle', x: r.pos.x, y: r.pos.y, r: radius }, { from: waveAt, until: waveAt + f.ctx.ticks(num('w_bulwark_hit_s')) - 1 });
    strikeProps(f, (b) => inCircle(b, r.pos.x, r.pos.y, radius));
    for (const e of foes(f.state)) {
      if (taken.includes(e.id) || !inCircle(e, r.pos.x, r.pos.y, radius)) continue;
      taken.push(e.id);
      // For a guard: the Bulwark's wave, a burst: an area hit from the knight's place.
      hit(f, e, row(f, 'wave_damage'), { from: r.pos, area: true });
      push(f, e, r.pos, row(f, 'wave_push_L'));
    }
    f.own['waveIds'] = taken as Json;
  }
}

/**
 * The shield: while couched, one enemy hit every f_unbroken_block_every_s; not couched, none.
 * PICK (WPN l.1100): the block's clock is not shortened by Attack speed (the row names no stat for it).
 */
function block(f: Fire): boolean {
  const ride = ownNumber(f.own, 'rideFrom', -1);
  if (ride < 0 || f.now - ride < f.ctx.ticks(row(f, 'couch_s'))) return false;
  if (f.now < ownNumber(f.own, 'blockAt', f.now)) return false;
  f.own['blockAt'] = f.now + f.ctx.ticks(row(f, 'block_every_s'));
  // The beat `block` (game-plan/SOUND.md l.346, "While couched, the shield also blocks one enemy hit").
  beat(f, 'block', f.state.rider.pos);
  return true;
}

export const unbrokenCharge: WeaponDef = {
  id: 'unbroken_charge', key: 'unbroken', prefix: 'f', tick, block,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'mountSpeed'],
};
