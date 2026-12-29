// Weapon 4, the Longbow (game-plan/BALANCE-weapons.md l.283 to l.327). Aim: Nearest within
// aim_reach_nearest_L; holds when nothing is in reach. One arrow at the nearest foe, pierce, Chill. Evolved
// (Bow of the Long Winter): three arrows, one at each of the three nearest, a bonus on big targets, and its
// hits Freeze outright. Everything of the build counts: Quiver adds arrows at quiver_extra_hit_share,
// Fletching speed and pierce, Area the arrow's size (not its range).
import { atan2, hypot } from '../../core/math';
import { stepSeconds } from '../contract/index';
import type { Json, Vec } from '../contract/index';
import {
  addChill, aimable, animScale, byNearThenOld, cycle, wayForward, foes, freeze, hit, inCapsule, isBig, nameOf, nearestFirst, num,
  ownList, ownNumber, periodS, row, rowFlag, rowHas, shotStop, show, strikeProps, wallStop,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

interface Arrow {
  [key: string]: Json;
  x: number; y: number; dx: number; dy: number;
  /** The flight left in L, and the foes it may still hit. */
  left: number; hits: number; damage: number; gain: number; big: number; chill: number; freeze: boolean; step: number; radius: number;
  taken: number[];
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its shot. */
  share: number; extra: boolean; shot: number;
  /** The tick it left, and its own number for the scene (frame.ts, nameOf). */
  born: number; n: number;
  form: Fire['slot']['form'];
}

/**
 * Loose the arrows of one shot: one at each of the nearest in turn; spare arrows at the nearest again.
 * False when nothing is in reach and no arrow leaves.
 */
function loose(f: Fire, arrows: Arrow[]): boolean {
  const at = f.state.rider.pos;
  const targets = nearestFirst(aimable(f.state), at, num('aim_reach_nearest_L'));
  if (targets.length === 0) return false;
  const own = row(f, 'count');
  const count = own + f.d.extraCount;
  for (let i = 0; i < count; i++) {
    const t = targets[i] ?? targets[0]!;
    const aim: Vec = { x: t.pos.x - at.x, y: t.pos.y - at.y };
    const len = hypot(aim.x, aim.y);
    // A foe on the knight himself: the arrow leaves on the facing, the direction last ridden (frame.ts, wayForward).
    const facing = wayForward(f.state);
    const dx = len === 0 ? facing.x : aim.x / len;
    const dy = len === 0 ? facing.y : aim.y / len;
    arrows.push({
      form: f.slot.form,
      x: at.x, y: at.y, dx, dy, left: num('w_longbow_range_L'), hits: 1 + row(f, 'pierce') + f.d.extraPierce, taken: [],
      share: i < own ? 1 : f.d.more['quiverHitShare'] ?? 1, extra: i >= own, shot: ownNumber(f.own, 'attackNo', 0),
      born: f.now, n: nameOf(f), damage: row(f, 'damage'), gain: f.d.damageMult, big: rowHas(f, 'big_bonus') ? row(f, 'big_bonus') : 0, chill: rowHas(f, 'chill_stacks') ? row(f, 'chill_stacks') : 0, freeze: rowFlag(f, 'freeze'), step: row(f, 'speed_L_s') * f.d.flightSpeedMult * stepSeconds(), radius: sized(f, num('w_longbow_arrow_radius_L')),
    });
  }
  return true;
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const at = f.state.rider.pos;
  const inReach = nearestFirst(aimable(f.state), at, num('aim_reach_nearest_L')).length > 0;
  if (cycle(f, cooldown, inReach)) f.own['loosed'] = false;
  const arrows = ownList<Arrow>(f.own, 'arrows');
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_longbow_anim_s'));
  if (startAt >= 0 && f.own['loosed'] === false && f.now >= startAt + f.ctx.ticks(num('w_longbow_windup_s') * scale)) {
    f.own['loosed'] = true;
    // THE LEAD'S RULING of Dec 9, 2026, 8:56 AM MT (game-plan/BALANCE-weapons.md l.312, "holds when nothing is
    // in reach"): "where nothing is in reach at the release, no arrow leaves and NO cooldown is spent; the bow
    // stands ready as at a full cooldown and the shot starts anew on the step a foe is in reach, the arrow a
    // draw later". The cooldown of the lost shot is over as of this tick (frame.ts, cycle: `nextAt`), so the
    // next shot starts on the first tick a foe is in reach, and spends its cooldown from its own start.
    if (!loose(f, arrows)) f.own['nextAt'] = f.now;
  }
  fly(f, arrows);
}

/** A fusion inherits flights, never the parent's draw or cooldown. */
export function finishLongbow(f: Fire): void {
  const pending = f.own['pendingLongbow'];
  if (!pending || typeof pending !== 'object' || Array.isArray(pending)) return;
  fly({ ...f, id: 'longbow', own: pending }, ownList<Arrow>(pending, 'arrows'));
  if (ownList<Arrow>(pending, 'arrows').length === 0) delete f.own['pendingLongbow'];
}

function fly(frame: Fire, arrows: Arrow[]): void {
  const { own } = frame;
  // Quiver's hits on one foe in one shot (quiver_extra_same_target_cap): pairs of shot and foe.
  const quiver = ownList<[number, number]>(own, 'quiver').filter((q) => q[0] >= ownNumber(own, 'attackNo', 0) - 1);
  // An arrow's step and radius are its own, taken at its release (BALANCE-build.md l.30; the note at the end
  // of this file).
  const live: Arrow[] = [];
  for (const a of arrows) {
    const f = { ...frame, sourceForm: a.form };
    const go = Math.min(a.step, a.left);
    const from: Vec = { x: a.x, y: a.y };
    a.x += a.dx * go;
    a.y += a.dy * go;
    a.left -= go;
    // A barrier that stops shots ends the arrow at its near edge (frame.ts, shotStop): what stood in the
    // stretch before the edge is hit, nothing past it.
    const stop = shotStop(f, from.x, from.y, a.x, a.y, a.radius);
    if (stop) {
      a.x = stop.x;
      a.y = stop.y;
      a.left = 0;
    }
    // A map's wall ends the arrow where its middle meets the wall's face (frame.ts, wallStop: the lead's
    // ruling of Dec 6, 2026, 9:58 AM MT, the plan silent): what stood in the stretch before the face is hit.
    const wall = wallStop(f, from.x, from.y, a.x, a.y);
    if (wall) {
      a.x = wall.x;
      a.y = wall.y;
      a.left = 0;
    }
    // For the scene (contract 3, W1): the arrow in flight, from where it was to where it is on this tick.
    show(f, `arrow${a.n}`, { kind: 'capsule', x0: from.x, y0: from.y, x1: a.x, y1: a.y, r: a.radius },
      { from: a.born, until: f.now, flight: true, what: stop ? 'cover' : undefined });
    const met = foes(f.state).filter((e) => !a.taken.includes(e.id) && inCapsule(e, from.x, from.y, a.x, a.y, a.radius)).sort(byNearThenOld(from));
    // A prop in the arrow's path breaks and spends none of its hits (frame.ts, strikeProps).
    strikeProps(f, (b) => inCapsule(b, from.x, from.y, a.x, a.y, a.radius));
    for (const e of met) {
      if (a.hits <= 0) break;
      if (a.extra) {
        if (quiver.filter((q) => q[0] === a.shot && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
        quiver.push([a.shot, e.id]);
      }
      a.taken.push(e.id);
      a.hits -= 1;
      const big = a.big > 0 && isBig(e, f.state) ? 1 + a.big : 1;
      // For a guard: a direct hit from the arrow's place; it pierces when its pierce count is 1 or more,
      // whatever gave it (the row's or Fletching's: the lead's pick of Dec 2, 2026, 10:47 PM MT).
      // PICK (the manager's ruling of Dec 2, 2026, Part 1 point 1, "the flying ... body's place at the hit"):
      // of the arrow's path this tick, the place it came from (the tick's start), so an arrow that has
      // flown through a body in one tick still comes from the side it flew in from. To undo: the `from` of this `hit`.
      // Remaining plus spent hits is the launch capacity, independent of the new weapon's row.
      hit(f, e, a.damage, {
        local: a.share * big, gain: a.gain, from, pierces: a.hits + a.taken.length > 1,
        // The rider can retreat across the arrow's path before it strikes.
        arrowWay: atan2(a.dy, a.dx), castForm: a.form,
      });
      // The row's Chill and Freeze, as the arrow took them at its release.
      if (a.chill > 0) addChill(f, e, a.chill);
      if (a.freeze) freeze(f, e);
    }
    if (a.hits > 0 && a.left > 0) live.push(a);
  }
  own['arrows'] = live;
  own['quiver'] = quiver;
}

export const longbow: WeaponDef = {
  id: 'longbow', key: 'longbow', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'extraCount', 'extraPierce', 'more.quiverHitShare'],
};

// THE VALUES AN ARROW TAKES AT ITS RELEASE (BALANCE-build.md l.30, "Active projectile hit, speed and
// shape values snapshot at launch"; the lead's ruling of Dec 9, 2026, 6:26 PM MT, on the weapons builder's finding F-b). The record of an arrow
// holds, from the tick it leaves: `damage`, the row's hit; `gain`, the build's gain of Damage (frame.ts,
// HitOptions.gain); `big`, the row's bonus on a big target (0 where the row has none); `chill`, the row's Chill
// stacks (0: none); `freeze`, whether the row freezes; `step`,
// its way a tick (the row's speed and the build's Projectile speed); `radius`, its size (the build's Area). A
// rank taken, a card taken or a gain that ends while it flies moves none of them; the next arrow takes the new.
// PICK (BALANCE-build.md l.30 names "hit, speed and shape values" and no list): the row's bonus on a big target, its Chill and
// its Freeze are parts of the arrow's hit and are taken with it. The chance of a critical hit is no value of
// the shot (BALANCE-build.md l.45) and is read on the tick of the hit, as before; so is the word a guard reads
// (`pierces`): every row of the file holds a pierce of 1 or more, so no rank and no card moves it. To undo: read
// the named part on the tick of the hit again.
// The note stands at the file's end so that no line above it moves (the records name lines of this file).
