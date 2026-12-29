// Weapon 5, the Fireball (game-plan/BALANCE-weapons.md l.329 to l.373). Aim: the densest group within
// aim_reach_densest_L, by the blast radius; holds when empty. A lobbed ball that bursts and pushes; Burn
// from rank 3. Evolved (Hellfire Barrage): five blasts at once, one on the spot and four
// w_fireball_child_offset_L from it in a plus turned to the facing. Quiver: before evolving one more ball
// at the next densest spot for each extra (the plan's gap from every ball of the cast before it: quiverSpots,
// below), after evolving one more child blast on a diagonal, at quiver_extra_hit_share; of the Quiver's blasts
// of one cast a foe takes no more hits than quiver_extra_same_target_cap (asQuiver, below). Flight speed
// shortens the lob; Area scales the blast and the child offset.
import { atan2, cos, sin } from '../../core/math';
import type { Json, Vec } from '../contract/index';
import {
  addBurn, animScale, beat, cycle, densestSpot, facingAngle, foes, hit, inCircle, nameOf, num, ownList, periodS,
  push, row, rowFlag, rowHas, show, spotsNear, strikeProps, TURN,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { planWord } from './plan_words';
import { sized } from './shapes';

export interface Blast {
  [key: string]: Json;
  x: number; y: number;
  /** Live from this tick to before that one. */
  from: number; to: number;
  share: number;
  taken: number[];
  /** The tick it was cast, and its own number for the scene (frame.ts, nameOf). */
  cast: number; n: number;
  // `quiver`: true, only on a blast of the Quiver's extras, the Fireball's or the Comet Flail's (asQuiver,
  // below; read by isQuiver): the cap of the Quiver's hits on one foe holds for it. No other blast carries the key.
}

/** True for a blast of the Quiver's extras. */
const isQuiver = (b: Blast): boolean => b['quiver'] === true;

/**
 * The blasts as the Quiver's extras of their cast: of them all a foe takes no more hits than
 * quiver_extra_same_target_cap (`burst`). THE LEAD'S RULING of Dec 7, 2026, 11:58 AM MT (the plan's letter,
 * game-plan/BALANCE-build.md l.24: "On a single target, `quiver_extra_same_target_cap` = 1 Quiver hit per weapon
 * cycle, in spawn order; unused extras can still hit other enemies"; "without tripling a boss build"; "Extra
 * shots preserve normal weapon limits"): "THE CAP HOLDS FOR THE FIREBALL, before and after evolving. Of the
 * Quivers extras of one cast a foe takes at most ONE hit at the share, from the first extra in spawn order
 * that holds it; the later extras pass that foe by and still hit every other foe they hold. The first balls
 * whole hit is untouched, and so are the evolved weapons own four outer blasts". The mark stands on the
 * Quiver's blasts alone, so a cast without the Quiver is written as it was. Shared with the Comet Flail, whose
 * extra balls take this rule by the lead's ruling of Dec 7, 2026, 1:43 PM MT (comet_flail.ts).
 */
export function asQuiver(blasts: Blast[]): Blast[] {
  return blasts.map((b) => ({ ...b, quiver: true }));
}

/** The blasts of one ball landing on a spot, live after the cast and the lob. Shared with the Comet Flail. */
export function blastsAt(f: Fire, spot: Vec, landsAt: number, share: number, children: number, offset: number, firstTurn: number): Blast[] {
  const to = landsAt + f.ctx.ticks(num('w_fireball_hit_s'));
  const out: Blast[] = [{ x: spot.x, y: spot.y, from: landsAt, to, share, taken: [], cast: f.now, n: nameOf(f) }];
  for (let i = 0; i < children; i++) {
    const a = facingAngle(f.state) + firstTurn + (i * TURN) / children;
    out.push({ x: spot.x + cos(a) * offset, y: spot.y + sin(a) * offset, from: landsAt, to, share, taken: [], cast: f.now, n: nameOf(f) });
  }
  return out;
}

/** The live blasts of this tick: each foe once a blast, the push from the blast's centre, Burn where the row has it. */
export function burst(f: Fire, blasts: Blast[], radius: number, damage: number, pushL: number, burn: boolean): Blast[] {
  for (const b of blasts) sent(f, b, radius, damage, pushL, burn);
  return finishBlasts(f, blasts as Sent[]);
}

/** An in-flight Fireball can outlive the slot that cast it. Its name, hit
 * history and launch values stay separate from the Comet's own first hurl. */
export function finishFireball(f: Fire): void {
  const pending = f.own['pendingFireball'] as { form: 'base' | 'evolved'; blasts: Sent[] } | undefined;
  if (!pending) return;
  pending.blasts = finishBlasts({ ...f, id: 'fireball', sourceForm: pending.form }, pending.blasts);
  if (!pending.blasts.length) delete f.own['pendingFireball'];
}

function finishBlasts(current: Fire, blasts: Sent[]): Sent[] {
  let landed = false;
  for (const b of blasts) {
    // Collect can change the slot mid-lob. Keep both the flying shape and its landing on the cast's form.
    const form = b['castForm'];
    const f: Fire = (form === 'base' || form === 'evolved') && form !== (current.sourceForm ?? current.slot.form)
      ? { ...current, sourceForm: form } : current;
    // For the scene (contract 3, W1): the blast's circle, a tell while the ball is in the air, live while it hits.
    show(f, `blast${b.n}`, { kind: 'circle', x: b.x, y: b.y, r: b.radius }, { from: b.cast, until: b.to - 1, phase: f.now < b.from ? 'tell' : 'live' });
    if (f.now < b.from) continue;
    // PICK (game-plan/SOUND.md l.287, "The ball lands", SOUND.md l.288, "five blasts land together"): the beat `land`
    // is sent once on a tick, at the first of the blasts that land on it, however many land together. To undo: the `landed` of this `if`.
    if (f.now === b.from && !landed) {
      landed = true;
      beat(f, 'land', b);
    }
    strikeProps(f, (p) => inCircle(p, b.x, b.y, b.radius));
    for (const e of foes(f.state)) {
      if (b.taken.includes(e.id) || !inCircle(e, b.x, b.y, b.radius)) continue;
      // The Quiver's hits on one foe of one cast (quiver_extra_same_target_cap): a Quiver's blast passes by a
      // foe the Quiver's blasts of its cast have struck that often, and strikes every other foe it holds. The
      // blasts of a cast land together and are read in the order they were thrown ("in spawn order").
      if (isQuiver(b) && blasts.filter((o) => isQuiver(o) && o.cast === b.cast && o.taken.includes(e.id)).length >= num('quiver_extra_same_target_cap')) continue;
      b.taken.push(e.id);
      // Each Hellfire child has its own centre. Record the radial before
      // push; a direct centre hit has no radial, just as it has no push.
      const dx = e.pos.x - b.x, dy = e.pos.y - b.y;
      const arrowWay = (f.id === 'fireball' || f.id === 'comet_flail') && (dx || dy) ? atan2(dy, dx) : undefined;
      const result = hit(f, e, b.damage, { local: b.share, gain: b.gain, from: b, area: true, arrowWay });
      push(f, e, b, b.push);
      if (b.burn) addBurn(f, e, result.basis);
    }
  }
  return blasts.filter((b) => current.now + 1 < b.to);
}

/**
 * The spots of the Quiver's extra balls of one cast, in the order thrown (w_fireball_quiver_rule, l.346:
 * "before evolving, each Quiver extra throws one more ball at the next densest spot").
 * THE LEAD'S RULING of Dec 7, 2026, 11:53 AM MT (a working pick; the plan gives the phrase "next densest spot"
 * its meaning once, at the Mire, l.953, `w_mire_place_rule`: "next densest spot at least 1.5 x radius from the
 * others; if none, the densest again"): "Each extra ball of a cast goes to the densest spot at least 1.5 times
 * the blast radius from every ball of that cast before it; if no such spot holds a foe, the densest again, the
 * search as built. The search of the first ball is not touched". The number is the Mire's own view of the plan
 * (plan_words.ts, w_mire_place_gap_radii): none is new. Before the ruling the search left out only the very
 * spots the balls before it took, and on real crowds the centre of 84 in 100 extra balls lay inside the ball
 * before it (tests/sim/weapons/fireball_quiver_spots.test.ts).
 * PICK ("the densest again, the search as built", where the Mire's own "densest again" is its first spot
 * once more): the search as it was built, the densest spot no ball of the cast has taken, so that a lone foe
 * takes the balls it took before the ruling. To undo: `?? first` in place of the second search. The lead's
 * word on it, Dec 7, 2026, 1:43 PM MT: "YES as a working pick: the fallback is the search as built (the next
 * densest spot of BALANCE-weapons.md l.346), not the densest again of the Mire".
 * Shared with the Comet Flail, with its own blast radius (comet_flail.ts).
 */
export function quiverSpots(f: Fire, first: Vec, radius: number): Vec[] {
  const used: Vec[] = [first];
  const gap = planWord('w_mire_place_gap_radii') * radius;
  for (let i = 0; i < f.d.extraCount; i++) {
    const next = densestSpot(f, radius, spotsNear(f, used, gap)) ?? densestSpot(f, radius, used);
    if (!next) break;
    used.push(next);
  }
  return used.slice(1);
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const radius = sized(f, row(f, 'radius_L'));
  const blasts = ownList<Blast>(f.own, 'blasts');
  // PICK (WPN l.128): the spot is chosen as the cast starts, the tick the cooldown is over. To undo: the tick `densestSpot` is asked on.
  const spot = densestSpot(f, radius);
  if (cycle(f, cooldown, spot !== undefined) && spot) {
    const scale = animScale(periodS(f, cooldown), num('w_fireball_anim_s'));
    const landsAt = f.now + f.ctx.ticks(num('w_fireball_windup_s') * scale) + f.ctx.ticks(num('w_fireball_lob_s') / f.d.flightSpeedMult);
    const share = f.d.more['quiverHitShare'] ?? 1;
    const offset = sized(f, num('w_fireball_child_offset_L'));
    if (rowHas(f, 'blasts')) {
      // Evolved: the spot and the plus; each Quiver extra one more child on a diagonal.
      // PICK (BALANCE-weapons.md l.346, "each extra adds one child blast on a diagonal", names no order):
      // the first extra sits half a step of the plus clockwise of the facing, the next ones on from it. To undo: the last word handed to the second `blastsAt`.
      const children = row(f, 'blasts') - 1;
      const all = blastsAt(f, spot, landsAt, 1, children, offset, 0);
      const diagonals = blastsAt(f, spot, landsAt, share, children, offset, TURN / children / 2).slice(1, 1 + f.d.extraCount);
      blasts.push(...all, ...asQuiver(diagonals));
    } else {
      blasts.push(...blastsAt(f, spot, landsAt, 1, 0, offset, 0));
      for (const next of quiverSpots(f, spot, radius)) blasts.push(...asQuiver(blastsAt(f, next, landsAt, share, 0, offset, 0)));
    }
  }
  f.own['blasts'] = burst(f, blasts, radius, row(f, 'damage'), row(f, 'push_L'), rowFlag(f, 'burn'));
}

export const fireball: WeaponDef = {
  id: 'fireball', key: 'fireball', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'extraCount', 'more.quiverHitShare'],
};

/** A blast with what it took at its cast (the note below). */
type Sent = Blast & { radius: number; damage: number; gain: number; push: number; burn: boolean };

/**
 * WHAT A BLAST TAKES AT ITS CAST (the keeper's row O2532; tests/sim/weapons/launch_values_landed.test.ts,
 * clauses 1, 2, 4, 5 and 6): game-plan/BALANCE-build.md l.30, "Active projectile hit, speed and shape values
 * snapshot at launch"; the lead's ruling of Dec 9, 2026, 6:26 PM MT on F-b. `burst` is called on every tick
 * of its weapon, the tick of a cast too, after the cast's blasts are made; a blast that holds no `gain` is
 * one made on this tick, and takes this tick's radius, the row's hit, the build's Damage, the row's push and
 * its Burn. From there `burst` reads them from the blast: its tell, its circle, its hits. The ball's landing
 * tick was taken at the cast before (the row's lob under the build's Projectile speed).
 * PICK (BALANCE-build.md l.30 names "launch"; the plan names no tick of a cast for it): the cast's first tick, the tick the
 * blast is made and its spot and landing tick are chosen (the PICK of WPN l.128 in `tick`). To undo: read
 * the five from `burst`'s own words in the loop.
 * The Comet Flail's balls (comet_flail.ts) are made by `blastsAt` and read by `burst`: they take theirs here.
 * The chance of a critical hit is read on the tick of the hit, as before (PICK L4 of longbow.ts).
 */
function sent(f: Fire, b: Blast, radius: number, damage: number, pushL: number, burn: boolean): Sent {
  if (b['gain'] === undefined) {
    Object.assign(b, { radius, damage, gain: f.d.damageMult, push: pushL, burn });
    if (f.id === 'fireball') b['castForm'] = f.slot.form;
  }
  return b as Sent;
}
