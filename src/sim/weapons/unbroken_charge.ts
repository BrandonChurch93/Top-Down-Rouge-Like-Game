// The fusion Unbroken Charge, Knight's Lance + Iron Bulwark (game-plan/BALANCE-weapons.md l.1097 to l.1102).
// It keeps the Lance's jab and couched thrust on the facing (couched after f_unbroken_couch_s straight,
// Smite on couched hits, pierce all, f_unbroken_far_share past the Lance's reach) and the Bulwark's wave and
// block: each lance attack that hits at least one foe sends one wave round the knight (one an attack, not
// one a foe); while couched the shield blocks one enemy hit every f_unbroken_block_every_s.
import { atan2 } from '../../core/math';
import { proseNumber } from '../../data/index';
import type { AnyShape, Json, JsonObject, Vec } from '../contract/index';
import { ticksOf } from '../contract/index';
import {
  animScale, beat, byNearThenOld, cycle, dist, wayForward, foes, hit, inCapsule, inCircle, inWindow, num, nums, ownList,
  ownNumber, periodS, push, row, show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { couchClock, finishThrust, lanceTimes } from './knight_lance';
import { finishWaves } from './iron_bulwark';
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

type ParentCast = JsonObject & { form: 'base' | 'evolved' };
interface ChargeWave extends JsonObject {
  called: number; from: number; until: number; radius: number;
  damage: number; gain: number; pushL: number; hitIds: number[];
}

function chargeWave(f: Fire, from: number, hitIds: number[]): ChargeWave {
  return {
    called: from - f.ctx.ticks(num('w_bulwark_windup_s')),
    from, until: from + f.ctx.ticks(num('w_bulwark_hit_s')) - 1,
    radius: radial(f, row(f, 'wave_radius_L')), damage: row(f, 'wave_damage'),
    gain: f.d.damageMult, pushL: row(f, 'wave_push_L'), hitIds,
  };
}

function finishParents(f: Fire): void {
  const lance = f.own['pendingThrust'] as ParentCast | undefined;
  if (lance) {
    // Finish the parent's committed lane; fresh aim belongs to Charge.
    lance['baseThrust'] = true;
    const live = finishThrust({ ...f, id: 'knight_lance', key: 'lance', prefix: 'w', own: lance,
      sourceForm: lance.form, evolved: lance.form === 'evolved' });
    if (!live) delete f.own['pendingThrust'];
  }
  const shield = f.own['pendingShield'] as ParentCast | undefined;
  if (shield) {
    finishWaves({ ...f, id: 'iron_bulwark', key: 'bulwark', prefix: 'w', own: shield,
      sourceForm: shield.form, evolved: shield.form === 'evolved' });
    if (!(shield['waves'] as Json[]).length) delete f.own['pendingShield'];
  }
}

function tick(f: Fire): void {
  const r = f.state.rider;
  // The facing (frame.ts, wayForward): the lanes lie on the direction last ridden, not on one of two sides.
  const way = wayForward(f.state);
  const couch = couchClock(f);
  rideClock(f, couch.from);
  const cooldown = row(f, 'cooldown_s');
  finishParents(f);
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
  const times = lanceTimes(couched);
  const scale = animScale(periodS(f, cooldown), times.end);
  const half = sized(f, num('w_lance_lane_width_L')) / 2;
  const length = sized(f, couched ? row(f, 'couch_length_L') : nums('w_lance_jab_length_L').at(-1)!);
  const lane: AnyShape = { kind: 'capsule', x0: r.pos.x, y0: r.pos.y, x1: r.pos.x + way.x * length, y1: r.pos.y + way.y * length, r: half };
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
    const inLane = foes(f.state).filter((e) => !taken.includes(e.id) && inCapsule(e, r.pos.x, r.pos.y, r.pos.x + way.x * length, r.pos.y + way.y * length, half)).sort(byNearThenOld(r.pos));
    strikeProps(f, (b) => inCapsule(b, r.pos.x, r.pos.y, r.pos.x + way.x * length, r.pos.y + way.y * length, half));
    const most = couched ? Infinity : 1 + num('w_lance_jab_pierce');
    // Only the thrust follows the shaft. The later shield wave still
    // strikes outward from the rider's position when it lands.
    const arrowWay = atan2(way.y, way.x);
    for (const e of inLane) {
      if (taken.length >= most) break;
      taken.push(e.id);
      // For a guard: a thrust from the knight's place, direct; couched it pierces all, a jab by the Lance's
      // jab pierce.
      if (couched) hit(f, e, row(f, 'couch_damage'), { local: dist(e.pos, r.pos) > near ? row(f, 'far_share') : 1, smite: true, from: r.pos, pierces: true, arrowWay });
      else hit(f, e, row(f, 'jab_damage'), { from: r.pos, pierces: num('w_lance_jab_pierce') > 0, arrowWay });
    }
    f.own['hitIds'] = taken as Json;
    if (taken.length > 0 && f.own['waved'] !== true) {
      // One wave an attack that hits. PICK (WPN l.1100): the wave takes the Bulwark's wind-up and hit span.
      f.own['waved'] = true;
      // PICK (game-plan/SOUND.md l.346, "the lance lands and the shield answers"; src/sim/contract/events.ts,
      // WEAPON_BEATS): the beat `land`, once an attack, on the tick its first hit lands and the wave is called.
      beat(f, 'land', r.pos);
      // BALANCE-build l.30: the wave follows the rider, not subsequent
      // upgrades. Its radius is already committed when the tell appears.
      const from = f.now + f.ctx.ticks(num('w_bulwark_windup_s'));
      f.own['wave'] = chargeWave(f, from, []);
    }
  }
  // Older checkpoints kept the first hit tick and victims, even after expiry.
  // Freeze the old live-build values once, without calling the attack again.
  if ('waveAt' in f.own) {
    const at = ownNumber(f.own, 'waveAt', -1);
    if (at >= 0 && f.now < at + f.ctx.ticks(num('w_bulwark_hit_s'))) {
      f.own['wave'] ??= chargeWave(f, at, ownList<number>(f.own, 'waveIds'));
    }
    delete f.own['waveAt'];
    delete f.own['waveIds'];
  }
  const wave = f.own['wave'] as ChargeWave | undefined;
  if (!wave) return;
  const { called, from, until, radius, damage, gain, pushL, hitIds } = wave;
  if (f.now > until) { delete f.own['wave']; return; }
  const circle: AnyShape = { kind: 'circle', x: r.pos.x, y: r.pos.y, r: radius };
  if (f.now < from) {
    show(f, `waveTell@${called}`, circle, { from: called, until: from - 1, phase: 'tell' });
    return;
  }
  show(f, `wave@${from}`, circle, { from, until });
  strikeProps(f, (b) => inCircle(b, r.pos.x, r.pos.y, radius));
  for (const e of foes(f.state)) {
    if (hitIds.includes(e.id) || !inCircle(e, r.pos.x, r.pos.y, radius)) continue;
    hitIds.push(e.id);
    // The burst pushes radially from the rider, independently of lance aim.
    hit(f, e, damage, { from: r.pos, area: true, gain });
    push(f, e, r.pos, pushL);
  }
}

/**
 * The shield: while couched, one enemy hit every f_unbroken_block_every_s; not couched, none.
 * PICK (WPN l.1100): the block's clock is not shortened by Attack speed (the row names no stat for it).
 */
export function chargeShieldReady(own: JsonObject, now: number): boolean {
  const ride = ownNumber(own, 'rideFrom', -1);
  return ride >= 0 && now - ride >= ticksOf(num('f_unbroken_couch_s')) && now >= ownNumber(own, 'blockAt', now);
}

function block(f: Fire, from?: Vec): boolean {
  if (!chargeShieldReady(f.own, f.now)) return false;
  f.own['blockAt'] = f.now + f.ctx.ticks(row(f, 'block_every_s'));
  // The beat `block` (game-plan/SOUND.md l.346, "While couched, the shield also blocks one enemy hit").
  beat(f, 'block', f.state.rider.pos, undefined, from);
  return true;
}

export const unbrokenCharge: WeaponDef = {
  id: 'unbroken_charge', key: 'unbroken', prefix: 'f', tick, block,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'mountSpeed'],
};
