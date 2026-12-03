// Weapon 12, the Thunder Bell (game-plan/BALANCE-weapons.md l.654 to l.697; timing l.135; the shared rules
// of chains l.96 to l.110). Aim: Nearest within aim_reach_nearest_L, one bolt each working outward from the
// knight, spare bolts on the nearest again; holds when nothing is in reach. The bell tolls for the wind-up,
// then every bolt lands at once and is live for the hit span: it hits its target and any foe inside its
// strike circle, each once. Shock from the row. Evolved (Doom Bell): each bolt chains once, a jump gap
// later, to the nearest foe the bolt has not struck within the chain's range, for the chain's share of the
// bolt's damage; with nowhere to go the jump returns to the bolt's target (LR78). Area scales the strike
// circle only; Quiver adds bolts at quiver_extra_hit_share; a crit rolls for each bolt on each foe.
import type { Enemy, Json, JsonObject, Tick } from '../contract/index';
import { addShock, aimable, animScale, byNearThenOld, cycle, foes, hit, inCircle, nearest, nearestFirst, num, ownList, ownNumber, periodS, row, rowFlag, rowHas } from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

/** One bolt: one strike of LR78, with its own list of bodies hit. */
interface Bolt extends JsonObject {
  x: number; y: number;
  /** The tick its strike circle ends, and the bodies it has struck. */
  until: Tick; taken: number[];
  /** Its target's id, and the amount its first hit sent to that body (-1 while it has not landed one). */
  target: number; first: number;
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its peal. */
  share: number; extra: boolean; peal: number;
  /** The tick its chain jumps; -1 when it has no chain or the jump is done. */
  jumpAt: Tick;
}

/**
 * A return of LR78 (BALANCE-weapons.md l.103): it rolls nothing, adds no status and takes no bonus, so it
 * does not go through the frame's `hit`.
 * STAND-IN (the frame exports no plain send of a made amount): the amount goes to enemies.damage here and
 * is counted to the weapon as the frame counts a hit.
 */
function sendReturn(f: Fire, e: Enemy, amount: number): void {
  const result = f.ctx.modules.enemies.damage(f.state, f.ctx, { enemyId: e.id, amount, weapon: f.id, crit: false });
  f.state.stats.damageByWeapon[f.id] = (f.state.stats.damageByWeapon[f.id] ?? 0) + result.dealt;
}

/** Land the bolts of one peal: one on each of the nearest in turn; spare bolts on the nearest again. */
function land(f: Fire, bolts: Bolt[], liveS: number): void {
  const targets = nearestFirst(aimable(f.state), f.state.rider.pos, num('aim_reach_nearest_L'));
  // PICK (BALANCE-weapons.md l.135, l.658): the bolts choose their foes on the tick they land, not on the
  // tick the bell starts to toll; a peal whose foes all left reach during the toll lands nothing.
  if (targets.length === 0) return;
  const own = row(f, 'count');
  const count = own + f.d.extraCount;
  // PICK (BALANCE-build.md l.24, "they do not duplicate a ... child effect"): a bolt that Quiver added does
  // not chain.
  const chains = rowHas(f, 'chain_share');
  // PICK (BALANCE-weapons.md l.102, l.135): the Bell's jump gap is written as 0.08 s in prose beside the
  // one setting that holds that value, w_curse_jump_gap_s; that setting is read, no number is typed.
  const gap = f.ctx.ticks(num('w_curse_jump_gap_s'));
  for (let i = 0; i < count; i++) {
    const t = targets[i] ?? targets[0]!;
    const extra = i >= own;
    bolts.push({
      x: t.pos.x, y: t.pos.y, until: f.now + f.ctx.ticks(liveS), taken: [], target: t.id, first: -1,
      share: extra ? f.d.more['quiverHitShare'] ?? 1 : 1, extra, peal: ownNumber(f.own, 'attackNo', 0),
      jumpAt: chains && !extra ? f.now + gap : -1,
    });
  }
}

/** The bolt's one jump: to the nearest foe it has not struck within the chain's range of its target, or back. */
function jump(f: Fire, b: Bolt): void {
  const target = f.state.enemies.find((e) => e.id === b.target);
  const alive = target !== undefined && !target.gone && target.hp > 0;
  // Measured from the body last hit (l.101); where that body is gone, from where the bolt struck.
  const from = alive ? target.pos : { x: b.x, y: b.y };
  const next = nearest(foes(f.state), from, row(f, 'chain_range_L'), b.taken);
  if (next) {
    b.taken.push(next.id);
    hit(f, next, row(f, 'damage'), { local: b.share * row(f, 'chain_share') });
    // PICK (BALANCE-weapons.md l.671, l.103): a jump is a hit of its bolt and lays the row's Shock; only a
    // return adds no status.
    if (rowFlag(f, 'shock')) addShock(f, next);
    return;
  }
  // Nowhere to go: the one unused jump returns to the bolt's target, if it still stands and the bolt hit it.
  if (alive && b.first >= 0) sendReturn(f, target, b.first * num('w_bell_lone_return_total_share'));
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const inReach = nearest(aimable(f.state), f.state.rider.pos, num('aim_reach_nearest_L')) !== undefined;
  if (cycle(f, cooldown, inReach)) f.own['landed'] = false;
  const bolts = ownList<Bolt>(f.own, 'bolts');
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_bell_anim_s'));
  if (startAt >= 0 && f.own['landed'] === false && f.now >= startAt + f.ctx.ticks(num('w_bell_windup_s') * scale)) {
    f.own['landed'] = true;
    land(f, bolts, num('w_bell_hit_s') * scale);
  }
  // Quiver's hits on one foe in one peal (quiver_extra_same_target_cap): pairs of peal and foe.
  const quiver = ownList<[number, number]>(f.own, 'quiver').filter((q) => q[0] >= ownNumber(f.own, 'attackNo', 0) - 1);
  const radius = sized(f, num('w_bell_strike_radius_L'));
  const damage = row(f, 'damage');
  const shocks = rowFlag(f, 'shock');
  for (const b of bolts) {
    if (f.now < b.until) {
      // Its target first, then the others in its circle, the nearer to its centre first.
      const met = foes(f.state)
        .filter((e) => !b.taken.includes(e.id) && inCircle(e, b.x, b.y, radius))
        .sort((p, q) => Number(q.id === b.target) - Number(p.id === b.target) || byNearThenOld(b)(p, q));
      for (const e of met) {
        if (b.extra) {
          if (quiver.filter((q) => q[0] === b.peal && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
          quiver.push([b.peal, e.id]);
        }
        b.taken.push(e.id);
        const result = hit(f, e, damage, { local: b.share });
        if (e.id === b.target) b.first = result.amount;
        if (shocks) addShock(f, e);
      }
    }
    if (b.jumpAt >= 0 && f.now >= b.jumpAt) {
      b.jumpAt = -1;
      jump(f, b);
    }
  }
  f.own['bolts'] = bolts.filter((b) => f.now + 1 < b.until || b.jumpAt >= 0) as Json;
  f.own['quiver'] = quiver as Json;
}

export const thunderBell: WeaponDef = { id: 'thunder_bell', key: 'bell', prefix: 'w', tick };
