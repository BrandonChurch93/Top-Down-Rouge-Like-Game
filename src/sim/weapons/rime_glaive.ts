// Weapon 9, the Rime Glaive (game-plan/BALANCE-weapons.md l.511 to l.555; timing l.132). Aim: Nearest
// within aim_reach_nearest_L; holds when nothing is in reach. A boomerang thrown toward the nearest foe's
// place: it flies straight out its throw distance, then back toward the knight's place of each tick, at
// the same speed, and is gone when it reaches him. It hits every foe it passes, once on each leg; Chill
// from the row. Evolved (Winter's Crescent): two glaives, one at the nearest and one the opposite way with
// its own throw. Quiver adds glaives at the next nearest; Fletching speeds the flight and leaves the throw
// as it is; Area sizes the glaive, not the throw; pierce and Duration do nothing; a crit rolls on each pass.
import { atan2, hypot } from '../../core/math';
import { stepSeconds } from '../contract/index';
import type { Json, Slot, Vec } from '../contract/index';
import {
  addChill, aimable, animScale, beat, byNearThenOld, cycle, wayForward, foes, hit, inCapsule, nameOf, nearestFirst, num, ownList,
  ownNumber, periodS, row, rowFlag, shotStop, show, strikeProps, wallStop,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

interface Glaive {
  [key: string]: Json;
  x: number; y: number; dx: number; dy: number;
  /** The out leg left in L; the back leg has begun when `back` is true. */
  left: number; back: boolean;
  /** The foes hit on this leg: one list a leg. */
  taken: number[];
  /** Taken at the throw (BALANCE-build.md l.30, "hit, speed and shape values snapshot at launch"). */
  form: Slot['form']; damage: number; gain: number; step: number; radius: number; chill: boolean;
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its throw. */
  share: number; extra: boolean; shot: number;
  /** The tick it was thrown, and its own number for the scene (frame.ts, nameOf). */
  born: number; n: number;
  /**
   * The place its way last turned: the knight's place at the throw until it turns back, then the place of the
   * turn. The near end of the word its shape says (src/sim/contract/types.ts, WeaponShape.sinceTurn: "the
   * length of the straight way from the place it last turned (the place it was released, where it has never
   * turned) to its place on this tick").
   */
  tx: number; ty: number;
}

/** Throw the glaives of one attack. */
function loose(f: Fire, glaives: Glaive[]): void {
  const at = f.state.rider.pos;
  const targets = nearestFirst(aimable(f.state), at, num('aim_reach_nearest_L'));
  if (targets.length === 0) return;
  const own = row(f, 'count');
  const count = own + f.d.extraCount;
  const way = (t: { pos: Vec }): Vec => {
    const aim: Vec = { x: t.pos.x - at.x, y: t.pos.y - at.y };
    const len = hypot(aim.x, aim.y);
    // A foe on the knight himself: the glaive leaves on the facing, the direction last ridden (frame.ts,
    // wayForward; game-plan/GAME-PLAN-systems.md l.92).
    return len === 0 ? { ...wayForward(f.state) } : { x: aim.x / len, y: aim.y / len };
  };
  const first = way(targets[0]!);
  for (let i = 0; i < count; i++) {
    // The row's first glaive flies at the nearest; the row's second (evolved) the opposite way, its own
    // throw long (l.537); Quiver's fly at the next nearest in turn (l.539).
    // PICK (BALANCE-weapons.md l.539, "Quiver: extra glaives at the next nearest", says nothing of fewer
    // foes than glaives): a spare glaive flies at the nearest again, as the Longbow's spare arrows do. To undo: the `?? targets[0]!` of `dir`.
    const opposite = i > 0 && i < own;
    const dir = i === 0 ? first : opposite ? { x: -first.x, y: -first.y } : way(targets[i - own + 1] ?? targets[0]!);
    glaives.push({
      x: at.x, y: at.y, dx: dir.x, dy: dir.y, left: opposite ? row(f, 'second_throw_L') : row(f, 'throw_L'), back: false, taken: [],
      form: f.slot.form, damage: row(f, 'damage'), gain: f.d.damageMult, step: row(f, 'speed_L_s') * f.d.flightSpeedMult * stepSeconds(),
      radius: sized(f, num('w_glaive_radius_L')), chill: rowFlag(f, 'chill'),
      share: i < own ? 1 : f.d.more['quiverHitShare'] ?? 1, extra: i >= own, shot: ownNumber(f.own, 'attackNo', 0),
      born: f.now, n: nameOf(f),
      tx: at.x, ty: at.y,
    });
  }
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const at = f.state.rider.pos;
  const inReach = nearestFirst(aimable(f.state), at, num('aim_reach_nearest_L')).length > 0;
  if (cycle(f, cooldown, inReach)) f.own['loosed'] = false;
  const glaives = ownList<Glaive>(f.own, 'glaives');
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_glaive_anim_s'));
  if (startAt >= 0 && f.own['loosed'] === false && f.now >= startAt + f.ctx.ticks(num('w_glaive_windup_s') * scale)) {
    f.own['loosed'] = true;
    if (inReach) loose(f, glaives); else f.own['nextAt'] = f.now; // PICK, BALANCE-weapons.md l.75: the note at the end of this file.
  }
  // Quiver's hits on one foe in one throw (quiver_extra_same_target_cap): pairs of throw and foe, kept
  // while a glaive of that throw flies.
  const flying = glaives.map((g) => g.shot);
  const quiver = ownList<[number, number]>(f.own, 'quiver').filter((q) => flying.includes(q[0]));
  const live: Glaive[] = [];
  /** The glaives a barrier that stops shots ended on this tick. */
  const ended: Glaive[] = [];
  for (const g of glaives) {
    let go = g.step;
    let home = false;
    let stopped = false;
    // A tick's flight is one stretch, or two when the glaive turns back inside it.
    while (go > 0 && !home && !stopped) {
      const from: Vec = { x: g.x, y: g.y };
      let leg: number;
      if (!g.back) {
        leg = Math.min(go, g.left);
        g.left -= leg;
      } else {
        // The back leg homes on the knight's place of this tick.
        const far = hypot(at.x - g.x, at.y - g.y);
        leg = Math.min(go, far);
        if (far > 0) {
          g.dx = (at.x - g.x) / far;
          g.dy = (at.y - g.y) / far;
        }
        home = far <= go;
      }
      g.x += g.dx * leg;
      g.y += g.dy * leg;
      go -= leg;
      // PICK (game-plan/ENEMIES-behaviours.md l.564, "Straight floor-level projectiles from either side,
      // including the rider's arrows, terminate at the near edge ..., no bounce or penetration", names the
      // arrows and no glaive; game-plan/SOUND.md l.295, the glaive is "flung flat from the hand"): the glaive
      // is such a shot on both its legs, each stretch of which is straight. A barrier that stops shots
      // (src/sim/contract/types.ts, Barrier.stopsShots; frame.ts, shotStop) ends it at the barrier's near
      // edge: what stood in the stretch before the edge is hit, nothing past it, and the glaive is gone
      // there; it does not turn back at the edge (that would be a bounce) and is not caught. To undo: on the
      // out leg set `g.left` to nothing here in place of `stopped`, and the glaive turns back at the edge.
      const stop = leg > 0 ? shotStop(f, from.x, from.y, g.x, g.y, g.radius) : null;
      if (stop) {
        g.x = stop.x;
        g.y = stop.y;
        stopped = true;
        home = false;
      }
      // A MAP'S WALL TURNS THE GLAIVE BACK (frame.ts, wallStop: the lead's ruling of Dec 6, 2026, 9:58 AM MT,
      // the plan silent, "the glaive turns back at it"): on its way out the glaive's middle comes to the
      // wall's face and no farther; what is left of its throw is let go, and the turn below sends it home on
      // this tick with the stretch it did not fly. What stood before the face is hit on each leg (l.527). The
      // way back homes on the knight, who stands inside the walls, and so meets no face.
      const wall = !stopped && !g.back && leg > 0 ? wallStop(f, from.x, from.y, g.x, g.y) : null;
      if (wall) {
        go += leg - hypot(wall.x - from.x, wall.y - from.y);
        g.x = wall.x;
        g.y = wall.y;
        g.left = 0;
      }
      const reaches = (b: { pos: Vec; hurtRadius: number }) => inCapsule(b, from.x, from.y, g.x, g.y, g.radius);
      // A prop in the glaive's path breaks (frame.ts, strikeProps).
      strikeProps(f, reaches);
      for (const e of foes(f.state).filter((b) => !g.taken.includes(b.id) && reaches(b)).sort(byNearThenOld(from))) {
        if (g.extra) {
          if (quiver.filter((q) => q[0] === g.shot && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
          quiver.push([g.shot, e.id]);
        }
        g.taken.push(e.id);
        // For a guard: a direct hit from the glaive's place, and it pierces (w_glaive_pierce is all).
        // PICK (the manager's ruling of Dec 2, 2026, Part 1 point 1, "the flying ... body's place at the hit"):
        // of the glaive's path this tick, the place the stretch began, as the Longbow's arrow. To undo: the `from` of this `hit`.
        // Steering can take the rider off the launch line. Both passes
        // strike along the blade's current stretch, not from the saddle.
        hit(f, e, g.damage, { local: g.share, gain: g.gain, from, pierces: true,
          arrowWay: atan2(g.dy, g.dx), castForm: g.form });
        // Chill, one stack a hit (l.528): the frame's addChill lays one stack when no count is given.
        if (g.chill) addChill(f, e);
      }
      if (!stopped && !g.back && g.left <= 0) {
        // The turn: the back leg has its own list (l.527, "once per leg").
        g.back = true;
        g.taken = [];
        // WHAT A TURN IS FOR A GLAIVE (the lead's pick of Dec 7, 2026, 8:42 AM MT; BALANCE-weapons.md l.527
        // names the way out and back and no trace): "the turn is the far end alone, where the back leg begins,
        // and a face where the glaive turns back if the file has one; the small bends of the back leg toward a
        // riding knight are NOT turns", since a word set to nought at every bend would take the trace away on
        // the whole way back. Here the glaive stands on its far end, or on the wall's face (above): the place
        // of its turn. To undo: write the place in the back leg's bend above, at every tick its way moves.
        // PICK (the lead's line has "nought on the tick of the release and of the turn"; the contract's own
        // sentence has the length of the straight way from the place of the turn, nought where it STANDS on
        // it): a glaive flies on within the tick of its throw and of its turn, so on those ticks its shape
        // says the piece flown since (one step from the hand; under one step from the turn, nought where the
        // throw ran out with the step), as a Rune Stone at an edge does (rune_stones.ts). To undo: say nought
        // at `show` below on the tick `born` and on the tick this line runs.
        g.tx = g.x;
        g.ty = g.y;
      }
    }
    // The beat `catch` (src/sim/contract/events.ts, WEAPON_BEATS; game-plan/BALANCE-weapons.md l.527): the
    // glaive is back in the knight's hand. Until then it is a shot in flight for the scene (W1).
    // Evolving the slot while the blade returns only changes later throws.
    const cast = g.form === f.slot.form ? f : { ...f, sourceForm: g.form };
    if (home) beat(cast, 'catch', at);
    else if (stopped) ended.push(g);
    else {
      show(cast, `glaive${g.n}`, { kind: 'circle', x: g.x, y: g.y, r: g.radius }, { from: g.born, until: f.now, flight: true, sinceTurn: hypot(g.x - g.tx, g.y - g.ty) });
      live.push(g);
    }
  }
  // The beat `end` (src/sim/contract/events.ts, WEAPON_BEATS): a glaive a barrier ended, where it ended; `last`
  // is true on the one after which no glaive of this weapon flies (contract 3, V8).
  ended.forEach((g, i) => beat({ ...f, sourceForm: g.form }, 'end', g, live.length === 0 && i === ended.length - 1));
  f.own['glaives'] = live;
  f.own['quiver'] = quiver;
}

export const rimeGlaive: WeaponDef = {
  id: 'rime_glaive', key: 'glaive', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'extraCount', 'more.quiverHitShare'],
};

// PICK (game-plan/BALANCE-weapons.md l.75, `aim_hold_when_empty`: a weapon "with nothing in reach keeps its
// cooldown full ... so no attack is wasted"; the line names the attack's start and not the tick its wind-up
// ends): where nothing is in reach on the tick the wind-up ends, no glaive leaves and no cooldown is spent:
// the cooldown of that throw is over as of that tick (frame.ts, cycle: `nextAt`), so the next throw starts on
// the first tick a foe is in reach and spends its cooldown from its own start. As the lead ruled for
// longbow.ts on Dec 9, 2026, 8:56 AM MT (BALANCE-weapons.md l.312). The note stands here and not at the line
// of `tick` it speaks of, so that no line of this file moves under the tests and records that name one. To
// undo: `loose(f, glaives);` alone on that line.
