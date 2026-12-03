// The War Banner (game-plan/ENEMIES-behaviours.md l.408 to l.432): a body that links the regulars round it.
// Its cards: Rally (the regular) and Marching Rally (the elite). What a link does to a body (its gait a
// class up, its next Graze strike a Hit: `rally_speed_classes_up`, `rally_strike_class`) is the module's,
// behind Host.link; the hand rules who is linked, when and for how long.
// NOT BUILT: "seeks the middle of the nearest group of eligible regulars within 3.50 L" and "the rider's
// 1.25 L circle" (l.410: the data holds neither measure; the module's pursuit at the body's own gait is
// "follows the rider at Slow"); the octagon of a formation skin and the refresh's pulse (l.413, l.426:
// pictures with no rule in them).
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, JsonObject, State } from '../contract/index';
import type { Hand, Host } from './frame';
import { bagOf, dist, enter, inProgress, keysOf, linked, over, spendOwn, tierOf } from './hand';
import { at, NEUTRAL_CLASS, num, standIns, tierNum, words } from './reads';

const ROLE = 'War Banner';
const RALLY = 'Rally, War Banner';
const MARCH = 'Marching Rally, elite War Banner';

/**
 * The behaviours a rally never links (l.412: "other Banners, Sappers, Plunderers, air or underground units").
 * PICK (ENEMIES-behaviours.md l.412, "air or underground units": the state holds no word for either): the
 * bodies of the behaviours Flier and Burrower, whatever they do at the snapshot.
 */
const NEVER = [ROLE, 'Sapper', 'Plunderer', 'Flier', 'Burrower'] as const;

// STAND-INS until DATA2 names them (EB = ENEMIES-behaviours.md).
standIns({
  // EB l.412 to l.419.
  [RALLY]: {
    range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0), targets: words('When', '`rally_targets` (\\w+)'), tougher_targets: words('Changes', 'target count (\\w+)'),
    tell_s: at('Tell', 's', 0), strike_s: at('Strike', 's', 0), linkDuration_s: at('Strike', 's', 1), recovery_s: at('Recovery', 's', 0),
    cap: words('When', '(\\w+) active cast'), capLater: words('When', 'cast, (\\w+) from LA\\d'), capLaterFromLand: words('When', 'cast, \\w+ from LA(\\d)'),
  },
  // EB l.423 to l.430.
  [MARCH]: {
    range_L: at('When', 'L', 0), cooldown_s: at('When', 's', 0), targets: words('When', 'up to (\\w+) targets'),
    tell_s: at('Tell', 's', 0), strike_s: at('Strike', 's', 0), linkDuration_s: at('Strike', 's', 1), refreshAfter_s: at('Strike', 's', 2), recovery_s: at('Recovery', 's', 0),
  },
});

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

/** The Banner a body is linked to; -1 when it has no link ("One link per ally, no stacking", l.412). */
export function linkedTo(state: State, o: Enemy): number {
  const link = o.ai['rally'] as Link | undefined;
  return link && state.clock.tick < link.until ? link.by : -1;
}

/**
 * A body a rally may link (l.412): a living regular on the ground that has no link. "No bosses, lords,
 * elites, other Banners, Sappers, Plunderers, air or underground units, pets or children."
 */
export function eligible(state: State, o: Enemy): boolean {
  if (o.owner !== 'enemies' || o.gone || o.form !== 'regular') return false;
  if (NEVER.some((r) => r === o.role) || typeof o.ai['parent'] === 'number' || o.ai['summon'] !== undefined) return false;
  // No stacking with a rally of another hand either (a named elite's, through the module's own record).
  return !linked(state, o);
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
 * True when a Banner may start its cast under the cap (l.412: "one active cast, two from LA7 only if the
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

/** The refresh of a Marching Rally (l.426): the boost of each live link is one again; no new link. */
function refresh(state: State, e: Enemy, host: Host): void {
  const play = playOf(e);
  if (play.refreshAt < 0 || state.clock.tick < play.refreshAt) return;
  play.refreshAt = -1;
  const live = linkedBy(state, e);
  if (live.length > 0) host.link(e, live, play.linkUntil, false);
}

function snap(state: State, e: Enemy): void {
  for (const o of state.enemies) if ((o.ai['rally'] as Link | undefined)?.by === e.id) delete o.ai['rally'];
  const play = playOf(e);
  play.linkUntil = -1;
  play.refreshAt = -1;
}

export const banner: Hand = {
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
      // S1 (l.415, l.426): the snapshot of the targets inside the aura, and their links.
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
      // PICK (ENEMIES-behaviours.md l.412 gives Rally's `cooldown_s` no start; l.423 gives the elite's
      // "after recovery"): both run from the recovery's end.
      k.cds[0] = tick + ctx.ticks(num(heading, 'cooldown_s'));
      k.st = 'move';
      return 'free';
    }
    // "An eligible unbuffed ally is inside radius" (l.412, l.423).
    if (tick < (k.cds[0] ?? 0) || rallyTargets(state, ctx, e).length === 0 || !underCap(state, e) || !host.mayStart(e)) return 'free';
    e.vel = { x: 0, y: 0 };
    enter(state, ctx, e, 'tell', num(heading, 'tell_s'));
    // "No danger mark" (l.413): the broken outline of the aura at the bearer's feet, which hurts nothing.
    k.hz = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: heading.split(',')[0]!.trim(), class: NEUTRAL_CLASS, phase: 'tell',
      shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: num(heading, 'range_L') }, liveAt: k.until, endAt: k.until, once: true, raw: 0,
      own: { hand: OUTLINE, effect: 'none' },
    }).id;
    return 'busy';
  },

  /** "A Banner death snaps every link before its fall" (l.416); "killing the Banner removes the remaining links and cancels its refresh" (l.427). */
  died(_state: State, _ctx: Ctx, e: Enemy, host: Host): void {
    // The marks of its links on the bodies fall in `leave`, which every death comes to.
    host.unlink(e);
  },

  hold(): void {
    // One hazard, the module's to shift (ai.hz). A link runs by the clock of the field, held or not.
  },

  /** The Banner leaves: its outline and its links' marks go with it (the module ends the links of a body it removes). */
  leave(state: State, _ctx: Ctx, e: Enemy): void {
    spendOwn(state, e);
    snap(state, e);
  },
};
