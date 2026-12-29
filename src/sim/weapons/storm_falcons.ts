// Weapon 14, the Storm Falcons (game-plan/BALANCE-weapons.md l.751 to l.797; timing l.137). Aim: Strongest
// within aim_reach_strongest_L (l.73: elites, giants, bosses and lords first, then the most health left;
// ties nearer, then older); holds circling when nothing is in reach. Each falcon dives once every dive
// cooldown, the dives of the falcons spread evenly across it: a dive rises for the wind-up, flies at its
// target, and strikes its target and every foe inside its strike circle. An ordinary foe takes at most
// w_falcons_max_per_target falcons a round of dives, unless it is the only target. Shock from the row.
// Evolved (Storm Eagles): each dive calls lightning, a share of the dive's damage on every foe round the
// target. Quiver adds falcons; Area sizes the strike and the lightning; Duration, Projectile speed and
// pierce do nothing; a crit rolls for each foe of each dive.
import { atan2, cos, hypot, PI, sin } from '../../core/math';
import { enemyById, stepSeconds } from '../contract/index';
import type { Enemy, Json, JsonObject, Slot, State, Tick, Vec, WeaponShape } from '../contract/index';
import {
  addShock, aimable, animScale, beat, byNearThenOld, dist, facingAngle, flash, foes, hit, inCircle, isBig, num, ownList,
  ownNumber, periodS, row, rowFlag, rowHas, show, strikeProps, TURN,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

/** One dive of one falcon. */
interface Dive extends JsonObject {
  /** The falcon's place of the count, and the count when it left (its share of the circle). */
  falcon: number; count: number;
  /** The falcon's place. */
  x: number; y: number;
  /** The foe it dives at, and where that foe last stood. */
  target: number; tx: number; ty: number;
  /** The tick the rise ends and the flight begins; the ticks its strike is live. */
  flyAt: Tick; live: number;
  /** -1 while it rises and flies; once it strikes, the tick the strike ends, and the place it came in from. */
  until: Tick; fromX: number; fromY: number;
  /** The foes this dive has hit. */
  taken: number[];
  /** Taken when the dive starts (BALANCE-build.md l.30, "hit, speed and shape values snapshot at launch"). */
  form: Slot['form'];
  damage: number; gain: number; step: number; radius: number; shock: boolean; bolt: number; boltRadius: number;
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added the falcon, and its round. */
  share: number; extra: boolean; round: number;
  /** The tick the dive began: the shape's start for the scene. */
  born: Tick;
  /**
   * The perch it left: its place on its circle on the tick its flight began. The near end of the word its
   * shape says in flight (src/sim/contract/types.ts, WeaponShape.sinceTurn: "the length of the straight way
   * from the place it last turned (the place it was released, where it has never turned) to its place on
   * this tick").
   */
  rx: number; ry: number;
}

/**
 * What a flock is made of. The Storm Falcons read it from their row; The Wild Hunt (the_wild_hunt.ts), which
 * keeps the falcons, from its own. The orbit, the wind-up, the dive's speed, the strike circle and its span,
 * and the most falcons a foe takes a round are the Falcons' own settings for every flock.
 */
export interface Flock {
  /** The falcons of the row, before Quiver's. */
  count: number;
  /** The dive cooldown of each falcon, and the damage of a dive, as the row writes them. */
  diveS: number; damage: number;
  /** True when a dive lays Shock. */
  shock: boolean;
  /** The lightning of a dive: its share of the dive's damage and its radius; 0 when the dive calls none. */
  bolt: number; boltRadius: number;
  /** Told on the tick a dive strikes, when its target still stands. */
  struck?: (target: Enemy) => void;
}

const standing = (e: Enemy | undefined): e is Enemy => e !== undefined && !e.gone && e.targetable;

/**
 * The foe the next dive goes at: the strongest in reach (aim_strongest_rule, l.73) that may still take a
 * falcon this round. `aimed` holds this weapon's dives as pairs of round and foe.
 */
function choose(f: Fire, round: number, aimed: [number, number][]): Enemy | undefined {
  const at = f.state.rider.pos;
  const near = byNearThenOld(at);
  const reach = num('aim_reach_strongest_L');
  const cap = num('w_falcons_max_per_target');
  const order = (a: Enemy, b: Enemy) => Number(isBig(b, f.state)) - Number(isBig(a, f.state)) || b.hp - a.hp || near(a, b);
  // An ordinary foe takes at most w_falcons_max_per_target falcons a round, unless it is the only target (l.769).
  // Keep the strongest as fallback when all are capped; only a candidate
  // better than the current eligible winner needs its round count checked.
  let strongest: Enemy | undefined, eligible: Enemy | undefined;
  for (const e of aimable(f.state)) {
    if (dist(e.pos, at) > reach || (eligible && order(e, eligible) >= 0)) continue;
    if (!eligible && (!strongest || order(e, strongest) < 0)) strongest = e;
    let taken = 0;
    for (const a of aimed) if (a[0] === round && a[1] === e.id) taken++;
    if (taken < cap || isBig(e, f.state)) eligible = e;
  }
  return eligible ?? strongest;
}

/**
 * A falcon's place on its circle round the knight.
 * PICK (BALANCE-weapons.md l.137, l.766, "Each falcon circles 1.2 L from the knight", give the circle no
 * speed): for the rules a falcon waits at its even share of the circle, counted from the facing; the turning
 * is the picture's. A dive leaves from that place. To undo: the angle `a` of `perch`.
 */
function perch(f: Fire, d: Pick<Dive, 'falcon' | 'count'>): Vec {
  const at = f.state.rider.pos;
  const a = facingAngle(f.state) + (d.falcon * TURN) / d.count;
  return { x: at.x + num('w_falcons_orbit_L') * cos(a), y: at.y + num('w_falcons_orbit_L') * sin(a) };
}

// The rising bird and its target both give a tell circle. Match the dive
// even when Collect changed the flock during the attack.
function shownDive(state: State, sh: WeaponShape): Dive | undefined {
  const slot = state.build.weapons[sh.slot];
  if (!slot) return;
  const flock = slot.item === 'storm_falcons' ? slot.own
    : slot.item === 'the_wild_hunt' ? slot.own[sh.weapon === 'storm_falcons' ? 'pendingFalcons' : 'flock'] as JsonObject
    : undefined;
  const ids = state.build.own['shapeIds'] as JsonObject | undefined;
  const dives = flock?.['dives'] as Dive[] | undefined;
  return dives?.find(d => d.born === sh.from && ids?.[`${sh.weapon}|dive${d.falcon}@${d.born}`] === sh.id);
}

/** On a turn the perch moves before the first flight step, not as part of it. */
export function falconRelease(state: State, sh: WeaponShape): Vec | undefined {
  const d = shownDive(state, sh);
  if (d && d.flyAt === state.clock.tick) return { x: d.rx, y: d.ry };
}

export function huntRise(state: State, sh: WeaponShape): { flyAt: Tick; target: Vec } | undefined {
  if (sh.phase !== 'tell') return;
  const d = shownDive(state, sh);
  if (!d) return;
  const foe = state.enemies.find(e => e.id === d.target);
  return { flyAt: d.flyAt, target: standing(foe) ? foe.pos : { x: d.tx, y: d.ty } };
}

/** A dive's tick. False when the dive is over. */
function advance(f: Fire, d: Dive, quiver: [number, number][], struckTarget: Flock['struck']): boolean {
  let first = false;
  if (d.until < 0) {
    // The rise (l.137): the falcon is still on its circle, which goes with the knight.
    if (f.now <= d.flyAt) {
      const p = perch(f, d);
      d.x = p.x;
      d.y = p.y;
      // The release of the dive: the perch as it stands on this tick, the last of them the one it leaves.
      d.rx = p.x;
      d.ry = p.y;
      if (f.now < d.flyAt) return true;
    }
    // The flight: at its target's place of each tick.
    // PICK (BALANCE-weapons.md l.137, "flies to the target", says nothing of a target that is gone before the
    // falcon comes): the dive goes on to where the target last stood and strikes there. To undo: end the dive here where `standing(t)` says no.
    const t = enemyById(f.state, d.target);
    if (standing(t)) {
      d.tx = t.pos.x;
      d.ty = t.pos.y;
    }
    const far = hypot(d.tx - d.x, d.ty - d.y);
    if (far > d.step) {
      d.x += ((d.tx - d.x) / far) * d.step;
      d.y += ((d.ty - d.y) / far) * d.step;
      return true;
    }
    d.fromX = d.x;
    d.fromY = d.y;
    d.x = d.tx;
    d.y = d.ty;
    d.until = f.now + d.live;
    first = true;
    // The beat `land` (game-plan/SOUND.md l.319, l.320, l.351): the dive lands on its target.
    beat(f, 'land', d);
    if (struckTarget && standing(t)) struckTarget(t);
  }
  // PICK (BALANCE-weapons.md l.137, "strikes for 0.08 s, then returns", gives the return no time): the falcon
  // is free for its next dive when its strike ends; the way back is the picture's. To undo: the tick this `return false` reads.
  if (f.now >= d.until) return false;
  const inStrike = (b: { pos: Vec; hurtRadius: number }) => inCircle(b, d.x, d.y, d.radius);
  strikeProps(f, inStrike);
  // For a guard: a direct hit from the falcon's place, with no pierce.
  // PICK (the manager's ruling of Dec 2, 2026, Part 1 point 1, "the flying ... body's place at the hit"):
  // the place the falcon came in from on the tick it struck, as the Longbow's arrow. To undo: this `from`.
  const from: Vec = { x: d.fromX, y: d.fromY };
  // Keep the final approach for the target and every wing clip.
  const arrowWay = d.x !== from.x || d.y !== from.y
    ? atan2(d.y - from.y, d.x - from.x) : undefined;
  const struck: Enemy[] = [];
  // Its target first, then the others in its circle, the nearer to its centre first.
  const met = foes(f.state)
    .filter((e) => !d.taken.includes(e.id) && inStrike(e))
    .sort((p, q) => Number(q.id === d.target) - Number(p.id === d.target) || byNearThenOld(d)(p, q));
  for (const e of met) {
    if (d.extra) {
      // Quiver's hits on one foe in one round (quiver_extra_same_target_cap).
      if (quiver.filter((q) => q[0] === d.round && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
      quiver.push([d.round, e.id]);
    }
    d.taken.push(e.id);
    // A Falcon can still land after its slot became Eagles. Big Hits reads the launch form.
    hit(f, e, d.damage, { local: d.share, gain: d.gain, from, arrowWay, castForm: d.form });
    struck.push(e);
  }
  if (first && d.bolt > 0) {
    // The Storm Eagles' lightning (l.770, l.780): on the tick the dive strikes, on every foe round the target.
    // For a guard: a bolt from the sky, a direct hit with no place on the ground: it passes (the lead's pick
    // of Dec 2, 2026, 10:47 PM MT). It is a hit of its own: it rolls its own crit.
    // For the scene (contract 3, W1; game-plan/SOUND.md l.320, "lands with a lightning bolt ... round the
    // target"): the lightning's circle, live on this one tick.
    flash(f, `bolt${d.falcon}@${d.born}`, { kind: 'circle', x: d.x, y: d.y, r: d.boltRadius });
    for (const e of foes(f.state).filter((b) => inCircle(b, d.x, d.y, d.boltRadius)).sort(byNearThenOld(d))) {
      // The bolt falls straight down at its centre and flashes outward
      // around it. It still has no ground origin for a guard.
      const dx = e.pos.x - d.x, dy = e.pos.y - d.y;
      hit(f, e, d.damage, { local: d.share * d.bolt, gain: d.gain, from: null, castForm: d.form,
        arrowWay: dx || dy ? atan2(dy, dx) : PI / 2 });
      if (!struck.includes(e)) struck.push(e);
    }
  }
  // PICK (BALANCE-weapons.md l.771, "Shock from rank 3"; BALANCE-build.md l.88, a hit never spends the charge
  // it lays): the dive's Shock is laid when its hits and its lightning of this tick have landed, so a dive's
  // own lightning does not spend the dive's charge; a foe the lightning alone hits takes the row's Shock too,
  // as the Doom Bell's jump does. To undo: lay the Shock at each hit of the dive, before its lightning.
  if (d.shock) for (const e of struck) addShock(f, e);
  return true;
}

/** Only the new flock may launch a dive or mark a foe. */
export function finishFalcons(f: Fire): Dive[] {
  const pending = f.own['pendingFalcons'];
  if (!pending || typeof pending !== 'object' || Array.isArray(pending)) return [];
  const sourceForm = pending['form'] === 'evolved' ? 'evolved' : 'base';
  const kept = resolveDives({ ...f, id: 'storm_falcons', sourceForm, own: pending },
    ownList<Dive>(pending, 'dives'), ownList<[number, number]>(pending, 'quiver'));
  if (kept.length) pending['dives'] = kept;
  else delete f.own['pendingFalcons'];
  return kept;
}

// Collect may change the flock while a Falcon is still aloft. Its landing
// and picture must agree with the hit it took at launch, not promise a bolt.
function launched(f: Fire, d: Dive): Fire {
  return d.form && d.form !== (f.sourceForm ?? f.slot.form) ? { ...f, sourceForm: d.form } : f;
}

function resolveDives(flock: Fire, dives: Dive[], quiver: [number, number][], struck?: Flock['struck']): Dive[] {
  if (!dives.length) return dives;
  const kept = dives.filter((d) => advance(launched(flock, d), d, quiver, struck));
  // For the scene (contract 3, W1): a dive, a tell while the bird rises, a shot in flight, then its strike.
  for (const d of kept) {
    const f = launched(flock, d);
    // WHAT A TURN IS FOR A DIVE (the lead's working pick of Dec 7, 2026, 9:40 AM MT, his pick for the glaive
    // of 8:42 AM MT read on the dive; BALANCE-weapons.md l.137, "flies to the target", names no trace): a dive
    // has NO turn. It flies toward its foe's place of each tick, and the bends of its way toward a foe that
    // moves are no turns, since a word set to nought at every bend would take the trace away on the whole
    // dive. So while it is a shot in flight its shape says the straight length from the perch it left to its
    // place on this tick: one step on the first tick of the flight (it has flown that step when it is listed
    // in flight), as the glaive on the tick of its throw (rime_glaive.ts). Rising (a tell) and striking it is
    // no shot in flight and says none (shapes.ts, sinceTurnStrays: the word is a shape's in flight alone).
    // To undo: say no `sinceTurn` here, and take `rx`, `ry` off the dive.
    const flies = d.until < 0 && f.now >= d.flyAt;
    show(f, `dive${d.falcon}@${d.born}`, { kind: 'circle', x: d.x, y: d.y, r: d.radius }, {
      from: d.born, until: d.until < 0 ? f.now : d.until - 1, phase: f.now < d.flyAt ? 'tell' : 'live', flight: flies,
      ...(flies ? { sinceTurn: hypot(d.x - d.rx, d.y - d.ry) } : {}),
    });
    // THE TELL AT THE FOE (the lead's row of Dec 6, 2026, 5:41 PM MT: "a show at the foe for the dives of the
    // Falcons, Eagles and the Wild Hunt"; the shape as the weapons builder settled it, as the Lance has its
    // tell, knight_lance.ts): a shape of its own beside the dive's (`tell...`, phase `tell` for its whole
    // life), said on every tick from the one the dive begins to the one before its strike opens: a circle
    // of the dive's own strike radius where the strike will open, at the foe as he stands on this tick. No
    // rule reads it and no hit moves (tests/sim/weapons/hits_before.test.ts); no new setting.
    // PICK (the row names no place for a foe that is gone; BALANCE-weapons.md l.137 and the PICK of `advance`: the dive goes on
    // to where its target last stood and strikes there): the tell lies at the place the dive keeps for him
    // (tx, ty), where the strike will open. The kept place is read and not written here: while the bird
    // rises it is the foe's place of the dive's first tick, as `advance` leaves it. To undo: this one `show`.
    if (d.until < 0) {
      const t = enemyById(f.state, d.target);
      const foe = standing(t) ? t.pos : { x: d.tx, y: d.ty };
      show(f, `tell${d.falcon}@${d.born}`, { kind: 'circle', x: foe.x, y: foe.y, r: d.radius }, { from: d.born, until: f.now, phase: 'tell' });
    }
  }
  return kept;
}

/** A flock's tick: its clock, the dive that is due, and every dive on the wing. Its timers stand in `f.own`. */
export function flock(f: Fire, spec: Flock, incoming: readonly Dive[] = []): void {
  const own = spec.count;
  const count = own + f.d.extraCount;
  const periodSeconds = periodS(f, spec.diveS);
  const period = f.ctx.ticks(periodSeconds);
  const dives = ownList<Dive>(f.own, 'dives');
  // The beat `summon` (game-plan/SOUND.md l.316, "The weapon is taken, or a rank adds a falcon ... a new
  // bird joins the circle"): one for each bird the flock has gained since it was last counted, at its perch.
  const previousCount = ownNumber(f.own, 'birds', 0);
  for (let i = previousCount; i < count; i++) beat(f, 'summon', perch(f, { falcon: i, count }));
  f.own['birds'] = count;
  // One clock for the flock: a round is one dive of every falcon, the falcon k of count leaving k / count of
  // the dive cooldown into it (l.137, "spread evenly across the dive cooldown"), so each falcon dives once a
  // cooldown. PICK (BALANCE-weapons.md l.75): the first round starts on the first tick the weapon is carried. To undo: what `roundAt` is where `f.own` holds none.
  let roundAt = ownNumber(f.own, 'roundAt', f.now);
  let round = ownNumber(f.own, 'round', 0);
  let k = ownNumber(f.own, 'next', 0);
  // Preserve the round's phase, not a fresh cooldown for every bird. After
  // the last departure roundAt is already the start of the next round.
  const previousPeriod = ownNumber(f.own, 'roundPeriod', period);
  if (period < previousPeriod && previousCount > 0) {
    const ready = roundAt + Math.floor(k * previousPeriod / previousCount) <= f.now;
    roundAt = f.now + Math.ceil((roundAt - f.now) * period / previousPeriod);
    // Rounding a stagger must not put a held bird back on cooldown.
    if (ready) roundAt = Math.min(roundAt, f.now - Math.floor(k * period / count));
  }
  f.own['roundPeriod'] = period;
  const turn = () => {
    k += 1;
    if (k >= count) {
      k = 0;
      round += 1;
      roundAt += period;
    }
  };
  // A flock that has grown smaller than the place it had come to starts its next round.
  if (k >= count) turn();
  // All departures in the list belong to one round. Clear it on the tick
  // after the round turns, as before, not on its final departure.
  const aimed = ownList<[number, number]>(f.own, 'aimed');
  if (aimed.length && aimed[0]![0] !== round) aimed.length = 0;
  const due = roundAt + Math.floor((k * period) / count);
  const target = f.now >= due && !dives.some((d) => d.falcon === k) && !incoming.some((d) => d.falcon === k)
    ? choose(f, round, aimed) : undefined;
  if (target) {
    // Held while nothing was in reach (aim_hold_when_empty, l.75), or while the falcon was still in its last
    // dive: the round's clock is held with it, so the dives after it keep their spacing.
    roundAt += f.now - due;
    const scale = animScale(periodSeconds, num('w_falcons_anim_s'));
    const extra = k >= own;
    // PICK (BALANCE-build.md l.24, Quiver's extras "do not duplicate a ... child effect"): a falcon that
    // Quiver added calls no lightning, as a bolt Quiver adds to the Doom Bell does not chain. To undo: the `!extra` of `bolts`.
    const bolts = spec.bolt > 0 && !extra;
    dives.push({
      form: f.slot.form, falcon: k, count, x: f.state.rider.pos.x, y: f.state.rider.pos.y, target: target.id, tx: target.pos.x, ty: target.pos.y,
      flyAt: f.now + f.ctx.ticks(num('w_falcons_windup_s') * scale), live: f.ctx.ticks(num('w_falcons_hit_s') * scale),
      until: -1, fromX: 0, fromY: 0, taken: [],
      damage: spec.damage, gain: f.d.damageMult, step: num('w_falcons_dive_speed_L_s') * stepSeconds(), radius: sized(f, num('w_falcons_strike_radius_L')),
      shock: spec.shock, bolt: bolts ? spec.bolt : 0, boltRadius: bolts ? spec.boltRadius : 0,
      share: extra ? f.d.more['quiverHitShare'] ?? 1 : 1, extra, round, born: f.now,
      rx: f.state.rider.pos.x, ry: f.state.rider.pos.y,
    });
    aimed.push([round, target.id]);
    // A dive is an attack of the weapon: counted and timed as the frame's cycle counts one.
    f.own['attackNo'] = ownNumber(f.own, 'attackNo', 0) + 1;
    f.own['startAt'] = f.now;
    // The beat `fire` (game-plan/SOUND.md l.318, "A falcon dives"): the start of a dive, for every flock (the
    // Falcons', the Eagles' and The Wild Hunt's: l.1775 gives the cue to the three).
    beat(f, 'fire', f.state.rider.pos);
    turn();
  }
  // Quiver's hits on one foe in one round: pairs of round and foe, kept while a dive of that round may fly.
  const entries = ownList<[number, number]>(f.own, 'quiver');
  const quiver = entries.length ? entries.filter((q) => q[0] >= round - 1) : entries;
  const kept = resolveDives(f, dives, quiver, spec.struck);
  // THE BIRDS THAT WAIT (the keeper's row O2951, its first thing; the lead's wb127 of Dec 13, 2026, 2:25 AM MT:
  // "the birds are drawn by nothing today"). For the scene: on every tick the flock is carried, one shape for
  // each bird that is not in a dive, a circle at its perch (`perch`, above: the place a dive's rise begins at;
  // the turning is the picture's), in the phase `armed` (src/sim/contract/types.ts, WeaponShape.phase,
  // "'armed' while it waits"), from the tick the bird joined or came back, until the tick it is said on (its
  // wait's end is not known ahead, as the couched lane of unbroken_charge.ts says it). A bird in a dive has
  // none, from the tick its dive is born to the tick before it is back. One rule that is not the weapons'
  // reads the shapes' list (src/sim/contract/README.md, row W1: the pop of Fae Glamour) and asks `shapeHits`
  // of each shape; `shapeHits` says false of a shape that is not `live` (shape_hits.ts), so a bird that
  // waits pops nothing, and no hit moves by it (tests/sim/weapons/hits_before.test.ts;
  // falcons_perch_shape.test.ts, clause 9).
  // PICK (game-plan/BALANCE-weapons.md l.137, l.766, l.782 and game-plan/SOUND.md l.317 say that the falcons
  // circle the knight all the time the weapon is carried, and name no shape for a bird that waits): the shape
  // is this circle, its radius the strike circle as the weapon sizes it (l.768, the one radius of a bird the
  // data holds; the dive's own shapes carry it), read by floor reader 9 as a working pick. To undo: this
  // block, and the words `perched` and `perchedOf` of the flock's timers.
  // PICK (the plan and the contract name no word by which a picture knows a bird's share of the round free of
  // the knight's facing; the effects' painter's ask of Dec 13, 2026, 2:28 AM MT): the shape's word of which
  // shape it is (WeaponShape.what, "the weapon's own word, the same on every tick the shape is listed") says
  // the bird's number among the flock, from nought, and the flock's count: `perch <number> of <count>`. When
  // the count changes every waiting shape is a new one from that tick, so no shape changes its word. To
  // undo: say `perch` alone, and take `perchedOf` away.
  const perched = ownList<number>(f.own, 'perched');
  if (ownNumber(f.own, 'perchedOf', count) !== count) perched.length = 0;
  f.own['perchedOf'] = count;
  const waitRadius = sized(f, num('w_falcons_strike_radius_L'));
  for (let i = 0; i < count; i++) {
    if (kept.some((d) => d.falcon === i) || incoming.some((d) => d.falcon === i)) {
      perched[i] = -1;
      continue;
    }
    const since = (perched[i] ?? -1) < 0 ? f.now : perched[i]!;
    perched[i] = since;
    const p = perch(f, { falcon: i, count });
    show(f, `perch${i}of${count}@${since}`, { kind: 'circle', x: p.x, y: p.y, r: waitRadius }, {
      from: since, until: f.now, phase: 'armed', what: `perch ${i} of ${count}`,
    });
  }
  perched.length = count;
  f.own['dives'] = kept as Json;
  f.own['quiver'] = quiver;
  f.own['aimed'] = aimed;
  f.own['roundAt'] = roundAt;
  f.own['round'] = round;
  f.own['next'] = k;
}

function tick(f: Fire): void {
  const bolts = rowHas(f, 'bolt_share');
  flock(f, {
    count: row(f, 'count'), diveS: row(f, 'dive_s'), damage: row(f, 'damage'), shock: rowFlag(f, 'shock'),
    bolt: bolts ? row(f, 'bolt_share') : 0, boltRadius: bolts ? sized(f, row(f, 'bolt_radius_L')) : 0,
  });
}

export const stormFalcons: WeaponDef = {
  id: 'storm_falcons', key: 'falcons', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'extraCount', 'more.quiverHitShare'],
};

// NOTE to `gain` of a dive (l.35, l.157, l.168, l.224; the keeper's row O2532;
// tests/sim/weapons/launch_values_landed.test.ts, clause 1): the build's Damage is a part of the dive's hit
// and is taken with the row's when the dive starts (BALANCE-build.md l.30, "Active projectile hit, speed and
// shape values snapshot at launch"; the lead's ruling of Dec 9, 2026, 6:26 PM MT on F-b), for the strike and
// for the lightning of the dive. The chance of a critical hit is read on the tick of the hit, as before
// (PICK L4 of longbow.ts). The flock of the_wild_hunt.ts is this file's `flock` and takes it with it.
