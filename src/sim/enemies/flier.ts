// The Flier (game-plan/ENEMIES-behaviours.md l.434 to l.458): a body aloft that gives its landing away. Its
// cards: Dive (the regular) and Echo Dive (the elite, two warned landings).
// "Cannot leave the playable world or cross an arena wall" (l.436) is the module's step: a body aloft is
// stopped by the solids that stop a flier (index.ts, fliersSolids: a map's walls) and by a locked ring's
// wall. The "route" of the second dive (l.451) asks Keep a way out (l.39; Host.room, hasRoom below).
import { addHazard, hudOverGround } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host, Laid } from './frame';
import { bagOf, bearing, dist, enter, hasRoom, faceRider, hazardBy, inProgress, keysOf, lock, over, rooted, spendOwn, takePlace, tierOf } from './hand';
import { classOf, num, tierNum } from './reads';

const ROLE = 'Flier';
const DIVE = 'Dive, Flier';
const ECHO = 'Echo Dive, elite Flier';

/** The word a Landing ring of this hand carries in Hazard.own.hand. */
const RING = 'flier.ring';

/** The hand's bag on a body: the locked landing point, the tick the descent ends, and the dive under way (0, 1). */
interface Play extends JsonObject { px: number; py: number; downAt: number; nth: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'flier', () => ({ px: 0, py: 0, downAt: -1, nth: 0 }));
}

const headingOf = (e: Enemy): string => (tierOf(e) === 'elite' ? ECHO : DIVE);

/**
 * True while a Flier stands on the ground: from the tick its feet touch (l.443, the disk goes live) through
 * its recovery at the mark (l.444, "until takeoff finishes"). Asked of a body this hand plays.
 */
export function landed(state: State, e: Enemy): boolean {
  const k = keysOf(e);
  return k.st === 'recover' || (k.st === 'strike' && state.clock.tick >= playOf(e).downAt);
}

/** The radius of a dive's ring: the tougher tier's for a tougher regular (l.447), the second dive's for an elite's second (l.454). */
export function ringRadius(_state: State, _ctx: Ctx, e: Enemy, nth: number): number {
  const heading = headingOf(e);
  if (tierOf(e) === 'elite') return num(heading, nth === 0 ? 'ringRadius_L' : 'secondRingRadius_L');
  return tierNum(e, heading, 'ringRadius_L');
}

/**
 * The landing point (l.440): "the rider's position plus `dive_lead_s` of its last velocity, with the lead
 * capped"; "If the point is blocked, choose the nearest open point within that same offset, otherwise wait"
 * (null).
 */
export function landing(state: State, ctx: Ctx, e: Enemy): Vec | null {
  const heading = headingOf(e);
  const cap = num(heading, 'leadCap_L');
  const lead = { x: state.rider.vel.x * num(heading, 'lead_s'), y: state.rider.vel.y * num(heading, 'lead_s') };
  const len = dist({ x: 0, y: 0 }, lead);
  const share = len > cap ? cap / len : 1;
  const p = { x: state.rider.pos.x + lead.x * share, y: state.rider.pos.y + lead.y * share };
  const free = ctx.modules.field.freePlace?.(state, ctx, p, e.radius) ?? p;
  if (free.x === p.x && free.y === p.y) return p;
  return dist(free, state.rider.pos) <= cap ? free : null;
}

// A reserved place doesn't guarantee the second landing is readable after
// the camera moves. Host.clear checks the shadow, not the new painted rim.
function ringVisible(state: State, ctx: Ctx, p: Vec, radius: number): boolean {
  const v = state.view;
  const r = radius + ctx.data.number('mark_paint_outset_L');
  if (Math.abs(p.x - v.x) + r > v.w / 2 || p.y - r < v.y - v.h / 2 + v.base.hudTop * v.zoom ||
      p.y + r > v.y + v.h / 2) return false;
  for (const panel of hudOverGround(state)) {
    const dx = Math.max(panel.x - p.x, p.x - panel.x - panel.w, 0);
    const dy = Math.max(panel.y - p.y, p.y - panel.y - panel.h, 0);
    if (dx * dx + dy * dy < r * r) return false;
  }
  return true;
}

/** True when the rider is in the dive's range of the body's ground shadow (l.440, l.451). */
function inRange(state: State, e: Enemy): boolean {
  const d = dist(e.pos, state.rider.pos);
  return d >= num(headingOf(e), 'rangeFrom_L') && d <= num(headingOf(e), 'range_L');
}

/** True when a ring at a point would lie on a ring another Flier has laid (l.440, "if rings do not overlap"). */
function onARing(state: State, e: Enemy, p: Vec, r: number): boolean {
  return state.hazards.some((h) => h.own['hand'] === RING && h.ownerId !== e.id && h.phase !== 'spent' && h.shape.kind === 'circle' && dist(p, { x: h.shape.x, y: h.shape.y }) < r + h.shape.r);
}

/** How many Fliers may dive at once (l.440, "One dive through LA3, two from LA4"). */
export function diveCap(state: State): number {
  return state.meta.level.land >= num(DIVE, 'capLaterFromLand') ? num(DIVE, 'capLater') : num(DIVE, 'cap');
}

/** What a dive would lay if its tell began on this tick, for Keep a way out (l.39): the disk at the landing point, from touchdown to the strike's end. */
function diveLaid(state: State, ctx: Ctx, e: Enemy, p: Vec, nth: number): Laid[] {
  const heading = headingOf(e);
  const up = state.clock.tick + ctx.ticks(num(heading, nth === 0 ? 'tell_s' : 'secondTell_s'));
  return [{ shape: { kind: 'circle', x: p.x, y: p.y, r: ringRadius(state, ctx, e, nth) }, from: up + ctx.ticks(num(heading, 'descent_s')), to: up + ctx.ticks(num(heading, 'strike_s')) }];
}

/** Lock a landing point and lay its ring for the tell; the disk hurts from touchdown to the strike's end (l.443). */
function startDive(state: State, ctx: Ctx, e: Enemy, host: Host, p: Vec, nth: number): void {
  const k = keysOf(e);
  const play = playOf(e);
  const heading = headingOf(e);
  const cls = classOf(heading);
  play.px = p.x;
  play.py = p.y;
  play.nth = nth;
  lock(e, bearing(e.pos, p, { x: k.fx, y: k.fy }));
  enter(state, ctx, e, 'tell', num(heading, nth === 0 ? 'tell_s' : 'secondTell_s'));
  play.downAt = k.until + ctx.ticks(num(heading, 'descent_s'));
  const r = ringRadius(state, ctx, e, nth);
  k.hz = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: { kind: 'circle', x: p.x, y: p.y, r },
    liveAt: play.downAt, endAt: k.until + ctx.ticks(num(heading, 'strike_s')), once: true, raw: host.raw(cls), own: { hand: RING },
    // The Landing ring's word (the contract's DANGER_MARK_KINDS, 'dive'; ENEMIES-behaviours.md l.50, way A:
    // "rotating ticks"; l.441, "Two bright ticks turn clockwise across a still outer edge"; l.452, the Echo
    // Dive: "Each has turning ticks around its own fixed rim"): on the ring of a Dive and on each of the two
    // of an Echo Dive, the ring's own circle, from the first tick of its tell (the lead's order of Dec 9,
    // 2026, 10:08 AM MT). Without it the scene paints the plain ring.
    mark: { kind: 'dive', shape: { kind: 'circle', x: p.x, y: p.y, r }, from: state.clock.tick },
  }).id;
}

/** Go toward the locked point by at most `most` L: the shadow "never changes it" (l.453). */
function toward(e: Enemy, host: Host, most: number): void {
  const play = playOf(e);
  const left = dist(e.pos, { x: play.px, y: play.py });
  if (left <= 0) return;
  const share = Math.min(most / left, 1);
  host.step(e, (play.px - e.pos.x) * share, (play.py - e.pos.y) * share);
}

/**
 * The orbit (l.436): "Run around the rider at a ground-shadow distance of `flier_orbit_L` 3.00 L, side
 * assigned on arrival". A tick's step is one stride of the Run: as much of it straight to the ring of that
 * distance as the ring is away, and what is left of it along the ring, by the body's side. The body is the
 * hand's to move while it is aloft and plays no card, so the module's pursuit never takes it.
 */
function orbit(state: State, ctx: Ctx, e: Enemy, host: Host): 'busy' {
  const k = keysOf(e);
  const out = bearing(state.rider.pos, e.pos, { x: -k.fx, y: -k.fy });
  const stride = host.stride(e, 'Run');
  const off = ctx.data.number('flier_orbit_L') - dist(e.pos, state.rider.pos);
  const radial = Math.max(-stride, Math.min(stride, off));
  const along = Math.sqrt(stride * stride - radial * radial) * k.side;
  const dx = out.x * radial - out.y * along;
  const dy = out.y * radial + out.x * along;
  const went = host.step(e, dx, dy);
  const dt = 1 / ctx.data.stepHz;
  e.vel = { x: dx * went / dt, y: dy * went / dt };
  faceRider(state, e);
  return 'busy';
}

export const flier: Hand = {
  // O297 (Hand.walks): the orbit (l.436) is the body's walk between two dives; its boss's pause and sending
  // take it, and the body stays aloft (think takes its touch off on every tick it is asked). The drift of the
  // tell and the descent are the Dive's own travel, and no walk.
  walks: true,

  // No push moves the dive (O347; "Ignore external push during authored strike travel", ENEMIES-behaviours.md
  // l.28). The tell keeps the class's push (the shadow drifts in it, l.441) and so does the Recovery (l.444,
  // "Full push").
  // PICK (ENEMIES-behaviours.md l.28 names the travel; l.443 gives the strike its harmless descent and then
  // the landing, "feet spread and touch exactly"; l.444 names a push for the Recovery alone): the whole strike,
  // the landed window with the descent, so the body stays on the disk it lands. To undo: a key of the bag
  // that the descent's last step writes, read here beside the stage.
  planted: (e: Enemy): boolean => keysOf(e).st === 'strike',

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (_ctx: Ctx, e: Enemy): string => headingOf(e),

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const play = playOf(e);
    const heading = headingOf(e);
    const tick = state.clock.tick;
    // "Elevated flight ... throws no touch hit" (l.436); "no separate body contact until takeoff finishes" (l.444).
    e.contact = false;
    e.vel = { x: 0, y: 0 };
    if (k.st === 'tell') {
      if (over(state, e)) enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
      else {
        // "the flier's shadow drifts toward the centre" (l.441).
        // PICK (ENEMIES-behaviours.md l.441 gives the drift no speed): at the body's Run, no farther than the point.
        toward(e, host, host.stride(e, 'Run'));
        return 'busy';
      }
    }
    if (k.st === 'strike') {
      if (over(state, e)) {
        enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
        return 'busy';
      }
      // The harmless descent (l.443): what is left of the way, evenly over what is left of its time; the
      // feet touch on the tick the disk goes live.
      const ticksLeft = play.downAt - tick;
      // A root in the descent (O347; l.28: "If Root interrupts a travelling strike, stop the body, clear the
      // unreached mark immediately and enter Recovery at the stop point"; BALANCE-build.md LR80): the body
      // goes no step, its ring is cleared and the Recovery begins where it is. A root after the feet touched
      // stops nothing: no travel is left (LR80, "A root stops travel and nothing else").
      // PICK (l.28 names "a travelling strike" and l.443 a "harmless downward movement"): the descent is the
      // Dive's travel, on every tick before the feet touch, however near the locked point the shadow is, and
      // the tick of its last step with them: that step is travel as the first is. To undo: this block.
      if (ticksLeft >= 0 && rooted(state, e)) {
        const ring = hazardBy(state, k.hz);
        if (ring) ring.phase = 'spent';
        k.hz = -1;
        enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
        return 'busy';
      }
      if (ticksLeft >= 0) toward(e, host, dist(e.pos, { x: play.px, y: play.py }) / (ticksLeft + 1));
      return 'busy';
    }
    if (k.st === 'recover') {
      if (!over(state, e)) return 'busy';
      k.hz = -1;
      // Echo Dive (l.451): "after the first recovery, test again from the new shadow and skip the second if
      // range, terrain ... fails".
      if (tierOf(e) === 'elite' && play.nth === 0 && inRange(state, e)) {
        const p = landing(state, ctx, e);
        const radius = ringRadius(state, ctx, e, 1);
        if (p && !onARing(state, e, p, radius) && ringVisible(state, ctx, p, radius)) {
          const laid = diveLaid(state, ctx, e, p, 1);
          if (host.clear?.(e, laid) !== false && hasRoom(host, e, laid)) {
            startDive(state, ctx, e, host, p, 1);
            return 'busy';
          }
        }
      }
      // PICK (ENEMIES-behaviours.md l.440 gives Dive's `cooldown_s` no start; l.451 gives the elite's "after
      // the last recovery"): both run from the last recovery's end.
      k.cds[0] = tick + ctx.ticks(num(heading, 'cooldown_s'));
      k.st = 'move';
      play.nth = 0;
      return orbit(state, ctx, e, host);
    }
    if (tick < (k.cds[0] ?? 0) || !inRange(state, e) || inProgress(state, ROLE) >= diveCap(state) || !host.mayStart(e)) return orbit(state, ctx, e, host);
    const p = landing(state, ctx, e);
    if (!p || onARing(state, e, p, ringRadius(state, ctx, e, 0))) return orbit(state, ctx, e, host);
    // The land's place, asked last (Host.place; ENEMIES-behaviours.md l.38).
    if (!takePlace(host, e, () => diveLaid(state, ctx, e, p, 0))) return orbit(state, ctx, e, host);
    startDive(state, ctx, e, host, p, 0);
    return 'busy';
  },

  // "Reserve one place for both dives" of the Echo Dive (l.451): the first recovery keeps the place.
  keeps: (_state: State, _ctx: Ctx, e: Enemy): boolean => tierOf(e) === 'elite' && keysOf(e).st === 'recover' && playOf(e).nth === 0,

  hold(_state: State, _ctx: Ctx, e: Enemy): void {
    // The ring is the module's to shift (ai.hz); the touchdown shifts with it.
    playOf(e).downAt += 1;
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
  },
};

/** The ring of the dive a body has under way; undefined when it has none. */
export function ringOf(state: State, e: Enemy): ReturnType<typeof hazardBy> {
  return hazardBy(state, keysOf(e).hz);
}
