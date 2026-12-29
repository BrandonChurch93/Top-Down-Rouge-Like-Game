// The fusion The Wild Hunt, Storm Falcons + Longbow (game-plan/BALANCE-weapons.md l.1038 to l.1054 its row,
// l.1119 to l.1124 its rules). It keeps the Falcons' flock: f_wildhunt_falcons falcons diving at the
// strongest within aim_reach_strongest_L, one dive a falcon every f_wildhunt_dive_s, Shock; and the Longbow's
// arrows, pierce and Chill. A dive marks its target for f_wildhunt_mark_s. Each volley looses
// f_wildhunt_arrows arrows that home on marked foes, turning up to f_wildhunt_turn_deg_s, else on the
// nearest within aim_reach_nearest_L; with nothing to aim at the volley holds (aim_hold_when_empty, l.75).
// The stats of each part are its parent's (l.1239): the falcons as the Falcons (Quiver adds falcons, Area
// sizes the strike), the arrows as the Longbow (Quiver adds arrows, Fletching speed and pierce, Area the
// arrow's size and not its range). A crit rolls for each foe of each dive and each arrow.
//
// PICK (BALANCE-weapons.md l.1121, "Keeps from the Falcons ... From the Longbow: arrows"; the fusion's row
// sets none of these, as the Comet Flail's sets no Rot time): the flock's orbit, wind-up, dive speed, strike
// circle and span, and the most falcons a foe takes a round are the Falcons' settings (storm_falcons.ts,
// `flock`); the arrow's range, radius, wind-up and attack end are the Longbow's (w_longbow_range_L,
// w_longbow_arrow_radius_L, w_longbow_windup_s, w_longbow_anim_s). To undo: the names of the settings read in `tick` and handed to `flock`.
import { atan2, cos, sin } from '../../core/math';
import { enemyById, stepSeconds } from '../contract/index';
import type { Enemy, Json, JsonObject, Tick, Vec } from '../contract/index';
import {
  addChill, aimable, animScale, beat, byNearThenOld, cycle, DEG, dist, facingAngle, foes, hit, inCapsule, nameOf, nearestFirst,
  num, ownList, ownNumber, periodS, row, shotStop, show, strikeProps, wallStop, wrap,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { MARK } from './shape_hits';
import { sized } from './shapes';
import { finishFalcons, flock } from './storm_falcons';
import { finishLongbow } from './longbow';

/** A marked foe: its id, and the tick the mark ends. */
type Mark = [number, Tick];

// Recheck after dives and arrows: a marked body can fall during this tick.
function liveTarget(f: Fire, id: number): Enemy | undefined {
  const e = enemyById(f.state, id);
  return e && !e.gone && e.targetable ? e : undefined;
}

interface Arrow extends JsonObject {
  x: number; y: number;
  /** The way it flies, an angle. */
  heading: number;
  /** The flight left in L, the foes it may still hit, and the foes it has hit. */
  left: number; hits: number; taken: number[];
  /** The foe it homes on. */
  target: number;
  /** Taken when it is loosed (BALANCE-build.md l.30, "hit, speed and shape values snapshot at launch"). */
  damage: number; gain: number; step: number; radius: number; turn: number; chill: number; pierces: boolean;
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its volley. */
  share: number; extra: boolean; shot: number;
  /** The tick it was loosed, and its own number for the scene (frame.ts, nameOf). */
  born: Tick; n: number;
}

/**
 * The foes a volley aims at: the marked foes within aim_reach_strongest_L (l.69, "reach for Strongest (Storm
 * Falcons, The Wild Hunt's marks)"), else the foes within aim_reach_nearest_L; the nearest first.
 * PICK (BALANCE-weapons.md l.1122, "arrows that home on marked foes ..., else on the nearest", names no order
 * among several marked foes and says nothing of a volley with more arrows than marks): while one marked foe is
 * in reach every arrow of the volley goes at a marked foe, the nearest first, one each in turn, and a spare
 * arrow at the nearest marked foe again, as the Longbow's spare arrows go at the nearest again; the nearest
 * foes are aimed at only when no marked foe is in reach. To undo: the list `aims` gives.
 */
function aims(f: Fire, marks: Mark[]): Enemy[] {
  const at = f.state.rider.pos;
  const candidates = aimable(f.state);
  const marked = nearestFirst(candidates.filter((e) => marks.some((m) => m[0] === e.id)), at, num('aim_reach_strongest_L'));
  return marked.length > 0 ? marked : nearestFirst(candidates, at, num('aim_reach_nearest_L'));
}

/** Loose the arrows of one volley. False when there was nothing to loose them at, and none left. */
function loose(f: Fire, arrows: Arrow[], marks: Mark[]): boolean {
  const at = f.state.rider.pos;
  const targets = aims(f, marks);
  if (targets.length === 0) return false;
  const own = row(f, 'arrows');
  const count = own + f.d.extraCount;
  const pierce = row(f, 'pierce') + f.d.extraPierce;
  for (let i = 0; i < count; i++) {
    const t = targets[i] ?? targets[0]!;
    const extra = i >= own;
    arrows.push({
      x: at.x, y: at.y,
      // A foe on the knight himself: the arrow leaves on the facing.
      heading: dist(t.pos, at) === 0 ? facingAngle(f.state) : atan2(t.pos.y - at.y, t.pos.x - at.x),
      left: num('w_longbow_range_L'), hits: 1 + pierce, taken: [], target: t.id,
      damage: row(f, 'arrow_damage'), gain: f.d.damageMult, step: row(f, 'arrow_speed_L_s') * f.d.flightSpeedMult * stepSeconds(),
      radius: sized(f, num('w_longbow_arrow_radius_L')), turn: row(f, 'turn_deg_s') * DEG * stepSeconds(),
      chill: row(f, 'chill_stacks'), pierces: pierce > 0,
      share: extra ? f.d.more['quiverHitShare'] ?? 1 : 1, extra, shot: ownNumber(f.own, 'attackNo', 0),
      born: f.now, n: nameOf(f),
    });
  }
  return true;
}

/** One tick of an arrow's flight. False when the arrow is spent. */
function fly(f: Fire, a: Arrow, quiver: [number, number][]): boolean {
  // PICK (BALANCE-weapons.md l.1122, "home on marked foes (turning up to 360 deg a second), else on the
  // nearest", says nothing of the end of the homing): an arrow homes on the foe it was loosed at, marked or
  // nearest, while that foe stands and the arrow has not hit it; a mark that ends in the flight does not free
  // it; after that it flies straight on. To undo: what this `if` asks of the foe.
  const t = liveTarget(f, a.target);
  if (t !== undefined && !a.taken.includes(t.id) && dist(t.pos, a) > 0) {
    const off = wrap(atan2(t.pos.y - a.y, t.pos.x - a.x) - a.heading);
    a.heading += Math.max(-a.turn, Math.min(a.turn, off));
  }
  const go = Math.min(a.step, a.left);
  const from: Vec = { x: a.x, y: a.y };
  a.x += cos(a.heading) * go;
  a.y += sin(a.heading) * go;
  a.left -= go;
  // PICK (game-plan/ENEMIES-behaviours.md l.564, "Straight floor-level projectiles from either side,
  // including the rider's arrows, terminate at the near edge ..., no bounce or penetration"; BALANCE-weapons.md
  // l.1121, "From the Longbow: arrows"): the Hunt's arrows are the rider's arrows, and an arrow that homes
  // flies each tick's stretch straight. A barrier that stops shots (src/sim/contract/types.ts,
  // Barrier.stopsShots; frame.ts, shotStop) ends it at the barrier's near edge, as the Longbow's arrow
  // (longbow.ts): what stood in the stretch before the edge is hit, nothing past it. To undo: take this
  // block out, and a homing arrow passes the barrier.
  const stop = shotStop(f, from.x, from.y, a.x, a.y, a.radius);
  if (stop) {
    a.x = stop.x;
    a.y = stop.y;
    a.left = 0;
  }
  // A map's wall ends the Hunt's arrow where its middle meets the wall's face, as the Longbow's (frame.ts,
  // wallStop: the lead's ruling of Dec 6, 2026, 9:58 AM MT, the plan silent). The falcons read no wall: a
  // bird flies over it and strikes a foe inside (the same ruling, (c)).
  const wall = wallStop(f, from.x, from.y, a.x, a.y);
  if (wall) {
    a.x = wall.x;
    a.y = wall.y;
    a.left = 0;
  }
  // For the scene (contract 3, W1): the arrow in flight, from where it was to where it is on this tick, as
  // the Longbow's arrow is said.
  show(f, `arrow${a.n}`, { kind: 'capsule', x0: from.x, y0: from.y, x1: a.x, y1: a.y, r: a.radius }, { from: a.born, until: f.now, flight: true });
  const inPath = (b: { pos: Vec; hurtRadius: number }) => inCapsule(b, from.x, from.y, a.x, a.y, a.radius);
  // A prop in the arrow's path breaks and spends none of its hits (frame.ts, strikeProps).
  strikeProps(f, inPath);
  for (const e of foes(f.state).filter((b) => !a.taken.includes(b.id) && inPath(b)).sort(byNearThenOld(from))) {
    if (a.hits <= 0) break;
    if (a.extra) {
      // Quiver's hits on one foe in one volley (quiver_extra_same_target_cap).
      if (quiver.filter((q) => q[0] === a.shot && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
      quiver.push([a.shot, e.id]);
    }
    a.taken.push(e.id);
    a.hits -= 1;
    // For a guard: a direct hit from the arrow's place, the place it came from this tick, as the Longbow's
    // arrow (longbow.ts); it pierces when its pierce count is 1 or more, whatever gave it.
    hit(f, e, a.damage, { local: a.share, gain: a.gain, from, pierces: a.pierces, arrowWay: a.heading });
    if (a.chill > 0) addChill(f, e, a.chill);
  }
  return a.hits > 0 && a.left > 0;
}

function tick(f: Fire): void {
  finishLongbow(f);
  const incoming = finishFalcons(f);
  // The marks that still stand: a mark ends at its time, or with its foe.
  const marks = ownList<Mark>(f.own, 'marks').filter((m) => m[1] > f.now && liveTarget(f, m[0]) !== undefined);
  // The falcons, on timers of their own (the flock's clock is not the volley's).
  const held = f.own['flock'];
  const timers: JsonObject = typeof held === 'object' && held !== null && !Array.isArray(held) ? held : {};
  f.own['flock'] = timers;
  flock({ ...f, own: timers }, {
    count: row(f, 'falcons'), diveS: row(f, 'dive_s'), damage: row(f, 'falcon_damage'),
    // PICK (BALANCE-weapons.md l.1121, "Keeps from the Falcons: ... Shock"; the fusion's row has no Shock
    // flag): every dive lays Shock, as the Falcons' dives do from the rank that gives it. To undo: this `shock: true`.
    shock: true,
    // The Storm Eagles' lightning is the evolved Falcons' and is not kept (l.1121 names the dives and Shock).
    bolt: 0, boltRadius: 0,
    // PICK (BALANCE-weapons.md l.1122, "A falcon dive marks its target for 4.0 s", names no tick): the mark
    // is laid on the tick the dive strikes, on its target when that foe still stands; a later dive at a
    // marked foe starts the mark's time again. A dive whose target is gone before it lands marks nothing. To undo: the body of `struck`.
    struck: (target) => {
      const until = f.now + f.ctx.ticks(row(f, 'mark_s'));
      const old = marks.find((m) => m[0] === target.id);
      if (old) old[1] = until;
      else marks.push([target.id, until]);
    },
  }, incoming);
  f.own['marks'] = marks;

  // The volleys.
  const cooldown = row(f, 'arrow_cooldown_s');
  // The Hunt has two attacks and each tells its own start (BUILD-30, point 1; game-plan/SOUND.md l.318 and
  // l.1775, W044 "a falcon dives", l.350 and l.1807, W076 "two arrows leave"): a dive's is the flock's `fire`,
  // on the tick the falcon begins its dive; the arrows' is `volley`, on the tick they leave (below). The
  // volley's clock names no beat of its own.
  if (cycle(f, cooldown, () => aims(f, marks).length > 0, null)) f.own['loosed'] = false;
  const arrows = ownList<Arrow>(f.own, 'arrows');
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_longbow_anim_s'));
  if (startAt >= 0 && f.own['loosed'] === false && f.now >= startAt + f.ctx.ticks(num('w_longbow_windup_s') * scale)) {
    f.own['loosed'] = true;
    // The arrows choose their foes on the tick they are loosed, as the Longbow's do. The beat `volley`: the
    // arrows leave the knight; a volley with nothing left to aim at looses none and says nothing.
    if (loose(f, arrows, marks)) beat(f, 'volley', f.state.rider.pos); else f.own['nextAt'] = f.now; // PICK, BALANCE-weapons.md l.75: the note at the end of this file.
  }
  // Quiver's hits on one foe in one volley: pairs of volley and foe, kept while an arrow of that volley flies.
  const quiver = ownList<[number, number]>(f.own, 'quiver').filter((q) => arrows.some((a) => a.shot === q[0]));
  f.own['arrows'] = arrows.filter((a) => fly(f, a, quiver)) as Json;
  f.own['quiver'] = quiver;
  // THE CIRCLE OF A MARK, for the scene (src/sim/contract/types.ts, WeaponShape.what; the effects painter's ask of
  // Dec 9, 2026, 6:33 PM MT, by the lead's fx26 of 3:23 PM MT and fx29 of 6:26 PM MT; BALANCE-weapons.md l.1122,
  // "A falcon dive marks its target for 4.0 s"): one circle on each marked body, said on every tick the mark
  // stands, at the body's place on this tick, the body's own radius wide; `from` the tick the mark was laid, or
  // laid again by a later dive, `until` the last tick it stands. It says the weapon's word `mark` (shape_hits.ts,
  // MARK, where the door answers that it hits nothing). No rule reads it and no arrow aims by it: `aims` reads
  // the slot's own `marks`.
  // PICK (the ask names "the foe's own body radius"; the contract's Enemy holds one radius): `hurtRadius`. To
  // undo: the `r` of the circle.
  // PICK (the ask: "gone on the tick the foe is gone"): said at the end of this weapon's tick, after its dives and
  // arrows have hit, for a body that still stands then; a body another slot ends later on this tick keeps its
  // circle for this tick, as every shape said before a later slot's hit does. To undo: the place of this block.
  // PICK (the ask names no phase): `live`, as a thing that stands is said; the door tells a rule it is a picture.
  // To undo: a `phase` in the `show`.
  // A MARK LAID AGAIN IS A CIRCLE OF ITS OWN: its name holds the body and the mark's end, so a later dive at a
  // marked body ends the old circle and begins a new one under a new id, `from` the tick of that dive (the
  // contract: a shape keeps its id and its start for its whole life; tests/sim/weapons/contract3.test.ts).
  const stands = f.ctx.ticks(row(f, 'mark_s'));
  for (const m of marks) {
    const e = liveTarget(f, m[0]);
    if (e !== undefined) show(f, `${MARK}${m[0]}_${m[1]}`, { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.hurtRadius }, { from: m[1] - stands, until: m[1] - 1, what: MARK });
  }
}

export const theWildHunt: WeaponDef = {
  id: 'the_wild_hunt', key: 'wildhunt', prefix: 'f', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'extraCount', 'extraPierce', 'more.quiverHitShare'],
};

// PICK (game-plan/BALANCE-weapons.md l.75, `aim_hold_when_empty`: a weapon "with nothing in reach keeps its
// cooldown full ... so no attack is wasted"; the line names the attack's start and not the tick its wind-up
// ends): where the volley has nothing to aim at on the tick its wind-up ends, no arrow leaves and no cooldown
// is spent: the cooldown of that volley is over as of that tick (frame.ts, cycle: `nextAt`), so the next
// volley starts on the first tick a foe is in reach and spends its cooldown from its own start. As
// rime_glaive.ts l.83, and as the lead ruled for longbow.ts on Dec 9, 2026, 8:56 AM MT (BALANCE-weapons.md
// l.312); the lead's wb34 of Dec 9, 2026, 8:00 PM MT. The falcons' clock is the flock's own and is not
// touched. The note stands here and not at the line of `tick` it speaks of, so that no line of this file
// moves under the tests and records that name one. To undo: the `else` of that line taken off.
