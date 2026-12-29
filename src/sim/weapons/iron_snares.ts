// Weapon 11, the Iron Snares (game-plan/BALANCE-weapons.md l.603 to l.652; timing l.134). Aim: a fixed
// pattern behind the knight; drops on every cooldown. A snare lands at the end of the wind-up, arms a set
// time after, and springs when a foe's hurt circle touches its trigger circle: the snap hits every foe in
// the snap radius once, roots it and lays Bleed. Evolved (Maw of the Pit): four jaws in a ring round the
// knight; a jaw that springs pulls the foes near it in and bites three times.
// Area scales the snap radius and the Maw's ring and jaws; Duration lengthens the armed life; attack speed
// shortens the cooldown; Projectile count, Projectile speed and pierce do nothing; a crit rolls for each
// foe of each snap or bite. Snares stay on the ground.
import { atan2, cos, sin } from '../../core/math';
import type { Json, JsonObject, Tick, Vec } from '../contract/index';
import {
  addBleed, animScale, beat, byNearThenOld, cycle, DEG, dist, facingAngle, foes, hit, inCircle, LEFT, nameOf, num, nums,
  ownList, ownNumber, periodS, push, root, row, rowHas, show, strikeProps, TURN,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { planWord, planWords } from './plan_words';
import { sized } from './shapes';

export interface Snare extends JsonObject {
  placed: ReturnType<typeof placement>;
  x: number; y: number;
  /** The tick it arms, and the tick it vanishes when nothing has sprung it. */
  armAt: Tick; until: Tick;
  /** The tick it sprang, -1 while it waits; the bites it has begun; the bodies its live snap or bite has hit. */
  sprungAt: Tick; bites: number; hit: number[];
  /** The tick it was dropped, and its own number for the scene (frame.ts, nameOf). */
  born: Tick; n: number;
}

// BALANCE-build, stat order: a trap keeps the row and gains it landed with.
// A pending Iron trap in a Stormward slot still uses its own source form.
function placement(f: Fire) {
  const storm = f.id === 'stormward_snares';
  return {
    form: f.sourceForm ?? f.slot.form,
    radius: sized(f, row(f, 'snap_radius_L')),
    damage: row(f, storm ? 'snap_damage' : 'damage'), gain: f.d.damageMult,
    rootS: row(f, 'root_s'),
    // Stormward keeps the last base Bleed timer (BALANCE-weapons, l.1106).
    bleedS: storm ? nums('w_snares_bleed_s').at(-1)! : row(f, 'bleed_s'),
    bites: rowHas(f, 'bites') ? row(f, 'bites') : 1,
  };
}

/** The places of one drop. */
function places(f: Fire): Vec[] {
  const at = f.state.rider.pos;
  const count = row(f, 'count');
  const facing = facingAngle(f.state);
  const out: Vec[] = [];
  if (rowHas(f, 'bites')) {
    // "Evolved: four snares at 2.2 L round the knight at 45, 135, 225 and 315 deg from the facing" (l.134):
    // the row's count of jaws, evenly round the knight from the first angle; Area scales the ring (l.626).
    const ring = sized(f, planWord('w_snares_ring_L_evolved'));
    const degs = planWords('w_snares_ring_deg_evolved');
    for (let i = 0; i < count; i++) {
      // The plan's own angles in their written order; a jaw past the list stands evenly on from the first.
      const a = facing + LEFT * (degs[i] ?? degs[0]! + (i * TURN) / count / DEG) * DEG;
      out.push({ x: at.x + cos(a) * ring, y: at.y + sin(a) * ring });
    }
    return out;
  }
  // "Ranks: a line straight behind the knight, first snare 0.8 L behind, then every 0.9 L" (l.134).
  for (let i = 0; i < count; i++) {
    const back = planWord('w_snares_line_first_L') + i * planWord('w_snares_line_gap_L');
    out.push({ x: at.x - cos(facing) * back, y: at.y - sin(facing) * back });
  }
  return out;
}

/**
 * A MAP'S WALL AND A SNARE (the lead's ruling of Dec 6, 2026, 9:58 AM MT, the plan silent: "a snare's jaw
 * past a wall laid at the face"; game-plan/BALANCE-weapons.md l.134 gives the places round the knight and no
 * word of a wall): the place a snare is laid at, for the place the plan gives it. A place whose trigger
 * circle would pass a wall's inner face (state.field.bounds, Contract 3 S3; a gate lies on its wall's face
 * and is the wall here; an Open Field has no bounds) is laid at the face, the circle's rim on it, along each
 * axis by itself; every other place is the plan's own. Found by the list of Dec 6 (work/reports/
 * weapons_helper.md): with the knight at a wall the Maw's two jaws on the wall's side lay wholly past it,
 * where no foe can come.
 * PICK (the ruling names the face and not what of the snare lies at it): the trigger circle's rim
 * (w_snares_trigger_radius_L, which no Area scales), as every body of the field stands its own radius off a
 * face, so the whole waiting snare lies on the floor and a foe springs it from any side. To undo: hold the
 * middle at the face (a radius of none).
 * PICK (two places of one drop that pass the same face along one line, a rank's line straight behind a knight
 * whose back is to the wall, come to one place at the face): they are laid there together. To undo: lay only
 * the first of them.
 *
 * A LOCKED RING'S WALL AND A SNARE (the lead's ruling of Dec 6, 2026, 4:55 PM MT, the plan silent as above:
 * "a jaw whose trigger circle would pass a LOCKED ring's wall is laid at the wall's inner face, the rim on
 * it, toward the ring's middle; an unlocked or absent ring changes nothing"). Found by a probe of that day
 * (work/reports/weapons_helper.md): with the knight at the ring's wall the Maw's jaws on the wall's side lay
 * wholly past it, where no foe of the ground comes, and none sprang.
 * PICK (the ruling, where BALANCE-weapons.md l.134 gives the places): the same line as a map's wall, the trigger circle's rim
 * on the wall, the place moved along its own line to the ring's middle. The wall is the one a push reads
 * (frame.ts, ringLeaves): a ring that is locked, of a fight that is not dead; a gate of the ring lies on the
 * wall and is the wall here. A map's wall is held first, then the ring's. To undo: take `inRing` out of `laid`.
 */
function laid(f: Fire, p: Vec): Vec {
  const r = num('w_snares_trigger_radius_L');
  const b = f.state.field.bounds;
  if (!b) return inRing(f, p, r);
  const held = (v: number, lo: number | null, hi: number | null): number => {
    if (hi !== null && v > hi - r) return hi - r;
    if (lo !== null && v < lo + r) return lo + r;
    return v;
  };
  return inRing(f, { x: held(p.x, b.x0, b.x1), y: held(p.y, b.y0, b.y1) }, r);
}

/** The place `p` held `r` inside the wall of a locked ring, on its own line to the ring's middle (`laid`). */
function inRing(f: Fire, p: Vec, r: number): Vec {
  const fight = f.state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage === 'dead') return p;
  const ring = fight.ring;
  const most = Math.max(0, ring.r - r);
  const d = dist(p, ring);
  if (d <= most) return p;
  return { x: ring.x + ((p.x - ring.x) / d) * most, y: ring.y + ((p.y - ring.y) / d) * most };
}

/** One drop: the row's count of snares at their places, the oldest waiting ones gone past the cap. */
export function drop(f: Fire, snares: Snare[]): void {
  const armAt = f.now + f.ctx.ticks(planWord('w_snares_armed_after_s'));
  // "a snare that is not sprung vanishes after this; Duration lengthens it" (l.619).
  // PICK (BALANCE-weapons.md l.619 names the setting the armed life and no start): the life runs from the
  // tick the snare arms. To undo: the tick `until` is counted from.
  const until = armAt + f.ctx.ticks(num('w_snares_armed_s') * f.d.durationMult);
  for (const p of places(f).map((place) => laid(f, place))) {
    // "the oldest unsprung snare vanishes when a new one would pass this" (l.620).
    const waiting = snares.filter((s) => s.sprungAt < 0);
    if (waiting.length >= num('w_snares_max_alive')) {
      // The beat `end` (game-plan/SOUND.md l.305, "or when a 13th would be placed"): the oldest waiting snare goes.
      // A Maw drop can displace an Iron Snare laid before Collect.
      const oldest = waiting[0]!;
      beat({ ...f, sourceForm: oldest.placed?.form ?? f.slot.form }, 'end', oldest, false);
      snares.splice(snares.indexOf(oldest), 1);
    }
    snares.push({ x: p.x, y: p.y, armAt, until, sprungAt: -1, bites: 0, hit: [], born: f.now, n: nameOf(f), placed: placement(f) });
  }
}

/** A live snap or bite: every foe in the snap radius once, the damage given, the row's root, and Bleed when it has a time. */
function snap(f: Fire, s: Snare): void {
  const at: Vec = { x: s.x, y: s.y };
  const { radius, damage, gain, rootS, bleedS } = s.placed;
  strikeProps(f, (b) => inCircle(b, at.x, at.y, radius));
  for (const e of foes(f.state).filter((b) => !s.hit.includes(b.id) && inCircle(b, at.x, at.y, radius)).sort(byNearThenOld(at))) {
    s.hit.push(e.id);
    // For a guard: a burst (l.605), an area hit from the snare's place.
    // Throw the hit sparks out from the sprung iron, not from the departing rider.
    const arrowWay = e.pos.x !== at.x || e.pos.y !== at.y
      ? atan2(e.pos.y - at.y, e.pos.x - at.x) : undefined;
    const result = hit(f, e, damage, { from: at, area: true, arrowWay, gain });
    // "a boss springs a snare like any foe and takes full damage; root becomes a short slow" (l.626): the frame's root.
    root(f, e, rootS);
    if (bleedS > 0) addBleed(f, e, result.basis, bleedS, num('w_snares_bleed_stacks_per_hit'));
  }
}

/**
 * The Maw's pull, from the tick a jaw springs: every foe within the pull radius of the jaw, toward it, no
 * further than the jaw itself; by class through the frame's push (l.622, "pull distance over 0.40 s toward
 * the jaw"; the time is the data's view w_snares_pull_s_evolved).
 * PICK (BALANCE-weapons.md l.622 names the distance and the time, and not who is pulled once the pull has
 * begun): the distance is asked in equal steps, one on each tick of the time, of every foe that stands
 * within the pull radius on that tick. To undo: the foes `pull` asks on each tick.
 */
function pull(f: Fire, s: Snare, ticks: number): void {
  const at: Vec = { x: s.x, y: s.y };
  const reach = num('w_snares_pull_radius_L_evolved');
  const step = num('w_snares_pull_L_evolved') / ticks;
  for (const e of foes(f.state).filter((b) => inCircle(b, at.x, at.y, reach)).sort(byNearThenOld(at))) {
    push(f, e, at, -Math.min(step, dist(e.pos, at)));
  }
}

/**
 * The drop on its cooldown: an attack starts on every cooldown and its snares land at the end of the
 * wind-up, the wind-up scaled when the period is shorter than the attack (weapon_anim_scale_rule).
 */
export function dropOnCooldown(f: Fire, cooldown: number, snares: Snare[]): void {
  if (cycle(f, cooldown)) f.own['dropped'] = false;
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_snares_anim_s'));
  if (startAt >= 0 && f.own['dropped'] === false && f.now >= startAt + f.ctx.ticks(num('w_snares_windup_s') * scale)) {
    f.own['dropped'] = true;
    drop(f, snares);
  }
}

function tick(f: Fire): void {
  const snares = ownList<Snare>(f.own, 'snares');
  dropOnCooldown(f, row(f, 'cooldown_s'), snares);
  f.own['snares'] = spring(f, snares) as Json;
}

/**
 * The snares' own turn of a tick: the waiting ones vanish at their life's end or spring on a foe, the sprung
 * ones snap (the Maw pulls and bites). Returns the snares still alive; `sprung` is told of each snare on the
 * tick it springs, before its snap. A Bleed time of 0 lays no Bleed (a fusion's row with none).
 */
export function spring(current: Fire, snares: Snare[], sprung?: (s: Snare) => Vec | undefined): Snare[] {
  // "a snap is live for 0.10 s" (l.134): the hit span of the row; a bite is a snap.
  const live = current.ctx.ticks(num('w_snares_hit_s'));
  const trigger = num('w_snares_trigger_radius_L');
  const kept: Snare[] = [];
  /** The unsprung snares whose time ran out on this tick: each sends the beat `end` once the tick's count is known. */
  const ended: Snare[] = [];
  for (const s of snares) {
    // Older checkpoints lack the placement record. Adopt their row once.
    const { form, bites, radius: snapRadius } = s.placed ??= placement(current);
    const f = form === (current.sourceForm ?? current.slot.form) ? current :
      { ...current, sourceForm: form, evolved: form === 'evolved' };
    const maw = bites > 1;
    const gap = maw ? f.ctx.ticks(num('w_snares_bite_gap_s_evolved')) : 0;
    const pullTicks = maw ? f.ctx.ticks(planWord('w_snares_pull_s_evolved')) : 0;
    if (s.sprungAt < 0) {
      if (f.now >= s.until) {
        ended.push(s);
        continue;
      }
      // "a foe whose hurt circle touches this circle springs the snare" (l.618), once it is armed.
      if (f.now < s.armAt || !foes(f.state).some((e) => inCircle(e, s.x, s.y, trigger))) {
        // For the scene (contract 3, W1): a waiting snare, a tell until it arms, armed after.
        show(f, `snare${s.n}`, { kind: 'circle', x: s.x, y: s.y, r: trigger }, { from: s.born, until: s.until - 1, phase: f.now < s.armAt ? 'tell' : 'armed' });
        kept.push(s);
        continue;
      }
      s.sprungAt = f.now;
      // The beats of a sprung snare (game-plan/SOUND.md l.304, l.306): it snaps shut; the Maw's jaws pull.
      // Keep the sound on the jaws, with the triggering contact captured
      // before a lethal bite can remove the body from the field.
      beat(f, 'snap', s, undefined, sprung?.(s));
      if (maw) {
        beat(f, 'pull', s);
        pull(f, s, pullTicks);
      }
    } else if (maw && f.now - s.sprungAt < pullTicks) {
      pull(f, s, pullTicks);
    }
    // PICK (BALANCE-weapons.md l.623, "time between the three bites", names no time of the first): the
    // first bite begins on the tick the jaw springs, each later one a gap after the one before. To undo: the test of this `while`.
    const into = f.now - s.sprungAt;
    while (s.bites < bites && into >= s.bites * gap) {
      s.bites += 1;
      s.hit = [];
      // The beat `bite` (game-plan/SOUND.md l.307, "each catch bites three times"): sent as each bite of the Maw begins.
      if (maw) beat(f, 'bite', s);
    }
    if (into < (s.bites - 1) * gap + live) snap(f, s);
    const stays = s.bites < bites || into < (bites - 1) * gap + live - 1 || into < pullTicks - 1;
    // For the scene: a sprung snare, live on its place until its last bite and its pull are through.
    show(f, `snare${s.n}`, { kind: 'circle', x: s.x, y: s.y, r: snapRadius }, {
      from: s.born, until: s.sprungAt + Math.max((bites - 1) * gap + live, pullTicks) - 1,
      // The final bite refreshes root beyond the attack. Keep only the shut jaws while it lasts.
      ...(!stays && s.hit.length ? { snared: s.hit } : {}),
    });
    if (stays) kept.push(s);
  }
  // The beat `end` (game-plan/SOUND.md l.305, "A snare that was not sprung vanishes after 6 s"); `last` is
  // true on the one after which no snare of this weapon is on the field (contract 3, V8).
  ended.forEach((s, i) => beat({ ...current, sourceForm: s.placed.form }, 'end', s, kept.length === 0 && i === ended.length - 1));
  return kept;
}

export const ironSnares: WeaponDef = {
  id: 'iron_snares', key: 'snares', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'durationMult'],
};
