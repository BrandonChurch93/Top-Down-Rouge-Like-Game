// Shatter Shards, the land rule of LA5 (ENEMIES-behaviours.md l.570 to l.579; the table of l.512; the cap of
// l.530; the shared placement of l.519; the caps of l.523). Three thin lines from the point where a carrier's
// attack ended, then three small disks thrown along them: one Graze for the cast.
// The frame is the enemies' builder's (landrule.ts: the cap, the site, the land's place, the way out, the
// rest of the site; frame.ts: LandRule and the calls). This file holds the rule alone: who carries it, the
// three rays, their flight.
import { firstHit, solidsOf, stopsShot } from '../contract/index';
import type { AnyShape, Ctx, DataId, Enemy, Hazard, Solid, State, Vec } from '../contract/index';
import { cos, hypot, sin } from '../../core/math';
import { enemyCardNumber } from '../../data/index';
import { measure, radians } from './bodies';
import type { Host, LandRule, RuleEnd } from './frame';
import { carries, inView, layRule } from './landrule';
import { cardOf, classOf } from './reads';
import { giantName, isGiant } from './ruleland';

const SHARDS = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';
/** The rule's name, as its hazards carry it in `attack` and in `own.rule`. */
export const SHARD_RULE = SHARDS.split(',')[0]!.trim();
/** The word a shard's ray carries in Hazard.own.hand. */
export const RAY = 'shards.ray';
/** The bodies that carry Shatter Shards (l.512, the land rule table; l.572). */
export const SHARD_CARRIERS: readonly string[] = ['Snow Stalker', 'Rime Javelineer', 'Shatter Wisp'];
/**
 * The three rays by the side they lean to, as a share of the card's angle: the parent bearing, then "35
 * degrees to either side" (l.573). The centre is first: it is the cast's first hazard where the three are of
 * one length.
 */
const SIDES: readonly number[] = [0, -1, 1];

/**
 * THE GIANT OF LA5 that carries the rule (R89; game-plan/ENEMIES-bosses.md l.612, LR74: "a giant ... is a
 * regular made large, so in lands 2 to 8 it also carries its land's rule wherever its regular carries it ...
 * These giants carry it: ... Giant Snow Stalker (Shatter Shards) ... The others carry none. Its size, caps and
 * timing are as the behaviours file's shared giant cards set them; no card rescales them."; boss-cards/
 * LA5-frostpeak-pass.md, Giant Snow Stalker: "carries Shatter Shards under LR74, using the sizes, caps and
 * timing in `game-plan/ENEMIES-behaviours.md`"; Giant Frost Draugr and Giant Glacial Ram: "no Shatter
 * Shards"). It carries it as the body of a fight: the boss says the end of its inherited Giant Cut-in once
 * through the contract's seam (EnemiesModule.landRuleEnded), the module's door hands it on to `ended` below,
 * and the cast is the regular's own: the same three rays, the same cap, site, place and way out.
 * What the rule reads of a giant: its name by the catalogue (ruleland.ts, giantName) and nothing of its bag.
 * The Pounce Chain (card G2) is no inherited move and the boss says no end for it: it casts none.
 */
export const SHARD_GIANTS: readonly string[] = ['Giant Snow Stalker'];

/**
 * The carriers whose attack is their own death (l.572, "Shatter Wisp's actual Lit Fuse centre"; l.287, the
 * Sapper dies of its live blast): their three are laid with no living source and stand their whole tell.
 */
const OWN_DEATH: readonly string[] = ['Shatter Wisp'];

/**
 * True for a body that carries the rule: one of the three, as a regular or an elite (l.517; l.579); of the
 * boss's bodies, the giant that carries it (SHARD_GIANTS), by the name the catalogue shows for its id.
 */
export const carriesShards = (ctx: Ctx, e: Enemy): boolean =>
  isGiant(e) ? SHARD_GIANTS.includes(giantName(ctx, e)) : carries(ctx, e, SHARD_CARRIERS);

/** The nth measure of a unit in a field of the card. */
function read(field: string, unit: string, n: number): number {
  const v = measure(cardOf(SHARDS), field, unit, n);
  if (v === null) throw new Error(`The card "${SHARDS}" holds no ${unit} measure ${n} in its field ${field}`);
  return v;
}

/**
 * The card's measures: the tell in seconds and the angle of a side ray in radians (l.573); the disk's radius,
 * the reach in L and the time of the flight in seconds (l.575: "three 0.18 L disks straight along their own
 * lines, up to 2.30 L over 0.50 s").
 */
export function shardMeasures(): { tell: number; side: number; radius: number; reach: number; flight: number } {
  return {
    tell: enemyCardNumber(SHARDS, 'Tell', 'time_s'),
    side: radians(read('Tell', 'degree', 0)),
    radius: read('Strike', 'L', 0) / 2,
    reach: enemyCardNumber(SHARDS, 'Strike', 'to_L'),
    flight: enemyCardNumber(SHARDS, 'Strike', 'over_s'),
  };
}

/**
 * What ends a shard (l.575, "clipped individually by solid terrain"; ENEMIES-elites.md l.20, "danger marks
 * and projectiles clip strictly at solid boundary walls (plus LA4 Sand Ridges for floor-level shots), never at
 * field pillars"; BALANCE-feel.md l.326, the props "never block shots, danger marks"): the solids the
 * contract says end an enemy's shot (src/sim/contract/solids.ts, stopsShot: the one table's row of the
 * solid's class, a wall and a gate of the perimeter, or a barrier that says it stops shots). No class is
 * asked by hand here (O1087: a gate let a shard through).
 */
function stoppers(state: State): Solid[] {
  return solidsOf(state).filter(stopsShot);
}

/**
 * How far a ray of `reach` L from `at` along the unit `dir` is open.
 * PICK (l.575 names the clip and no test of it; the elites' rule of the same clip, elites/play.ts `openTo`):
 * a ray ends where its centre line first meets what stops it, so a ray beside a wall is not cut by its own
 * width. To undo: hand the disk's radius to firstHit.
 */
function openTo(solids: readonly Solid[], at: Vec, dir: Vec, reach: number): number {
  if (solids.length === 0) return reach;
  const hit = firstHit(solids, at.x, at.y, at.x + dir.x * reach, at.y + dir.y * reach);
  return hit ? reach * hit.t : reach;
}

/** A number with no minus zero (the engine-math ruling: the sign of a zero is never read, so none is kept). */
const plain = (v: number): number => v + 0;

/** The stretch from `a` L to `b` L of the line from `at` along the unit `dir`, as the capsule a hazard carries. */
function stretch(at: Vec, dir: Vec, a: number, b: number, r: number): AnyShape {
  return { kind: 'capsule', x0: plain(at.x + dir.x * a), y0: plain(at.y + dir.y * a), x1: plain(at.x + dir.x * b), y1: plain(at.y + dir.y * b), r };
}

/**
 * The cast (l.572 to l.577): from the fixed point, three rays in their tell, "facing parent bearing and 35
 * degrees to either side"; at the tell's end each throws its disk along its own line.
 *  - "off-screen terminals make no shards": the point with the disk's radius, by the frame's inView.
 *  - "clipped individually by solid terrain": each ray is cut where it first meets a wall (stoppers, openTo).
 *    PICK (l.519, "Never slide a locked mark"; l.575, "A shard can only hurt while travelling within its
 *    warned line"): the cut is read once, at the lock; what is raised after it cuts nothing. To undo: read
 *    openTo again in `tick`.
 *    PICK (l.572, "If all indicated ray paths do not fit safely, use the plain endpoint effect"): a ray cut to
 *    no length is not laid and the others are; with none left, or when the frame refuses the cast (the cap,
 *    the site, the land's place, the way out: of all the rays laid, as one), the plain endpoint. To undo: the
 *    filter below.
 *  - one instance, one place, one Graze (l.523, "A cast with multiple rays ... counts as one instance";
 *    l.575, "Graze once for the group, not once per shard"): the frame counts the first ray alone; the three
 *    share one group. The first is the longest (the centre where they are equal), so that the place it holds
 *    is held "to the last possible harmful hit" (l.519).
 *  - "the extra projectiles survive its death once released" (l.576); l.517, "not merely because their source
 *    gets hit"; l.37, "Cancel an unlaunched strike when the enemy dies ...; once released, projectiles
 *    already seen by the rider persist through shooter death". RULED (the lead, Dec 10, 2026, 1:16 PM MT, on
 *    a Giant Snow Stalker killed inside the tell whose three went live after his death): "a carrier that
 *    lives when its shards are laid (Snow Stalker, Rime Javelineer, the giant) and dies inside their tell
 *    loses them and the marks fade as spent; the Shatter Wisps stand (its fuse is its own death; a Dead Fuse
 *    makes none); shards already released fly on". So a ray says that it outlives its body (`own.stays`)
 *    from its first tick where the body's attack was its own death (OWN_DEATH), and from the tick of its
 *    release otherwise (`tick` below); until then it goes with a body that leaves, as any hazard of that
 *    body does (hand.ts, spendOwn; index.ts, spendHazards and, for a body of another module, the clean-up).
 *    PICK (the ruling says "dies"; l.37 says "when the enemy dies"; the module has one way out for a body,
 *    `leave`, "whatever the way"): a living carrier taken off the field with no death (the far removal, a
 *    withdrawal) loses its unreleased three as one killed does. To undo: lay `stays: true` for it again and
 *    spend the three in LandRule.died.
 *  - "No residue damage"; the dust of the recovery (l.577) is the picture's alone.
 *  - the beats (row O3538; game-plan/SOUND.md l.1615, cue A060, "Shatter Shards: shard lines start (0.75 s
 *    warning)"; l.573, "Sound: pause then a distinct brittle crackle"; SOUND.md l.481, cue E094, "Shatter
 *    Shards: three shards fly"): the tell is sent here, on the tick the three are laid, with the tick of the
 *    release; the strike in `tick` below, on the tick of the release, under the body's data id, which a ray
 *    keeps (`own.body`) because the body may be gone by then (the Wisp is; l.576). Both carry the rule's
 *    name, which is the name the rays hold in `attack`, and the rays' class (they hurt).
 *    PICK (the contract's attackBeat, src/sim/contract/events.ts: "one beat of an attack, one event a
 *    hazard"; "`pos` at 'strike' is where the strike lands"; the plan names one sound for the three, l.481,
 *    and is silent on which hazard and which place a cast of three is): one tell and one strike a cast, not
 *    one a ray; `hazard` is the group's id (the first ray's), as one instance and one Graze are the group's
 *    (l.523, l.575); `pos` of both is the fixed point the three are thrown from. To undo: send the two in a
 *    loop over the rays with each ray's id and its line's end.
 */
function cast(state: State, ctx: Ctx, host: Host, e: Enemy, at: Vec, bearing: Vec): Hazard[] | null {
  const m = shardMeasures();
  if (!inView(state, at, m.radius)) return null;
  const far = hypot(bearing.x, bearing.y);
  if (!(far > 0)) return null;
  const tick = state.clock.tick;
  const liveAt = tick + ctx.ticks(m.tell);
  const steps = ctx.ticks(m.flight);
  const step = m.reach / steps;
  const cls = classOf(SHARDS);
  const solids = stoppers(state);
  // Whether the three outlive their body from the lay (the ruling above): a giant lives, as its regular does.
  const stays = !isGiant(e) && carries(ctx, e, OWN_DEATH);
  const rays = SIDES.map((side) => {
    const turn = side * m.side;
    const dir = { x: plain((bearing.x * cos(turn) - bearing.y * sin(turn)) / far), y: plain((bearing.x * sin(turn) + bearing.y * cos(turn)) / far) };
    return { dir, len: openTo(solids, at, dir, m.reach) };
  }).filter((ray) => ray.len > 0);
  // The longest first; the sort keeps the order of equals (the centre, then the sides).
  rays.sort((a, b) => b.len - a.len);
  if (rays.length === 0) return null;
  const inits = rays.map(({ dir, len }): Omit<Hazard, 'id'> => {
    // The disk's last step ends at the ray's end: as many steps as reach it, the whole flight for a whole ray.
    const flown = len < m.reach ? Math.min(steps, Math.ceil(len / step)) : steps;
    const line = stretch(at, dir, 0, len, m.radius);
    return {
      ownerId: e.id, owner: 'enemies', attack: SHARD_RULE, class: cls, phase: 'tell',
      shape: line, liveAt, endAt: liveAt + flown, once: true, raw: host.raw(cls), card: SHARDS, tellAt: tick,
      mark: { kind: 'boltLine', shape: { ...line }, from: tick },
      own: { hand: RAY, rule: SHARD_RULE, stays, body: e.body, ox: plain(at.x), oy: plain(at.y), ux: dir.x, uy: dir.y, step, len, r: m.radius },
    };
  });
  const laid = layRule(state, ctx, host, e, 'LandRule.ShatterShardsCap', inits);
  if (!laid || laid.length === 0) return null;
  const group = laid[0]!.id;
  for (const h of laid) h.group = group;
  ctx.emit({ type: 'attackBeat', id: e.id, hazard: group, body: e.body, attack: SHARD_RULE, class: cls, beat: 'tell', pos: { x: plain(at.x), y: plain(at.y) }, liveAt });
  return laid;
}

export const shards: LandRule = {
  rule: SHARD_RULE,

  /**
   * A carrier's attack ended (l.572): the cast from its endpoint, along the parent's bearing. The module
   * tells an end once for a completed attack (the last movement of a pair, the centre shot of a fan, a live
   * blast) and none for a Dead Fuse, a shot whose shooter fell or a body gone in its strike.
   * PICK (l.572, "At Snow Stalker's final Cut-in stop"; "cancelled moves ... make no shards"): a rush that a
   * solid or a root stopped short (`end.blocked`) came to its stop and was not cancelled: it casts from the
   * stopped feet, and a ray into the wall it stopped at is cut as any other. To undo: return on end.blocked.
   */
  ended(state: State, ctx: Ctx, host: Host, e: Enemy, end: RuleEnd): void {
    if (carriesShards(ctx, e)) cast(state, ctx, host, e, end.at, end.dir);
  },

  /**
   * The disks in flight: each a capsule from where it was to where it is (the swept test), from the tick the
   * tell ends; its first step is flown on that tick, so that its last ends at the ray's end (as a bolt's,
   * skirmisher.ts). Where a disk is follows from the clock alone: nothing is kept from tick to tick. Before
   * its release a ray is its whole line, which is its warning and what the way out was asked of.
   * From the tick of its release a ray outlives its body ("once released", l.576; `own.stays`).
   * On the tick of the release the cast's one strike is sent (row O3538; cue E094; the PICK at `cast`): once
   * for a group, by the first of its rays that flies, so that a cast whose rays were spent in their tell
   * sends none.
   */
  tick(state: State, ctx: Ctx): void {
    const tick = state.clock.tick;
    const thrown = new Set<number>();
    for (const h of state.hazards) {
      if (h.own['hand'] !== RAY || h.phase === 'spent' || tick < h.liveAt || tick >= h.endAt) continue;
      const group = h.group ?? h.id;
      if (tick === h.liveAt && !thrown.has(group)) {
        thrown.add(group);
        ctx.emit({ type: 'attackBeat', id: h.ownerId, hazard: group, body: h.own['body'] as DataId, attack: SHARD_RULE, class: h.class, beat: 'strike', pos: { x: h.own['ox'] as number, y: h.own['oy'] as number } });
      }
      h.own['stays'] = true;
      const step = h.own['step'] as number;
      const len = h.own['len'] as number;
      const flown = tick - h.liveAt;
      const from = Math.min(flown * step, len);
      const to = Math.min((flown + 1) * step, len);
      const at = { x: h.own['ox'] as number, y: h.own['oy'] as number };
      const dir = { x: h.own['ux'] as number, y: h.own['uy'] as number };
      h.shape = stretch(at, dir, from, to, h.own['r'] as number);
      h.prev = { x: plain(at.x + dir.x * from), y: plain(at.y + dir.y * from) };
    }
  },
};
