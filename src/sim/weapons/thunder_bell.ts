// Weapon 12, the Thunder Bell (game-plan/BALANCE-weapons.md l.654 to l.697; timing l.135; the shared rules
// of chains l.96 to l.110). Aim: Nearest within aim_reach_nearest_L, one bolt each working outward from the
// knight, spare bolts on the nearest again; holds when nothing is in reach. The bell tolls for the wind-up,
// then every bolt lands at once and is live for the hit span: it hits its target and any foe inside its
// strike circle, each once. Shock from the row. Evolved (Doom Bell): each bolt chains once, a jump gap
// later, to the nearest foe the bolt has not struck within the chain's range, for the chain's share of the
// bolt's damage; with nowhere to go the jump returns to the bolt's target (LR78). Area scales the strike
// circle only; Quiver adds bolts at quiver_extra_hit_share; a crit rolls for each bolt on each foe.
import { atan2, PI } from '../../core/math';
import { proseNumber } from '../../data/index';
import { enemyById } from '../contract/index';
import type { Enemy, Json, JsonObject, Tick, Vec } from '../contract/index';
import {
  addShock, aimable, animScale, beat, beatJump, byNearThenOld, cycle, dist, foes, hit, inCircle, nameOf, nearestFirst, num,
  ownList, ownNumber, periodS, row, rowFlag, rowHas, send, show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

/** One bolt: one strike of LR78, with its own list of bodies hit. */
interface Bolt extends JsonObject {
  form: Fire['slot']['form'];
  x: number; y: number;
  /** The tick its strike circle ends, and the bodies it has struck. */
  until: Tick; taken: number[];
  /** Its target's id, and the amount its first hit sent to that body (-1 while it has not landed one). */
  target: number; first: number;
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its peal; then what it took as it landed (the note at the end of this file). */
  share: number; extra: boolean; peal: number; damage: number; gain: number; radius: number; shock: boolean; chain: number; range: number;
  /** The tick its chain jumps; -1 when it has no chain or the jump is done. */
  jumpAt: Tick;
  /** The tick it landed, and its own number for the scene (frame.ts, nameOf). */
  born: Tick; n: number;
}

/** Land the bolts of one peal: one on each of the nearest in turn; spare bolts on the nearest again. */
function land(f: Fire, bolts: Bolt[], liveS: number): void {
  const targets = nearestFirst(aimable(f.state), f.state.rider.pos, num('aim_reach_nearest_L'));
  // PICK (BALANCE-weapons.md l.135, l.658): the bolts choose their foes on the tick they land, not on the
  // tick the bell starts to toll; a peal whose foes all left reach during the toll lands nothing. To undo: ask `nearestFirst` on the tick the toll starts and hand its list to `land`.
  if (targets.length === 0) { f.own['nextAt'] = f.now; return; } // PICK, BALANCE-weapons.md l.75: the note at the end of this file.
  const own = row(f, 'count');
  const count = own + f.d.extraCount;
  // PICK (BALANCE-build.md l.24, "they do not duplicate a ... child effect"): a bolt that Quiver added does
  // not chain. To undo: the `!extra` of `jumpAt`.
  const chains = rowHas(f, 'chain_share');
  // The Bell's jump gap (BALANCE-weapons.md l.102, l.135): the plan's own number, read by the data's view.
  const gap = f.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
  // The beat `land` (game-plan/SOUND.md l.309, "bolts land at once on the nearest foes"): one for the peal,
  // at the first bolt's place.
  beat(f, 'land', targets[0]!.pos);
  for (let i = 0; i < count; i++) {
    const t = targets[i] ?? targets[0]!;
    const extra = i >= own;
    bolts.push({
      form: f.slot.form,
      x: t.pos.x, y: t.pos.y, until: f.now + f.ctx.ticks(liveS), taken: [], target: t.id, first: -1,
      share: extra ? f.d.more['quiverHitShare'] ?? 1 : 1, extra, peal: ownNumber(f.own, 'attackNo', 0),
      jumpAt: chains && !extra ? f.now + gap : -1, born: f.now, n: nameOf(f), damage: row(f, 'damage'), gain: f.d.damageMult, radius: sized(f, num('w_bell_strike_radius_L')), shock: rowFlag(f, 'shock'), chain: chains ? row(f, 'chain_share') : 0, range: chains ? row(f, 'chain_range_L') : 0,
    });
  }
}

/** A direct sky strike falls down; splash and chain sparks follow the actual contact. */
export function impactWay(from: Vec, to: Vec): number {
  return from.x === to.x && from.y === to.y ? PI / 2 : atan2(to.y - from.y, to.x - from.x);
}

/** The bolt's one jump: to the nearest foe it has not struck within the chain's range of its target, or back. */
function jump(f: Fire, b: Bolt): void {
  const target = enemyById(f.state, b.target);
  const alive = target !== undefined && !target.gone && target.hp > 0;
  // Measured from the body last hit (l.101); where that body is gone, from where the bolt struck.
  const from = alive ? target.pos : { x: b.x, y: b.y };
  // Only the first target is needed. Read the live field for each jump:
  // an earlier bolt in this peal may have killed its nearest candidate.
  const compare = byNearThenOld(from);
  let next: Enemy | undefined;
  for (const e of f.state.enemies) {
    if (e.gone || !e.targetable || b.taken.includes(e.id)) continue;
    if (dist(e.pos, from) <= b.range && (!next || compare(e, next) < 0)) next = e;
  }
  if (next) {
    b.taken.push(next.id);
    // The beat `jump` (game-plan/SOUND.md l.311): the bolt jumps to the next foe, or returns on a lone target.
    beatJump(f, from, next.pos);
    // PICK (the lead's pick of Dec 2, 2026, 10:47 PM MT names a bolt from the sky; a jump is not from the
    // sky): for a guard the jump is a direct hit from the place it leaves, the body last struck. To undo: the `from` handed to this `hit`.
    hit(f, next, b.damage, { local: b.share * b.chain, gain: b.gain, from, arrowWay: impactWay(from, next.pos), castForm: b.form });
    // PICK (BALANCE-weapons.md l.671, l.103): a jump is a hit of its bolt and lays the row's Shock; only a
    // return adds no status. To undo: this `addShock`.
    if (b.shock) addShock(f, next);
    return;
  }
  // Nowhere to go: the one unused jump returns to the bolt's target, if it still stands and the bolt hit it.
  if (alive && b.first >= 0) {
    beatJump(f, target.pos, target.pos, true);
    send(f, target, b.first * num('w_bell_lone_return_total_share'), b.form);
  }
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  // The toll only needs a yes. Rank the targets at landing, not during cooldown.
  if (cycle(f, cooldown, () => {
    const reach = num('aim_reach_nearest_L');
    return aimable(f.state).some((e) => dist(e.pos, f.state.rider.pos) <= reach);
  })) f.own['landed'] = false;
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_bell_anim_s'));
  if (startAt >= 0 && f.own['landed'] === false && f.now >= startAt + f.ctx.ticks(num('w_bell_windup_s') * scale)) {
    f.own['landed'] = true;
    land(f, ownList<Bolt>(f.own, 'bolts'), num('w_bell_hit_s') * scale);
  }
  finishBolts(f);
}

/** Resolve only strikes already launched, including jumps due after the circle fades. */
export function finishBolts(f: Fire): boolean {
  const bolts = ownList<Bolt>(f.own, 'bolts');
  // Quiver's hits on one foe in one peal (quiver_extra_same_target_cap): pairs of peal and foe.
  const quiver = ownList<[number, number]>(f.own, 'quiver').filter((q) => q[0] >= ownNumber(f.own, 'attackNo', 0) - 1);
  // The strike circle, the row's hit with the build's Damage, the row's Shock and the chain's share and
  // range are each bolt's own, taken as it landed (`land`; BALANCE-build.md l.30; the note at the end of
  // this file): read from the bolt below and in `jump`.
  for (const b of bolts) {
    // Older saves still have the landed chain share, even on extra bolts that cannot jump.
    b.form ??= b.chain > 0 ? 'evolved' : 'base';
    const source = b.form === (f.sourceForm ?? f.slot.form) ? f : { ...f, sourceForm: b.form };
    if (f.now < b.until) {
      // For the scene (contract 3, W1): the bolt's strike circle while it is live.
      show(source, `bolt${b.n}`, { kind: 'circle', x: b.x, y: b.y, r: b.radius }, { from: b.born, until: b.until - 1 });
      strikeProps(f, (p) => inCircle(p, b.x, b.y, b.radius));
      // Its target first, then the others in its circle, the nearer to its centre first.
      const met = foes(f.state)
        .filter((e) => !b.taken.includes(e.id) && inCircle(e, b.x, b.y, b.radius))
        .sort((p, q) => Number(q.id === b.target) - Number(p.id === b.target) || byNearThenOld(b)(p, q));
      for (const e of met) {
        if (b.extra) {
          if (quiver.filter((q) => q[0] === b.peal && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
          quiver.push([b.peal, e.id]);
        }
        b.taken.push(e.id);
        // For a guard: a bolt from the sky, a direct hit with no place on the ground: it passes (the lead's
        // pick of Dec 2, 2026, 10:47 PM MT).
        const result = hit(source, e, b.damage, { local: b.share, gain: b.gain, from: null, arrowWay: impactWay(b, e.pos), castForm: b.form });
        if (e.id === b.target) b.first = result.amount;
        if (b.shock) addShock(f, e);
      }
    }
    if (b.jumpAt >= 0 && f.now >= b.jumpAt) {
      b.jumpAt = -1;
      jump(source, b);
    }
  }
  const remaining = bolts.filter((b) => f.now + 1 < b.until || b.jumpAt >= 0);
  f.own['bolts'] = remaining;
  f.own['quiver'] = quiver as Json;
  return remaining.length > 0;
}

export const thunderBell: WeaponDef = {
  id: 'thunder_bell', key: 'bell', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'extraCount', 'more.quiverHitShare'],
};

// PICK (game-plan/BALANCE-weapons.md l.75, `aim_hold_when_empty`: a weapon "with nothing in reach keeps its
// cooldown full ... so no attack is wasted"; the line names the attack's start and not the tick its wind-up
// ends): where nothing is in reach on the tick the toll ends, no bolt lands and no cooldown is spent: the
// cooldown of that peal is over as of that tick (frame.ts, cycle: `nextAt`), so the next peal starts on the
// first tick a foe is in reach and spends its cooldown from its own start. As rime_glaive.ts l.83, and as the
// lead ruled for longbow.ts on Dec 9, 2026, 8:56 AM MT (BALANCE-weapons.md l.312); the lead's wb34 of Dec 9,
// 2026, 8:00 PM MT. The note stands here and not at the line of `land` it speaks of, so that no line of this
// file moves under the tests and records that name one. To undo: `if (targets.length === 0) return;` alone on
// that line.

// NOTE to what a bolt takes as it lands (l.26, l.55; read at l.67, l.74, l.77 and in `tick`; the keeper's row
// O2532; tests/sim/weapons/launch_values_landed.test.ts, clauses 1, 2, 4 and 5): BALANCE-build.md l.30,
// "Active projectile hit, speed and shape values snapshot at launch". PICK (BALANCE-build.md l.30 names no tick for a thing
// that has no flight): a bolt is sent on the tick it lands (`land`), the tick it takes its foe (the PICK of
// l.36); from there it is live for the hit span and, under the last row, jumps a gap later. Its strike
// circle, the row's hit, the build's Damage, the row's Shock and the chain's share and range are those of
// that tick, for every hit of its span and for its jump. The chance of a critical hit is read on the tick of
// the hit, as before (PICK L4 of longbow.ts). To undo: read each from the row and the build where it is used.
