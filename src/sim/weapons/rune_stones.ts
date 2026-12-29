// Weapon 13, the Rune Stones (game-plan/BALANCE-weapons.md l.699 to l.749; timing l.136; the shared rules
// of a bounce with nowhere to go, l.96 to l.110). Aim: Facing, then bounce; fires on every cooldown. The
// stones leave on the facing in a tight fan, turn at each hit to the nearest foe within
// w_runestones_bounce_reach_L that the stone has not hit, and turn at the edges of a box of
// w_runestones_box_L centred on the knight, cut to the window and to the map's walls, while they fly. Each stone is one strike of LR78 with its own
// list: b bounces give b + 1 hits; with no unhit foe in reach the bounces left return to the body last hit,
// one a jump gap, together w_runestones_lone_return_total_share of the stone's hit on it. Evolved (Wyrd
// Stones): three stones and Shock. Quiver adds stones at the fan's edges; Fletching's pierce becomes
// bounces; Duration lengthens the life; Area sizes the stone, not the box.
import { atan2, cos, hypot, sin } from '../../core/math';
import { proseNumber } from '../../data/index';
import { stepSeconds } from '../contract/index';
import type { Enemy, Json, JsonObject, Tick, Vec } from '../contract/index';
import {
  addShock, animScale, beat, beatWay, byNearThenOld, cycle, DEG, facingAngle, flash, foes, hit, inCapsule, LEFT, nameOf, nearest,
  num, nums, ownList, ownNumber, periodS, row, rowFlag, shotMeets, show, strikeProps,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

/** One stone: one strike of LR78 (l.100), with its own list of bodies hit. */
interface Stone extends JsonObject {
  x: number; y: number; dx: number; dy: number;
  /** The tick its life ends, the bounces it has left, the bodies it has hit. */
  until: Tick; bounces: number; taken: number[];
  /** Taken at the launch (BALANCE-build.md l.30, "hit, speed and shape values snapshot at launch"). */
  damage: number; gain: number; step: number; radius: number; shock: boolean;
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its cast. */
  share: number; extra: boolean; shot: number;
  /** While it returns (LR78): the amount of each return (-1 while it flies), the body, the returns left, the next one's tick. */
  back: number; last: number; left: number; nextAt: Tick;
  /** The tick it was thrown, and its own number for the scene (frame.ts, nameOf). */
  born: Tick; n: number;
  /**
   * The place its way last turned at; the knight's place at the throw where it has never turned. The near end
   * of the word its shape says (src/sim/contract/types.ts, WeaponShape.sinceTurn: "the length of the straight
   * way from the place it last turned (the place it was released, where it has never turned) to its place on
   * this tick"; the lead's yes of Dec 7, 2026, 2:23 AM MT, to its writer here). Kept with the stone, so it is
   * hashed with it.
   */
  tx: number; ty: number;
}

const standing = (e: Enemy | undefined): e is Enemy => e !== undefined && !e.gone && e.hp > 0;
const flies = (s: Stone): boolean => s.back < 0;

// Only Wyrd Stones carry Shock (BALANCE-weapons, weapon 13). That bit is
// already saved at release, including for stones in pre-evolution saves.
function launchFire(f: Fire, s: Stone): Fire {
  const form = s.shock ? 'evolved' : 'base';
  return f.slot.form === form ? f : { ...f, sourceForm: form, evolved: s.shock };
}

/** The fan's half-angle for a count of stones, in degrees: the list holds one for each count the rows have. */
function half(count: number): number {
  const fan = nums('w_runestones_fan_deg');
  return fan[Math.min(count, fan.length) - 1]!;
}

/**
 * The angle between two neighbours of the fan, in degrees.
 * PICK (BALANCE-build.md l.24, "at that pattern's authored spacing"; BALANCE-weapons.md l.136 gives one stone
 * no neighbour): one stone's spacing is that of the next fan, the two stones'. To undo: what `spacing` gives for a count of one.
 */
function spacing(count: number): number {
  return count > 1 ? (half(count) + half(count)) / (count - 1) : spacing(count + 1);
}

/**
 * The angles of one cast from the facing, in degrees, positive to the knight's left (l.120): the row's
 * stones evenly across the fan, then Quiver's at the fan's edges, left and right in turn, from the closest
 * to the widest, each one spacing farther out (BALANCE-build.md l.24).
 * PICK (BALANCE-build.md l.24, "alternate the same firing pattern's left and right edges"): the left edge first. To undo: the side `angles` begins on.
 */
function angles(own: number, extra: number): number[] {
  const h = half(own);
  const gap = spacing(own);
  const list: number[] = [];
  for (let i = 0; i < own; i++) list.push(own > 1 ? i * gap - h : 0);
  for (let k = 0; k < extra; k++) {
    const out = h + gap * (Math.floor(k / 2) + 1);
    list.push(k % 2 === 0 ? out : -out);
  }
  return list;
}

/** The stones of one cast leave. */
function loose(f: Fire, stones: Stone[]): void {
  const at = f.state.rider.pos;
  const own = row(f, 'count');
  const facing = facingAngle(f.state);
  angles(own, f.d.extraCount).forEach((deg, i) => {
    // w_runestones_max_alive (l.721): the oldest stone in flight vanishes when a new one would pass it; a
    // stone whose returns are being drawn is not counted and is not removed.
    while (stones.filter(flies).length >= num('w_runestones_max_alive')) {
      // The beat `end` (game-plan/SOUND.md l.314, "or when a 13th would be thrown"): the oldest stone in flight goes.
      const oldest = stones.splice(stones.findIndex(flies), 1)[0]!;
      beat(launchFire(f, oldest), 'end', oldest, false);
    }
    const a = facing + LEFT * deg * DEG;
    stones.push({
      x: at.x, y: at.y, dx: cos(a), dy: sin(a),
      until: f.now + f.ctx.ticks(num('w_runestones_life_s') * f.d.durationMult),
      // Fletching's pierce becomes bounces, one for one (l.722).
      bounces: row(f, 'bounces') + f.d.extraPierce, taken: [],
      damage: row(f, 'damage'), gain: f.d.damageMult, step: row(f, 'speed_L_s') * f.d.flightSpeedMult * stepSeconds(),
      radius: sized(f, num('w_runestones_radius_L')), shock: rowFlag(f, 'shock'),
      share: i < own ? 1 : f.d.more['quiverHitShare'] ?? 1, extra: i >= own, shot: ownNumber(f.own, 'attackNo', 0),
      back: -1, last: -1, left: 0, nextAt: 0, born: f.now, n: nameOf(f),
      // The release: the knight's place at the throw. The stone flies its first step in this same tick, so the
      // first word its shape says is that step.
      tx: at.x, ty: at.y,
    });
  });
}

/** `edge`, its `since`: this axis neither turned the stone nor set it on this tick. */
const UNTOUCHED = Infinity;

/**
 * One axis of the box, from its edge `lo` to its edge `hi`, each the nearest to the knight of three: a stone
 * past an edge and flying outward turns back and is set as far inside as it had gone out. `heldLo`, `heldHi`:
 * the window's edge or a wall's on each side, whichever is the nearer of those two (at `lo`, `hi` where it
 * is the nearest of the three, outside them where the plan's is). A stone past such an edge and not flying
 * outward (the window's edge passed it, the knight outriding it; or it left his hand at a wall with its rim
 * past the face) is set on that edge and keeps its way.
 * `from` is the stone's place on this axis before its step. `since` (for WeaponShape.sinceTurn): the length
 * the stone has flown along its way since this axis's edge turned it, the piece of its step that lay past the
 * edge (the piece gone out along the axis over the way's share of the axis); nought where the axis SET the
 * stone (it was held on an edge; or it was past the edge before its step, the edge having come to it; or the
 * box was too narrow for the piece and the stone was set on its far edge), since it has flown no straight way
 * to a place it is set on; UNTOUCHED where the axis did neither.
 */
function edge(from: number, place: number, way: number, lo: number, hi: number, heldLo: number, heldHi: number): { place: number; way: number; since: number } {
  if (place > hi && way > 0) {
    const back = hi + hi - place;
    return { place: Math.max(lo, back), way: -way, since: from <= hi && back >= lo ? (place - hi) / way : 0 };
  }
  if (place < lo && way < 0) {
    const back = lo + lo - place;
    return { place: Math.min(hi, back), way: -way, since: from >= lo && back <= hi ? (place - lo) / way : 0 };
  }
  const held = Math.min(Math.max(place, heldLo), heldHi);
  return { place: held, way, since: held === place ? UNTOUCHED : 0 };
}

/**
 * The least and the most a stone's middle may be along one way of the map by its walls: the inner face (the
 * field's own word, state.field.bounds, Contract 3 S3: null on a side with no wall, the whole absent on an
 * Open Field) with the stone's radius off it; no bound on a side with no wall.
 */
function walls(lo: number | null | undefined, hi: number | null | undefined, radius: number): { lo: number; hi: number } {
  return { lo: lo === null || lo === undefined ? -Infinity : lo + radius, hi: hi === null || hi === undefined ? Infinity : hi - radius };
}

/** The share of a stretch gone when it begins at or in a solid (src/sim/contract/solids.ts, SolidHit.t: "0: it starts inside"). */
const AT_ONCE = 0;
/**
 * A stone's own word, kept from the tick it turned at a barrier's near edge to its next stretch and no longer:
 * a stone that did not turn there carries no such word, so a stone's kept state is as it was before the word.
 */
const EDGE = 'edge';

/** A stone's tick. False when the stone is over. */
function fly(f: Fire, s: Stone, quiver: [number, number][]): boolean {
  if (!flies(s)) {
    if (f.now < s.nextAt) return true;
    const last = f.state.enemies.find((e) => e.id === s.last);
    // The returns left are dropped when the body is gone (l.104).
    if (!standing(last)) return false;
    // The beat `bounce` (game-plan/SOUND.md l.313, "and returns on a lone target"): a return is a bounce.
    // PICK (src/sim/contract/events.ts, weaponFired.way, "the way the weapon's thing goes AFTER the beat ...
    // Absent: no way is told, and a reader makes none up"; SOUND.md l.313 names the return and no way of it):
    // a return tells NO way: the stone is in no flight and goes nowhere after it. To undo: say `beatWay` here
    // with the way the stone last flew by (s.dx, s.dy).
    beat(f, 'bounce', last.pos);
    // Echo the last incoming leg in the hit art only. The return has no
    // guard origin or outgoing flight, and its damage is already resolved.
    hit(f, last, s.back, { plain: true, gain: 1, from: null, arrowWay: atan2(s.dy, s.dx), castForm: f.sourceForm });
    s.left -= 1;
    s.nextAt = f.now + f.ctx.ticks(proseNumber('rune_stone_jump_gap_s'));
    return s.left > 0;
  }
  if (f.now >= s.until) return false;
  const from: Vec = { x: s.x, y: s.y };
  s.x += s.dx * s.step;
  s.y += s.dy * s.step;
  // PICK (game-plan/ENEMIES-behaviours.md l.564, "Straight floor-level projectiles from either side,
  // including the rider's arrows, terminate at the near edge ..., no bounce or penetration", names the arrows
  // and no stone; game-plan/SOUND.md l.312, the stones are "flung from the hand"): a stone in flight is such
  // a shot, each stretch of it straight. A barrier that stops shots (src/sim/contract/types.ts,
  // Barrier.stopsShots; frame.ts, shotStop) ends it at the barrier's near edge: the foe that stood in the
  // stretch before the edge is hit, nothing past it, and the stone does not turn at the barrier as at the
  // box's edge. To undo: turn the stone at the edge by the barrier's normal instead.
  // The manager's BUILD-37, 7 (c), of Dec 3, 2026, 10:45 PM MT, over the first form of this pick: "the hit
  // lies before the edge, and after it the stone does what it does after any hit (BALANCE-weapons.md l.718),
  // using one bounce; its next leg is judged by the ridge as every leg is. A stone that hit nothing still
  // ends at the near edge". So a hit in the stretch that reaches the edge turns the stone to its next foe
  // from the place it stands at the edge, or pays its returns (l.102), as any hit; only a stretch that hits
  // nothing ends the stone there.
  // PICK (the manager's word above, "its next leg is judged by the ridge as every leg is", does not say what
  // a leg is that begins at the edge the stone turned at): a stone that has hit, stands at the barrier when
  // its stretch begins (the share gone is none) and flies away from it by the barrier's own outward
  // direction there is not stopped by it: that leg does not reach the ridge. A leg into the barrier or along
  // it ends at once, having hit nothing. A stone that has hit nothing is judged as before. To undo: drop
  // `leaves`.
  // PICK (ENEMIES-behaviours.md l.564 names the near edge and says nothing of a shot that is inside a barrier when it rises, as a
  // Sand Ridge's crest does at its tell's end): that leg alone is let go, the one that begins at the edge the
  // stone turned at on the tick before (EDGE, set at the turn and read once). A stone that stands in a
  // barrier for any other cause, one that rose on it, ends where it stood, whatever it had hit and whichever
  // way it flew, as the Longbow's arrow, the Hunt's and the glaive do: no part of its way lies through the
  // barrier. To undo: read `s.taken.length > 0` in place of `turned`.
  const met = shotMeets(f, from.x, from.y, s.x, s.y, s.radius);
  const turned = s[EDGE] === true;
  delete s[EDGE];
  const leaves = met !== null && met.t === AT_ONCE && turned && s.dx * met.nx + s.dy * met.ny > 0;
  const stop = met !== null && !leaves ? met : null;
  if (stop) {
    s.x = stop.x;
    s.y = stop.y;
  }
  const reaches = (b: { pos: Vec; hurtRadius: number }) => inCapsule(b, from.x, from.y, s.x, s.y, s.radius);
  // A prop in the stone's path breaks and turns nothing (frame.ts, strikeProps).
  strikeProps(f, reaches);
  // PICK (BALANCE-weapons.md l.105, "A bouncing stone that passes through the same body again counts as a
  // return"; l.100, a jump goes to a body "this strike has not hit"): a stone in flight passes through a
  // body on its list and lands no hit on it; the returns alone pay for a body hit before. To undo: the `!s.taken.includes(b.id)` of this loop.
  for (const e of foes(f.state).filter((b) => !s.taken.includes(b.id) && reaches(b)).sort(byNearThenOld(from))) {
    if (s.extra) {
      // Quiver's hits on one foe in one cast (quiver_extra_same_target_cap): a stone past the cap flies on.
      if (quiver.filter((q) => q[0] === s.shot && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
      quiver.push([s.shot, e.id]);
    }
    s.taken.push(e.id);
    // For a guard: a direct hit from the stone's place; a stone has no pierce (its Fletching is bounces).
    // PICK (the manager's ruling of Dec 2, 2026, Part 1 point 1, "the flying ... body's place at the hit"):
    // of the stone's path this tick, the place it came from, as the Longbow's arrow. To undo: this `from`.
    // Capture the incoming leg before the stone turns or disappears on this contact.
    const result = hit(f, e, s.damage, { local: s.share, gain: s.gain, from, arrowWay: atan2(s.dy, s.dx), castForm: f.sourceForm });
    if (s.shock) addShock(f, e);
    // The hit after the last bounce ends the stone (l.718).
    if (s.bounces <= 0) return false;
    // The turn: to the nearest foe this stone has not hit, within reach of the body just hit, centre to
    // centre (l.101, l.718); it uses one bounce. The stone flies straight at the place the foe stands now.
    const next = nearest(foes(f.state), e.pos, num('w_runestones_bounce_reach_L'), s.taken);
    if (next) {
      s.bounces -= 1;
      // The turn was made at a barrier's near edge: the next leg begins there (the pick of `leaves`, above).
      if (stop) s[EDGE] = true;
      const far = hypot(next.pos.x - s.x, next.pos.y - s.y);
      if (far > 0) {
        const dx = (next.pos.x - s.x) / far;
        const dy = (next.pos.y - s.y) / far;
        // WeaponShape.sinceTurn: the stone's way turns at the place it stands, and its shape says nought on this
        // tick ("Nought on a tick it stands on its turn"). A stone whose way to the next foe is the way it
        // already flies by has not turned: its straight way runs on from its last turn.
        if (dx !== s.dx || dy !== s.dy) {
          s.tx = s.x;
          s.ty = s.y;
        }
        s.dx = dx;
        s.dy = dy;
      }
      // The beat `bounce` (game-plan/SOUND.md l.313, "A stone hits a foe and turns to the next"), with the
      // stone's NEW way (events.ts, weaponFired.way): the way to that foe. A stone that stands on the next
      // foe's middle keeps its way, and that way is the one told.
      beatWay(f, 'bounce', { x: s.x, y: s.y }, s.dx, s.dy);
      return true;
    }
    // A first-step hit with no next target has no flight picture to leave
    // behind. Show the stone at contact, not a new flight or a return.
    if (s.born === f.now) flash(f, `contact${s.n}`, { kind: 'circle', x: s.x, y: s.y, r: s.radius });
    // Nowhere to go: the bounces left return to this body, one a jump gap, all together the lone share of
    // what this stone's hit sent to it (l.102, l.103); dropped when the hit killed it (l.104).
    if (!standing(e)) return false;
    s.back = (result.amount * num('w_runestones_lone_return_total_share')) / s.bounces;
    s.last = e.id;
    s.left = s.bounces;
    s.nextAt = f.now + f.ctx.ticks(proseNumber('rune_stone_jump_gap_s'));
    return true;
  }
  // A stone that hit nothing before a barrier that stops shots ends at its near edge (the barrier's rule above).
  if (stop) return false;
  // The box's edges turn a stone only while it flies (l.718); they are free and unlimited (l.714).
  // PICK (BALANCE-weapons.md l.703, l.714, "a fixed 10.0 x 10.0 L box centred on the knight"): the box's
  // size is the plan's and its centre is the knight's place of each tick, so it goes with him. To undo: the `at` the box is laid round.
  // THE LEAD'S RULING of Dec 6, 2026, 2:51 AM MT (found by the effects painter: on the upright phone at the
  // closer view the window is narrower than the plan's box, so a stone turned at an edge the player never
  // saw):
  // "The box is, on each axis, the SMALLER of the plan's box and the view at that step, centred on the
  // knight as today; where the view is the larger nothing changes."
  // His word of 2:54 AM MT on the helper's pick (the window is not centred on the knight: the camera leads
  // him, rests him off its middle, stops at a map's edge and stands on a ring, src/sim/rider/index.ts): "the
  // box stays the plan's, centred on the knight, and each of its four edges is the NEARER TO HIM of the box's
  // edge and the window's edge at that step (state.view.x, y, w, h, the window whole, the top strip not
  // read)". Where the window holds the whole box nothing changes.
  // PICK (the ruling's red first: "a stone ... never leaves the window by more than its own radius", and an
  // edge turns only a stone that flies outward: a stone that flies inward or along an edge more slowly than
  // the window goes, the knight riding, is passed by the window's edge and no edge turns it: the riding cases
  // of tests/sim/weapons/rune_stones_box.test.ts are red without this line): a flying stone passed by an edge that is the
  // WINDOW'S is set on that edge and keeps its way (`edge`, its last line). An edge that is the plan's holds
  // no stone: a stone it has passed flies on as before, till the window's edge comes to it (the pick of
  // 8:45 AM below). To undo: the last line of `edge`.
  // THE LEAD'S RULING of Dec 6, 2026, 4:39 AM MT (found by tests/sim/weapons/rune_stones_box.test.ts: no wall
  // of a map stopped a stone, a wall being a solid and no barrier): "a Rune Stone TURNS at a map wall's inner
  // face, as it turns at an edge of the box: the bounce is free and unlimited as the plan's edge bounces are
  // (BALANCE-weapons.md l.714), it counts as no foe bounce, and it never ends the stone. So each edge of the
  // box becomes the nearest to the knight of three: the plan's edge, the window's, the wall's inner face. Read
  // the wall from the field's own door". The door is state.field.bounds (the rider and field builder's word of
  // 4:49 AM MT: the faces themselves, written once when the state is made; a side with no wall is null, an
  // Open Field has no bounds). A ring's wall is not in it and turns no stone here.
  // PICK (the ruling names the face and not what of the stone turns at it; BALANCE-weapons.md l.716 gives the
  // stone a radius, and every body of the field stands its own radius off the face, src/sim/rider/index.ts,
  // wallSpan): the stone's rim turns at the face, so its middle's edge is the face with its radius off it.
  // To undo: hand `walls` a radius of none.
  // PICK (the stone's radius goes with Area and at the Area's cap is over the knight's own stand-off from a
  // wall, so a stone may leave his hand with its rim past the face, flying along the wall or away from it,
  // and no edge turns a stone that does not fly outward): a wall's edge holds a stone as the window's does
  // (the pick above): the stone is set on it and keeps its way. To undo: hold at the window's edge alone.
  // PICK, the lead's yes of Dec 6, 2026, 8:45 AM MT (found by the ring's ride of
  // tests/sim/weapons/rune_stones_box.test.ts: the plan's edge holds no stone, so one it has passed, the knight
  // riding off, flew on outside the box, and the window's edge, farther from him than the plan's, passed it in
  // its turn and held nothing, being not the nearest of the three: a stone's middle lay lengths past the
  // window's edge, on the computer and the upright phone): "after its step no stone's middle lies past the
  // window's edge or a wall's edge, whichever of the three is nearest; the plan's edge still holds no stone".
  // So the window's edge and a wall's hold a stone wherever they lie (`edge`, its last line), not only where
  // they are the box's edge. To undo: hand `edge` no edge to hold at (-Infinity, Infinity) where the plan's
  // edge is the nearer.
  const at = f.state.rider.pos;
  const v = f.state.view;
  const halfSide = num('w_runestones_box_L') / 2;
  const wx = walls(f.state.field.bounds?.x0, f.state.field.bounds?.x1, s.radius);
  const wy = walls(f.state.field.bounds?.y0, f.state.field.bounds?.y1, s.radius);
  const left = Math.max(v.x - v.w / 2, wx.lo);
  const right = Math.min(v.x + v.w / 2, wx.hi);
  const top = Math.max(v.y - v.h / 2, wy.lo);
  const foot = Math.min(v.y + v.h / 2, wy.hi);
  const x = edge(from.x, s.x, s.dx, Math.max(at.x - halfSide, left), Math.min(at.x + halfSide, right), left, right);
  const y = edge(from.y, s.y, s.dy, Math.max(at.y - halfSide, top), Math.min(at.y + halfSide, foot), top, foot);
  // The beat `bounce` (game-plan/SOUND.md l.313, "or turns at the edge of the 10 L box round the knight"): a
  // turn at the window's edge or a wall's is a turn at an edge of that box.
  // The stone's NEW way is told (events.ts, weaponFired.way): at a corner both axes turn, in one beat. A stone
  // held on an edge keeps its way and says no beat.
  if (x.way !== s.dx || y.way !== s.dy) beatWay(f, 'bounce', { x: x.place, y: y.place }, x.way, y.way);
  s.x = x.place;
  s.dx = x.way;
  s.y = y.place;
  s.dy = y.way;
  // WeaponShape.sinceTurn, the place of the turn.
  // PICK (types.ts, "the length of the straight way from the place it last turned ... to its place on this
  // tick", says the place of a turn and not where it lies for a stone an edge turned in the middle of its
  // step; README.md of the contract says shorter "Nought on the tick of a turn"): the turn's place is where
  // the stone's old way met the edge, the piece it has flown since laid back along its NEW way from the place
  // it stands. So on the tick of an edge's turn the shape says that piece, under one step, and the trace
  // behind the stone ends at the edge itself and not short of it; at a corner the later of the two edges is
  // the turn. To undo: the turn's place is the stone's own place on that tick (`since` of nought).
  // PICK (the word names a turn and a release, and not a stone that an edge SET on itself, `edge`): such a
  // stone has flown no straight way to the place it is set on, so that place is the near end from then, and
  // its shape says nought on that tick, as on a turn. To undo: leave the kept place where the axis set the
  // stone and turned nothing.
  const since = Math.min(x.since, y.since);
  if (since !== UNTOUCHED) {
    s.tx = s.x - s.dx * since;
    s.ty = s.y - s.dy * since;
  }
  return true;
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  if (cycle(f, cooldown)) f.own['loosed'] = false;
  const stones = ownList<Stone>(f.own, 'stones');
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_runestones_anim_s'));
  if (startAt >= 0 && f.own['loosed'] === false && f.now >= startAt + f.ctx.ticks(num('w_runestones_windup_s') * scale)) {
    f.own['loosed'] = true;
    loose(f, stones);
  }
  // Quiver's hits on one foe in one cast: pairs of cast and foe, kept while a stone of that cast lives.
  const alive = stones.map((s) => s.shot);
  const quiver = ownList<[number, number]>(f.own, 'quiver').filter((q) => alive.includes(q[0]));
  const kept: Stone[] = [];
  const ended: Stone[] = [];
  for (const s of stones) {
    const launch = launchFire(f, s);
    if (!fly(launch, s, quiver)) ended.push(s);
    else {
      // For the scene (contract 3, W1): a stone in flight; one whose returns are being drawn has no place.
      // WeaponShape.sinceTurn, on every tick the stone is listed: the straight way from its last turn to its place.
      if (flies(s)) show(launch, `stone${s.n}`, { kind: 'circle', x: s.x, y: s.y, r: s.radius }, { from: s.born, until: s.until - 1, flight: true, sinceTurn: hypot(s.x - s.tx, s.y - s.ty) });
      kept.push(s);
    }
  }
  // The beat `end` (game-plan/SOUND.md l.314, "A stone vanishes after its last hit, after 3.0 s"); `last` is
  // true on the one after which no stone of this weapon is left (contract 3, V8).
  ended.forEach((s, i) => beat(launchFire(f, s), 'end', s, kept.length === 0 && i === ended.length - 1));
  f.own['stones'] = kept as Json;
  f.own['quiver'] = quiver;
}

export const runeStones: WeaponDef = {
  id: 'rune_stones', key: 'runestones', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'durationMult', 'extraCount', 'extraPierce', 'more.quiverHitShare'],
};
