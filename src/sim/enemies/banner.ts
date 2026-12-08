// The War Banner (game-plan/ENEMIES-behaviours.md l.408 to l.432): a body that links the regulars round it.
// Its cards: Rally (the regular) and Marching Rally (the elite). What a link does to a body (its gait a
// class up, its next Graze strike a Hit: `rally_speed_classes_up`, `rally_strike_class`) is the module's,
// behind Host.link; the hand rules who is linked, when and for how long.
// Its way between two casts is the seeking of l.410 (`seek`, below): the middle of the group of regulars
// round it, the rider's circle kept clear. The two measures of that line are read by name from the body's
// own card (the data lays them on both); a name lost from the data throws, as every measure of a card does.
// The refresh's pulse (l.428) is a picture with no rule in it: the hand writes its tick on each live link
// (R130, Enemy.rallyRefreshedAt) and the scene shows it.
// NOT BUILT: the octagon of a formation skin (l.415: a picture with no rule in it).
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State } from '../contract/index';
import type { Hand, HandSays, Host } from './frame';
import { bagOf, bearing, dist, enter, faceRider, inProgress, keysOf, linked, over, spendOwn, takePlace, tierOf } from './hand';
import { NEUTRAL_CLASS, num, tierNum } from './reads';

const ROLE = 'War Banner';
const RALLY = 'Rally, War Banner';
const MARCH = 'Marching Rally, elite War Banner';

/**
 * The behaviours a rally never links (l.414: "other Banners, Sappers, Plunderers, air or underground units").
 * PICK (ENEMIES-behaviours.md l.414, "air or underground units": the state holds no word for either): the
 * bodies of the behaviours Flier and Burrower, whatever they do at the snapshot.
 */
const NEVER = [ROLE, 'Sapper', 'Plunderer', 'Flier', 'Burrower'] as const;

/** The Banner's gait (l.410: "Medium, Slow"; "follows the rider at Slow"). */
const GAIT = 'Slow';
/** "within 3.50 L" (l.410): the name of the measure on each of the Banner's two cards. */
const SEEK = 'seekWithin_L';
/** "the rider's 1.25 L circle" (l.410): the name of the measure on each of the Banner's two cards. */
const CIRCLE = 'riderCircle_L';

/** The word a rally's outline carries in Hazard.own.hand. */
const OUTLINE = 'banner.outline';

/** The hand's bag on a Banner: the end of its links and the tick of its refresh (-1 when none waits). */
interface Play extends JsonObject { linkUntil: number; refreshAt: number }
/** The bag of a linked body: its Banner and the tick the link ends. */
interface Link extends JsonObject { by: number; until: number }

function playOf(e: Enemy): Play {
  return bagOf<Play>(e, 'banner', () => ({ linkUntil: -1, refreshAt: -1 }));
}

const headingOf = (e: Enemy): string => (tierOf(e) === 'elite' ? MARCH : RALLY);

/** The Banner a body is linked to; -1 when it has no link ("One link per ally, no stacking", l.414). */
export function linkedTo(state: State, o: Enemy): number {
  const link = o.ai['rally'] as Link | undefined;
  return link && state.clock.tick < link.until ? link.by : -1;
}

/**
 * A body a rally may link (l.414): a living regular on the ground that has no link. "No bosses, lords,
 * elites, other Banners, Sappers, Plunderers, air or underground units, pets or children."
 */
export function eligible(state: State, o: Enemy): boolean {
  // No stacking with a rally of another hand either (a named elite's, through the module's own record).
  return regular(o) && !linked(state, o);
}

/** A body of the kind a rally links (l.414), linked or not: a living regular on the ground, none of the list. */
function regular(o: Enemy): boolean {
  if (o.owner !== 'enemies' || o.gone || o.form !== 'regular') return false;
  return !NEVER.some((r) => r === o.role) && typeof o.ai['parent'] !== 'number' && o.ai['summon'] === undefined;
}

/** The bodies a rally would link from where the Banner stands: the nearest first, ties by arrival, to its count. */
export function rallyTargets(state: State, ctx: Ctx, e: Enemy): Enemy[] {
  const heading = headingOf(e);
  const count = tierOf(e) === 'elite' ? num(heading, 'targets') : tierNum(state, ctx, heading, 'targets');
  return state.enemies
    .filter((o) => o.id !== e.id && eligible(state, o) && dist(o.pos, e.pos) <= num(heading, 'range_L'))
    .map((o) => ({ o, d: dist(o.pos, e.pos) }))
    .sort((a, b) => a.d - b.d || a.o.spawnTick - b.o.spawnTick || a.o.id - b.o.id)
    .slice(0, count)
    .map((x) => x.o);
}

/**
 * True when a Banner may start its cast under the cap (l.414: "one active cast, two from LA7 only if the
 * coverage does not overlap"): the coverage of a cast is its aura's disk.
 */
export function underCap(state: State, e: Enemy): boolean {
  const casting = inProgress(state, ROLE);
  if (casting === 0) return true;
  const cap = state.meta.level.land >= num(RALLY, 'capLaterFromLand') ? num(RALLY, 'capLater') : num(RALLY, 'cap');
  if (casting >= cap) return false;
  return !state.enemies.some((o) => o.owner === 'enemies' && !o.gone && o.id !== e.id && o.role === ROLE && keysOf(o).st !== 'move'
    && dist(o.pos, e.pos) < num(headingOf(o), 'range_L') + num(headingOf(e), 'range_L'));
}

/** The bodies linked to a Banner that live. */
function linkedBy(state: State, e: Enemy): Enemy[] {
  return state.enemies.filter((o) => !o.gone && linkedTo(state, o) === e.id);
}

/**
 * The refresh of a Marching Rally (l.428): the boost of each live link is one again; no new link.
 * R130 (the contract's Enemy.rallyRefreshedAt, "the tick on which a rally's refresh last passed over this
 * linked body ... on each live body linked to that Banner", its PICK: "on EVERY live link of the Banner,
 * used or not"): the tick of the pulse is written on each of them, for the scene's and the painter's pulse.
 * No rule reads it; the module takes it off where it takes the link off (index.ts, unlink).
 */
function refresh(state: State, e: Enemy, host: Host): void {
  const play = playOf(e);
  if (play.refreshAt < 0 || state.clock.tick < play.refreshAt) return;
  play.refreshAt = -1;
  const live = linkedBy(state, e);
  if (live.length === 0) return;
  // Each link keeps its own end (l.428 restores the boost and lays "no new link"): the end is a clock of the
  // linked body, and a freeze of that body or of the Banner has moved it apart from the Banner's own record.
  const endOf = (o: Enemy): number => (o.ai['rally'] as Link).until;
  for (const until of new Set(live.map(endOf))) host.link(e, live.filter((o) => endOf(o) === until), until, false);
  for (const o of live) o.rallyRefreshedAt = state.clock.tick;
}

function snap(state: State, e: Enemy): void {
  for (const o of state.enemies) if ((o.ai['rally'] as Link | undefined)?.by === e.id) delete o.ai['rally'];
  const play = playOf(e);
  play.linkUntil = -1;
  play.refreshAt = -1;
}

/** The Banner stands this tick, its face to the rider. */
function stand(state: State, e: Enemy): HandSays {
  e.vel = { x: 0, y: 0 };
  faceRider(state, e);
  return 'busy';
}

/** One tick's step of a length along a bearing, under the solids' rule. */
function go(state: State, ctx: Ctx, e: Enemy, host: Host, dir: { x: number; y: number }, len: number): HandSays {
  const went = host.step(e, dir.x * len, dir.y * len);
  const dt = 1 / ctx.data.stepHz;
  e.vel = { x: dir.x * len * went / dt, y: dir.y * len * went / dt };
  faceRider(state, e);
  return 'busy';
}

/** True when a step to a place ends in the body of an ally it goes toward ("if allies block retreat", l.410). */
function allyAt(state: State, e: Enemy, to: { x: number; y: number }): boolean {
  return state.enemies.some((o) => o.owner === 'enemies' && !o.gone && o.id !== e.id
    && dist(o.pos, to) < e.radius + o.radius && dist(o.pos, to) < dist(o.pos, e.pos));
}

/**
 * The Banner's way between two casts (l.410): "seeks the middle of the nearest group of eligible regulars
 * within 3.50 L, or follows the rider at Slow until a group forms. Stop outside the rider's 1.25 L circle if
 * allies block retreat; inside that circle move directly away in a free direction."
 * 'free' is "follows the rider": the module's pursuit at the body's own gait.
 */
function seek(state: State, ctx: Ctx, e: Enemy, host: Host): HandSays {
  const heading = headingOf(e);
  const k = keysOf(e);
  const rider = state.rider.pos;
  const circle = num(heading, CIRCLE);
  const stride = host.stride(e, GAIT);
  if (dist(e.pos, rider) < circle) {
    // "inside that circle move directly away in a free direction."
    // PICK (ENEMIES-behaviours.md l.410, "a free direction": the line names no other bearing and no rule
    // for a blocked one; it stands as a pick by the manager's mail BUILD-43, Dec 4, 2026, 3:27 AM MT, item
    // 8): directly away first; where a solid or an ally's body stands in that step, sideways
    // by the body's own side, then by the other; with none of the three free it stands. A way is free when
    // the whole step is open (Host.way) and ends in no ally's body.
    const away = bearing(rider, e.pos, { x: -k.fx, y: -k.fy });
    const ways = [away, { x: -away.y * k.side, y: away.x * k.side }, { x: away.y * k.side, y: -away.x * k.side }];
    const dir = ways.find((w) => host.way(e, w.x * stride, w.y * stride) >= 1
      && !allyAt(state, e, { x: e.pos.x + w.x * stride, y: e.pos.y + w.y * stride }));
    return dir ? go(state, ctx, e, host, dir, stride) : stand(state, e);
  }
  // "the nearest group of eligible regulars within 3.50 L" (l.410; the line gives a group no count and no
  // shape): the group is every regular of the kind a rally links within that length of the Banner, one or
  // more; its middle is the mean of their places. And "eligible regulars" (l.410) beside "An eligible
  // unbuffed ally" (l.414), two words there: a regular a rally has linked is still of the group, so the
  // Banner stays with its pack. Both readings stand as the card's own words by the manager's mail
  // BUILD-43, Dec 4, 2026, 3:27 AM MT, item 8.
  const pack = state.enemies.filter((o) => o.id !== e.id && regular(o) && dist(o.pos, e.pos) <= num(heading, SEEK));
  if (pack.length === 0) {
    // "or follows the rider at Slow until a group forms. Stop outside the rider's 1.25 L circle".
    if (dist(e.pos, rider) - stride >= circle) return 'free';
    return stand(state, e);
  }
  let x = 0;
  let y = 0;
  for (const o of pack) {
    x += o.pos.x;
    y += o.pos.y;
  }
  const middle = { x: x / pack.length, y: y / pack.length };
  const gap = dist(e.pos, middle);
  if (gap <= 0) return stand(state, e);
  const len = Math.min(stride, gap);
  const dir = bearing(e.pos, middle, { x: 0, y: 0 });
  // "Stop outside the rider's 1.25 L circle if allies block retreat" (l.410; the line does not say what
  // the Banner does there when no ally blocks): it takes no step that ends inside the circle, blocked or
  // not, and stands where the next would. So ruled: the manager's mail BUILD-43, Dec 4, 2026, 3:27 AM MT,
  // item 8 (the card's own words).
  if (dist({ x: e.pos.x + dir.x * len, y: e.pos.y + dir.y * len }, rider) < circle) return stand(state, e);
  return go(state, ctx, e, host, dir, len);
}

export const banner: Hand = {
  // O297 (Hand.walks): the seeking of a group and the way out of the rider's circle (l.410) are the body's
  // walk between two rallies; its boss's pause and sending take them.
  walks: true,

  // The card under way, for the module's copy into Enemy.act (contract 3, E15).
  card: (_ctx: Ctx, e: Enemy): string => headingOf(e),

  plays(e: Enemy): boolean {
    return e.role === ROLE && tierOf(e) !== null;
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host) {
    const k = keysOf(e);
    const heading = headingOf(e);
    const tick = state.clock.tick;
    refresh(state, e, host);
    if (k.st === 'tell') {
      e.vel = { x: 0, y: 0 };
      if (!over(state, e)) return 'busy';
      // S1 (l.417, l.428): the snapshot of the targets inside the aura, and their links.
      enter(state, ctx, e, 'strike', num(heading, 'strike_s'));
      k.hz = -1;
      const targets = rallyTargets(state, ctx, e);
      if (targets.length === 0) return 'busy';
      const play = playOf(e);
      play.linkUntil = tick + ctx.ticks(num(heading, 'linkDuration_s'));
      play.refreshAt = tierOf(e) === 'elite' ? tick + ctx.ticks(num(heading, 'refreshAfter_s')) : -1;
      for (const o of targets) o.ai['rally'] = { by: e.id, until: play.linkUntil };
      host.link(e, targets, play.linkUntil, false);
      return 'busy';
    }
    if (k.st === 'strike') {
      if (over(state, e)) enter(state, ctx, e, 'recover', num(heading, 'recovery_s'));
      return 'busy';
    }
    if (k.st === 'recover') {
      if (!over(state, e)) return 'busy';
      // PICK (ENEMIES-behaviours.md l.414 gives Rally's `cooldown_s` no start; l.425 gives the elite's
      // "after recovery"): both run from the recovery's end.
      k.cds[0] = tick + ctx.ticks(num(heading, 'cooldown_s'));
      k.st = 'move';
      return 'free';
    }
    // "An eligible unbuffed ally is inside radius" (l.414, l.425). A cast that may begin begins before any
    // step of the seeking; one that may not leaves the Banner to its way (l.410).
    if (tick < (k.cds[0] ?? 0) || rallyTargets(state, ctx, e).length === 0 || !underCap(state, e) || !host.mayStart(e)) return seek(state, ctx, e, host);
    // The land's place, asked last: "Non-damaging buffs count while announced" (l.38).
    if (!takePlace(host, e)) return seek(state, ctx, e, host);
    e.vel = { x: 0, y: 0 };
    enter(state, ctx, e, 'tell', num(heading, 'tell_s'));
    // "No danger mark" (l.415): the broken outline of the aura at the bearer's feet, which hurts nothing.
    k.hz = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: NEUTRAL_CLASS, phase: 'tell',
      shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: num(heading, 'range_L') }, liveAt: k.until, endAt: k.until, once: true, raw: 0,
      effect: 'none',
      own: { hand: OUTLINE, effect: 'none' },
    }).id;
    return 'busy';
  },

  /** "A Banner death snaps every link before its fall" (l.418); "killing the Banner removes the remaining links and cancels its refresh" (l.429). */
  died(_state: State, _ctx: Ctx, e: Enemy, host: Host): void {
    // The marks of its links on the bodies fall in `leave`, which every death comes to.
    host.unlink(e);
  },

  hold(state: State, _ctx: Ctx, e: Enemy): void {
    // One hazard, the module's to shift (ai.hz). The Banner's own clocks stand with it (BALANCE-build.md
    // l.94, LR80; the lead's ruling of Dec 5, 2026, 4:49 AM MT): the tick of its refresh and its record of
    // its links' end. A link's end on a linked body is that body's clock (the module's standStill).
    const play = playOf(e);
    if (state.clock.tick < play.linkUntil) play.linkUntil += 1;
    if (play.refreshAt >= 0) play.refreshAt += 1;
  },

  /** The Banner leaves: its outline and its links' marks go with it (the module ends the links of a body it removes). */
  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
    snap(state, e);
  },
};
