// The Burrower (game-plan/ENEMIES-behaviours.md l.460 to l.484): a body that digs, travels under the soil
// to where the rider stood and breaks out along a warned strip. Its cards: Erupt (the regular) and Double
// Break (the elite, a second strip turned crosswise).
// "If terrain blocks the strip, clip it before the tell" (l.467; l.478): a strip ends at a map's wall
// (stripSpan), what hurts and what is painted both.
// "Recheck ... route" of the second site (l.477) asks Keep a way out (l.39; Host.room, hasRoom below).
// The Dune Wyrmling also rechecks HUD visibility at the second site (Host.clear).
import { CLOCKWISE, addHazard, clipWalls, firstHit } from '../contract/index';
import type { BoxShape, Ctx, Enemy, JsonObject, State, Vec } from '../contract/index';
import { cos, hypot, sin } from '../../core/math';
import { ticksOf } from '../contract/ticks';
import { radians } from './bodies';
import type { Hand, Host } from './frame';
import { bagOf, bearing, cardBox, dist, enter, hasRoom, keysOf, lock, offKnight, over, spendOwn, takePlace, tierOf } from './hand';
import { classOf, num, tierNum } from './reads';

const ROLE = 'Burrower';
const ERUPT = 'Erupt, Burrower';
const DOUBLE = 'Double Break, elite Burrower';

/** The word a Fissure strip of this hand carries in Hazard.own.hand. */
const STRIP = 'burrower.strip';

/** Where a body is between its cards: above ground, in its dig, or under the soil. */
const UP = 0;
const DIG = 1;
const UNDER = 2;

/**
 * The hand's bag on a body: where it is (UP, DIG, UNDER) and the tick that ends; the point it travels to; the
 * bearing sampled at the dig's start, then the travel's last; the emergence under way (0, 1), the
 * first seam and the first strip's bearing; the tick it turns targetable in a tell.
 */
interface Play extends JsonObject { ph: number; until: number; tx: number; ty: number; bx: number; by: number; nth: number; sx: number; sy: number; fx: number; fy: number; seenAt: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'burrower', () => ({ ph: UP, until: 0, tx: 0, ty: 0, bx: 1, by: 0, nth: 0, sx: 0, sy: 0, fx: 1, fy: 0, seenAt: 0 }));
}

const headingOf = (e: Enemy): string => (tierOf(e) === 'elite' ? DOUBLE : ERUPT);

/** True while a body is in its dig, above ground still (l.462). */
export function digging(e: Enemy): boolean {
  return playOf(e).ph === DIG;
}

/** Read only: painting must not initialise a hand. A hold moves the deadline too. */
export function digProgress(e: Enemy, now: number): number | undefined {
  const play = e.ai['burrower'] as Play | undefined;
  if (play?.ph !== DIG) return;
  const span = ticksOf(num(headingOf(e), 'dig_s'));
  return Math.max(0, Math.min(1, 1 - (play.until - now) / span));
}

/** True while a body is under the soil: no contact, and "ordinary hits miss" (l.462). */
export function underground(e: Enemy): boolean {
  return playOf(e).ph === UNDER;
}

/** The length and the width of an emergence's strip: the tougher tier's for a tougher regular (l.473), the second's for an elite's second (l.480). */
export function stripSize(_state: State, _ctx: Ctx, e: Enemy, nth: number): { len: number; width: number } {
  const heading = headingOf(e);
  if (tierOf(e) === 'elite') return nth === 0 ? { len: num(heading, 'stripLength_L'), width: num(heading, 'stripWidth_L') } : { len: num(heading, 'secondStripLength_L'), width: num(heading, 'secondStripWidth_L') };
  return { len: tierNum(e, heading, 'stripLength_L'), width: tierNum(e, heading, 'stripWidth_L') };
}

/**
 * How far a strip reaches behind its seam and ahead of it along its bearing (l.466), cut at a wall (l.467,
 * "If terrain blocks the strip, clip it before the tell"; l.478, "Clip against terrain before either
 * tell"), and whether a wall cut it at all.
 * PICK (ENEMIES-behaviours.md l.467 and l.478 say "terrain" and name no class of a solid): the solids are
 * those the contract's key of the walls is cut by (clipWalls: a map's wall, and a gate as the wall; no prop,
 * pillar or barrier: l.25, "marks ... pass over them"), as the Sapper's blast (sapper.ts). The key itself
 * cuts nothing on a capsule or a box (clip.ts, clipCentre), so the hand shortens the strip. To undo: another
 * list here.
 * PICK (the same lines name no line of the strip the terrain is asked on): the strip's own middle line, a
 * line of no width from the seam each way, ends at the first wall it meets, and the strip is cut square
 * there over its whole width. To undo: this one function.
 */
export function stripSpan(state: State, ctx: Ctx, e: Enemy, seam: Vec, dir: Vec, nth: number): { back: number; ahead: number; cut: boolean } {
  const back = num(headingOf(e), 'seamBack_L');
  const ahead = stripSize(state, ctx, e, nth).len - back;
  const walls = clipWalls(state);
  if (walls.length === 0) return { back, ahead, cut: false };
  const fore = firstHit(walls, seam.x, seam.y, seam.x + dir.x * ahead, seam.y + dir.y * ahead);
  const aft = firstHit(walls, seam.x, seam.y, seam.x - dir.x * back, seam.y - dir.y * back);
  return { back: aft ? back * aft.t : back, ahead: fore ? ahead * fore.t : ahead, cut: fore !== null || aft !== null };
}

/**
 * The Fissure strip of a seam (l.466): "starting 0.35 L behind the seam, extending along that bearing";
 * l.467, "inside a fixed rectangular footprint"; l.468, "No damage beyond the marked strip". The strip's own
 * rectangle, square at its two ends and at a wall that cut it (stripSpan): what hurts, what is told, what
 * Keep a way out asks with and the mark of the strip's hazard are this one rectangle, corner to corner (the
 * contract's `box`; ./hand.ts, cardBox; the keeper's rows O778 and O780: the capsule that lay in the strip
 * is gone).
 */
export function stripBox(state: State, ctx: Ctx, e: Enemy, seam: Vec, dir: Vec, nth: number): BoxShape {
  const { width } = stripSize(state, ctx, e, nth);
  const { back, ahead } = stripSpan(state, ctx, e, seam, dir, nth);
  return cardBox(seam.x - dir.x * back, seam.y - dir.y * back, seam.x + dir.x * ahead, seam.y + dir.y * ahead, width / 2);
}

/** What a strip hurts by: its rectangle itself (stripBox). */
export function stripOf(state: State, ctx: Ctx, e: Enemy, seam: Vec, dir: Vec, nth: number): BoxShape {
  return stripBox(state, ctx, e, seam, dir, nth);
}

/** How many Burrowers may hold an Erupt at once (l.466, "One active Erupt through LA5, two later"). */
export function eruptCap(state: State): number {
  return state.meta.level.land > num(ERUPT, 'capThroughLand') ? num(ERUPT, 'capLater') : num(ERUPT, 'cap');
}

/** True while a body holds a place under the cap: from its first tell to its last recovery (l.477, "Reserve one place across both"). */
function holdsPlace(o: Enemy): boolean {
  return o.owner === 'enemies' && !o.gone && o.role === ROLE && (keysOf(o).st !== 'move' || (o.ai['burrower'] as Play | undefined)?.nth === 1);
}

/**
 * True when two rectangles touch (the contract's `box`: a middle, a half length as a vector, a half width
 * across): no line along a side of either parts them. A box of no length is its middle point, as
 * shapeTouches has it.
 */
function stripsTouch(a: BoxShape, b: BoxShape): boolean {
  const frame = (s: BoxShape): { ux: number; uy: number; half: number; wide: number } => {
    const half = hypot(s.hx, s.hy);
    return half > 0 ? { ux: s.hx / half, uy: s.hy / half, half, wide: s.w } : { ux: 1, uy: 0, half: 0, wide: 0 };
  };
  const fa = frame(a);
  const fb = frame(b);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  for (const [ax, ay] of [[fa.ux, fa.uy], [-fa.uy, fa.ux], [fb.ux, fb.uy], [-fb.uy, fb.ux]] as const) {
    const reach = (f: { ux: number; uy: number; half: number; wide: number }): number => f.half * Math.abs(ax * f.ux + ay * f.uy) + f.wide * Math.abs(ay * f.ux - ax * f.uy);
    if (Math.abs(dx * ax + dy * ay) > reach(fa) + reach(fb)) return false;
  }
  return true;
}

/** True when a strip may be laid under the cap (l.466): a free place, and beside another's strip only where the two do not overlap. */
function underCap(state: State, e: Enemy, strip: BoxShape): boolean {
  const others = state.enemies.filter((o) => o.id !== e.id && holdsPlace(o));
  if (others.length >= eruptCap(state)) return false;
  return !state.hazards.some((h) => h.own['hand'] === STRIP && h.ownerId !== e.id && h.phase !== 'spent' && h.shape.kind === 'box' && stripsTouch(strip, h.shape));
}

/** True on ground a body may break out of (l.462, "Never dig across a world edge or a solid foundation"): no solid of the field. */
function open(state: State, ctx: Ctx, e: Enemy, p: Vec): boolean {
  const free = ctx.modules.field.freePlace?.(state, ctx, p, e.radius);
  return free === undefined || (free.x === p.x && free.y === p.y);
}

/** True when the rider is in the dig's band of the body (l.462, "1.80 to 4.00 L away"). */
function inDigBand(state: State, e: Enemy): boolean {
  const d = dist(e.pos, state.rider.pos);
  return d >= num(headingOf(e), 'digFrom_L') && d <= num(headingOf(e), 'digTo_L');
}

/** The cooldown of the dig from now (l.462, l.473, l.477). */
function rest(state: State, ctx: Ctx, e: Enemy): void {
  const k = keysOf(e);
  const play = playOf(e);
  k.cds[0] = state.clock.tick + ctx.ticks(tierOf(e) === 'elite' ? num(DOUBLE, 'digCooldown_s') : tierNum(e, ERUPT, 'digCooldown_s'));
  k.st = 'move';
  k.hz = -1;
  play.ph = UP;
  play.nth = 0;
}

/** Start a dig toward a point (l.462: "Sample the rider's position when dig starts"); the body stays targetable in it. */
function startDig(state: State, ctx: Ctx, e: Enemy, to: Vec, travelS: number): void {
  const k = keysOf(e);
  const play = playOf(e);
  const dir = bearing(e.pos, to, { x: k.fx, y: k.fy });
  play.ph = DIG;
  // Contract 3, V2 (SOUND.md, E031, "A burrower digs under").
  ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'dig' });
  play.until = state.clock.tick + ctx.ticks(num(headingOf(e), 'dig_s'));
  play.tx = to.x;
  play.ty = to.y;
  play.bx = dir.x;
  play.by = dir.y;
  // The travel's end is counted from the dig's.
  play.seenAt = play.until + ctx.ticks(travelS);
  k.fx = dir.x;
  k.fy = dir.y;
}

/**
 * The harmless emergence (l.462, l.466): "surface at the nearest free dirt point outside rider overlap using
 * only harmless arrival and grace"; "pop up harmlessly with arrival grace rather than wait invulnerable".
 * The arrival grace is the module's, counted from Enemy.onScreenTick: the body arrives anew.
 * PICK (ENEMIES-behaviours.md l.462 gives the regular's cooldown "since the end of recovery" and a harmless
 * emergence none; l.477 gives the elite's "from the final recovery or harmless emergence"): both count from it.
 */
function popUp(state: State, ctx: Ctx, e: Enemy): void {
  const k = keysOf(e);
  let p = ctx.modules.field.freePlace?.(state, ctx, e.pos, e.radius) ?? e.pos;
  const clear = e.radius + ctx.data.number('rider_body_radius_L');
  if (dist(p, state.rider.pos) < clear) {
    const out = bearing(state.rider.pos, p, { x: 0 - k.fx, y: 0 - k.fy });
    p = { x: state.rider.pos.x + out.x * clear, y: state.rider.pos.y + out.y * clear };
  }
  e.pos = { x: p.x, y: p.y };
  e.targetable = true;
  e.onScreenTick = state.clock.tick;
  rest(state, ctx, e);
}

/** A bearing turned by the card's quarter with the clock (l.478, "rotated 90 degrees clockwise from the first"). */
function turned(dir: Vec): Vec {
  const a = CLOCKWISE * radians(num(DOUBLE, 'turn_deg'));
  return { x: dir.x * cos(a) - dir.y * sin(a), y: dir.x * sin(a) + dir.y * cos(a) };
}

/** The travel's end (l.466, l.477): the warned strip where the ground is open, the rider in range, the cap free and a place of the land open; else the harmless emergence. */
function surface(state: State, ctx: Ctx, e: Enemy, host: Host): void {
  const k = keysOf(e);
  const play = playOf(e);
  const heading = headingOf(e);
  const nth = play.nth;
  // "Lock the seam to the trace's visible end and the last travel bearing"; "If travel length was zero, use
  // the bearing sampled at dig start" (l.466). The second strip is the first's, turned (l.478).
  const dir = nth === 0 ? { x: play.bx, y: play.by } : turned({ x: play.fx, y: play.fy });
  const strip = stripOf(state, ctx, e, e.pos, dir, nth);
  // A strip a wall cut to nothing is no strip (l.467): the seam itself stands in the wall.
  const span = stripSpan(state, ctx, e, e.pos, dir, nth);
  if (!open(state, ctx, e, e.pos) || !(span.back + span.ahead > 0) || dist(e.pos, state.rider.pos) > num(heading, 'range_L') || !underCap(state, e, strip)) {
    popUp(state, ctx, e);
    return;
  }
  // The land's place, asked last and here, where the travel ends (Host.place; l.38; l.466, "If no place open
  // when travel ends, pop up harmlessly with arrival grace rather than wait invulnerable"; the manager's
  // BUILD-31, item 7 (e)): the first break asks it with the strip it would lay, so that Keep a way out
  // (l.39) is asked with it, before its ring or its wind-up. The second break is of the place the first
  // took (l.477, "Reserve one place across both"). That reservation doesn't guarantee the
  // second seam is still visible after the camera follows the rider during the dig.
  const tell = state.clock.tick + ctx.ticks(num(heading, nth === 0 ? 'tell_s' : 'secondTell_s'));
  const laid = [{ shape: strip, from: tell, to: tell + ctx.ticks(num(heading, 'strike_s')) }];
  const hidden = nth !== 0 && e.body === 'enemy_la4_dune_wyrmling' && host.clear?.(e, laid) === false;
  if (nth === 0 ? !takePlace(host, e, () => laid) : hidden || !hasRoom(host, e, laid)) {
    popUp(state, ctx, e);
    return;
  }
  const cls = classOf(heading);
  play.ph = UP;
  if (nth === 0) {
    play.sx = e.pos.x;
    play.sy = e.pos.y;
    play.fx = dir.x;
    play.fy = dir.y;
  }
  lock(e, dir);
  enter(state, ctx, e, 'tell', num(heading, nth === 0 ? 'tell_s' : 'secondTell_s'));
  // "W1 non-targetable and no contact; W2 to W4 targetable" (l.468, l.479).
  // PICK (ENEMIES-behaviours.md l.468 gives the wind-up keys no times): the keys share the tell evenly, so the
  // body turns targetable when the first key's share is over.
  play.seenAt = state.clock.tick + Math.floor((k.until - state.clock.tick) / num(heading, 'windupKeys'));
  k.hz = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: cls, phase: 'tell', shape: strip,
    liveAt: k.until, endAt: k.until + ctx.ticks(num(heading, 'strike_s')), once: true, raw: host.raw(cls), own: { hand: STRIP },
    // The card's rectangle is the mark and what hurts (the manager's BUILD-36; ./hand.ts, cardBox; stripOf).
    mark: { kind: 'fissure', shape: stripBox(state, ctx, e, e.pos, dir, nth), from: state.clock.tick },
  }).id;
}

/**
 * The second site of a Double Break (l.477: "a legal second site ... at most 0.65 L from the first"); null
 * when the rider is out of the emergence range or the site is not open.
 * PICK (ENEMIES-behaviours.md l.477 names no rule for the site among the points that near): the point that
 * far from the first seam toward the rider, or the rider's own where it is nearer.
 */
export function secondSite(state: State, ctx: Ctx, e: Enemy): Vec | null {
  const play = playOf(e);
  const first = { x: play.sx, y: play.sy };
  const d = dist(first, state.rider.pos);
  if (dist(e.pos, state.rider.pos) > num(DOUBLE, 'range_L')) return null;
  const to = bearing(first, state.rider.pos, { x: play.fx, y: play.fy });
  const reach = Math.min(num(DOUBLE, 'secondSite_L'), d);
  const site = { x: first.x + to.x * reach, y: first.y + to.y * reach };
  return open(state, ctx, e, site) ? site : null;
}

export const burrower: Hand = {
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
    if (play.ph === DIG) {
      // "It stays targetable and interruptible by death throughout the dig; the underground state starts after
      // the last dig drawing finishes" (l.462).
      e.vel = { x: 0, y: 0 };
      if (tick < play.until) return 'busy';
      play.ph = UNDER;
    }
    if (play.ph === UNDER) {
      e.vel = { x: 0, y: 0 };
      e.contact = false;
      e.targetable = false;
      const left = dist(e.pos, { x: play.tx, y: play.ty });
      const stride = host.stride(e, 'Run');
      let ended = left <= 0 || (play.seenAt >= 0 && tick >= play.seenAt);
      // A body with no stride goes no step and keeps its bearing (O347): a root that holds it under the soil
      // (the weapons write a root as no speed, Enemy.slowMult 0; BALANCE-build.md LR80, "A root stops travel
      // and nothing else") stops the travel, the travel's time runs on to its cap (l.462, "at most 1.20 s"),
      // and the body breaks out where it stands, on "the bearing sampled at dig start" where it went no way
      // at all (l.466).
      if (!ended && stride > 0) {
        const share = Math.min(stride / left, 1);
        const dx = (play.tx - e.pos.x) * share;
        const dy = (play.ty - e.pos.y) * share;
        const went = host.step(e, dx, dy);
        // A way of no length is no travel: "A root stops travel and nothing else" (BALANCE-build.md l.108),
        // and a root is a speed of none while it lasts, so the stride and the share are 0 and the step of
        // no way answers a whole one. The bearing then stays the last travelled, or the dig's ("If travel
        // length was zero, use the bearing sampled at dig start", l.466), and is never 0 divided by 0. The
        // body waits where it is and the travel's time runs on ("at most 1.20 s", l.462): it breaks out or
        // pops up there when that time ends, the root over or not ("rather than wait invulnerable", l.466).
        const length = left * share;
        if (went > 0 && length > 0) {
          play.bx = dx / length;
          play.by = dy / length;
        }
        ended = went < 1 || share >= 1;
      }
      if (!ended) return 'busy';
      surface(state, ctx, e, host);
      return k.st === 'move' ? 'free' : 'busy';
    }
    if (k.st === 'tell') {
      e.vel = { x: 0, y: 0 };
      e.contact = false;
      e.targetable = tick >= play.seenAt;
      if (!over(state, e)) return 'busy';
      enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
    }
    if (k.st === 'strike') {
      // "No off-strip damage or extra contact during the strike" (l.480).
      e.vel = { x: 0, y: 0 };
      e.contact = false;
      e.targetable = true;
      if (over(state, e)) enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
      return 'busy';
    }
    if (k.st === 'recover') {
      e.vel = { x: 0, y: 0 };
      // It pulls clear of a knight it broke out under (./hand.ts, offKnight; l.470, "R2 pulls hind or lower
      // body clear"): on his very centre, back against the bearing it broke out on.
      offKnight(state, ctx, e, host, { x: 0 - k.fx, y: 0 - k.fy });
      if (!over(state, e)) return 'busy';
      k.hz = -1;
      // Double Break (l.477): "After first recovery, use a second 0.24 s targetable dig only if the rider is
      // still within emergence range and a legal second site lies at most 0.65 L from the first."
      if (tierOf(e) === 'elite' && play.nth === 0) {
        const site = secondSite(state, ctx, e);
        if (site) {
          k.st = 'move';
          play.nth = 1;
          startDig(state, ctx, e, site, num(DOUBLE, 'secondTravel_s'));
          return 'busy';
        }
      }
      // "4.30 s has run since the end of recovery" (l.462); "from the final recovery" (l.477).
      rest(state, ctx, e);
      return 'free';
    }
    // The dig asks no place of the land (the manager's BUILD-31, item 7 (e), Dec 3, 2026, 12:23 PM MT): the
    // place is asked when the travel ends (surface; l.466), so none is held with nothing told on the field.
    if (tick < (k.cds[0] ?? 0) || !inDigBand(state, e) || !host.mayStart(e)) return 'free';
    // "`burrower_soil_travel_s` is at most 1.20 s at Run underground toward that point" (l.462).
    startDig(state, ctx, e, state.rider.pos, ctx.data.number('burrower_soil_travel_s'));
    return 'busy';
  },

  // "Reserve one place across both" breaks of the Double Break (l.477): the first recovery, the second dig
  // and the second way under the soil keep the place the first break took. A first dig and its travel hold
  // none to keep (the place is asked when the travel ends, l.466).
  keeps: (_state: State, _ctx: Ctx, e: Enemy): boolean => playOf(e).ph !== UP || (tierOf(e) === 'elite' && keysOf(e).st === 'recover' && playOf(e).nth === 0),

  hold(_state: State, _ctx: Ctx, e: Enemy): void {
    // The stage's end and the strip are the module's to shift (ai.until, ai.hz); the dig's end, the travel's
    // and the key that shows the body shift with them.
    const play = playOf(e);
    if (play.ph !== UP) play.until += 1;
    if (play.seenAt >= 0 && (play.ph !== UP || keysOf(e).st === 'tell')) play.seenAt += 1;
  },

  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
  },
};
