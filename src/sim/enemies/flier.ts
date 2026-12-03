// The Flier (game-plan/ENEMIES-behaviours.md l.434 to l.458): a body aloft that gives its landing away. Its
// cards: Dive (the regular) and Echo Dive (the elite, two warned landings).
// NOT BUILT: the orbit "at a ground-shadow distance of `flier_orbit_L`" (l.436: the data holds no such
// setting; aloft and free the body is the module's to move); "visibility or route" of the second dive (l.449:
// the way out rule, l.39, is not built).
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import type { Hand, Host } from './frame';
import { bagOf, bearing, dist, enter, hazardBy, inProgress, keysOf, lock, over, spendOwn, tierOf } from './hand';
import { at, classOf, like, LOW, num, standIns, tierNum, words } from './reads';

const ROLE = 'Flier';
const DIVE = 'Dive, Flier';
const ECHO = 'Echo Dive, elite Flier';

// STAND-INS until DATA2 names them (EB = ENEMIES-behaviours.md).
standIns({
  // EB l.440 to l.447.
  [DIVE]: {
    rangeFrom_L: words('When', LOW), range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0), lead_s: at('When', 's', 1), leadCap_L: at('When', 'L', 1),
    tell_s: at('Tell', 's', 0), strike_s: at('Strike', 's', 0), descent_s: at('Strike', 's', 1), ringRadius_L: at('Strike', 'L', 0), recovery_s: at('Recovery', 's', 0),
    tougher_ringRadius_L: at('Changes', 'L', 0),
    cap: words('When', '(\\w+) dive through'), capLater: words('When', 'LA\\d, (\\w+) from LA\\d'), capLaterFromLand: words('When', 'LA\\d, \\w+ from LA(\\d)'),
  },
  // EB l.451 to l.458.
  [ECHO]: {
    rangeFrom_L: words('When', LOW), range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0), lead_s: like(DIVE, 'lead_s'), leadCap_L: like(DIVE, 'leadCap_L'),
    tell_s: at('Tell', 's', 0), secondTell_s: at('Tell', 's', 1), strike_s: at('Strike', 's', 0), descent_s: at('Strike', 's', 1),
    ringRadius_L: at('Strike', 'L', 0), secondRingRadius_L: at('Strike', 'L', 1), recovery_s: at('Recovery', 's', 0),
  },
});

/** The word a Landing ring of this hand carries in Hazard.own.hand. */
const RING = 'flier.ring';

/** The hand's bag on a body: the locked landing point, the tick the descent ends, and the dive under way (0, 1). */
interface Play extends JsonObject { px: number; py: number; downAt: number; nth: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'flier', () => ({ px: 0, py: 0, downAt: -1, nth: 0 }));
}

const headingOf = (e: Enemy): string => (tierOf(e) === 'elite' ? ECHO : DIVE);

/** The radius of a dive's ring: the tougher tier's for a regular (l.447), the second dive's for an elite's second (l.454). */
export function ringRadius(state: State, ctx: Ctx, e: Enemy, nth: number): number {
  const heading = headingOf(e);
  if (tierOf(e) === 'elite') return num(heading, nth === 0 ? 'ringRadius_L' : 'secondRingRadius_L');
  return tierNum(state, ctx, heading, 'ringRadius_L');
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
  k.hz = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell',
    shape: { kind: 'circle', x: p.x, y: p.y, r: ringRadius(state, ctx, e, nth) },
    liveAt: play.downAt, endAt: k.until + ctx.ticks(num(heading, 'strike_s')), once: true, raw: host.raw(cls), own: { hand: RING },
  }).id;
}

/** Go toward the locked point by at most `most` L: the shadow "never changes it" (l.451). */
function toward(e: Enemy, host: Host, most: number): void {
  const play = playOf(e);
  const left = dist(e.pos, { x: play.px, y: play.py });
  if (left <= 0) return;
  const share = Math.min(most / left, 1);
  host.step(e, (play.px - e.pos.x) * share, (play.py - e.pos.y) * share);
}

export const flier: Hand = {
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
      if (ticksLeft >= 0) toward(e, host, dist(e.pos, { x: play.px, y: play.py }) / (ticksLeft + 1));
      return 'busy';
    }
    if (k.st === 'recover') {
      if (!over(state, e)) return 'busy';
      k.hz = -1;
      // Echo Dive (l.449): "after the first recovery, test again from the new shadow and skip the second if
      // range, terrain ... fails".
      if (tierOf(e) === 'elite' && play.nth === 0 && inRange(state, e)) {
        const p = landing(state, ctx, e);
        if (p && !onARing(state, e, p, ringRadius(state, ctx, e, 1))) {
          startDive(state, ctx, e, host, p, 1);
          return 'busy';
        }
      }
      // PICK (ENEMIES-behaviours.md l.440 gives Dive's `cooldown_s` no start; l.449 gives the elite's "after
      // the last recovery"): both run from the last recovery's end.
      k.cds[0] = tick + ctx.ticks(num(heading, 'cooldown_s'));
      k.st = 'move';
      play.nth = 0;
      return 'free';
    }
    if (tick < (k.cds[0] ?? 0) || !inRange(state, e) || inProgress(state, ROLE) >= diveCap(state) || !host.mayStart(e)) return 'free';
    const p = landing(state, ctx, e);
    if (!p || onARing(state, e, p, ringRadius(state, ctx, e, 0))) return 'free';
    startDive(state, ctx, e, host, p, 0);
    return 'busy';
  },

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
