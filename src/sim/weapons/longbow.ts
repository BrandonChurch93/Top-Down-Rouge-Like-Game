// Weapon 4, the Longbow (game-plan/BALANCE-weapons.md l.283 to l.327). Aim: Nearest within
// aim_reach_nearest_L; holds when nothing is in reach. One arrow at the nearest foe, pierce, Chill. Evolved
// (Bow of the Long Winter): three arrows, one at each of the three nearest, a bonus on big targets, and its
// hits Freeze outright. Everything of the build counts: Quiver adds arrows at quiver_extra_hit_share,
// Fletching speed and pierce, Area the arrow's size (not its range).
import { hypot } from '../../core/math';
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
  left: number; hits: number;
  taken: number[];
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its shot. */
  share: number; extra: boolean; shot: number;
  /** The tick it left, and its own number for the scene (frame.ts, nameOf). */
  born: number; n: number;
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
      x: at.x, y: at.y, dx, dy, left: num('w_longbow_range_L'), hits: 1 + row(f, 'pierce') + f.d.extraPierce, taken: [],
      share: i < own ? 1 : f.d.more['quiverHitShare'] ?? 1, extra: i >= own, shot: ownNumber(f.own, 'attackNo', 0),
      born: f.now, n: nameOf(f),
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
  // Quiver's hits on one foe in one shot (quiver_extra_same_target_cap): pairs of shot and foe.
  const quiver = ownList<[number, number]>(f.own, 'quiver').filter((q) => q[0] >= ownNumber(f.own, 'attackNo', 0) - 1);
  const step = row(f, 'speed_L_s') * f.d.flightSpeedMult * stepSeconds();
  const radius = sized(f, num('w_longbow_arrow_radius_L'));
  const live: Arrow[] = [];
  for (const a of arrows) {
    const go = Math.min(step, a.left);
    const from: Vec = { x: a.x, y: a.y };
    a.x += a.dx * go;
    a.y += a.dy * go;
    a.left -= go;
    // A barrier that stops shots ends the arrow at its near edge (frame.ts, shotStop): what stood in the
    // stretch before the edge is hit, nothing past it.
    const stop = shotStop(f, from.x, from.y, a.x, a.y, radius);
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
    show(f, `arrow${a.n}`, { kind: 'capsule', x0: from.x, y0: from.y, x1: a.x, y1: a.y, r: radius }, { from: a.born, until: f.now, flight: true });
    const met = foes(f.state).filter((e) => !a.taken.includes(e.id) && inCapsule(e, from.x, from.y, a.x, a.y, radius)).sort(byNearThenOld(from));
    // A prop in the arrow's path breaks and spends none of its hits (frame.ts, strikeProps).
    strikeProps(f, (b) => inCapsule(b, from.x, from.y, a.x, a.y, radius));
    for (const e of met) {
      if (a.hits <= 0) break;
      if (a.extra) {
        if (quiver.filter((q) => q[0] === a.shot && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
        quiver.push([a.shot, e.id]);
      }
      a.taken.push(e.id);
      a.hits -= 1;
      const big = rowHas(f, 'big_bonus') && isBig(e, f.state) ? 1 + row(f, 'big_bonus') : 1;
      // For a guard: a direct hit from the arrow's place; it pierces when its pierce count is 1 or more,
      // whatever gave it (the row's or Fletching's: the lead's pick of Dec 2, 2026, 10:47 PM MT).
      // PICK (the manager's ruling of Dec 2, 2026, Part 1 point 1, "the flying ... body's place at the hit"):
      // of the arrow's path this tick, the place it came from (the tick's start), so an arrow that has
      // flown through a body in one tick still comes from the side it flew in from.
      hit(f, e, row(f, 'damage'), { local: a.share * big, from, pierces: row(f, 'pierce') + f.d.extraPierce > 0 });
      const chill = rowHas(f, 'chill_stacks') ? row(f, 'chill_stacks') : 0;
      if (chill > 0) addChill(f, e, chill);
      if (rowFlag(f, 'freeze')) freeze(f, e);
    }
    if (a.hits > 0 && a.left > 0) live.push(a);
  }
  f.own['arrows'] = live;
  f.own['quiver'] = quiver;
}

export const longbow: WeaponDef = {
  id: 'longbow', key: 'longbow', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'extraCount', 'extraPierce', 'more.quiverHitShare'],
};
