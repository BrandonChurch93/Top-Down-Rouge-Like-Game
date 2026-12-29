// The machine that plays a named elite's cards (./cards.ts) on the enemies' frame (../frame.ts): the second
// hand of the enemies' module. The module keeps the body (its place and motion between attacks, the push, the
// guard, the freeze, the leaving) and calls this hand once a tick for a body it plays; the hand chooses a card
// by its "When", runs its acts (tell, strike, pause), lays its marks as hazards and moves the shapes that move.
// Between cards the body is the module's, but where the hand keeps its distance to the rider (keepBand below).
//
// Its own state is one bag under `enemy.ai.elite` (PICK, agreed with the module's owner on Dec 3, 2026: the
// module's keys of ../frame.ts CardKeys are written beside it, so its guard, push share and crowd read the body
// as any other). The bag is plain JSON: a save carries it.
import { cos, hypot, sin } from '../../../core/math';
import { catalogue, rosterChild } from '../../../data/index';
import { addHazard, clipsMark, enemyById, firstHit, hudOverGround, markFamilyOf, seenSpent, sharedStatus, solidGap, solidsOf, stopsShot, wholeOf } from '../../contract/index';
import type { AnyShape, Ctx, DataId, Enemy, EnemyHit, Hazard, JsonObject, NeutralMarkKind, Shape, Solid, SolidShape, State, Vec } from '../../contract/index';
import type { CardKeys, Gait, GuardPose, Hand, HandSays, Host, Laid as Asked } from '../frame';
import { bearing, dist, faceRider, hasRoom, inLesson, keysOf, linked, shapeTouches } from '../hand';
import { restSite, ruleCap, ruleInPlay } from '../landrule';
import { births, cardsOfElite, flight, lane, rect } from './cards';
import type { Act, Card, Clear, Lock, Look, Mark, Motion, Patch, Pool, Prop, Ridge, Spill, Whom } from './cards';
import { eliteBand, eliteBandOnCooldown, eliteGait, eliteHas, eliteNumber, rosterGait } from './reads';
import type { EliteBand } from './reads';

/** A hazard of this hand that still runs: its id, its group, its cast and the tick it ends. */
interface Rec { id: number; g: number; cast: number; end: number }
/** A mark that is laid later: the tick, and where it stands in the cards. */
interface Later { at: number; card: number; act: number; mark: number; cast: number; lock: Lock }

/** The hand's bag of one body. */
export interface EliteBag {
  /** The tick each card is free again. */
  cds: number[];
  /** The card under way, or -1. */
  card: number;
  act: number;
  st: 'idle' | 'tell' | 'strike' | 'pivot' | 'chain' | 'recover';
  until: number;
  /** The first tick of the strike under way. */
  start: number;
  lock: Lock | null;
  /** The card a chain began with, or -1: its cooldown starts with the last card's (l.372). */
  first: number;
  cast: number;
  /** A solid cut the rush or stopped the fissure short of its ridge tip. */
  halt: number;
  hz: Rec[];
  /** The groups that landed, as 'cast:group'. */
  landed: string[];
  later: Later[];
  /** The sites of the summon under way. */
  spots: Vec[];
  /** The ids of the children this body raised. */
  adds: number[];
  /** The guard's pose this tick; the module reads it in enemies.damage. */
  guard: GuardPose;
  /**
   * What was left of each cooldown when the body left (ENEMIES-bosses.md l.71); `NEVER_MADE` for a card that
   * another waits on (`Card.after`) and that it had not made (`made`), so that such a card made and cooled,
   * with nought left, is told from it when the body is back.
   */
  left: number[];
  /**
   * The bodies the last rally linked, the tick it first laid their links to, and the tick of its one refresh
   * (-1: none waits). No link reads `rallyUntil` since the refresh lays each link to its own end (`refresh`):
   * it is the record of the end as it was first laid, and the end of a zone that stays, from which the card's
   * cooldown counts (`playOn`, the recovery's end).
   */
  rallied: number[];
  rallyUntil: number;
  refreshAt: number;
  /** The zone a rally planted (Solar Standard, l.275): its place, its reach, its end, its count; null when none stands. */
  zone: Zone | null;
  /** Between cards: he is backing off from the rider (keepBand), until he is clear again. */
  back: boolean;
  /** The footprints of what this body left on the ground (a pool), each until the tick its site has rested. */
  sites?: Site[];
  /** The body holds a place of the land's shared count (`takePlace`, `givePlace`). */
  place: boolean;
  /** The cards this body has begun at least once (`unshown`). */
  shown?: number[];
  /** The thing the card under way planted (./cards.ts `Prop`): the part's id and what is left of its health. */
  part?: { id: number; hp: number } | null;
}

/** `of`: the hazard whose site it is, when the site's rest may end with that hazard (a ridge that crumbles). */
interface Site { x: number; y: number; r: number; until: number; of?: number }

/**
 * `tether`: how far from the zone's place its caster may stand while it lasts, in L; null when the card names none.
 * `card`: the card of the body that planted it, by its place among the body's cards. `hz`: the hazard that is
 * the zone on the ground (`groundZone`), -1 while the ring of its tell still stands.
 */
interface Zone { x: number; y: number; r: number; until: number; targets: number; speedOnly: boolean; tether: number | null; gaits: string[] | null; ownLand: boolean; names: string[] | null; card: number; hz: number }

const names = new Map<DataId, { name: string; land: string } | null>();
/** The shown name and the land of a body of the catalogue. */
function bodyOf(id: DataId): { name: string; land: string } | null {
  let found = names.get(id);
  if (found !== undefined) return found;
  found = null;
  for (const group of Object.values(catalogue)) {
    const item = group.items[id];
    const name = item?.['Shown name']?.raw;
    const land = item?.['Land']?.raw;
    if (name && land) found = { name, land };
  }
  names.set(id, found);
  return found;
}

/** The id of a body by its shown name in a land. */
function idOf(name: string, land: string): DataId {
  for (const group of Object.values(catalogue)) {
    for (const [id, item] of Object.entries(group.items)) {
      if (item['Shown name']?.raw === name && item['Land']?.raw === land) return id;
    }
  }
  throw new Error(`The catalogue holds no body "${name}" in ${land}`);
}

/**
 * "Starting on Level 6 of each land, named elites appear in veteran trim" (ENEMIES-elites.md l.24): the level's
 * number within its land against the data's `elite_veteran_from_level`.
 */
export function veteranAt(state: State, ctx: Ctx): boolean {
  return state.meta.level.level >= ctx.data.number('elite_veteran_from_level');
}

function cardsFor(state: State, ctx: Ctx, e: Enemy): Card[] {
  const body = bodyOf(e.body);
  return body ? cardsOfElite((s) => ctx.ticks(s), ctx.data.stepHz, body.name, veteranAt(state, ctx)) : [];
}

/** The elites this hand holds: the names after the comma of its 32 headings. Read with any step rate. */
const held = new Map<DataId, boolean>();

export function bagOf(e: Enemy, cards: number): EliteBag {
  let bag = e.ai['elite'] as unknown as EliteBag | undefined;
  if (!bag) {
    bag = {
      cds: Array.from({ length: cards }, () => 0), card: -1, act: 0, st: 'idle', until: 0, start: 0, lock: null, first: -1,
      cast: 0, halt: 0, hz: [], landed: [], later: [], spots: [], adds: [], guard: 'up', left: [],
      rallied: [], rallyUntil: 0, refreshAt: -1, zone: null, back: false, place: false,
    };
    e.ai['elite'] = bag as unknown as JsonObject;
  }
  return bag;
}

function keys(e: Enemy): CardKeys {
  return e.ai as unknown as CardKeys;
}

function lockOn(state: State, e: Enemy): Lock {
  const r = state.rider;
  const k = keys(e);
  const dx = r.pos.x - e.pos.x;
  const dy = r.pos.y - e.pos.y;
  const d = hypot(dx, dy);
  // "If rider speed is zero, falls back to the rider's last facing bearing" (ENEMIES-elites.md l.218): the
  // plan's facing is "the last direction ridden; he keeps it while standing still" (GAME-PLAN-systems.md
  // l.92), which the state tells as `rider.dir`, of length 1 (addendum 036, rules 1 and 6). `rider.facing` is
  // the side his picture shows and is not read. The side the option tells (`rider.faceTold`) is not read
  // either: it "sets the facing for forward weapons only" (l.93; the lead's yes of Dec 5, 2026, 11:20 PM MT:
  // "rider.dir alone, the way he last rode, and not the told side").
  const speed = hypot(r.vel.x, r.vel.y);
  return {
    ox: e.pos.x, oy: e.pos.y,
    ux: d > 0 ? dx / d : k.fx, uy: d > 0 ? dy / d : k.fy,
    ax: r.pos.x, ay: r.pos.y,
    vx: speed > 0 ? r.vel.x / speed : r.dir.x, vy: speed > 0 ? r.vel.y / speed : r.dir.y,
  };
}

/** The roles no rally links (ENEMIES-elites.md l.42 "Banners, Sappers, Plunderers, Fliers"): the plan's role words. */
const NO_RALLY: readonly string[] = ['War Banner', 'Sapper', 'Plunderer', 'Flier'];
/** "Burrowers underground" (l.42): the role, and the pose the module writes on a body under the ground (CONTRACT 3, E3). */
const BURROWER = 'Burrower';
const under = (o: Enemy): boolean => o.role === BURROWER && o.pose === 'under';

/** The word of a body's gait: the roster's (./reads.ts, rosterGait), kept once read. */
const gaits = new Map<DataId, string | null>();
function gaitOf(id: DataId): string | null {
  let found = gaits.get(id);
  if (found !== undefined) return found;
  const body = bodyOf(id);
  found = body ? rosterGait(body.land, body.name) : null;
  gaits.set(id, found);
  return found;
}

/**
 * True when a body is one a rally's line lists by name (ENEMIES-elites.md l.119, "(Briar Thrall, Dire Wolf,
 * Briarling)"): it bears the name itself, or it is the child its body's roster lines name by it
 * ("spills 3 small Briarling children", "splits into 3 Briarling children on death", ENEMIES-rosters.md l.198):
 * the data names that child on the body (src/data, `rosterChild(body)`, the view `rosterChildren`).
 * The child is the frame's Small Child (ENEMIES-behaviours.md l.343; ../frame.ts `Host.small`: "a body
 * `spawnChild` made with `small`, and no other"): the module puts a Splitter's child down with its parent's
 * body, and says here that it is one. Such a body bears its child's name and not its body's. A host with no
 * `small` (a bed of one hand) has no Small Child.
 */
export function named(o: Enemy, names: readonly string[], host: Pick<Host, 'small'>): boolean {
  const body = bodyOf(o.body);
  if (!body) return false;
  const child = host.small?.(o) === true;
  if (!child) return names.includes(body.name);
  const born = rosterChild(body.name);
  return born !== null && names.includes(born.child);
}

/**
 * The bodies a rally of `who` may link inside `r` L of a place: the nearest first, ties by arrival (the rules
 * are at `regulars` below). `land` is the caster's own.
 * "children" (l.42; ENEMIES-behaviours.md l.414, "pets or children"): a body that came of another
 * (`Enemy.parent`, CONTRACT 3, E2: a summon, a Splitter's child) is linked by no rally but one whose line names
 * it, as the module's own Rally leaves it out (../banner.ts).
 * PICK (l.119 names the Briar Thrall, and a Briar Thrall a Summoner called up looks as any other): the Snarl
 * links a body its brackets name whether it came of another or not. To undo: `o.parent === undefined` for
 * every body here but the child `named` finds.
 */
function eligibleNear(state: State, host: Host, at: Vec, r: number, who: Whom, land: string | null): Enemy[] {
  return state.enemies
    .filter((o) => o.owner === 'enemies' && o.form === 'regular' && !o.gone && !NO_RALLY.includes(o.role) && !under(o) && !linked(state, o)
      && (who.gaits === null || who.gaits.includes(gaitOf(o.body) ?? '')) && (!who.ownLand || (land !== null && bodyOf(o.body)?.land === land))
      && (who.names === null ? o.parent === undefined : named(o, who.names, host))
      && hypot(o.pos.x - at.x, o.pos.y - at.y) <= r)
    .sort((a, b) => hypot(a.pos.x - at.x, a.pos.y - at.y) - hypot(b.pos.x - at.x, b.pos.y - at.y) || a.spawnTick - b.spawnTick || a.id - b.id);
}

function lookAt(state: State, host: Host, e: Enemy, bag: EliteBag, fresh: number): Look {
  const tick = state.clock.tick;
  const d = hypot(state.rider.pos.x - e.pos.x, state.rider.pos.y - e.pos.y);
  return {
    state, e, d, fresh,
    cool: (card) => tick < (bag.cds[card] ?? 0),
    // The When of the five rallies: l.42 "eligible unlinked walking regular", l.119 "eligible walking or running
    // Weald regular", l.206 "unlinked mire regular", l.272 "eligible unlinked walking desert regular", l.551
    // "eligible unlinked walking LA8 statue regular"; the pick of l.42: "nearest walking regulars (ties by
    // arrival; excludes bosses, lords, elites, Banners, Sappers, Plunderers, Fliers, Burrowers underground,
    // children)". "Unlinked" is the module's read (`linked` of ../hand, D's ruling of Dec 3, 2026).
    // PICK (ENEMIES-behaviours.md l.414 "One link per ally, no stacking or re-roll during its life"; l.119 and
    // l.122 of Pack Snarl do not say "unlinked"): a linked body is not a target of any of the five rallies.
    // The gait and the land each line names are the card's `who` (./cards.ts, Whom), read of the roster: the
    // body's gait word by its land and name, and its land of the catalogue (the manager's BUILD-24, point 2);
    // the names a line lists in brackets are the card's list and no other body is linked (BUILD-31, item 7a).
    // A Flier is left out wherever it is; a Burrower while it is under the ground (`Enemy.pose` 'under').
    // "children" (l.42): a body that came of another is left out of every rally but the one whose line names
    // it (`eligibleNear` above: the Snarl's Briarling).
    regulars: (r, who) => eligibleNear(state, host, e.pos, r, who, bodyOf(e.body)?.land ?? null),
    adds: bag.adds.length,
    // The frame's word of the births (../frame.ts, Host.births): the child by its shown name in the body's land.
    bear: (child, sites) => {
      const body = bodyOf(e.body);
      return host.births && body ? host.births(e, idOf(child, body.land), sites) : [...sites];
    },
    lock: () => lockOn(state, e),
  };
}

function hazardOf(state: State, id: number): Hazard | undefined {
  return state.hazards.find((h) => h.id === id);
}

/** The count of the shots that fly as one group with a mark of an act: 0 for a mark of no group or no shot. */
function flockOf(marks: Mark[], at: number): number {
  const m = marks[at]!;
  return m.form === 'shot' && m.group > 0 ? marks.filter((o) => o.form === 'shot' && o.group === m.group).length : 0;
}

/** True for a shot that is loosed: it flies on whatever holds its caster (ENEMIES-elites.md l.20). */
function loosed(h: Hazard): boolean {
  return h.own['elite'] === true && h.own['form'] === 'shot' && h.phase === 'live';
}

/**
 * "Wait for both bolts to leave play before next cast" (ENEMIES-elites.md l.144), "Next cast waits until both
 * split rays finish" (l.287), "Wait until all shards leave play before next cast" (l.342): no card begins while
 * a thing its last cast laid is in play.
 * PICK (the three lines say "next cast" on the card's own Recovery): the next cast of that card; the body's
 * other card is not held by it. What a card left on the ground to stay (a pool) is the land's and holds none.
 */
function inPlay(state: State, e: Enemy, bag: EliteBag, at: number, card: Card): boolean {
  if (bag.later.some((l) => l.card === at)) return true;
  return state.hazards.some((h) => h.owner === 'enemies' && h.ownerId === e.id && h.own['elite'] === true && h.own['stays'] !== true && h.attack === card.name && h.phase !== 'spent');
}

/** The key under which a shot that a wall stopped is kept beside the groups that landed (`EliteBag.landed`). */
/**
 * The middle of a shape: where its beat is heard.
 * PICK (the contract: "`pos` at 'strike' is where the strike lands, not where the body stands", events.ts,
 * attackBeat; no card names a point of its mark): the middle of the mark as it lies on that tick, for a lane
 * its half way, for a cone the point of its axis half way between its two reaches. To undo: this function.
 */
function placeOf(of: Hazard['shape']): Vec {
  // A holed shape's place is its whole shape's: the hole moves no middle (the contract's wholeOf; the flip of
  // Hazard.shape to HazardShape, its mail of Dec 4, 2026, 1:55 AM MT: this reader fills).
  // Held with a shape that has a hole by tests/sim/enemies/elites/hole-readers.test.ts (the keeper's row O2022).
  const s = wholeOf(of);
  // A box's middle is its own (x, y), as a circle's: the last line (BUILD-36).
  if (s.kind === 'capsule') return { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 };
  if (s.kind === 'sector') {
    const r = (s.rInner + s.rOuter) / 2;
    return { x: s.x + cos(s.dir) * r, y: s.y + sin(s.dir) * r };
  }
  return { x: s.x, y: s.y };
}

/**
 * CONTRACT 3, V1 (events.ts, attackBeat; SOUND.md, the cues L008 to L071 of src/data/sound-triggers.json, each
 * keyed by the body, the card's name and the beat): the beats of this hand's cards, one event a hazard. The
 * module sends none for a body this hand plays (its owner's word of Dec 3, 2026, 5:01 AM MT).
 * 'tell' on the tick a hazard is laid, with the tick it goes live; 'strike' on the tick it goes live or the
 * shot leaves; 'recovery' when the recovery starts. A mark that hurts nothing carries the class 'none' and
 * sends no strike of its own; an act none of whose marks hurts (a call, a rally) sends its tell and its
 * strike once with the hazard -1, from where the body stands.
 */
function told(ctx: Ctx, e: Enemy, h: Hazard): void {
  ctx.emit({ type: 'attackBeat', id: e.id, hazard: h.id, body: e.body, attack: h.attack, class: h.own['harm'] === true ? h.class : 'none', beat: 'tell', pos: placeOf(h.shape), liveAt: h.liveAt });
}

function struck(ctx: Ctx, h: Hazard): void {
  h.own['beat'] = true;
  ctx.emit({ type: 'attackBeat', id: h.ownerId, hazard: h.id, body: h.own['body'] as DataId, attack: h.attack, class: h.class, beat: 'strike', pos: placeOf(h.shape) });
}

/** A hazard of this hand that hurts, is live and has sent no strike yet. */
function strikes(h: Hazard): boolean {
  return h.own['elite'] === true && h.own['harm'] === true && h.own['beat'] !== true && h.phase === 'live';
}

function bare(ctx: Ctx, e: Enemy, attack: string, beat: 'tell' | 'strike' | 'recovery', liveAt?: number): void {
  ctx.emit({ type: 'attackBeat', id: e.id, hazard: -1, body: e.body, attack, class: 'none', beat, pos: { x: e.pos.x, y: e.pos.y }, ...(liveAt === undefined ? {} : { liveAt }) });
}

/**
 * "Rally, strike: the boon takes hold on the pack" (SOUND.md l.473; its list at l.1905 names the four rally
 * cards of the named elites): the cue E086 of src/data/sound-triggers.json is keyed by the body, this name
 * and the beat 'strike'. Sent beside the card's own strike on the tick its links take hold on a body.
 */
const RALLY = 'Rally';

/**
 * The land's rule a ridge is (ENEMIES-behaviours.md l.558, "#### Sand Ridges, ..."; SOUND.md l.1613, "Sand
 * Ridges: a ridge starts"): the cue A058 of src/data/sound-triggers.json is keyed by any body, this name and
 * the beat 'tell'. The ridge's beats go under this name, not the card's, whose tell and strike are its own
 * lane's ("soft dry rattle, distinct from the parent attack", l.561).
 * PICK (the contract: `attack` is "the name Hazard.attack holds", events.ts; the bracket's hazard holds the
 * card's name, "for the mark and the results", types.ts l.723): the beat carries the rule's name and the hazard
 * keeps the card's. To undo: the two `attack` words in seedRidge and packRidges.
 * PICK (the same reason: "Troll Bile Pools (separately named from regular ... `Lingering Bile` per LR52)",
 * ENEMIES-elites.md l.177; SOUND.md names no cue of the Troll's pool): a pool sends no beat; under the
 * card's name it would sound the card's tell and strike a second time. To undo: `told` in seedPools.
 */
const RIDGES = 'Sand Ridges';

/**
 * What ends a danger mark and a shot of the elites (l.20): "danger marks and projectiles clip strictly at
 * solid boundary walls (plus LA4 Sand Ridges for floor-level shots), never at field pillars". Which solids
 * those are is the contract's one table, asked by its words and by no class named here (the walls' seam,
 * ../../contract/solids.ts SOLID_STOPS): `stopsShot` for a shot (a map's wall, a gate as the wall, and a
 * barrier that says it stops shots: the Sand Ridge, S1) and `clipsMark` for a mark (a map's wall and a gate
 * as the wall; no barrier). The gate (BALANCE-feel.md l.307, "barred perimeter gates ... solid to the knight
 * and ordinary enemies", in the line of the boundary's walls; the plan names no shot that passes one) reads
 * the wall's row by the lead's PICK in that table.
 */
function wallsOf(state: State, shots: boolean): Solid[] {
  return solidsOf(state).filter((s) => (shots ? stopsShot(s) : clipsMark(s)));
}

/**
 * How far a line of `len` L from (x, y) along (ux, uy) is open before the first of `solids`: how far a disk
 * of radius `r` goes along it before it first meets one.
 * PICK (l.20 names the clip and no test of it): a lane ends where its centre line first meets the wall (`r`
 * 0), so a lane that runs beside a wall is not cut by its own width. To undo: hand the half width to firstHit.
 * A shot is not under this pick: it "ends where its disk first meets a wall" (the manager's BUILD-28, 2e), so
 * its own radius is handed in.
 */
function openTo(solids: readonly Solid[], x: number, y: number, ux: number, uy: number, len: number, r = 0): number {
  if (solids.length === 0 || !(len > 0)) return len;
  const hit = firstHit(solids, x, y, x + ux * len, y + uy * len, r);
  return hit ? len * hit.t : len;
}

/**
 * How far a shot's middle may go: to the wall its line was warned to, or to one that rose since ("an already
 * warned Bolt ... can only become shorter, never change direction", ENEMIES-behaviours.md l.564). "A shot ends
 * where its disk first meets a wall" (the manager's BUILD-28, 2e).
 */
function shotOpen(state: State, m: Extract<Motion, { k: 'sweep' }>): number {
  return Math.min(m.open ?? m.len, openTo(wallsOf(state, true), m.x, m.y, m.ux, m.uy, m.len, m.r));
}

/** The key under which a shot that a wall stopped is kept beside the groups that landed (`EliteBag.landed`). */
function stoppedKey(cast: number, group: number): string {
  return `${cast}:${group}:wall`;
}

/**
 * The printed footprint of a mark whose shape that hurts is a capsule (CONTRACT 3, H7, `Hazard.mark.kind`; the
 * lead's rulings of Dec 3, 2026, 7:59 and 8:22 AM MT: "each carries its card's own footprint"), by the word
 * its card's Tell gives the footprint:
 *  - a shot: 'boltLine' ("Bolt lines", l.141, l.284, l.339, l.405, l.484; the Jarl's "frost-ray lanes" of
 *    l.309 fly as shots and are ruled with the six, BUILD-28, 2d);
 *  - a rush: 'lane' ("Charge lane", l.175, l.241, l.373, l.508), or 'chevrons' where the line that gives the
 *    card its lane gives it a code of the plan's way A (`Mark.chevrons` of ./cards.ts: l.109, the Alpha's
 *    three lunges; l.115, his veteran's fourth; l.440, the Huntsman's long lane), by the lead's order of
 *    Dec 6, 2026, 3:04 AM MT: "where the plan's line gives the card FX6-2 it prints 'chevrons' as the
 *    Houndmaster's lash does". The shape, the tick and the hurt are the lane's as before;
 *  - a lash: 'chevrons' ("Charge lane FX6-2 ... anchored at his boots; travelling chevrons race down the
 *    narrow lane", l.86): the chain's head is the hurt shape that runs down a lane printed on the ground, as
 *    a rush's box, and the lane says the way it is told, the plan's way A (ENEMIES-behaviours.md l.48), by
 *    the contract's word of T50 (types.ts, DANGER_MARK_KINDS: "Its maker writes it in place of 'lane', on
 *    the lanes the plan gives way A alone ... the elite's Charge lane of ENEMIES-elites.md l.86"; the lead's
 *    row of Dec 5, 2026, 8:05 PM MT). The shape and the tick are a lane's as before; only the word differs.
 *    PICK (l.92, the veteran's Cross-Snap: "he locks a second 3.20 L by 0.55 L lane angled 30 degrees toward
 *    the rider's side on a fresh 0.78 s tell"; the line names the lane and not its way): the second lane is
 *    the same chain down the same lane of the same card, so it prints the same word. To undo: ask here
 *    whether the mark is the trim's and hand it 'lane';
 *  - a strip: 'fissure' ("Fissure strip", l.252; "four perpendicular crimson Fissure-style arms", l.519).
 * The shape printed is the mark as it was laid (a lane or a strip as far as its wall, a shot's line as far
 * as its disk flies); the tick is the one its tell began on.
 */
function printedOf(m: Pick<Mark, 'form' | 'chevrons'>, motion: Motion): NonNullable<Hazard['mark']>['kind'] | null {
  const form = m.form;
  if (form === 'shot') return motion.k === 'sweep' && motion.disk === true ? 'boltLine' : null;
  if (form === 'lash') return 'chevrons';
  if (form === 'rush') return m.chevrons === true ? 'chevrons' : 'lane';
  if (form === 'strip') return 'fissure';
  return null;
}

/**
 * Rings locked ahead of the rider, "clamped to valid clear ground ensuring `EscapeGap` sideways (2.1 L to
 * another damage shape, 1.63 L to a solid), per LR471 (13) point 11" (ENEMIES-elites.md l.218; l.224, the
 * veteran's third ring: "always verifying a clean sideways exit of the same width"): how far ahead of the
 * rider each ring lies on his bearing, in the card's order; null when a ring has no such place (l.217, "with
 * valid open ground ahead of rider's heading": the card does not begin).
 * PICK (l.218 "clamped ... ahead along the rider's current velocity bearing"; no line says which way a ring
 * moves): a ring keeps the rider's bearing and is moved back along it toward him, never sideways and never
 * farther than its card locks it, to the first place that passes; the first ring no nearer than the rider's
 * own place, each later ring no nearer than the ring before it (the card's "1-2 beat" keeps its order). To
 * undo: `floor` below.
 * PICK (l.218 "valid clear ground"; the plan names no test of it): the ring's centre is a place the field
 * leaves as it is for a thing of no size (`freePlace`: in no solid). The disk itself may lie over a pillar
 * or a prop: "danger marks ... clip strictly at solid boundary walls ..., never at field pillars" (l.20).
 * To undo: `ground` below.
 * PICK (l.218 "ensuring `EscapeGap` sideways"; the form of the ridge's and the patch's way round, `seedRidge`
 * and `seedPatch` below): on one side at least, across the bearing, a circle as wide as the width to a solid
 * set against the ring's rim is free of every solid (the field's `freePlace` leaves it), and no other damage
 * shape comes within the width between two damage shapes of the rim's point on that side. The card's own
 * rings are not on the ground yet on the tick of the lock, and are no "other" shape to each other: they lie
 * over one another by the card's own distances. To undo: `side` below.
 * A field with no `freePlace` (a bed of one hand) refuses no ground.
 */
function clamped(state: State, ctx: Ctx, clear: Clear, lock: Lock): number[] | null {
  const free = (p: Vec, r: number): boolean => {
    const got = ctx.modules.field.freePlace?.(state, ctx, p, r);
    return got === undefined || (got.x === p.x && got.y === p.y);
  };
  const others = state.hazards.filter((h) => h.phase !== 'spent' && h.effect === undefined && h.own['harm'] !== false);
  const fits = (d: number, r: number): boolean => {
    const p = { x: lock.ax + lock.vx * d, y: lock.ay + lock.vy * d };
    const ground = free(p, 0);
    if (!ground) return false;
    const side = (sign: number): boolean => {
      const sx = sign * -lock.vy;
      const sy = sign * lock.vx;
      if (!free({ x: p.x + sx * (r + clear.toSolid / 2), y: p.y + sy * (r + clear.toSolid / 2) }, clear.toSolid / 2)) return false;
      const rim = { x: p.x + sx * r, y: p.y + sy * r };
      return !others.some((h) => shapeTouches(h.shape, rim, clear.toDamage));
    };
    return side(-1) || side(1);
  };
  const out: number[] = [];
  let floor = 0;
  for (const ring of clear.rings) {
    let d = ring.ahead;
    while (d > floor && !fits(d, ring.r)) d -= clear.step;
    if (d <= floor) {
      if (!fits(floor, ring.r)) return null;
      d = floor;
    }
    out.push(d);
    floor = d;
  }
  return out;
}

/**
 * True for a shape that is long: a lane, a lash or a strip, the contract's box (./cards.ts `lane`; BUILD-36;
 * row O785), or a shot's flight, a capsule (the lead's order of Dec 3, 2026, 5:27 PM MT, point 2: a line that
 * knows a lane by its kind takes a box).
 */
function long(s: AnyShape): boolean {
  return s.kind === 'capsule' || s.kind === 'box';
}

/** A mark as it lies on the tick it is laid: its card's shape, no farther than the solids of this tick let it go. */
function shaped(state: State, m: Mark, lock: Lock): ReturnType<Mark['make']> {
  const laid = m.make(lock);
  // "Clips at solid masonry" (l.88): a lane that clips is laid no further than its first wall, so the mark on
  // the ground ends where the strike will. The masonry is the walls (l.20, "danger marks ... clip strictly at
  // solid boundary walls ..., never at field pillars"; LR71; the manager's BUILD-31, item 7c: "a Lash or an orb
  // is held back behind a pillar it would pass"), met by the lane's centre line (the pick of `openTo`).
  const sweep = laid.motion;
  if (sweep.k === 'sweep' && sweep.clip === true && long(laid.shape)) {
    sweep.open = openTo(wallsOf(state, false), sweep.x, sweep.y, sweep.ux, sweep.uy, sweep.len);
    laid.shape = lane(sweep.x, sweep.y, sweep.ux, sweep.uy, sweep.open, sweep.r + sweep.r);
    // The card's rectangle is printed as far as the lane is open, as it is told.
    if (laid.line) laid.line = { ...laid.line, len: sweep.open };
  }
  // A shot's line is drawn as far as its disk goes before it first meets a wall, and a strip's lane as far as
  // its first wall (l.20; l.143, l.341, l.519; the manager's BUILD-28, 2d and 2e).
  if (sweep.k === 'sweep' && sweep.walls === true && long(laid.shape)) {
    sweep.open = openTo(wallsOf(state, true), sweep.x, sweep.y, sweep.ux, sweep.uy, sweep.len, sweep.r);
    laid.shape = flight(sweep.x, sweep.y, sweep.ux, sweep.uy, 0, sweep.open, sweep.r);
  }
  if (m.form === 'strip' && laid.line) {
    const c = { ...laid.line, len: openTo(wallsOf(state, false), laid.line.x, laid.line.y, laid.line.ux, laid.line.uy, laid.line.len) };
    laid.shape = lane(c.x, c.y, c.ux, c.uy, c.len, c.wide);
    laid.line = c;
  }
  return laid;
}

/**
 * Keep a way out (ENEMIES-behaviours.md l.39: "Check existing and new damage shapes ... through the latest
 * scheduled hit ... If none exists, delay the later attack, or cancel it before showing any mark or wind-up"):
 * the damage shapes an act would lay if it began on `tick`, each as it would lie (`shaped`: "a thing that
 * travels is laid as the whole ground it crosses", ../frame.ts `Laid`) with the tick it first hurts and the
 * tick it ends, as `lay` gives them. The asking, the telling and the held start are the module's
 * (Host.place, Host.room). Left out:
 *  - a mark that never hurts;
 *  - a mark that follows a shot to its end (`ends`): its place is not known before the shot ends;
 *  - a mark that asks for itself when it is laid (`asks`: the Jarl's splinters, l.309), unless `late` asks
 *    for those alone.
 */
function askedOf(state: State, act: Act, lock: Lock, tick: number, late = false): Asked[] {
  const out: Asked[] = [];
  for (const m of act.marks) {
    if (m.cls === null || m.ends > 0 || (m.asks === true) !== late) continue;
    const from = (late ? tick : tick + (m.from === 'strike' ? act.tell : 0) + m.lay) + m.tell;
    out.push({ shape: shaped(state, m, lock).shape, from, to: from + Math.max(1, m.live) });
  }
  return out;
}

/** The mark is not laid on this tick whatever else holds: a mark of the group it waits on has landed (`lay` below says each line). */
function spentBefore(bag: EliteBag, m: Mark, cast: number): boolean {
  if (m.unless > 0 && (bag.landed.includes(`${cast}:${m.unless}`) || bag.landed.includes(stoppedKey(cast, m.unless)))) return true;
  return m.ends > 0 && bag.landed.includes(`${cast}:${m.ends}`);
}

/**
 * THE TELLS THAT BEGIN LATER IN A CARD (the mapper's row O925, the second stage; ENEMIES-behaviours.md l.37: "A
 * tell starts only when the full hurt shape is readable ... Attack attempts ... obscured by UI ... do not enter
 * wind-up", and it names no first tell). A mark that is due now with a tell of its own begins a tell on this
 * tick: the Sun-Priestess's split ("the orb pauses 0.76 s projecting its two locked perpendicular 2.20 L Bolt
 * lines", ENEMIES-elites.md l.286), the Jarl's splinters ("0.78 s tell", l.309), a veteran's Cinder Burst ("a
 * separately warned ... Landing ring (0.80 s tell", l.411), a veteran Countess's inward ring. The casts of the
 * marks due whose tell the window does not show whole (`shown`), each shape as it would lie laid now.
 * The card's first asking read these shapes too, where their place was known (`askedOf`), in the window as it
 * stood on the card's first tick; the window goes with the rider, so the tell is asked again when it begins.
 * PICK (l.37 says what does not begin and not what becomes of the rest; each card says what its tell does when
 * its own check fails: "if Stage 2 re-probe fails, the orb fades harmlessly", l.286; "if route check fails, the
 * shockwave finishes cleanly without splinters", l.309): a tell the window hides is as one its own check
 * refused: none of its marks is laid, the card goes on to its end, and nothing of it waits for the window. The
 * marks of one cast that are due on one tick are one tell ("its two locked ... lines", "locks 3 narrow ...
 * lines"): all of them or none. To undo: the line of `hid` in `tend`.
 */
function hiddenLate(state: State, ctx: Ctx, bag: EliteBag, cards: Card[], due: readonly EliteBag['later'][number][]): number[] {
  const hid: number[] = [];
  for (const l of due) {
    const m = cards[l.card]!.acts[l.act]!.marks[l.mark]!;
    if (m.cls === null || m.tell <= 0 || hid.includes(l.cast) || spentBefore(bag, m, l.cast)) continue;
    if (!paintedOf(state, m, l.lock).every((shape) => shown(state, ctx, shape))) hid.push(l.cast);
  }
  return hid;
}

/** Lay one mark of a card as a hazard in its tell. */
function lay(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, m: Mark, lock: Lock, cast: number, toKeys: boolean, flock = 0): void {
  // "Direct rider impact, a solid boundary wall, or an LA4 Sand Ridge stops the orb cleanly as a harmless
  // termination with NO Stage 2 split" (l.286).
  // A mark that follows a shot to its end on the floor (l.411, "wherever Orb 3 terminates on visible floor
  // (wall or 5.20 L max range ...)") is not laid when the shot landed on the rider.
  if (spentBefore(bag, m, cast)) return;
  const tick = state.clock.tick;
  const laid = shaped(state, m, lock);
  // A clipped fissure never reaches the ridge site, even if the obstacle expires before recovery.
  if (m.form === 'strip' && laid.line && card.ridge?.tip != null && laid.line.len < card.ridge.tip) bag.halt = 1;
  const sweep = laid.motion;
  const liveAt = tick + m.tell;
  const printed = m.cls !== null && long(laid.shape) ? printedOf(m, sweep) : null;
  // PICK (the contract holds no mark apart from a hazard; CONTRACT 3 asks one): a neutral mark is a hazard
  // that ends on the tick its tell does, so it is drawn as a tell and never hurts (as the module's Bolt line).
  // PICK (the cards give a strike's time and, for most, no shorter time of harm): a mark with no time of its
  // own hurts for the whole strike; a `once` hazard lands one hit in it.
  // The lead's ruling of Dec 5, 2026, 6:15 AM MT ("for a cast of the kind aura the rules hand the mark a live
  // length of the cards Strike ..., so the locked ring stands through the strike"): a neutral mark whose card
  // gives it a live time (./cards.ts: an aura's, its card's Strike) lies live for it and still never hurts
  // (its effect is 'none'); one with none ends with its tell, as before.
  const endAt = m.cls ? liveAt + Math.max(1, m.live) : liveAt + m.live;
  const h = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: card.name, card: card.heading, class: m.cls ?? 'Graze', phase: 'tell', shape: laid.shape,
    liveAt, endAt, once: true, raw: m.cls ? host.raw(m.cls) : 0,
    // A first-tick Heavy consumes the group before painting. Keep just the
    // buried axe's disk visible for its impact beat, not the spent wave.
    ...(card.heading === 'Glacial Cleave, Frost Giant Jarl' && m.form === 'disk' ? { seen: 'hurting' as const } : {}),
    own: { elite: true, form: m.form, harm: m.cls !== null, g: m.group, cast, flock, m: laid.motion as unknown as JsonObject, body: e.body },
    // CONTRACT 3, H6: the tick its tell began.
    tellAt: tick,
    // CONTRACT 3, H4: a mark on the ground that never hurts says so (the class beside it says nothing).
    ...(m.cls ? {} : { effect: 'none' as const }),
    // The walls' clip (./cards.ts `Mark.clip`; ENEMIES-elites.md l.20, l.188, l.452, l.479): the contract's key
    // on the hazard, read by the rider's step, by his way out and by the scene's cut of the picture
    // (src/sim/contract/clip.ts). This hand writes the key and builds no shape of its own for it.
    ...(m.clip ? { clip: m.clip } : {}),
    // CONTRACT 3, H7, by the lead's ruling of Dec 3, 2026, 7:59 AM MT on the manager's BUILD-28, 2d: a shot
    // says its printed footprint, the ground its disk sweeps, under the kind 'boltLine', from the tick its tell
    // began; the shape that hurts is the disk's flight of the tick. So a reader tells the line from a missile.
    // By the lead's ruling of 8:22 AM MT the other marks whose shape that hurts is a capsule say theirs too
    // (`printedOf` above): a live `once` capsule with no printed footprint is drawn as a missile.
    // BUILD-36, by the lead's order of Dec 3, 2026, 5:27 PM MT, point 1: a lane, a lash and a strip print their
    // card's rectangle as the contract's box (./cards.ts `rect`), as far as the lane is open on this tick; the
    // shape that is told, asked its way out and hurts is that same box (./cards.ts `lane`; row O785: the
    // stand-in has ended). A shot has no lane: it prints the ground its disk sweeps, the shape of its tell.
    ...(printed ? { mark: { kind: printed, shape: laid.line ? rect(laid.line) : { ...laid.shape }, from: tick } } : {}),
    // R71 (../../contract/types.ts, NEUTRAL_MARK_KINDS: "a neutral kind stands only on a hazard that has an
    // effect"; "the maker of a hazard with an effect writes `mark` with one of these words and the shape that
    // is drawn"): a mark that never hurts whose card names its look (./cards.ts `Mark.neutral`) prints that
    // word with its own shape, from the tick its tell began. One with no word is laid as before, with no mark.
    ...(m.cls === null && m.neutral ? { mark: { kind: m.neutral, shape: { ...laid.shape }, from: tick } } : {}),
  });
  // CONTRACT 3, H2: the marks of one cast that share one hit carry one number, "a hazard id of the cast": the
  // id of the first of them that still stands, and its own id for the first. This hand keeps its own count of
  // what landed (`bag.landed`) beside it, so a mark laid after every other of its group is gone is spent by
  // this hand on the tick it is laid, whatever number it carries.
  if (m.group > 0) {
    const mate = bag.hz.find((r) => r.cast === cast && r.g === m.group);
    h.group = (mate ? hazardOf(state, mate.id)?.group : undefined) ?? h.id;
  }
  bag.hz.push({ id: h.id, g: m.group, cast, end: endAt });
  told(ctx, e, h);
  const k = keys(e);
  if (toKeys && k.hz === -1) k.hz = h.id;
}

/**
 * How far along its line a sweep's head is when the `at`-th of its `n` live ticks begins: the front edge of a
 * lash's head, the MIDDLE of a shot's disk (./cards.ts `shotLaid`). Either goes the whole length in its time.
 */
function headAt(m: Extract<Motion, { k: 'sweep' }>, at: number, n: number): number {
  return (m.len * at) / n;
}

/** The live shape of a mark that moves, on the `at`-th of its `n` live ticks. */
function moved(state: State, m: Motion, at: number, n: number, e: Enemy | null, host: Host | null): AnyShape | null {
  if (m.k === 'body') {
    if (e === null || host === null) return null;
    // The leading box of a rush. PICK (l.111 names the box "leading" and its two sizes, not where it begins):
    // its back edge is at the body's centre and it reaches its depth ahead, swept from where it was on the tick
    // before. "Clipped inside lane" (l.111, l.442; for the four rushes that do not say it, the lead's pick of
    // Dec 3, 2026, 6:22 AM MT): nothing past the lane's end and nothing behind its origin, square at both as
    // every lane of this folder (./cards.ts `lane`); and no further than the way is clear, so a solid
    // ahead ("halt that lunge without extra wall damage") shields what is past it.
    const was = (e.prev.x - m.ox) * m.ux + (e.prev.y - m.oy) * m.uy;
    const gone = (e.pos.x - m.ox) * m.ux + (e.pos.y - m.oy) * m.uy;
    const lead = Math.max(0, m.lead * host.way(e, m.ux * m.lead, m.uy * m.lead));
    // The lane's line through where the body stands: its origin is the lock's, moved to the body's side of it.
    const x = e.pos.x - m.ux * gone;
    const y = e.pos.y - m.uy * gone;
    return lane(x, y, m.ux, m.uy, m.len, m.r + m.r, was, gone + lead);
  }
  if (m.k === 'sweep') {
    // The head goes out at the card's own speed (its whole length over the strike's time) and stops where the
    // lane ends: at the solid that stood in it at the lock, or at one that rose since (as a rush is halted).
    let open = m.open ?? m.len;
    if (m.clip === true) open = Math.min(open, openTo(wallsOf(state, false), m.x, m.y, m.ux, m.uy, m.len));
    // A shot ends at a wall, and at a ridge that rose since it was warned.
    if (m.walls === true) open = Math.min(open, shotOpen(state, m));
    const front = Math.min(headAt(m, at + 1, n), open);
    // A shot in flight is the ground its disk sweeps on this tick, from where its middle was to where it is:
    // "The shot's first step is flown on the tick of its release, so that its last ends at the reach"
    // (../skirmisher.ts, the regular's shot).
    if (m.disk === true) return flight(m.x, m.y, m.ux, m.uy, Math.min(headAt(m, at, n), front), front, m.r);
    const back = Math.min(Math.max(0, headAt(m, at, n) - m.back), front);
    return lane(m.x, m.y, m.ux, m.uy, open, m.r + m.r, back, front);
  }
  if (m.k === 'grow') {
    const r0 = m.r0 + ((m.r1 - m.r0) * at) / n;
    const r1 = m.r0 + ((m.r1 - m.r0) * (at + 1)) / n;
    return { kind: 'ring', x: m.x, y: m.y, rInner: Math.max(0, r0 - m.thick), rOuter: r1 };
  }
  return null;
}

/** The marks that are due, the phases, the shapes that move and the groups that land once. */
function tend(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, cards: Card[]): void {
  const tick = state.clock.tick;
  // A mark that went before its end has landed (the rider spends a `once` hazard on a landed hit): its group lands once.
  const stand: Rec[] = [];
  for (const rec of bag.hz) {
    const h = hazardOf(state, rec.id);
    if (!h || h.phase === 'spent') {
      if (tick < rec.end && rec.g > 0 && !bag.landed.includes(`${rec.cast}:${rec.g}`)) bag.landed.push(`${rec.cast}:${rec.g}`);
      continue;
    }
    stand.push(rec);
  }
  bag.hz = stand;
  // The marks that are due, after what landed is known: a mark that waits on a shot's end reads it (`lay`).
  if (bag.later.length > 0) {
    const due = bag.later.filter((l) => l.at <= tick);
    bag.later = bag.later.filter((l) => l.at > tick);
    // "Re-checking `EscapeGap` ...; if route check fails, the shockwave finishes cleanly without splinters"
    // (l.309): the marks that ask for themselves are asked together, once, on the tick they would be laid.
    const asks = due.find((l) => {
      const m = cards[l.card]!.acts[l.act]!.marks[l.mark]!;
      return m.asks === true && !spentBefore(bag, m, l.cast);
    });
    // A tell that begins now, later in its card, begins whole in the window or not at all (`lateShown`): asked
    // before the way out, so that a tell the window hides asks the frame nothing.
    const hid = hiddenLate(state, ctx, bag, cards, due);
    const shut = asks !== undefined && !hid.includes(asks.cast) && !hasRoom(host, e, askedOf(state, cards[asks.card]!.acts[asks.act]!, asks.lock, tick, true));
    for (const l of due) {
      const card = cards[l.card]!;
      const m = card.acts[l.act]!.marks[l.mark]!;
      if (shut && m.asks === true) continue;
      if (m.tell > 0 && hid.includes(l.cast)) continue;
      lay(state, ctx, e, host, bag, card, m, l.lock, l.cast, false, flockOf(card.acts[l.act]!.marks, l.mark));
    }
  }
  const kept = bag.hz;
  bag.hz = [];
  for (const rec of kept) {
    const h = hazardOf(state, rec.id)!;
    if (rec.g > 0 && bag.landed.includes(`${rec.cast}:${rec.g}`) && !seenSpent(h)) {
      h.phase = 'spent';
      continue;
    }
    if (h.phase === 'tell' && tick >= h.liveAt) h.phase = 'live';
    if (tick >= h.endAt) {
      h.phase = 'spent';
      continue;
    }
    if (h.phase === 'live') {
      const m = h.own['m'] as unknown as Motion;
      if (m.k === 'body' && bag.halt === 1) {
        h.phase = 'spent';
        continue;
      }
      if (strikes(h)) struck(ctx, h);
      const shape = moved(state, m, tick - h.liveAt, h.endAt - h.liveAt, e, host);
      if (shape) h.shape = shape;
    }
    bag.hz.push(rec);
  }
  // The groups of casts whose marks are all gone are forgotten.
  if (bag.landed.length > 0) bag.landed = bag.landed.filter((key) => key.startsWith(`${bag.cast}:`) || bag.hz.some((r) => key === `${r.cast}:${r.g}`) || bag.later.some((l) => key.startsWith(`${l.cast}:`)));
  bag.adds = bag.adds.filter((id) => { const c = enemyById(state, id); return c !== undefined && !c.gone; });
}

/** The first tick of an act: the lock, the module's keys, the marks. */
function beginAct(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, cards: Card[], at: number, lock: Lock): void {
  const tick = state.clock.tick;
  const card = cards[bag.card]!;
  const act = card.acts[at]!;
  const k = keys(e);
  bag.act = at;
  bag.st = 'tell';
  bag.until = tick + act.tell;
  bag.lock = lock;
  bag.halt = 0;
  bag.guard = 'up';
  k.st = 'tell';
  k.until = bag.until;
  k.dx = lock.ux;
  k.dy = lock.uy;
  k.fx = lock.ux;
  k.fy = lock.uy;
  k.hz = -1;
  e.vel = { x: 0, y: 0 };
  const before = bag.hz.length;
  act.marks.forEach((m, i) => {
    const when = tick + (m.from === 'strike' ? act.tell : 0) + m.lay;
    if (when <= tick) lay(state, ctx, e, host, bag, card, m, lock, bag.cast, true, flockOf(act.marks, i));
    else bag.later.push({ at: when, card: bag.card, act: at, mark: i, cast: bag.cast, lock });
  });
  // A summon marks its sites with a neutral circle each for the tell (l.75).
  bag.spots = [];
  if (card.summon && at === 0) {
    const s = card.summon;
    // "The promise is of the birth: the count told is the count born (told places count as taken from the
    // tell on)" (the manager's BUILD-53, point 10 b): the sites are promised by the frame on this tick
    // (../frame.ts, Host.promise), and the circles are laid on its answer.
    const sites = births(s, lookAt(state, host, e, bag, -1), lock);
    const body = bodyOf(e.body);
    bag.spots = host.promise && body ? host.promise(e, idOf(s.child, body.land), sites) : sites;
    // Each circle is the contract's neutral 'spot' (R71, "a neutral broken circle where a body will stand";
    // ENEMIES-behaviours.md l.378, "neutral broken circles"; ENEMIES-elites.md l.21, "marking only the exact
    // count of circles that will actually spawn"; the lead's ruling of Dec 5, 2026, 5:55 AM MT, "The summons'
    // circles carry the contract's 'spot'"): `lay` prints the word with the circle's own shape.
    for (const p of bag.spots) {
      lay(state, ctx, e, host, bag, card, { form: 'mark', cls: null, group: 0, from: 'tell', lay: 0, tell: act.tell, live: 0, unless: 0, ends: 0, neutral: 'spot', make: () => ({ shape: { kind: 'circle', x: p.x, y: p.y, r: s.markR }, motion: { k: 'stand' } }) }, lock, bag.cast, true);
    }
  }
  // An act that lays nothing on its first tick still tells.
  if (bag.hz.length === before) bare(ctx, e, card.name, 'tell', bag.until);
}

/**
 * "A timed elite still arrives but cannot steal that first tell place or debut another unlearned move during
 * the beat" (ENEMIES-behaviours.md l.646). The place is the module's (Host.place); the move is the hand's.
 * PICK (l.646 names "unlearned" and the state keeps no list of the moves a rider has met): a move is learned
 * of a body once that body has begun its card; while the lesson's beat runs (../hand `inLesson`) a body
 * begins no card it has not begun before, and plays on with the ones it has. A veteran's trim is its card's
 * (l.24), no move of its own. To undo: the line of `unshown` where a card is chosen.
 */
function unshown(state: State, bag: EliteBag, at: number): boolean {
  return inLesson(state) && !(bag.shown ?? []).includes(at);
}

function beginCard(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, cards: Card[], at: number, lock: Lock): void {
  bag.card = at;
  if (!(bag.shown ?? []).includes(at)) bag.shown = [...(bag.shown ?? []), at];
  bag.cast += 1;
  if (cards[at]!.prop) plant(state, ctx, e, bag, cards[at]!.prop!, lock);
  beginAct(state, ctx, e, host, bag, cards, 0, lock);
}

/**
 * The card's thing is planted on the tell's first tick ("The instant the staff locks into the floor, it
 * projects a crimson 240-degree Bell-Arc", ENEMIES-elites.md l.540): a part of the enemies' own (contract 3A3,
 * EnemyForm 'part'), held by this body (`parent`), planted where the card says and never moved, "zero contact
 * damage, never blocks riding, zero XP/gold/chest on break" by the module's rule of a part. The hand keeps its
 * health (`partHit` below) and writes it on the part, where a bar under it is read ("a clean fracture bar").
 * PICK (l.540: "`Light` health class per `BALANCE.md`"; the line names the class and no level): the health is
 * a Light body's as grown as its holder's own. The module makes a part of the holder's body with no growth
 * (`hpMult` of one), so the holder's health over the part's as made is what the level and the land added to
 * the holder; the Light row's health times that is the staff's. To undo: `grown`.
 * PICK (the contract's own, types.ts EnemyForm 'part': "an enemies' part names the body that holds it"; the
 * data holds no body of a staff): the part carries its holder's body id. To undo: `body` here.
 */
function plant(state: State, ctx: Ctx, e: Enemy, bag: EliteBag, prop: Prop, lock: Lock): void {
  const pos = { x: lock.ox + lock.ux * prop.ahead, y: lock.oy + lock.uy * prop.ahead };
  const part = ctx.modules.enemies.spawn(state, ctx, { body: e.body, form: 'part', pos, hpMult: 1, hp: null, slot: -1, parent: e.id });
  const grown = part.maxHp > 0 ? e.maxHp / part.maxHp : 1;
  part.maxHp = prop.hp * grown;
  part.hp = part.maxHp;
  part.hurtRadius = prop.hurtR;
  part.radius = prop.bodyR;
  // The module makes a part with its holder's class word (the holder's body); the staff's is its own
  // ("`Light` health class", l.540), as its health and its circles are.
  part.hpClass = prop.cls;
  bag.part = { id: part.id, hp: part.maxHp };
}

/** The part this body's card planted, while it stands. */
function partOf(state: State, bag: EliteBag): Enemy | null {
  if (!bag.part) return null;
  const part = enemyById(state, bag.part.id);
  return part && !part.gone ? part : null;
}

/**
 * The thing is a target while a pulse of it is warned and no longer: "Two outcomes decided before 1.40 s
 * expires" (l.542), "during the first 1.40 s tell (or during the 0.90 s echo tell)" (l.547).
 * PICK (l.542 and l.547 name the tells as the time it may be broken and say nothing of a hit on it once its
 * pulse is decided): in the chime itself it is no target and takes no hit. To undo: the line of `targetable`.
 */
function aimable(state: State, bag: EliteBag): void {
  const part = partOf(state, bag);
  if (part) part.targetable = bag.st === 'tell';
}

/** The thing leaves the field: recalled to the hand when its card is over, or gone to dust when broken (Host.escape, contract 3A3). */
function unplant(state: State, host: Host, bag: EliteBag): void {
  const part = partOf(state, bag);
  bag.part = null;
  if (part) host.escape(part);
}

/**
 * "Support broken (counterplay): if the rider destroys the planted Chime-Staff (`Light` health) during the
 * 1.40 s tell, the crimson 240-degree Bell-Arc cancels immediately with zero damage, any active `Harmonic
 * Cadence` rally links on LA8 statues snap instantly (cancelling its 1.50 s refresh), and Chime Caller enters
 * a silent 1.10 s staff-reform Recovery (staff shatters into harmless gold dust, no drops)" (l.542); the echo
 * of a veteran as well (l.547). The card's cooldown counts from that recovery's end, as from any (l.539).
 * "Silent": the recovery sends no beat of the attack; the moment is the body's own, 'staffBroken' (contract
 * 3, V2, events.ts ENEMY_BEATS; SOUND.md L079).
 */
function shatter(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, planted: Vec): void {
  const tick = state.clock.tick;
  const k = keys(e);
  for (const rec of bag.hz) {
    const h = hazardOf(state, rec.id);
    if (h && rec.cast === bag.cast) h.phase = 'spent';
  }
  bag.hz = bag.hz.filter((rec) => rec.cast !== bag.cast);
  // No card that plants a thing lays a mark of its cast late: `bag.later` holds none of it to drop.
  k.hz = -1;
  snap(state, ctx, e, bag);
  host.unlink(e);
  forget(state, bag);
  unplant(state, host, bag);
  ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'staffBroken', pos: { ...planted } });
  bag.st = 'recover';
  bag.until = tick + card.prop!.recovery;
  bag.guard = card.open ? 'down' : 'up';
  k.st = 'recover';
  k.until = bag.until;
  e.vel = { x: 0, y: 0 };
  // A weapon can break the staff after the Caller has already acted this tick.
  // Publish the new pose with the spent arc, not on the next enemy turn.
  show(state, ctx, e);
}

/** The strike's first tick: the births and the links. */
function strikeBegins(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card): void {
  const tick = state.clock.tick;
  if (card.summon) {
    const body = bodyOf(e.body);
    let called = false;
    if (body) {
      const child = idOf(card.summon.child, body.land);
      // "Summoned adds called by an elite follow `ENEMIES-behaviours.md` Raise rules (Fodder, Walk, 0.60 s
      // `ChildGrace`, zero experience, zero gold, zero chest" (ENEMIES-elites.md l.21; the Houndmaster's card
      // keeps both, l.77): the module holds a summon's grace and its no pay by the key the Summoner's own hand
      // sets on the bodies it adds (`ai.summon`: who called it and the tick its grace ends; ../summoner.ts,
      // `bear`), and reads that key at a kill (paysNothing), at a touch (mayTouch) and in a Freeze (holdSummon).
      // PICK (l.21 names the rule and no line names who holds it; D's yes of Dec 6, 2026, 11:49 AM MT, "the key
      // written exactly as summoner.ts `bear` writes it"): the hand sets that key on each child it bears, with
      // the card's own grace, takes its touch for the birth's tick as `bear` does, and holds the child's own
      // cards back to the grace's end ("use touch and Hook only after 0.60 s grace on appearance",
      // ENEMIES-behaviours.md l.369). To undo: the lines of `born` below but the two that were there.
      const graceUntil = tick + ctx.ticks(eliteNumber(card.heading, 'childGrace_s'));
      for (const p of bag.spots) {
        // The class its card's Strike line names (./cards.ts, Summon.childClass; l.21 "Fodder", l.77 "Fodder
        // Gargoyle Hounds"); with none named, the roster's (../frame.ts, Host.spawnChild: `hpClass`).
        const born = host.spawnChild(child, p, e, undefined, card.summon.childClass ?? undefined);
        if (born) {
          bag.adds.push(born.id);
          called = true;
          born.ai['summon'] = { by: e.id, graceUntil };
          born.contact = false;
          const cds = keysOf(born).cds;
          if (Array.isArray(cds)) for (const [at, until] of cds.entries()) cds[at] = Math.max(until, graceUntil);
        }
      }
      // The births are over: what is left of the promise is given back (Host.promise, "a new one replaces it").
      host.promise?.(e, child, []);
    }
    bag.spots = [];
    // CONTRACT 3, V2: "elite summon: adds arrive on neutral circles" (SOUND.md l.504), once a call that bore a body.
    if (called) ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'summon' });
  }
  if (card.rally) {
    const targets = lookAt(state, host, e, bag, -1).regulars(card.rally.reach, card.rally.who).slice(0, card.rally.targets);
    const until = tick + card.rally.ticks;
    if (targets.length > 0) {
      host.link(e, targets, until, card.rally.speedOnly, card.rally.pushCap ?? undefined);
      bare(ctx, e, RALLY, 'strike');
    }
    bag.rallied = targets.map((o) => o.id);
    bag.rallyUntil = until;
    bag.refreshAt = targets.length > 0 && card.rally.refresh > 0 ? tick + card.rally.refresh : -1;
    // "drives banner-staff upright into the sand, anchoring a fixed ground aura zone" (l.275): where she stands
    // on the strike's first tick, for the card's duration.
    // "Sun-Priestess steps free within 2.50 L of the staff" (l.275), "inside her 2.50 L tether" (l.276): `tether_L`.
    const tether = eliteHas(card.heading, 'tether_L') ? eliteNumber(card.heading, 'tether_L') : null;
    bag.zone = card.stays > 0 ? { x: e.pos.x, y: e.pos.y, r: card.rally.reach, until, targets: card.rally.targets, speedOnly: card.rally.speedOnly, tether, gaits: card.rally.who.gaits ? [...card.rally.who.gaits] : null, ownLand: card.rally.who.ownLand, names: card.rally.who.names ? [...card.rally.who.names] : null, card: bag.card, hz: -1 } : null;
  }
}

/**
 * The planted zone on the ground (ENEMIES-elites.md l.275: "anchoring a fixed ground aura zone (radius 3.20 L)
 * for `SolarStandardDuration` 5.00 s", "bone-gold sun-ring settles on the floor under all danger marks";
 * l.277 "bone-gold floor ring overlay"; l.278 "the 3.20 L gold circle"; the lead's ruling of Dec 5, 2026,
 * 7:54 AM MT: "a neutral aura hazard for the zones time, hurting nobody"). The ring of the tell stands through
 * the Strike (`lay`); on the tick it is off the ground the zone itself is laid as one hazard of its own: the
 * zone's circle where the staff stands, live to the zone's last tick, effect 'none', the contract's neutral
 * word of the aura's family (../../contract/types.ts, NEUTRAL_MARK_KINDS) with the circle as the shape that is
 * drawn. So on no tick two rings of the card lie, and on every tick of the zone one does.
 * THE WORD (the keeper's row O1738): the zone says the word its card's own ring says ('aura.sun' for the Solar
 * Standard), read off the card and typed nowhere here, and the ring that still lies is known by its family
 * (the contract's `markFamilyOf`), not by a word.
 * PICK (l.275 "bone-gold sun-ring settles on the floor"; the contract words the card's Tell, l.273, and
 * names no line of the zone): the planted zone is the same card's aura and prints the same word. To undo:
 * `word` below. A card that stays and whose ring names no word of the family (none today) prints the plain one.
 * It is no mark of a cast (`bag.hz` holds none of it): a freeze of the body does not hold it, as it does not
 * hold the zone (`tendZone`). It ends with the zone, and so with its body (l.275: "immediately when
 * Sun-Priestess dies"): it carries no `own.stays`, the module spends it with a body that leaves, and `unzone`
 * spends it wherever this hand ends the zone. It gates nothing: `canHurt` reads marks that hurt, `siteFree`
 * what stays, the ridge's own read skips what has the effect 'none' (`seedRidge`).
 */
const ZONE_AURA = 'aura' satisfies NeutralMarkKind;
function groundZone(state: State, ctx: Ctx, e: Enemy, z: Zone): void {
  if (z.hz >= 0) return;
  const card = cardsFor(state, ctx, e)[z.card];
  if (!card) return;
  if (state.hazards.some((h) => h.owner === 'enemies' && h.ownerId === e.id && h.phase !== 'spent' && h.own['elite'] === true && h.card === card.heading && h.mark !== undefined && markFamilyOf(h.mark.kind) === ZONE_AURA)) return;
  const tick = state.clock.tick;
  const word = card.acts.flatMap((a) => a.marks).map((m) => m.neutral).find((k) => k !== undefined && markFamilyOf(k) === ZONE_AURA) ?? ZONE_AURA;
  const h = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: card.name, card: card.heading, class: 'Graze', phase: 'live', shape: { kind: 'circle', x: z.x, y: z.y, r: z.r },
    liveAt: tick, endAt: z.until, once: false, raw: 0, effect: 'none', tellAt: tick,
    mark: { kind: word, shape: { kind: 'circle', x: z.x, y: z.y, r: z.r }, from: tick },
    own: { elite: true, form: 'zone', harm: false, g: 0, flock: 0, m: { k: 'stand' }, body: e.body },
  });
  z.hz = h.id;
}

/** The zone is over: its hazard is off the ground with it. */
function unzone(state: State, bag: EliteBag): void {
  const z = bag.zone;
  if (z && z.hz >= 0) {
    const h = hazardOf(state, z.hz);
    if (h) h.phase = 'spent';
  }
  bag.zone = null;
}

/**
 * A planted zone, once a tick: "While the zone is live, up to `SolarStandardTargets` 6 walking desert regulars
 * inside it gain `rally_speed_classes_up` and `rally_strike_class`" (l.275). A regular that comes into the zone
 * while fewer than the count are linked is linked to the zone's end.
 * PICK (l.20 pauses "the elite, all its clocks, and its marks" on a freeze and names no planted zone): the zone
 * is the staff's, not a clock of the body; it runs on while she is held, as the links the module keeps do.
 */
function tendZone(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag): void {
  const z = bag.zone;
  if (!z) return;
  if (state.clock.tick >= z.until) {
    unzone(state, bag);
    return;
  }
  // "The instant a boss or lord ... warning begins, every living elite halts, cancels any in-progress attack
  // tell, active ground hazard, rally link or pending summon" (ENEMIES-elites.md l.19): on the tick a warning
  // falls due a zone that is not over is tended no further (the keeper's rows O3067 and O4308): it lays no
  // ground, says no snap, lets no body go and asks no link. What it holds is `leave`'s, at the withdrawal on
  // the same tick; no end is told of any (`endAtWarning`). To undo: this line.
  if (warningDue(state)) return;
  groundZone(state, ctx, e, z);
  const held = bag.rallied.map((id) => enemyById(state, id)).filter((o): o is Enemy => o !== undefined && !o.gone && linked(state, o));
  // "Links break if a regular leaves 3.20 L" (l.275): the host lets go of the bodies that stand out of the zone,
  // those alone (Host.unlink with targets, ../frame.ts); a body that comes back in is a body that comes in.
  const out = held.filter((o) => hypot(o.pos.x - z.x, o.pos.y - z.y) > z.r);
  if (out.length > 0) {
    snap(state, ctx, e, bag, out);
    host.unlink(e, out);
  }
  bag.rallied = held.filter((o) => !out.includes(o)).map((o) => o.id);
  const room = z.targets - bag.rallied.length;
  if (room <= 0) return;
  const come = eligibleNear(state, host, z, z.r, z, bodyOf(e.body)?.land ?? null).slice(0, room);
  if (come.length === 0) return;
  host.link(e, come, z.until, z.speedOnly);
  for (const o of come) bag.rallied.push(o.id);
}

/**
 * "At 1.50 s after S1, one harmless bone chime pulse refreshes the next-Graze boost on each living linked statue
 * that spent it (no new links, no stacking, per `Marching Rally`)" (l.554): the bodies this rally linked that
 * live and are linked still are linked again, each to the end its own link has, as the War Banner's hand
 * refreshes its own.
 */
function refresh(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag): void {
  if (bag.refreshAt < 0 || state.clock.tick < bag.refreshAt) return;
  bag.refreshAt = -1;
  // Each link keeps its own end (LR80, LEAD-RULINGS.md l.106: "every clock of a body stands while THAT body is
  // held"; the enemies' builder's finding of Dec 5, 2026, 6:28 AM MT): a link's end is a clock of the LINKED
  // body, which the module moves when that body is held; the pulse is the caster's, which `hold` moves. So a
  // pulse that comes after the end the caster first laid (`bag.rallyUntil`) is not dropped: it passes over
  // whatever link lives still, and it lays "no new links" (l.554): each one again to the end it has. The end
  // is the module's record of the link (`ai.rallyUntil`, what Host.link writes and `linked` of ../hand.ts
  // reads); a body with none, or one that is over, is no living link of this rally. Links of one end go in
  // one call, in the order of their ends.
  const tick = state.clock.tick;
  const endOf = (o: Enemy): number => {
    const until = o.ai['rallyUntil'];
    return typeof until === 'number' ? until : tick;
  };
  const live = bag.rallied.map((id) => enemyById(state, id)).filter((o): o is Enemy => o !== undefined && !o.gone && linked(state, o) && tick < endOf(o));
  if (live.length === 0) return;
  for (const until of [...new Set(live.map(endOf))].sort((a, b) => a - b)) host.link(e, live.filter((o) => endOf(o) === until), until, false);
  // The contract's Enemy.rallyRefreshedAt (R130; types.ts: "the tick on which a rally's refresh last passed over
  // this linked body ... Written by the body's owner alone ..., on the tick of the refresh"; the lead's order of
  // Dec 4, 2026, 11:03 PM MT; the enemies' builder's line of Dec 5, 1:25 AM MT): on EVERY living link of this
  // rally, its boost used or not. Host.unlink takes it off beside rallyUntil (../index.ts): no line here.
  for (const o of live) o.rallyRefreshedAt = state.clock.tick;
  // CONTRACT 3, V2: 'cadence', "once a cast, on the tick of its refresh pulse (l.554)" (events.ts, ENEMY_BEATS;
  // SOUND.md l.577: "every 1.50 s while the rally holds"): sent when the pulse finds a link to refresh.
  ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'cadence' });
}

/**
 * A link is cut before its time while its caster lives: the contract's moment 'linksSnap' (contract 3, V2,
 * events.ts ENEMY_BEATS; the mapper's row O451: a beat of the second hand's cards is the hand's to send), said
 * before the host lets go. The plan cuts a link so on three lines: l.57 ("active Shield-Wall Rally links snap
 * immediately"), l.542 ("any active `Harmonic Cadence` rally links on LA8 statues snap instantly") and l.275
 * ("links break if a regular leaves 3.20 L"). "Active": the bodies this hand linked that live and are linked
 * still on this tick (`linked`, ../hand.ts); with none there is no link to snap and nothing is said, and a
 * link that ran out is none. The snap of a caster that is killed is the module's own (../index.ts; agreed
 * with its agent by mail, Dec 3, 2026, 2:07 PM MT): no death comes this way.
 * PICK (l.275 names no count for several regulars that leave on one tick; SOUND.md l.474 hears "several taut
 * cords part at once" as one cue): said once a tick, the caster's own, however many links end on it.
 */
function snap(state: State, ctx: Ctx, e: Enemy, bag: EliteBag, cut?: readonly Enemy[]): void {
  const live = cut ?? bag.rallied.map((id) => enemyById(state, id)).filter((o): o is Enemy => o !== undefined && !o.gone && linked(state, o));
  if (live.length > 0) ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'linksSnap' });
}

/**
 * His list holds his living links and no more: a body whose link is over, run out in its own time, is taken off
 * it, as is one that is gone. The list is what tells his links from another's (`linked` of ../hand.ts is true
 * "whoever laid it"): were a body left on it past its link, a link the War Banner of his land lays on that body
 * afterwards would be read as his, and his next Recovery would say a snap that cuts nothing (l.57, "active
 * Shield-Wall Rally links snap immediately"; the lead's line el52 of Dec 11, 2026, 3:50 PM MT).
 * PICK (l.57 says the links "snap immediately" and names no tick on which a link that ran out leaves his
 * list; work/reports/elites_builder.md, ELITES 136, PICK 1): asked in the hand's own tick, before any body
 * thinks, and not in his think: a held body does not think while its links run on, and a Banner that thinks
 * before him on the tick his link ends would link the body first. A rally links only a body with no link, so
 * none lays one between the end of his and this. To undo: the one line of `tick` that asks it, and `shed`.
 */
function shed(state: State, bag: EliteBag): void {
  bag.rallied = bag.rallied.filter((id) => {
    const o = enemyById(state, id);
    return o !== undefined && !o.gone && linked(state, o);
  });
}

/** The links this body laid are ended: none is left to refresh. */
function forget(state: State, bag: EliteBag): void {
  bag.rallied = [];
  bag.refreshAt = -1;
  unzone(state, bag);
}

/**
 * "With clear straight lane" (l.108, l.174, l.372, l.439; l.240 "with straight clear path", l.507 "with clear
 * path": the When of every card whose body travels): the host is asked the way of the whole travel along the
 * locked bearing, and no solid may stand in it.
 * A solid that comes after the lock still halts the rush (l.111).
 */
/**
 * "With clear line of sight" (the When of Chain-Collar Lash, l.85, and of Sunburst Split-Orb, l.283); "with
 * unobstructed centre sightline" (Crossed Hex-Wands, l.140); "with clear centre sightline" (Crystal Hail Fan,
 * l.338; Armillary Ring-Volley, l.483); "with unobstructed sightline" (Tri-Orb Barrage, l.404).
 * The manager's BUILD-31, item 7c: "An attack's sight is cut only by what would clip that attack, never by a
 * pillar or a prop" (LR71, "stop no shot, mark or weapon"). What clips an attack is `wallsOf` above (l.20): a
 * wall, and for a shot a thing laid for a time that stops shots (the Sand Ridge).
 * PICK (l.140, l.338 and l.483 say "centre sightline"; l.85, l.283 and l.404 name no width): the sight is the
 * line from the body's middle to the rider's, of no width, for all six. To undo: hand the attack's half width
 * to openTo here.
 */
function inSight(state: State, e: Enemy, card: Card): boolean {
  if (!card.sight) return true;
  const dx = state.rider.pos.x - e.pos.x;
  const dy = state.rider.pos.y - e.pos.y;
  const d = hypot(dx, dy);
  if (!(d > 0)) return true;
  const shots = card.acts[0]!.marks.some((m) => m.form === 'shot');
  return openTo(wallsOf(state, shots), e.pos.x, e.pos.y, dx / d, dy / d, d) >= d;
}

/**
 * The box round a shape, sides along the axes: the least and the most of its x and of its y. Exact for each
 * kind the contract holds: a sector's is its apex (its inner arc's ends when it has an inner radius), its
 * outer arc's two ends, and the arc's own farthest point along each axis that the arc spans.
 */
function boxRound(s: AnyShape): { x0: number; y0: number; x1: number; y1: number } {
  if (s.kind === 'circle') return { x0: s.x - s.r, y0: s.y - s.r, x1: s.x + s.r, y1: s.y + s.r };
  if (s.kind === 'ring') return { x0: s.x - s.rOuter, y0: s.y - s.rOuter, x1: s.x + s.rOuter, y1: s.y + s.rOuter };
  if (s.kind === 'capsule') return { x0: Math.min(s.x0, s.x1) - s.r, y0: Math.min(s.y0, s.y1) - s.r, x1: Math.max(s.x0, s.x1) + s.r, y1: Math.max(s.y0, s.y1) + s.r };
  if (s.kind === 'box') {
    // The corners: the middle plus and minus the half length, plus and minus the unit normal times the half width.
    const len = hypot(s.hx, s.hy);
    const nx = len > 0 ? (-s.hy / len) * s.w : 0;
    const ny = len > 0 ? (s.hx / len) * s.w : s.w;
    const ax = Math.abs(s.hx) + Math.abs(nx);
    const ay = Math.abs(s.hy) + Math.abs(ny);
    return { x0: s.x - ax, y0: s.y - ay, x1: s.x + ax, y1: s.y + ay };
  }
  const ux = cos(s.dir);
  const uy = sin(s.dir);
  const within = cos(s.halfAngle);
  const xs: number[] = [];
  const ys: number[] = [];
  const at = (r: number, cx: number, cy: number): void => {
    xs.push(s.x + r * cx);
    ys.push(s.y + r * cy);
  };
  for (const side of [-1, 1]) {
    const a = s.dir + side * s.halfAngle;
    at(s.rOuter, cos(a), sin(a));
    at(s.rInner, cos(a), sin(a));
  }
  // The arc reaches farthest along an axis where it crosses it: the axis lies in the sector when its bearing
  // is within the half angle of the sector's own.
  for (const [cx, cy] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) if (cx * ux + cy * uy >= within) at(s.rOuter, cx, cy);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/**
 * "A tell starts only when the full hurt shape is readable ... Attack attempts blocked by walls, obscured by
 * UI, or denied room do not enter wind-up" (ENEMIES-behaviours.md l.37), for a card that is bound to it
 * (./cards.ts `whole`: the Heavy Cleave, by the lead's ruling of Dec 3, 2026, 10:09 PM MT on the mapper's row
 * O879 b: "how many Heavy Cleave tells BEGIN with any part of the fan outside the window or under the
 * interface (the top strip, the boss bar, the stick) ... the mend in the rule that starts the tell"). Every
 * shape of the act that hurts, as it would lie were it laid on this tick (`askedOf`) and as it is painted,
 * lies whole in the rectangle shown (State.view) and below the top strip's lower edge (work/CAMERA.md:
 * base.hudTop is the strip's height at 1.00x, so times the zoom on the ground; up is the lesser y; the
 * director's ring reads it so, ../../director/index.ts ringMark).
 * As it is painted: "Every floor mark that can hurt the rider is painted as the card's shape grown outward by
 * `mark_paint_outset_L` on every side, as a true offset (round corners)" (BALANCE-feel.md l.189; the rider's
 * hurt circle and the ClearancePad, so it is every place his middle can be hurt from with the pad of l.39).
 * The box round a true offset is the shape's own box, that much wider on every side.
 * PICK (the ruling names "the top strip, the boss bar, the stick"; the rules hold one line of the interface,
 * State.view.base.hudTop, which work/CAMERA.md lays as the strip with the boss's block whether a boss stands
 * or not): the fan keeps clear of that whole height, so it is clear of the top strip and of a boss's bar. The
 * rules hold no place of the stick (LR338: it is drawn where the thumb lands), so no rule can ask it; the
 * contract lacks it. To undo: the line of `top`.
 * PICK (l.37 and the ruling name no margin past the paint): the painted outline itself: a painted fan that
 * touches the edge from inside begins.
 * THE HUD'S PARTS OVER THE FIELD (the mapper's row O925; the manager's BUILD-44, 2 and 3; R82): "obscured by
 * UI" is also a part of the HUD that lies over the field under the strip (the rows of slots). The contract
 * hands them on the ground now (`hudOverGround`: every member is taken and no name read, as the module's own
 * guard of a body reads them, ../index.ts `underHud`), and no painted shape of the act lies under one.
 * PICK (l.37 gives "obscured" no measure, and the parts are rectangles): the box round the painted shape
 * against each rectangle, a box that only touches one being clear, as the module's guard reads a body's box.
 * The box is never less than the shape: where a corner of the box lies under a part and the shape's own
 * outline does not, the card waits though nothing of it is hidden. To undo: the loop over `parts`.
 */
function inFull(state: State, ctx: Ctx, card: Card, act: Act, lock: Lock): boolean {
  if (!card.whole) return true;
  // The marks `askedOf` asks the rider's way out for on the act's first tick, each by what it puts on the ground.
  for (const m of act.marks) {
    if (m.cls === null || m.ends > 0 || m.asks === true) continue;
    if (!paintedOf(state, m, lock).every((shape) => shown(state, ctx, shape))) return false;
  }
  return true;
}

/**
 * What a mark puts on the ground to be read, were it laid on this tick: the shape it is told with, and with it
 * the footprint it prints where it prints one of its own (`printedOf`; `lay` writes it as Hazard.mark.shape).
 * A rush, a lash and a strip print "their card's rectangle as the contract's box" (BUILD-36; the lead's order
 * of Dec 3, 2026, 5:27 PM MT, point 1), square at its ends, and the shape that is told and hurts is that
 * same box (./cards.ts `lane`; row O785: the stand-in, round at its ends, has ended). The card's shape is the
 * rectangle ("Charge lane", "Fissure strip": ENEMIES-elites.md l.86, l.109, l.252), so "the full hurt shape"
 * of ENEMIES-behaviours.md l.37 is read by it: a lane whose corner alone lies under the strip is not whole to
 * be read (the mapper's row O925: the second measure found one such start, a Glamour Spear-Vault). The two
 * are handed on side by side all the same, so that a print that one day differs from its tell is read too.
 * A shot prints the ground its disk sweeps, which is the shape it is told with: one shape.
 */
function paintedOf(state: State, m: Mark, lock: Lock): AnyShape[] {
  const laid = shaped(state, m, lock);
  return printedOf(m, laid.motion) !== null && laid.line ? [laid.shape, rect(laid.line)] : [laid.shape];
}

/**
 * One shape that hurts, as it is painted, is whole in what the window shows on this tick: inside the rectangle
 * shown, below the top strip, under no part of the HUD (`inFull` above says each line and its PICKS).
 * It is asked of every tell this hand begins, the first of a card and each that begins later in it (the
 * mapper's row O925, the second stage; BUILD-44, 3 "then the rest card by card"; ENEMIES-behaviours.md l.37
 * names no first tell: "A tell starts only when the full hurt shape is readable"): `lateShown` for a mark laid
 * with a tell of its own while its card is under way, `layPools` for a Troll's pool, the chain for the finish a
 * rush links into, `died` for the ring of a felled veteran.
 */
function shown(state: State, ctx: Ctx, shape: AnyShape): boolean {
  const v = state.view;
  const top = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  const paint = ctx.data.number('mark_paint_outset_L');
  // The box round the shape. It is an AnyShape and no HazardShape: this reader is asked only of shapes this
  // hand makes itself before they are hazards (`paintedOf`, a pool, a felled veteran's ring), none of which
  // has a hole, so it fills none and tsc holds that no holed shape reaches it (the keeper's row O2022; it
  // filled one with wholeOf from the contract's flip of Hazard.shape until Dec 9, 2026).
  const b = boxRound(shape);
  if (b.x0 - paint < v.x - v.w / 2 || b.x1 + paint > v.x + v.w / 2 || b.y0 - paint < top || b.y1 + paint > v.y + v.h / 2) return false;
  for (const p of hudOverGround(state)) {
    if (b.x1 + paint > p.x && b.x0 - paint < p.x + p.w && b.y1 + paint > p.y && b.y0 - paint < p.y + p.h) return false;
  }
  return true;
}

function clearLane(e: Enemy, host: Host, act: Act, lock: Lock): boolean {
  if (act.rush <= 0) return true;
  // The host's share of a way: 1 when nothing stands in it (../frame.ts).
  return host.way(e, lock.ux * act.rush, lock.uy * act.rush) >= 1;
}

/** The pools of a name in play, pending or live, whoever laid them (l.177: the cap is "across all Troll moves"). */
function poolsInPlay(state: State, pool: Pool): number {
  let n = 0;
  for (const h of state.hazards) if (h.own['pool'] === pool.of && h.phase !== 'spent') n += 1;
  return n;
}

/**
 * A footprint that may hold a new thing of the land (ENEMIES-behaviours.md l.519, l.523): on no solid, on no
 * pending or live thing that stays, on no site of a rule that the module keeps at rest, and on no site of
 * this body that still rests.
 * PICK (l.519 "may not overlap another pending or live rule footprint": the state names no rule footprint):
 * a hazard that stays after its body (`own.stays`, the module's word of ../frame.ts) is one. To undo: the
 * second line below.
 * RULED (the lead, Dec 3, 2026, 4:12 PM MT, by the cards' own words): each of an elite's own things is laid
 * "obeying `LandRule.SiteRest` 1.50 s" (ENEMIES-elites.md l.143 the glyph, l.177 and l.192 the Troll's pools,
 * l.243 and l.254 the ridge), so a site at rest refuses it, and by "any intersection of shapes" (l.523): the
 * module's mark of a site at rest (`own.rest`, ../landrule.ts restSite) is read by the footprint it carries
 * (`own.site`), not by its own shape of no size.
 * PICK (l.523 `LandRule.SiteRest`: the state keeps nothing of a hazard that ended): the sites of an elite's
 * own things (a pool, the glyph) rest in the bag of the body that laid them, and go with it. The site of a
 * land's rule (the snag, the ridge) rests with the module (../frame.ts, Host.rest; `seedPatch`, `seedRidge`).
 */
function siteFree(state: State, ctx: Ctx, bag: EliteBag, p: Vec, r: number): boolean {
  const free = ctx.modules.field.freePlace?.(state, ctx, p, r);
  if (free !== undefined && (free.x !== p.x || free.y !== p.y)) return false;
  for (const h of state.hazards) {
    if (h.phase === 'spent') continue;
    if (h.own['rest'] === true) {
      if (shapeTouches(h.own['site'] as unknown as AnyShape, p, r)) return false;
    } else if (h.own['stays'] === true && shapeTouches(h.shape, p, r)) return false;
  }
  return !(bag.sites ?? []).some((s) => state.clock.tick < s.until && dist(s, p) < s.r + r);
}

/**
 * The Troll Bile Pools of a rush that is done (l.177): "Along his completed wake, samples candidate trail
 * spots at 1.50 L and his final stop endpoint (prioritising the final stop first on Levels 1 to 3)". The wake
 * is the way the body went ("using actual clipped travel", ENEMIES-behaviours.md l.519), so a rush cut at a
 * solid leaves a shorter one. A pool is a hazard of its own that stays after its Troll (`own.stays`), not a
 * mark of the cast: a freeze of the Troll does not hold it.
 * PICK (l.177 names the stop first on Levels 1 to 3 and no order from Level 4 on): from the level the cap
 * grows at, the spots in the wake's order and the stop last. To undo: `order` below.
 * CONTRACT 3, H3: `again: 'overlap'` is "Graze once per rider overlap"; H6: `tellAt`.
 */
function seedPools(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, pool: Pool, lock: Lock): void {
  const stop = { x: e.pos.x, y: e.pos.y };
  const len = Math.max(0, (stop.x - lock.ox) * lock.ux + (stop.y - lock.oy) * lock.uy);
  const spots: Vec[] = [];
  for (let d = pool.spot; d < len; d += pool.spot) spots.push({ x: stop.x - lock.ux * (len - d), y: stop.y - lock.uy * (len - d) });
  const later = state.meta.level.level >= pool.laterFrom;
  layPools(state, ctx, e, host, bag, card, pool, later ? [...spots, stop] : [stop, ...spots], NO_MOST);
}

/** No count of its own on the pools of one cast: the cap alone bounds them. */
const NO_MOST = -1;

/**
 * The Flank Bile Spill of a veteran's Belly Belch (l.192): "after S1, attempts up to `min(2, TrollBilePoolCap
 * - live_troll_pools, legal_sites)` elite-only Troll Bile Pools ... on opposite flanks of the 2.00 L ring edge
 * (90 degrees left and right of rider bearing)".
 * PICK (l.192 "after S1", and the Belch's S1 is its strike's first step, ./cards.ts; "of rider bearing" names
 * no tick, and the Belch's ring is round his feet with no locked line): the pools are attempted on the
 * strike's first tick, on the flanks of the bearing to the rider as he stands on that tick; a rider on the
 * Troll's own centre is read on the bearing locked at the tell. To undo: `u` below.
 */
function spillPools(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, spill: Spill, lock: Lock): void {
  const u = bearing(e.pos, state.rider.pos, { x: lock.ux, y: lock.uy });
  layPools(state, ctx, e, host, bag, card, spill.pool, spill.sites({ x: e.pos.x, y: e.pos.y }, u.x, u.y), spill.most);
}

/** Lay a pool at each of the sites in their order that the cap, the cast's own count and the site's checks let. */
function layPools(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, pool: Pool, order: Vec[], most: number): void {
  const tick = state.clock.tick;
  const cap = state.meta.level.level >= pool.laterFrom ? pool.capLater : pool.cap;
  bag.sites = (bag.sites ?? []).filter((s) => tick < s.until);
  let laid = 0;
  for (const p of order) {
    if (poolsInPlay(state, pool) >= cap || laid === most) return;
    if (!siteFree(state, ctx, bag, p, pool.r)) continue;
    // A pool is a tell of its own ("each legal pool locks a fixed 1.00 L diameter crimson acid-crest Landing
    // ring with a 0.74 s tell", l.177; a veteran's spill, "separately warned", l.192), so it begins whole in
    // the window or not at all (ENEMIES-behaviours.md l.37; O925, the second stage; `shown`).
    // PICK (l.177 names the spots "skipped by cap or site checks" and l.37 none of them): a spot whose
    // painted ring the window does not show whole is a spot skipped, as one its site refuses, and the next
    // spot of the order is asked. To undo: this line.
    if (!shown(state, ctx, { kind: 'circle', x: p.x, y: p.y, r: pool.r })) continue;
    const liveAt = tick + pool.tell;
    const endAt = liveAt + pool.live;
    // "Obeying `LandRule.SiteRest` 1.50 s, no overlap and `EscapeGap` 2.1 L" (l.177): a pool that would
    // leave the rider no way out is a spot skipped, as one its site or the cap refuses.
    if (!hasRoom(host, e, [{ shape: { kind: 'circle', x: p.x, y: p.y, r: pool.r }, from: liveAt, to: endAt }])) continue;
    laid += 1;
    // The word of its footprint is its maker's to write (the contract's types.ts, DANGER_MARK_KINDS, "'patch':
    // lingering ground, printed as a disc"; the lead's ruling of Dec 5, 2026, 7:52 AM MT: the Troll Bile Pools
    // are patches). The disc is a copy of the pool's own circle, from the tick its tell begins.
    // PICK (l.177, "each legal pool locks a ... Landing ring", "Graze once per rider overlap"; the contract's
    // "the patches of one cast share Hazard.group"): the pools of one wake name NO group. Hazard.group is the
    // word of one shared hit (H2) and the rider keeps a staying hazard's overlap by it, so under one number a
    // rider who walks from one pool of a wake into the next is grazed once for the two. To undo: one number a
    // wake, taken from its first pool's id.
    addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: card.name, card: card.heading, class: pool.cls, phase: 'tell', shape: { kind: 'circle', x: p.x, y: p.y, r: pool.r },
      liveAt, endAt, once: false, raw: host.raw(pool.cls), again: 'overlap', tellAt: tick,
      mark: { kind: 'patch', shape: { kind: 'circle', x: p.x, y: p.y, r: pool.r }, from: tick },
      own: { elite: true, form: 'pool', harm: true, g: 0, cast: bag.cast, flock: 0, m: { k: 'stand' }, pool: pool.of, stays: true },
    });
    bag.sites.push({ x: p.x, y: p.y, r: pool.r, until: endAt + pool.rest });
  }
}

/** What a ridge's bracket carries to the tick it packs: the solid to raise. Its ticks are the mark's own, `liveAt` to `endAt`. */
interface Packed extends JsonObject { x: number; y: number; hx: number; hy: number; r: number }

/**
 * "Drop pending or live land effects on an arena boundary or stage end, not merely because their source gets
 * hit" (ENEMIES-behaviours.md l.517). True on a tick one of the two falls on.
 * PICK (l.517 names no tick; ENEMIES-elites.md l.26: the elite uses its land's rule as the regulars do): the
 * very read of the regulars' Sand Ridges, ../ridges.ts `atBoundary` (its PICK says why each line): the clock
 * held 'cleared'; a fight's warning from the tick it ends on; a fight that is dying or dead. Written here
 * and not imported: a hand reads the frame, the contract, the data and ../hand.ts, nothing else of the
 * module's folder (the owner's rule; its word of Dec 4, 2026, 5:55 AM MT: "keep your own read with its PICK
 * naming ridges.ts atBoundary"). tests/sim/enemies/elites/ridge-crest.test.ts asks every state of its table
 * of that function too, so the two cannot part in silence. To undo: the body of this function.
 */
function landBoundary(state: State): boolean {
  if (state.clock.held === 'cleared') return true;
  const fight = state.boss;
  if (!fight) return false;
  if (fight.stage === 'warning') return state.clock.tick >= fight.warningUntil;
  return fight.stage === 'dying' || fight.stage === 'dead';
}

/**
 * The Sand Ridge a card attempts as its last strike ends (l.243, l.254; ENEMIES-behaviours.md l.562): across
 * the locked bearing, its near face `ahead` L forward of the stopped feet or of the strip's far tip. It is
 * warned by a neutral bracket for its tell, a hazard that never hurts and stays after its body; at the
 * tell's end `packRidges` raises the solid. Omitted cleanly when the cap, the placement or the way out fails
 * (`ridgeSiteOpen`, the last test, asked only of a site that passed the others).
 * The bracket is the contract's solid to be (../../contract/types.ts, Hazard.effect 'solid', 3B: "Its shape
 * is the very footprint of the barrier its maker raises through the field at `liveAt`, and `liveAt` and
 * `endAt` are the ticks that barrier stands from and until ... its maker keeps the hazard to `endAt` for the
 * scene"), as the regulars' ridge is (l.26, "the exact mark, sizes, times"): one hazard is the ridge from its
 * tell's first tick to its solid's last, so the crest is drawn by it, the rider's way out reads it in its
 * tell as a solid from `liveAt`, and no crest stands with no mark over it (MEASURED red by the owner on the
 * real loop, Dec 4, 2026, 5:49 AM MT: 120 ticks of an Obsidian Scarab-Guard's crest with no hazard, while
 * the bracket was a mark of effect 'none' that ended with its tell).
 *  - "If a Ram ended on a solid, do not spawn behind or through it": a rush that was cut leaves none.
 *  - "the whole shape and both tips on visible, open floor, clear of current marks and solids": no solid and
 *    no mark that is pending or live under any part of it; its site has rested (`siteFree`).
 *  - "at least one route around a tip at the way-out width: 1.63 L between the tip and a damage shape, 1.16 L
 *    between the tip and another solid": one tip at least is that far from every solid and every mark that hurts.
 * PICK (l.562 words the open floor and names no test of it): the ridge is tested as the circles of its depth
 * along its spine, a depth's half apart, each by the field's `freePlace`; a tip's way out is the field's
 * answer for a body as wide as the gap, set beyond the tip. To undo: `spine` and `wayOut` below.
 * ONE COUNT, ONE CAP (ENEMIES-elites.md l.26: the land's rule "with the exact ... caps ... of the carrier
 * card", "counted across regulars and elites together"; ENEMIES-behaviours.md l.523: "Levels 1 to 3 use a cap
 * of one across the land, including pending reservations and visible instances"; the lead's ruling of Dec 4,
 * 2026, 6:00 AM MT on the owner's reading of its frame): the mark names the land's rule in `own.rule`, as
 * the regulars' ridge does, and the cap is asked of the frame's own count, ../landrule `ruleInPlay` under
 * `ruleCap`, so the regulars' hand and this one read one number. The mark is one hazard and carries no
 * `cast`: the frame counts a hazard with none by its own number (`ruleInPlay`; `layRule` writes `cast` on a
 * cast of several alone), and the body's count of its cards is no hazard's number, so two ridges could
 * share it and be counted one.
 */
/**
 * The last test of the lay (ENEMIES-behaviours.md l.562: "Omit it cleanly if the cap, safe-site, route or rest
 * test fails"; l.564, "at least one complete reachable route stays open through the full 2.00 s solid window";
 * the lead's order of Dec 5, 2026, 5:45 AM MT: "A site that closes the knight's last way is no legal safe site,
 * so at the lay it is not seeded: nothing laid, no place of the shared cap claimed, nothing told"): the rider's
 * way out with the ridge on the ground as it would be warned, a solid to be from its `liveAt` to its `endAt`
 * (contract 3B), and nothing more laid. The asking is of a hazard that is not laid: it is put on the list for
 * the call alone, with no number of the state taken for it, and taken off again; the reader writes nothing
 * and draws no random number (RiderModule.wayOut: "One pure function of the state"). Nothing is told: no
 * start stands yet, and the ridge that is seeded tells its one end at its tell's end (`ridgeRouteOpen`).
 * True where no rider's module answers (a bed).
 */
function ridgeSiteOpen(state: State, ctx: Ctx, init: Omit<Hazard, 'id'>): boolean {
  const rider = ctx.modules.rider;
  if (rider.wayOut === undefined) return true;
  state.hazards.push({ ...init, id: -1 });
  const open = rider.wayOut(state, ctx, []) !== null;
  state.hazards.pop();
  return open;
}

function seedRidge(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, ridge: Ridge, lock: Lock): void {
  if (bag.halt !== 0) return;
  if (ruleInPlay(state, RIDGES) >= ruleCap(state, ctx, 'LandRule.SandRidgesCap')) return;
  const tick = state.clock.tick;
  const from = ridge.tip === null ? { x: e.pos.x, y: e.pos.y } : { x: lock.ox + lock.ux * ridge.tip, y: lock.oy + lock.uy * ridge.tip };
  const r = ridge.deep / 2;
  const mid = { x: from.x + lock.ux * (ridge.ahead + r), y: from.y + lock.uy * (ridge.ahead + r) };
  // Across the bearing: the spine's half, so that the whole length is `long` with its round ends.
  const half = ridge.long / 2 - r;
  const hx = -lock.uy * half;
  const hy = lock.ux * half;
  const spine: Vec[] = [];
  for (let d = -half; d < half; d += r) spine.push({ x: mid.x - lock.uy * d, y: mid.y + lock.ux * d });
  const tips: Vec[] = [{ x: mid.x - hx, y: mid.y - hy }, { x: mid.x + hx, y: mid.y + hy }];
  spine.push(tips[1]!);
  bag.sites = (bag.sites ?? []).filter((s) => tick < s.until);
  // "Clear of current marks and solids" (ENEMIES-behaviours.md l.562): a mark that hurts nobody, slows nobody
  // and blocks nothing (effect 'none': a rally's ring, a zone's circle, a summon's spot) is no mark of that
  // line and takes no site from a ridge (the lead's ruling of Dec 5, 2026, 7:54 AM MT, its condition (1)),
  // as the regulars' ridge reads it (../ridges.ts). One that slows or will stand solid refuses it still.
  const marks = state.hazards.filter((h) => h.phase !== 'spent' && h.effect !== 'none');
  for (const p of spine) {
    if (!siteFree(state, ctx, bag, p, r)) return;
    if (marks.some((h) => shapeTouches(h.shape, p, r))) return;
  }
  const wayOut = (tip: Vec, sign: number): boolean => {
    const solid = { x: tip.x + sign * -lock.uy * (r + ridge.toSolid / 2), y: tip.y + sign * lock.ux * (r + ridge.toSolid / 2) };
    const free = ctx.modules.field.freePlace?.(state, ctx, solid, ridge.toSolid / 2);
    if (free !== undefined && (free.x !== solid.x || free.y !== solid.y)) return false;
    return !marks.some((h) => h.effect === undefined && h.own['harm'] !== false && shapeTouches(h.shape, tip, r + ridge.toDamage));
  };
  if (!wayOut(tips[0]!, -1) && !wayOut(tips[1]!, 1)) return;
  const at = tick + ridge.tell;
  const packed: Packed = { x: mid.x, y: mid.y, hx, hy, r };
  const init: Omit<Hazard, 'id'> = {
    ownerId: e.id, owner: 'enemies', attack: card.name, card: card.heading, class: 'Graze', phase: 'tell',
    shape: { kind: 'capsule', x0: tips[0]!.x, y0: tips[0]!.y, x1: tips[1]!.x, y1: tips[1]!.y, r },
    liveAt: at, endAt: at + ridge.solid, once: false, raw: 0, effect: 'solid', tellAt: tick,
    // "0.70 s neutral broken tan bracket bounds a 1.50 L ridge" (ENEMIES-behaviours.md l.562): the contract's
    // neutral word for it (../../contract/types.ts, NEUTRAL_MARK_KINDS, 'bracket'), which the hazard's maker
    // writes (the lead's ruling of Dec 5, 2026, 7:52 AM MT). The shape that is drawn is the ridge's own
    // footprint, a copy; it stands on the one hazard from its tell's first tick to its crest's last.
    mark: { kind: 'bracket', shape: { kind: 'capsule', x0: tips[0]!.x, y0: tips[0]!.y, x1: tips[1]!.x, y1: tips[1]!.y, r }, from: tick },
    own: { elite: true, form: 'ridge', harm: false, g: 0, flock: 0, m: { k: 'stand' }, ridge: packed, stays: true, body: e.body, rule: RIDGES },
  };
  if (!ridgeSiteOpen(state, ctx, init)) return;
  const h = addHazard(state, init);
  ctx.emit({ type: 'attackBeat', id: e.id, hazard: h.id, body: e.body, attack: RIDGES, class: 'none', beat: 'tell', pos: { x: mid.x, y: mid.y }, liveAt: at });
  // The site rests from the solid's end (l.523). The ridge is the land's rule (own.rule), so its site rests
  // with the module (../frame.ts, Host.rest: the hazard's own footprint as the module's mark, where the land's
  // own ridges' read of a free site and every hand's sees it; row O1093). A host with no `rest` (a bed of one
  // hand) has the hand keep it in its own list, as the frame words the snag's. A ridge that crumbles ends its
  // rest with it (`unrest`).
  if (host.rest) host.rest(e, h);
  else bag.sites.push({ x: mid.x, y: mid.y, r: ridge.long / 2, until: at + ridge.solid + ridge.rest, of: h.id });
}

/**
 * The rest of a crumbled ridge's site ends with it.
 * PICK (ENEMIES-behaviours.md l.523, "use `LandRule.SiteRest` 1.50 s from the end of the live phase", names no
 * rest for a ridge that never stood; l.564, "go straight to harmless crumble"): a ridge that crumbles had no
 * live phase, and its site hosts the next at once, as the land's own ridge's does (../ridges.ts, crumble: "the
 * rest of a site no crest stood on with it"). The module's mark of the rest names the ridge (`own.of`); a
 * bed's list names it too (Site.of). To undo: the call of this in `packRidges`.
 */
function unrest(state: State, h: Hazard): void {
  for (const rest of state.hazards) if (rest.own['rest'] === true && rest.own['rule'] === RIDGES && rest.own['of'] === h.id) rest.phase = 'spent';
  const bag = enemyById(state, h.ownerId)?.ai['elite'] as unknown as EliteBag | undefined;
  if (bag?.sites) bag.sites = bag.sites.filter((s) => s.of !== h.id);
}

/**
 * The site of the land's rule beside the regulars' (ENEMIES-elites.md l.26: an elite that uses its land's
 * regular rule uses it with the "placement" and "`LandRule.SiteRest` 1.50 s on stationary overlapping
 * footprints" of ENEMIES-behaviours.md; l.519, "Newly placed rule effects may not overlap another pending or
 * live rule footprint, or obscure another mark"; l.523, "before the same footprint may host another instance
 * (any intersection of shapes counts as the same site)"). The regulars' hand says its effects on their
 * hazards, and they are read here by those words (the owner's ../landrule.ts; its note of Dec 3, 2026, 9:09
 * AM MT for `own.rule`): `own.rule`, a rule's effect or the rest of its site; `own.rest` with `own.site`, the
 * footprint that rests; `own.claim`, a claim that has no footprint yet.
 * PICK (l.519, "obscure another mark", names no measure; the owner's pick for the regulars, kept the same):
 * a mark of an attack in its tell is obscured where the two shapes meet. To undo: the last test below.
 */
function ruleSiteFree(state: State, p: Vec, r: number): boolean {
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || h.phase === 'spent') continue;
    if (typeof h.own['rule'] === 'string') {
      if (h.own['rest'] === true) {
        if (shapeTouches(h.own['site'] as unknown as AnyShape, p, r)) return false;
      } else if (h.own['claim'] !== true && shapeTouches(h.shape, p, r)) return false;
    } else if (h.phase === 'tell' && h.effect === undefined && shapeTouches(h.shape, p, r)) return false;
  }
  return true;
}

/**
 * The slow patches in play that count under a patch's cap, warned or live, whoever laid them: for a thing of
 * an elite's own, those of its name; for the land's rule, every slow patch of the enemies that is no such thing.
 */
function patchesInPlay(state: State, patch: Patch): number {
  let n = 0;
  for (const h of state.hazards) {
    if (h.effect !== 'slow' || h.owner !== 'enemies' || h.phase === 'spent') continue;
    const named = h.own['patch'];
    if (patch.rule ? named === undefined || named === patch.of : named === patch.of) n += 1;
  }
  return n;
}

/**
 * The slow patch a card attempts (./cards.ts `Patch`): the Briar Snag "strictly once at the final completed
 * lunge stop" (l.111), the Hex-Cross Root Glyph "at the exact crossing point where both bolts intersect"
 * (l.143). A hazard of its own that never hurts (`effect: 'slow'`, CONTRACT 3, H5), warned for its tell, live
 * for its time, and it stays after its body (`own.stays`): its card gives its time and nothing that ends it.
 * "If unavailable, the lunge brakes cleanly with no snag"; "if cap is full or placement fails, both rays
 * still fire cleanly with no glyph".
 *  - The cap: the card's own two numbers and the level the greater begins at; the snag's is the land's
 *    ("across regulars and elites"), the glyph's its own ("so it never consumes regular
 *    `LandRule.BriarSnagsCap`").
 *  - "Obeying `LandRule.SiteRest`, no overlap with walls or other snags": `siteFree`, and no other slow patch.
 *  - "A way round it at `EscapeGap`, the patch counted as a solid (1.63 L to a damage shape, 1.16 L to a solid
 *    or another patch)": on one side at least, across the locked bearing, the gap to every solid and every
 *    other patch is the one and to every mark that hurts the other.
 * PICK (`LandRule.BriarSnagsCap`, "across regulars and elites": the state names no snag): every slow patch
 * of the enemies is a snag but one that says it is an elite's own thing (`own.patch`, the glyph's name). To
 * undo: `patchesInPlay`.
 * PICK (l.111 "at the final completed lunge stop", beside "solid tree trunks or walls halt that lunge"): a
 * lunge a solid halted is not completed and leaves none, as a rush that was cut leaves no ridge. To undo: the
 * first line below.
 * PICK (l.143 words the place and no tick; "both rays still fire cleanly with no glyph" sets the attempt no
 * later than the release, and the glyph's tell is all but the bolts' time of flight): the glyph is attempted
 * on the first tick of the first cast's strike, as the bolts leave. To undo: the call in `playOn`.
 * PICK (l.143 "where both bolts intersect"; "clipped individually at solid boundary walls"): the place is
 * where the lines of the cast's two bolts cross; a bolt whose line ends short of it, by its length or at a
 * wall, crosses nothing and leaves no glyph. The cast's own bolts are not counted against the way round:
 * they cross on it by the card's own words. To undo: `crossing` below.
 * PICK (the same as the ridge's, `RIDGES` above): the hazard keeps its card's name and the snag's warning
 * goes under the rule's (SOUND.md A055, "each time an enemy of the land starts the land rule"); the glyph is
 * "separately named" and the sound keys no warning of it, so it sends no beat of an attack (under the card's
 * name it would sound the card's tell a second time, as a pool). Each sends the body's own moment
 * (`enemyBeat`, V2: "sent on the tick their slow patch is laid"). To undo: the two emits below.
 * The land's rule is said on its hazard as the regulars' hand says it (`own.rule`, the rule's name; the
 * owner's note of Dec 3, 2026, 9:09 AM MT), so that the regulars' count of the one cap holds the Wolf's snag.
 */
function seedPatch(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, patch: Patch, lock: Lock): void {
  if (patch.at === 'stop' && bag.halt !== 0) return;
  const tick = state.clock.tick;
  const cap = state.meta.level.level >= patch.laterFrom ? patch.capLater : patch.cap;
  if (patchesInPlay(state, patch) >= cap) return;
  const own = (h: Hazard): boolean => h.ownerId === e.id && h.own['elite'] === true && h.own['cast'] === bag.cast;
  const p = patch.at === 'stop' ? { x: e.pos.x, y: e.pos.y } : crossing(state.hazards.filter((h) => own(h) && h.phase !== 'spent' && h.own['form'] === 'shot'));
  if (p === null) return;
  bag.sites = (bag.sites ?? []).filter((s) => tick < s.until);
  if (!siteFree(state, ctx, bag, p, patch.r)) return;
  if (patch.rule && !ruleSiteFree(state, p, patch.r)) return;
  const others = state.hazards.filter((h) => h.phase !== 'spent' && !own(h));
  if (others.some((h) => h.effect === 'slow' && shapeTouches(h.shape, p, patch.r))) return;
  const wayRound = (sign: number): boolean => {
    const sx = sign * -lock.uy;
    const sy = sign * lock.ux;
    const gap = { x: p.x + sx * (patch.r + patch.toSolid / 2), y: p.y + sy * (patch.r + patch.toSolid / 2) };
    const free = ctx.modules.field.freePlace?.(state, ctx, gap, patch.toSolid / 2);
    if (free !== undefined && (free.x !== gap.x || free.y !== gap.y)) return false;
    if (others.some((h) => h.effect === 'slow' && shapeTouches(h.shape, gap, patch.toSolid / 2))) return false;
    const rim = { x: p.x + sx * patch.r, y: p.y + sy * patch.r };
    return !others.some((h) => h.effect === undefined && h.own['harm'] !== false && shapeTouches(h.shape, rim, patch.toDamage));
  };
  if (!wayRound(-1) && !wayRound(1)) return;
  const liveAt = tick + patch.tell;
  const endAt = liveAt + patch.live;
  // The land's rule is a follow-up of the frame's (../frame.ts, Host.follow; ENEMIES-behaviours.md l.519: "A
  // delayed follow-up consumes one `WarningBudget` place from its tell to the last possible harmful hit, slow
  // or block, transferring the parent place when one is still held rather than counting twice ... the rider
  // must keep a reachable `EscapeGap` ... If a follow-up cannot meet the tests, use the plain parent result"):
  // the module gives it the body's place, or a free one, and asks the rider's way out with it on the ground;
  // with neither "the lunge brakes cleanly with no snag" (l.111). The snag says the place is its own
  // (`own.place`, the owner's note of Dec 3, 2026, 10:09 AM MT). An elite's own glyph is no rule of the land:
  // it lies on its Witch's place, which she holds while her bolts fly. A host with no `follow` (a bed of one
  // hand) has the hand lay the snag itself, as the frame words it.
  // A land's rule laid as one hazard names its rule and no cast (row O1092; D's word of Dec 4, 2026, 6:14 AM
  // MT): the frame's count of a rule in play (../landrule.ts ruleInPlay; ENEMIES-behaviours.md l.523) reads a
  // number under own.cast as the one name of a cast of several hazards, and a hand's cast number is one
  // body's own count, alike on two bodies. The Witch's own glyph is no rule and keeps her cast's number.
  const follow = patch.rule ? host.follow : undefined;
  const init: Omit<Hazard, 'id'> = {
    ownerId: e.id, owner: 'enemies', attack: card.name, card: card.heading, class: 'Graze', phase: 'tell', shape: { kind: 'circle', x: p.x, y: p.y, r: patch.r },
    liveAt, endAt, once: false, raw: 0, effect: 'slow', share: ctx.data.number(patch.share), tellAt: tick,
    // The word of its footprint, its maker's to write: "a patch that slows (an effect) carries 'patch' all the
    // same" (the contract's types.ts, DANGER_MARK_KINDS; the lead's ruling of Dec 5, 2026, 7:52 AM MT: the
    // Briar Snags and the Hex-Cross Root Glyph are patches). One patch is its cast alone: no group.
    // T52: the word is the card's own (./cards.ts `Patch.word`): 'patch' for the Briar Snag, 'patch.cross' for
    // the Witch's glyph alone, a word of the patch's family (the contract's marks.ts, markFamilyOf) on the same
    // disc, so a reader that knows the family alone reads the patch it read before.
    mark: { kind: patch.word, shape: { kind: 'circle', x: p.x, y: p.y, r: patch.r }, from: tick },
    own: { elite: true, form: 'patch', harm: false, g: 0, flock: 0, m: { k: 'stand' }, patch: patch.of, stays: true, body: e.body, ...(patch.rule ? { rule: patch.of } : { cast: bag.cast }), ...(follow ? { place: true } : {}) },
  };
  const h = follow ? follow(e, init) : addHazard(state, init);
  if (h === null) return;
  // The body's place is the snag's from this tick: the hand holds none and gives none back.
  if (follow) bag.place = false;
  // The rest of a rule's site is the module's where it keeps one (../frame.ts, Host.rest: the footprint at
  // rest from the hazard's `endAt`, seen by every rule's `siteFree`, the land's and every hand's, and it does
  // not go with the body); `ruleSiteFree` above reads it. The glyph is no rule of the land and rests in the
  // bag, as a snag does under a host with no `rest` (a bed of one hand).
  if (patch.rule && host.rest) host.rest(e, h);
  else bag.sites.push({ x: p.x, y: p.y, r: patch.r, until: endAt + patch.rest });
  // D6 of Land 2 (the keeper's row O2392; MEASURED on the kiter's ride of LA2.6, Dec 9, 2026: a Thorn Archer's
  // Briar Snags laid on the glyph's site inside the site's rest): the glyph is laid "obeying
  // `LandRule.SiteRest` 1.50 s" (ENEMIES-elites.md l.143), and the rest is of the site, whoever comes to it
  // next (ENEMIES-behaviours.md l.523: "before the same footprint may host another instance (any intersection
  // of shapes counts as the same site)"). The bag's note above is read by this Witch's next glyph alone; the
  // land's rule and every other hand ask the module's reader (../landrule.ts siteFree), which reads the
  // module's mark of a site at rest. So the glyph's site rests with the module too, laid here by the one who
  // lays the effect (the enemies' builder's word of Dec 9, 2026, 4:14 PM MT), under the glyph's own name: no
  // rule's count holds a rest (ruleInPlay), it shows nothing, slows nothing and hurts nothing. The rest's
  // length is the module's, the one `LandRule.SiteRest` of both cards' lines. Held by
  // tests/sim/enemies/elites/glyph-site-rest.test.ts.
  if (!patch.rule) restSite(state, ctx, e, patch.of, card.heading, h.shape, endAt, h.id);
  if (patch.rule) ctx.emit({ type: 'attackBeat', id: e.id, hazard: h.id, body: e.body, attack: patch.of, class: 'none', beat: 'tell', pos: { x: p.x, y: p.y }, liveAt });
  ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: patch.beat });
}

/** Where the lines of two shots cross, within what is open of each; null when they are not two or do not cross. */
function crossing(shots: readonly Hazard[]): Vec | null {
  if (shots.length !== 2) return null;
  const a = shots[0]!.own['m'] as unknown as Motion;
  const b = shots[1]!.own['m'] as unknown as Motion;
  if (a.k !== 'sweep' || b.k !== 'sweep') return null;
  // a.x + a.u s = b.x + b.u t, by the two lines' cross product; none when they run side by side.
  const det = a.ux * b.uy - a.uy * b.ux;
  if (det === 0) return null;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const s = (dx * b.uy - dy * b.ux) / det;
  const t = (dx * a.uy - dy * a.ux) / det;
  if (s < 0 || t < 0 || s > (a.open ?? a.len) || t > (b.open ?? b.len)) return null;
  return { x: a.x + a.ux * s, y: a.y + a.uy * s };
}

/**
 * The crest of a ridge that is over before its time is lowered, once: before the mark's own end only, for
 * at that end the field takes the barrier off itself ("At solid expiry collision drops immediately",
 * ENEMIES-behaviours.md l.565) and nothing is left to lower.
 */
function lowerCrest(state: State, ctx: Ctx, h: Hazard): void {
  const crest = h.own['crest'];
  if (typeof crest !== 'number') return;
  if (state.clock.tick < h.endAt) ctx.modules.field.lower?.(state, ctx, crest);
  delete h.own['crest'];
}

/**
 * "at least one complete reachable route stays open through the full 2.00 s solid window" (ENEMIES-behaviours.md
 * l.564; the lead's order of Dec 5, 2026, 5:45 AM MT: an elite's ridge "owes the same recheck" as the regulars'):
 * the rider's way out (contract 3A5, RiderModule.wayOut), asked once at the tell's end with nothing more laid,
 * after the overlap's recheck, and told once: 'begun' where the crest is raised, 'cancelled' where the ridge
 * crumbles for it (RiderModule.tellWayOut: "Each start tells exactly one end, once").
 * The ridge is asked of as it was warned, in its tell, on the tick its solid would begin: a reader of the way
 * out takes a hazard of effect 'solid' in its tell as a solid from `liveAt` to `endAt`, and one that is live as
 * nothing, the field's barrier standing for it (contract 3B). The module made the mark live before this hand's
 * step and no barrier is raised yet, so its phase is put back for the asking and no longer, as the regulars'
 * ridge asks (../ridges.ts, routeOpen).
 * Nothing is asked and nothing told where no rider's module answers (a bed: the ridge rises as before the call
 * was there, the contract's word for a hand that gets `undefined`) and where the field raises nothing (no crest
 * can begin, so no start is told).
 */
function ridgeRouteOpen(state: State, ctx: Ctx, h: Hazard): boolean {
  const rider = ctx.modules.rider;
  if (rider.wayOut === undefined || ctx.modules.field.raise === undefined) return true;
  const phase = h.phase;
  h.phase = 'tell';
  const open = rider.wayOut(state, ctx, []) !== null;
  h.phase = phase;
  rider.tellWayOut?.(state, open ? 'begun' : 'cancelled');
  return open;
}

/**
 * True on a tick a fight's warning falls due (State.due.bossWarning, "What falls due on this tick (step 3). The
 * loop writes it", ../../contract/types.ts): "The instant a boss or lord ... warning begins" (ENEMIES-elites.md
 * l.19). The warning itself starts, and the director takes the elites off (`leave` below), at a later step of
 * the same tick, after the knight has taken his hits (../../contract/steps.ts).
 */
function warningDue(state: State): boolean {
  return state.due.bossWarning !== null;
}

/**
 * "The instant a boss or lord ... warning begins, every living elite halts, cancels any in-progress attack
 * tell, active ground hazard, rally link or pending summon, and withdraws" (ENEMIES-elites.md l.19); "An elite
 * alive when the warning starts withdraws with an edge cue: remove any in-progress marks or effects"
 * (ENEMIES-behaviours.md l.697). The lead's ruling on the keeper's row O3067 (Dec 11, 2026, 6:45 AM MT; his
 * order of Dec 12, 2026, 2:23 PM MT: "on a tick where state.due.bossWarning is written the hand ends its own
 * marks at its own tick"): no hurt comes from an elite from that instant. So every mark of a living elite is
 * over at the hand's own step of that tick, before the knight takes his hits: a tell, a live mark, what a card
 * left on the ground to stay (a ridge's crest is lowered with it, as in `leave`), and, the lead's WORKING PICK
 * where the plan is silent, "a shot of an elite already in flight at that instant is removed with its mark and
 * hurts no one". No end is told of any: it was cancelled. The links, the births that wait and the bag are
 * `leave`'s, at the withdrawal on the same tick: they hurt nobody before it.
 * PICK (l.19 speaks of a living elite; ENEMIES-behaviours.md l.517): what a dead elite left stands, as in
 * `leave` (its PICK there). To undo: the read of `by` here.
 */
function endAtWarning(state: State, ctx: Ctx): void {
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || h.own['elite'] !== true || h.phase === 'spent') continue;
    const by = enemyById(state, h.ownerId);
    if (!by || by.gone || by.hp <= 0) continue;
    h.phase = 'spent';
    lowerCrest(state, ctx, h);
  }
}

/**
 * The ridges of this hand, once a tick, before any body thinks.
 * The brackets whose tell is over: "At tell end recheck no rider or ground body overlaps and at least one
 * complete reachable route stays open through the full 2.00 s solid window. If
 * either fails, go straight to harmless crumble; do not delay or displace anything. Otherwise ... its exact
 * footprint is solid" (ENEMIES-behaviours.md l.564). The overlap is rechecked first, then the route
 * (`ridgeRouteOpen`), which is asked only of a ridge no body lies on. The solid is the field's (CONTRACT 3, S1, `raise`): it
 * stops the shots at its near edge ("Straight floor-level projectiles from either side ... terminate at the
 * near edge") and is taken off by the field at its `until`, the mark's `endAt`: the mark lies live under the
 * crest to that tick and the module's clock spends it there. A field that holds no `raise` raises nothing.
 * A ridge that does not rise is spent on that tick ("A solid that does not rise after all ... is spent or
 * removed on that tick, so no later asking sees a solid that never stood", types.ts, 3B).
 * A mark that is spent before its end, by whatever hand, has its crest lowered here when the list still holds
 * it at this step (spent before the enemies' step of a tick); one that left the list in a clean-up between
 * two steps is not seen by a hand, which the frame calls for no spent hazard (Hand has no `spent`).
 * On the land's boundary (l.517; `landBoundary`) every ridge of the hand, pending or live, is dropped on that
 * tick and its crest lowered with it: the lords' clearing leaves a hazard of effect 'solid' to its maker
 * (../../boss/lords/frame.ts, clearField).
 */
function packRidges(state: State, ctx: Ctx): void {
  const tick = state.clock.tick;
  const drop = landBoundary(state);
  for (const h of state.hazards) {
    const packed = h.own['ridge'] as Packed | null | undefined;
    if (packed === undefined) continue;
    if (drop && h.phase !== 'spent') h.phase = 'spent';
    if (h.phase === 'spent') {
      lowerCrest(state, ctx, h);
      continue;
    }
    if (packed === null || tick < h.liveAt) continue;
    h.own['ridge'] = null;
    const shape: SolidShape = { kind: 'capsule', x: packed.x, y: packed.y, hx: packed.hx, hy: packed.hy, r: packed.r };
    const rider = state.rider.pos;
    const crest = solidGap(shape, rider.x, rider.y, ctx.data.number('rider_body_radius_L')) < 0
      || state.enemies.some((o) => !o.gone && (o.pose ?? 'ground') === 'ground' && solidGap(shape, o.pos.x, o.pos.y, o.radius) < 0)
      || !ridgeRouteOpen(state, ctx, h)
      ? undefined
      : ctx.modules.field.raise?.(state, ctx, { shape, until: h.endAt, owner: 'enemies', ownerId: h.ownerId, stopsShots: true, what: 'ridge' });
    if (crest === undefined) {
      // The harmless crumble: over on the tick it would have stood from, and its site's rest with it.
      h.phase = 'spent';
      unrest(state, h);
      continue;
    }
    h.own['crest'] = crest;
    // "S1 packs into a continuous low crest" (l.563): the ridge's strike, on the tick it is solid.
    ctx.emit({ type: 'attackBeat', id: h.ownerId, hazard: h.id, body: h.own['body'] as DataId, attack: RIDGES, class: 'none', beat: 'strike', pos: { x: packed.x, y: packed.y } });
  }
}

function recover(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, card: Card, from: number): void {
  const k = keys(e);
  // "Active Shield-Wall Rally links snap immediately" (l.57, Heavy Cleave's Recovery).
  if (card.snaps) {
    snap(state, ctx, e, bag);
    host.unlink(e);
    forget(state, bag);
  }
  bag.st = 'recover';
  bare(ctx, e, card.name, 'recovery');
  // A veteran trim's act names its own recovery (l.60 "an extended 0.90 s unguarded Recovery").
  bag.until = from + (card.acts[bag.act]?.recovery ?? card.recovery);
  bag.guard = card.open ? 'down' : 'up';
  k.st = 'recover';
  k.until = bag.until;
  e.vel = { x: 0, y: 0 };
}

/**
 * THE ONE SWITCH of the rule the plan does not write (the lead's ruling of Dec 3, 2026, 3:32 AM MT): an elite
 * whose section names NO band backs off to the least range of the first card of his that is ready and names
 * one (`keepClear` below).
 * OFF, by the manager's ruling (BUILD-31, 7b, Dec 3, 2026, 12:23 PM MT: "off. The code and both tests stay.
 * Ground: where the plan wants a body to step back it says so (ENEMIES-elites.md l.331 ...;
 * ENEMIES-behaviours.md l.238 ...), and the sections that name no band have no such word. A rider who stands
 * against such a body is answered by the plan already (ENEMIES-behaviours.md l.27: `scheduled elites deal Hit
 * by touch`)"): such a body is the module's between its cards and nothing else moves it. A test holds each
 * side (tests/sim/enemies/elites/bands.test.ts).
 */
export const switches = { backOffToLeastRange: false };

/** What an elite does between his cards: his band or none, the gait he backs off at, and whether the band is his cooldown's alone. */
interface Keep { band: EliteBand | null; gait: Gait; idle: boolean }
const keeps = new Map<DataId, Keep | null>();
const GAITS: readonly Gait[] = ['Slow', 'Walk', 'Run', 'Sprint'];

function keepOf(e: Enemy): Keep | null {
  let keep = keeps.get(e.body);
  if (keep === undefined) {
    keep = null;
    const name = bodyOf(e.body)?.name;
    if (name !== undefined) {
      const gait = GAITS.find((g) => g === eliteGait(name));
      if (!gait) throw new Error(`The roster names no gait of "${name}"`);
      // "Retreats along `RitualBand` 2.60 to 4.40 L when both moves are on cooldown" (l.67): whose band is his cooldown's alone is the data's word.
      keep = { band: eliteBand(name), gait, idle: eliteBandOnCooldown(name) };
    }
    keeps.set(e.body, keep);
  }
  return keep;
}

/** The least range a card names ("Rider within 1.20 to 3.40 L": `rangeFrom_L`), kept once read; null when it names none. */
const leasts = new Map<string, number | null>();
function leastOf(card: Card): number | null {
  let least = leasts.get(card.heading);
  if (least === undefined) {
    least = eliteHas(card.heading, 'rangeFrom_L') ? eliteNumber(card.heading, 'rangeFrom_L') : null;
    leasts.set(card.heading, least);
  }
  return least;
}

/**
 * True once a cast of the body's card of that place has ended in this fight (./cards.ts, `Card.after`; the
 * lead's ruling of Dec 9, 2026, 7:35 PM MT: "once that card has been made in this fight"). The hand writes a
 * card's cooldown on the tick its recovery ends and at no other time (`think`, below; a chain's first card
 * with its last), and that tick is never the clock's first: a cooldown of 0 is a card never made. A card
 * dropped in its tell by a body that leaves was not made (`leave`). A card the body's arrival is a making of
 * (`Card.arrives`, the Judicator's March: the lead's ruling of 7:58 PM MT the same day) is made from the
 * arrival's end: the hand asks this only where the host lets a card begin (`mayStart`), so always.
 */
/**
 * The hand's word in `left` for a card never made when the body left, where another card waits on its making
 * (`Card.after`: there alone the return reads it; every other card's entry is its remainder, as it was):
 * under nought, which no remainder is.
 * PICK (game-plan/ENEMIES-elites.md l.19 names the cooldowns' remainders alone as preserved and is silent on
 * how a card's making is kept; the lead's el202a (2) of Dec 13, 2026, 4:32 PM MT, row O3827: "the hands leave
 * marks what was made, the hands return reads the mark", "The cure carries MADE alone"): the body come back
 * is a new body with a new bag, of the old one its `left` alone (../index.ts, the contract's CARRY_WORDS), so
 * the making is said in that list: a number as its others, the list's length as it was (the module makes
 * the new bag by it); nought left stays the word of a card made and cooled. To undo: `Math.max(0, c - tick)`
 * for every card in `leave`, and nought read as never made in `playOn`.
 */
const NEVER_MADE = -1;

function made(bag: EliteBag, cards: Card[], at: number): boolean {
  return cards[at]!.arrives || (bag.cds[at] ?? 0) > 0;
}

/** True for a card whose cooldown is over and of which nothing is in play: it starts when its "When" holds. */
function ready(state: State, e: Enemy, bag: EliteBag, cards: Card[], at: number): boolean {
  return state.clock.tick >= (bag.cds[at] ?? 0) && !inPlay(state, e, bag, at, cards[at]!);
}

/**
 * Between his cards (none under way, none begun on this tick) the hand keeps an elite's distance to the
 * rider; ruled with the module's owner on Dec 3, 2026, 3:07 AM MT: the hand moves the body by `host.step` at
 * `host.stride` of his own gait and says 'busy', the module's separation and the solids still act on it
 * after, and where the hand says 'free' the module's pursuit takes him.
 *
 * THE BAND (ENEMIES-elites.md l.67, l.133, l.265, l.331, l.465), for the five whose section names one: beyond
 * its far edge 'free'; in it he stands and faces the rider; nearer than where he backs off he steps directly
 * away until he is in the band again.
 * PICK (l.133, l.265, l.465 "Holds" a band and name no distance he backs off at): the band's near edge, as
 * the Summoner's (ENEMIES-behaviours.md l.362). To undo: `retreat` of eliteBand in ./reads.ts.
 * A READING, the lead's ruling of Dec 3, 2026, 3:32 AM MT, gone to the manager (l.331 "Holds `RitualBand`
 * 3.00 to 5.00 L; retreats at Slow if rider closes inside 2.00 L" against l.338, her Crystal Hail Fan's
 * "Rider within 2.20 to 5.00 L"): the Blizzard Caller's retreat begins inside 2.00 L and ends at the band's
 * near edge, 3.00 L; between the two she stands unless she is on her way back. Were the retreat to end at
 * 2.00 L, a rider who stands there would never be in the Fan's range (MEASURED so at rev ef46f02).
 * PICK (l.67 has the Houndmaster keep his band "when both moves are on cooldown" and says nothing of a move
 * that is ready and cannot start, as the Lash of a rider nearer than its least range): nearer than the band
 * he backs off whether a move is ready or not; in the band with a move ready the module's pursuit takes him
 * ('free'), so that he closes to the Lash's range. To undo: the `idle` line below.
 *
 * THE TETHER ("Holds 2.80 to 4.60 L range while staying near her planted standard", l.265; "steps free
 * within 2.50 L of the staff", l.275; "glides sideways inside her 2.50 L tether", l.276): while the zone she
 * planted stands, the Sun-Priestess is never moved farther from its place than the card's `tether_L`.
 * RULED (the manager's BUILD-32, 2 (f): "the tether: yes; it binds her own steps, and found beyond it she
 * steps straight back at her own gait (ENEMIES-elites.md l.276)"): a step of the band that would end beyond
 * it is not taken and she stands; where the module's pursuit would take her beyond it she stands too
 * ('busy'); found beyond it (a shove, the crowd) she steps straight back toward the staff at her own gait
 * (the module's separation acts after her step: a crowd that walks into her may still carry her past it).
 * The tether is over with the zone. "Sideways" (l.276, a pose of the Recovery) is not built: within
 * the tether she moves as the band has her move. To undo: `leash` below, set null.
 *
 * NO BAND, the other eleven: `keepClear`, behind `switches.backOffToLeastRange`.
 */
function keepBand(state: State, ctx: Ctx, e: Enemy, host: Host, bag: EliteBag, cards: Card[]): HandSays {
  const keep = keepOf(e);
  if (!keep) return 'free';
  const d = dist(e.pos, state.rider.pos);
  const k = keys(e);
  // The zone he planted, while it names a tether: its place and how far from it he may stand.
  const leash = bag.zone && typeof bag.zone.tether === 'number' ? { x: bag.zone.x, y: bag.zone.y, far: bag.zone.tether } : null;
  /** One step of his own gait along a unit bearing, under the solids' rule; he faces the rider. */
  const walk = (dir: Vec): HandSays => {
    const len = host.stride(e, keep.gait);
    const went = host.step(e, dir.x * len, dir.y * len);
    const hz = ctx.data.stepHz;
    e.vel = { x: dir.x * len * went * hz, y: dir.y * len * went * hz };
    faceRider(state, e);
    return 'busy';
  };
  const stand = (): HandSays => {
    e.vel = { x: 0, y: 0 };
    faceRider(state, e);
    return 'busy';
  };
  /** True when a stride along the bearing would end beyond the tether. */
  const leaves = (dir: Vec): boolean => {
    if (!leash) return false;
    const len = host.stride(e, keep.gait);
    return dist({ x: e.pos.x + dir.x * len, y: e.pos.y + dir.y * len }, leash) > leash.far;
  };
  if (leash && dist(e.pos, leash) > leash.far) return walk(bearing(e.pos, leash, { x: k.fx, y: k.fy }));
  // Where the backing off begins, where it ends, and whether the module takes him once he is clear.
  let begin: number;
  let end: number;
  let pursues: boolean;
  if (keep.band) {
    if (d > keep.band.to) {
      bag.back = false;
      return leaves(bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy })) ? stand() : 'free';
    }
    begin = keep.band.retreat;
    end = keep.band.from;
    pursues = keep.idle && cards.some((_, at) => ready(state, e, bag, cards, at));
  } else {
    const least = switches.backOffToLeastRange ? keepClear(state, e, bag, cards) : null;
    if (least === null) {
      bag.back = false;
      return 'free';
    }
    begin = least;
    end = least;
    pursues = true;
  }
  // PICK (l.331, "retreats at Slow if rider closes inside 2.00 L", says not whether a rider AT that length is
  // inside): he is not, `<` of `begin` below, for a band and for a least range alike. The Belly Belch's
  // "closes inside 1.80 L" (l.185) is read the other way (./cards.ts). A place a rider stands on for no
  // time. To undo: the sign.
  if (d >= end) bag.back = false;
  else if (d < begin) bag.back = true;
  if (bag.back) {
    const away = bearing(state.rider.pos, e.pos, { x: -k.fx, y: -k.fy });
    return leaves(away) ? stand() : walk(away);
  }
  // Clear of the rider. Where the module's pursuit takes him it does so from a stride past the edge on: on
  // the edge itself he stands, or a move that is ready and held (the land's WarningBudget is full) would
  // have him step in and out of it tick by tick.
  if (pursues && d >= begin + host.stride(e, keep.gait) && !leaves(bearing(e.pos, state.rider.pos, { x: k.fx, y: k.fy }))) return 'free';
  return stand();
}

/**
 * The rule behind `switches.backOffToLeastRange`, for an elite whose section names no band: the least range
 * of the first of his cards, in the plan's order, that is ready and names one; null when none does (he is
 * the module's). The first, not the nearest: the hand tries the cards in that order, and a second card may
 * wait for the first's cooldown (the Horn-Toss Fissure's 1.00 L behind the Lance-Charge's 1.30 L, l.240, l.251).
 * PICK, A RULE THE PLAN DOES NOT WRITE (the "Class words" of the eleven, l.35, l.101, l.167, l.199, l.233,
 * l.299, l.365, l.397, l.432, l.500, l.533, name no band and no approach distance; the first card of nine of
 * them asks the rider no nearer than a least range, as "Rider within 1.10 to 3.00 L", l.108): MEASURED at
 * rev ef46f02 in the real module, the pursuit brings such a body to 0.00 L of a rider who stands, inside
 * that least range, and he then lays no card. So nearer than the least range of that card he steps
 * directly away at his own gait until he is at it, and from there the card starts by its own "When".
 * With no such card ready he is the module's, body contact and all. To undo: the switch.
 */
function keepClear(state: State, e: Enemy, bag: EliteBag, cards: Card[]): number | null {
  for (let at = 0; at < cards.length; at++) {
    const from = leastOf(cards[at]!);
    if (from !== null && ready(state, e, bag, cards, at)) return from;
  }
  return null;
}

/**
 * The land's shared count of attacks under way (the manager's BUILD-25; ENEMIES-behaviours.md l.38: "Reserve
 * one global place ... from first tell through last possible damage or active spawn cue, including linked
 * attacks", "An elite within range claims the next free place, never steals an active one"; ENEMIES-elites.md
 * l.17: an elite "obeys the shared `WarningBudget`"). The count is the module's (../frame.ts, Host.place and
 * Host.free; ../index.ts): the hand asks it for a place on the tick a card would begin and says when the
 * place is free again, and counts nothing of its own. The hand is one that says `free` itself (`places` on
 * the Hand below), so the module gives a body's place back only when the body is gone. The two calls are
 * optional in the frame's type alone ("the module's host always has it"); a host without them is no host.
 */

/** Ask a place for the card the body would begin on this tick. One place a body: a linked or chained attack asks none anew. */
function takePlace(e: Enemy, host: Host, bag: EliteBag, laid: () => readonly Asked[]): boolean {
  // Keep a way out (l.39): the module asks it of the card's shapes before the place is taken, and holds
  // the start while there is none. A body that still holds its place (what its last card left is still
  // warned; a landing that kept the place) asks no place anew, so the two things `place` asks of a start are
  // asked here: the HUD's guard (ENEMIES-behaviours.md l.37, "Attack attempts blocked by walls, obscured by
  // UI, or denied by pacing do not enter wind-up"; ../frame.ts, Host.clear: "for a card's START by a body
  // that still holds its place of the land, where `place` is not asked again"), then the way out. The guard
  // is the module's and optional in the frame's type alone: a host with none (a bed of one hand) has no HUD.
  if (bag.place) {
    const shapes = laid();
    return (host.clear ? host.clear(e, shapes) : true) && hasRoom(host, e, shapes);
  }
  bag.place = host.place!(e, laid);
  return bag.place;
}

/**
 * What of the body's card can still hurt, or is still announced (l.38): a mark of it that hurts lies in its
 * tell or live; a mark of it that hurts waits to be laid; the act is in its tell (a rally and a summon are
 * announced to the strike's first tick, when the links are on and the births are made: "Non-damaging buffs
 * count while announced, not while their links sit on screen", "active spawn cue"); a further act or a chained
 * card may follow ("including linked attacks"). What a card leaves to the land (`own.stays`: a pool, a ridge)
 * holds the place while it is warned and none once it lies (ENEMIES-elites.md l.174, Acid Stampede: "Reserves
 * one elite warning place through final trail puddle resolution"; from then the pool is under its own cap).
 * PICK (l.174, "resolution" is not worded further): a puddle is resolved on the tick its warning ends and it
 * lies live; its seconds on the ground hold no place. To undo: the `stays` test of this function.
 */
function canHurt(state: State, e: Enemy, bag: EliteBag, cards: Card[]): boolean {
  if (state.hazards.some((h) => h.owner === 'enemies' && h.ownerId === e.id && h.phase !== 'spent' && h.own['elite'] === true && h.own['harm'] === true && (h.own['stays'] !== true || h.phase === 'tell'))) return true;
  if (bag.later.some((l) => cards[l.card]?.acts[l.act]?.marks[l.mark]?.cls != null)) return true;
  const card = bag.card >= 0 ? cards[bag.card] : undefined;
  if (!card) return false;
  if (bag.st === 'tell' || bag.st === 'pivot' || bag.st === 'chain') return true;
  // A rush that leaves puddles lays them on the tick it is done: until then they are still to come (l.174).
  return bag.st === 'strike' && (bag.act + 1 < card.acts.length || card.chain !== undefined && card.chain !== null || card.pool !== null);
}

/** Give the body's place back on the first tick nothing of its card can hurt. */
function givePlace(state: State, e: Enemy, host: Host, bag: EliteBag, cards: Card[]): void {
  if (!bag.place || canHurt(state, e, bag, cards)) return;
  bag.place = false;
  host.free!(e);
}

function playOn(state: State, ctx: Ctx, e: Enemy, host: Host): HandSays {
  const cards = cardsFor(state, ctx, e);
  if (cards.length === 0) return 'free';
  const bag = bagOf(e, cards.length);
  const k = keys(e);
  const tick = state.clock.tick;
  const dt = 1 / ctx.data.stepHz;
  // A body that returns takes up what was left of each cooldown when it left ("Health and attack cooldown
  // remainder are preserved ... resuming cooldown after grace", ENEMIES-elites.md l.19; ENEMIES-bosses.md
  // l.71): the remainders count from the first tick the host lets the body start a card again.
  if (bag.left.length > 0) {
    if (!host.mayStart(e)) return 'free';
    // A card never made that another waits on (`NEVER_MADE`, the hand's own word as he left, `leave`) is
    // still never made when he is back, and one made before he left is still made, its cooldown over or
    // not: "in this fight" is his whole time on the field, away and back. The old note of the cooldown
    // cannot say which: the one come back is a new body, its bag new. Every other card counts as it did.
    bag.cds = bag.left.map((left) => (left < 0 ? 0 : tick + left));
    bag.left = [];
  }
  refresh(state, ctx, e, host, bag);
  let fresh = -1;
  if (bag.card >= 0) {
    const card = cards[bag.card]!;
    const act = card.acts[bag.act]!;
    if (bag.st === 'tell' && tick >= bag.until) {
      bag.st = 'strike';
      bag.start = tick;
      bag.until = tick + act.strike;
      k.st = 'strike';
      k.until = bag.until;
      strikeBegins(state, ctx, e, host, bag, card);
      if (card.spill && bag.lock) spillPools(state, ctx, e, host, bag, card, card.spill, bag.lock);
      if (card.patch && card.patch.at === 'cross' && bag.act === 0 && bag.lock) seedPatch(state, ctx, e, host, bag, card, card.patch, bag.lock);
      // An act none of whose marks hurts strikes with no hazard (a call's births, a rally's links).
      if (!act.marks.some((m) => m.cls !== null)) bare(ctx, e, card.name, 'strike');
    }
    if (bag.st === 'strike' && tick >= bag.until) {
      const from = card.from === 'start' ? bag.start : tick;
      const look = lookAt(state, host, e, bag, -1);
      e.vel = { x: 0, y: 0 };
      const next = card.acts[bag.act + 1];
      const more = next !== undefined && bag.lock !== null && (next.gate ? next.gate(look, bag.lock) : card.again(look)) !== null;
      // What the card leaves along its wake, once its last strike is done.
      if (!more && card.pool && bag.lock) seedPools(state, ctx, e, host, bag, card, card.pool, bag.lock);
      if (!more && card.ridge && bag.lock) seedRidge(state, ctx, e, host, bag, card, card.ridge, bag.lock);
      if (!more && card.patch && card.patch.at === 'stop' && bag.lock) seedPatch(state, ctx, e, host, bag, card, card.patch, bag.lock);
      if (more) {
        // A pivot before the next act of the card (l.112: "brief pivot settle between lunges").
        bag.st = 'pivot';
        bag.until = from + (next.rest ?? card.rest);
        k.st = 'recover';
        k.until = bag.until;
      } else if (card.chain && look.d <= card.chain.within && inFull(state, ctx, cards[card.chain.to]!, cards[card.chain.to]!.acts[0]!, lockOn(state, e)) && hasRoom(host, e, askedOf(state, cards[card.chain.to]!.acts[0]!, lockOn(state, e), from + card.chain.rest))) {
        // "0.25 s pivot beat if linking straight into X-Cleave Finish (only if rider is within 2.50 L and
        // safe route holds); otherwise 0.68 s standalone Recovery" (l.376). PICK (the finish locks when its
        // pivot is over, the choice of the pivot is made here): the way out is asked on this tick, of the
        // finish as it would lie were it locked now. To undo: ask it on the tick the chain begins.
        // The finish's tell is a tell (ENEMIES-behaviours.md l.37; O925, the second stage): its whole shape
        // in the window is asked here as the way out is, of the finish as it would lie were it locked now,
        // and again on the tick it locks (the 'chain' below).
        bag.st = 'chain';
        bag.until = from + card.chain.rest;
        k.st = 'recover';
        k.until = bag.until;
      } else recover(state, ctx, e, host, bag, card, from);
    }
    if (bag.st === 'pivot' && tick >= bag.until) {
      // "Before lunge 2 and lunge 3, re-check range ..., clear lane ...; abort chain early if any check fails" (l.108).
      const next = card.acts[bag.act + 1]!;
      const look = lookAt(state, host, e, bag, -1);
      const lock = next.gate ? (bag.lock ? next.gate(look, bag.lock) : null) : card.again(look);
      // "... and `EscapeGap` 2.1 L from real landed feet" (l.108); a trim's "safe route passes" (l.24).
      // "before Orb 2 and Orb 3 lock, re-check sightline, range and `EscapeGap` 2.1 L (abort remaining orbs if
      // blocked ...)" (l.404): the sight of a card that asks one is asked again before each of its later acts.
      if (lock && clearLane(e, host, next, lock) && inSight(state, e, card) && inFull(state, ctx, card, next, lock) && hasRoom(host, e, askedOf(state, next, lock, tick))) beginAct(state, ctx, e, host, bag, cards, bag.act + 1, lock);
      else {
        // What the card leaves once its last strike is done was put off for the act that does not come
        // ("If Turnback Lance does not trigger, the single Sand Ridge attempts at the first rush's stop as usual", l.247).
        if (card.pool && bag.lock) seedPools(state, ctx, e, host, bag, card, card.pool, bag.lock);
        if (card.ridge && bag.lock) seedRidge(state, ctx, e, host, bag, card, card.ridge, bag.lock);
        if (card.patch && card.patch.at === 'stop' && bag.lock) seedPatch(state, ctx, e, host, bag, card, card.patch, bag.lock);
        recover(state, ctx, e, host, bag, card, tick);
      }
    } else if (bag.st === 'chain' && tick >= bag.until) {
      // The finish locks now, and its tell begins whole in the window or not at all (ENEMIES-behaviours.md
      // l.37; O925, the second stage; `inFull`).
      // PICK (l.376 gives the rush two ends, the pivot into the finish or "otherwise 0.68 s standalone
      // Recovery", and no third for a finish refused when its pivot is over): the rush ends in its standalone
      // Recovery, counted from the tick its strike ended, the pivot's beat a part of it. To undo: `from` here.
      const lock = lockOn(state, e);
      const to = cards[card.chain!.to]!;
      // The rider can cross his heels during the pivot. The stop check was
      // for the old bearing; both cones must still leave a way out now.
      const finish = to.acts[0]!;
      if (inFull(state, ctx, to, finish, lock) && hasRoom(host, e, askedOf(state, finish, lock, tick))) {
        bag.first = bag.card;
        beginCard(state, ctx, e, host, bag, cards, card.chain!.to, lock);
      } else recover(state, ctx, e, host, bag, card, bag.until - card.chain!.rest);
    } else if (bag.st === 'recover' && tick >= bag.until) {
      // "`Cooldown` 7.50 s after zone expires" (l.272): a card whose effect stays counts its cooldown from the
      // later of its recovery's end and the effect's end. The effect's end is the tick its zone was laid to on
      // the strike's first tick (`bag.rallyUntil`, `strikeBegins`), which no hold moves (`tendZone`: the zone is
      // the staff's), and not the strike's first tick as a hold inside the Strike moves it (`hold`, `bag.start`):
      // by that count a Priestess held in her Strike came free later by the hold's length (the keeper's row O2998).
      const free = Math.max(tick, card.stays > 0 ? bag.rallyUntil : tick) + card.cooldown;
      bag.cds[bag.card] = free;
      if (bag.first >= 0) bag.cds[bag.first] = tick + cards[bag.first]!.cooldown;
      fresh = bag.card;
      bag.card = -1;
      bag.first = -1;
      bag.st = 'idle';
      bag.lock = null;
      bag.guard = 'up';
      k.st = 'move';
      k.hz = -1;
    }
    if (bag.st === 'strike') {
      const now = cards[bag.card]!.acts[bag.act]!;
      if (now.rush > 0 && tick < (sharedStatus(e).rootUntil ?? 0)) {
        // "Rooting a travelling strike halts the body in place, clears the unreached mark immediately, and ends
        // into Recovery" (l.20): the card's whole recovery from this tick, and no linked act after it.
        for (const rec of bag.hz) {
          const h = hazardOf(state, rec.id);
          if (h && h.own['form'] === 'rush') h.phase = 'spent';
        }
        k.hz = -1;
        recover(state, ctx, e, host, bag, cards[bag.card]!, tick);
      } else if (now.rush > 0 && bag.halt === 0 && bag.lock) {
        // A rush carries the body the lane's length in the strike's ticks (l.177 "fixed strike travel, not a gait").
        const step = now.rush / now.strike;
        const went = host.step(e, bag.lock.ux * step, bag.lock.uy * step);
        e.vel = { x: (bag.lock.ux * step * went) / dt, y: (bag.lock.uy * step * went) / dt };
        // "Solid tree trunks or walls halt that lunge without extra wall damage" (l.111): the sweep of the cut tick is the last.
        // PICK (l.111 names the halt, not what the strike's time does after it): the body stands out the rest
        // of the strike and then recovers, so a cut rush is no shorter card.
        if (went < 1) bag.halt = 2;
      }
      e.contact = false;
    }
  }
  // A land rule's step began on this tick (below): the hand does nothing more and says `busy`.
  let stepped = false;
  if (bag.card < 0 && host.mayStart(e)) {
    /**
     * The card's own tests where the body stands when this is asked (its "When", its lane, the view, the
     * shape whole in view, its clear ground), and the lock it would begin with; null when it may not begin
     * there. It changes nothing.
     */
    const lockFor = (at: number): Lock | null => {
      const card = cards[at]!;
      const lock = card.when(lookAt(state, host, e, bag, fresh));
      if (!lock || !clearLane(e, host, card.acts[0]!, lock) || !inSight(state, e, card) || !inFull(state, ctx, card, card.acts[0]!, lock)) return null;
      // "With valid open ground ahead of rider's heading" (l.217): the rings are clamped on the tick of the
      // lock, and a card none of whose places is clear ground with a way out sideways does not begin.
      if (card.clear) {
        const rings = clamped(state, ctx, card.clear, lock);
        if (rings === null) return null;
        lock.at = rings;
      }
      return lock;
    };
    for (let at = 0; at < cards.length; at++) {
      if (tick < (bag.cds[at] ?? 0) || inPlay(state, e, bag, at, cards[at]!) || unshown(state, bag, at)) continue;
      // A card that comes after another waits until that one has been made once in this fight (`Card.after`);
      // or, for a card that comes in its stead (`Card.instead`, the lead's ruling of Dec 9, 2026, 8:59 PM MT),
      // until that one, never made, may not begin where the body stands: "where the first card's own When
      // does not hold". Where it may, it has begun above: the cards are tried in the plan's order.
      const after = cards[at]!.after;
      if (after !== null && !made(bag, cards, after) && !(cards[at]!.instead && lockFor(after) === null)) continue;
      // The land's Fae Glamour before the card's own start (ENEMIES-elites.md l.438: "when Glamour Spear-Vault
      // comes due while his copy is fully formed, Huntsman reserves the attack place, validates a clear swept
      // body path, visible origin and legal Spear-Vault plus `EscapeGap` ... from the copy's spot ..., and
      // performs the separate `GlamourStep` ... body shift"; ENEMIES-behaviours.md l.595: "test the fully
      // formed copy's position first, rather than requiring the original feet to be in range"). The rule is
      // the land's (../glamour.ts) and is asked through the frame (../frame.ts, Host.ruleStart: "once its card
      // is ready but for the feet's own "When", the place and the way out"); the hand gives it the card's own
      // tests and the shapes it would lay, from wherever the rule has set the feet for the asking. The host
      // lends the call only while a rule of the list has a start.
      if (cards[at]!.glamour && host.ruleStart) {
        const said = host.ruleStart(e, () => {
          const lock = lockFor(at);
          return lock ? askedOf(state, cards[at]!.acts[0]!, lock, tick) : null;
        });
        // 'step': "a rule took the body's place and began a step; the hand does nothing more and says
        // `busy`". The place is the body's from this tick (the rule asked the frame's count for it): the hand
        // notes it, so that the card which begins where the step lands asks no second one ("reserve the
        // ordinary attack place", l.595; "immediately run the full parent Wind-up from that actual origin",
        // l.596) and a landing where no card may begin gives it back on that tick ("otherwise release the
        // reserved place and reposition once free", l.597: `givePlace` below).
        if (said === 'step') {
          bag.place = true;
          stepped = true;
          break;
        }
        // 'wait': "a rule took the tick with no place (it waits for one); the hand begins no card on this
        // tick and moves as ever."
        if (said === 'wait') break;
      }
      const lock = lockFor(at);
      if (!lock) continue;
      // The land's shared count (ENEMIES-behaviours.md l.38): no place free, no card begins; the body waits
      // and asks again, whichever of its cards is ready then.
      if (!takePlace(e, host, bag, () => askedOf(state, cards[at]!.acts[0]!, lock, tick))) break;
      beginCard(state, ctx, e, host, bag, cards, at, lock);
      break;
    }
  }
  // The card's planted thing: recalled when its last pulse is done ("S3 Chime Caller flicks right gauntlet
  // recalling the intact staff", l.542; a veteran's "then recalls", l.547), a target in a tell alone.
  if (bag.part && (bag.card < 0 || bag.st === 'recover')) unplant(state, host, bag);
  aimable(state, bag);
  tend(state, ctx, e, host, bag, cards);
  if (bag.halt === 2) bag.halt = 1;
  // The place a land rule's step took on this tick is kept through the step: nothing of a card holds it yet.
  if (stepped) return 'busy';
  givePlace(state, e, host, bag, cards);
  return bag.card >= 0 ? 'busy' : keepBand(state, ctx, e, host, bag, cards);
}

/**
 * CONTRACT 3, E15 (../../contract/types.ts, EnemyAct): what the body's card does now, written by the hand that
 * plays the body, from the tell's first tick: 'tell', then 'strike', then 'recover' (a pivot between two acts
 * of a card and the rest before a chained card are 'recover'; the next act reads 'tell' again with the same
 * card). `since`: the first tick of that state; `until`: the tick it ends, shifted with the body's clocks while
 * it is held; `dir`: the act's locked bearing. Between cards the body holds no `act` ("absent = 'move'").
 * PICK (types.ts: "`card` is the code Hazard.card holds", "The form of the code is the data's to name"; the
 * data names no code for an elite's card, src/data/attack-cards.ts `code?`, held by the kit's cards alone):
 * the code is the card's heading, the key the data's tables of the elites' cards are read by, and the hazards
 * of the card hold it as `card`. To undo: one name here and in `lay`.
 */
function show(state: State, ctx: Ctx, e: Enemy): void {
  const cards = cardsFor(state, ctx, e);
  const bag = cards.length > 0 ? bagOf(e, cards.length) : null;
  const card = bag && bag.card >= 0 ? cards[bag.card] : undefined;
  if (!bag || !card || !bag.lock || bag.st === 'idle') {
    delete e.act;
    return;
  }
  const now = bag.st === 'tell' ? 'tell' : bag.st === 'strike' ? 'strike' : 'recover';
  const was = e.act;
  const since = was && was.state === now && was.card === card.heading ? was.since : state.clock.tick;
  e.act = { state: now, since, until: bag.until, card: card.heading, dir: { x: bag.lock.ux, y: bag.lock.uy } };
}

export const elites: Hand = {
  // The hand says `host.free` itself for the places its bodies took (../frame.ts, Hand.places).
  places: true,
  plays(e: Enemy): boolean {
    if (e.owner !== 'enemies' || e.form !== 'namedElite') return false;
    let yes = held.get(e.body);
    if (yes === undefined) {
      const body = bodyOf(e.body);
      // The step rate does not change which elites hold cards: any rate serves the question.
      yes = body !== null && cardsOfElite((s) => s, 0, body.name).length > 0;
      held.set(e.body, yes);
    }
    return yes;
  },

  // O158 (../frame.ts, Hand.anew; the module's door `resumed`, ../index.ts), the keeper's row O4345: a ride was
  // taken up from the store and the module has laid his bag anew. He keeps the children he raised that still
  // stand, against whom the cap of his summon is counted ("never overshooting `LiveAdds`", ENEMIES-elites.md
  // l.21); each of them keeps the word of who called it (the door itself). Their ids alone are copied: `play`
  // forgets the gone among them on his next tick, as on every tick. Every word of a card under way stays
  // behind with the old bag, as the frame has it. A saved bag that bears no list (an older text) gives none.
  anew(state: State, ctx: Ctx, e: Enemy, old: JsonObject): void {
    const was = old['elite'] as unknown as EliteBag | undefined;
    if (was === undefined || !Array.isArray(was.adds) || was.adds.length === 0) return;
    const cards = cardsFor(state, ctx, e);
    if (cards.length > 0) bagOf(e, cards.length).adds = [...was.adds];
  },

  think(state: State, ctx: Ctx, e: Enemy, host: Host): HandSays {
    // "Every living elite halts" (ENEMIES-elites.md l.19) on the tick a warning falls due (O3067): no card is
    // begun or carried on, so nothing is laid after `tick` ended his marks, and the module does not walk him.
    // PICK (l.19 names no tick of the halt apart from "the instant"): he stands for that one tick, his bag as it
    // was but for the card's own clock; `leave` settles it at the withdrawal. To undo: these lines.
    if (warningDue(state)) {
      e.vel = { x: 0, y: 0 };
      // "No hurt comes from an elite from that instant" (the lead's ruling on O3067): his body's touch among
      // it. The touch is the module's rule and "a hand only takes it away" (../index.ts): it is taken away here.
      e.contact = false;
      const cards = cardsFor(state, ctx, e);
      if (cards.length === 0) return 'busy';
      const bag = bagOf(e, cards.length);
      // The card he halts in waits this one tick, its own clock alone, so that the tick lies in his act
      // (contract 3, E15; ../frame.ts, CardKeys: the hand writes the key's `until`); no cooldown is moved.
      if (bag.card >= 0) {
        bag.until += 1;
        if (bag.st === 'strike') bag.start += 1;
        keys(e).until = bag.until;
      }
      // With his marks over nothing of his may hurt: the place he held for them is given back (`givePlace`).
      givePlace(state, e, host, bag, cards);
      show(state, ctx, e);
      return 'busy';
    }
    const says = playOn(state, ctx, e, host);
    show(state, ctx, e);
    return says;
  },

  hold(state: State, ctx: Ctx, e: Enemy): void {
    const cards = cardsFor(state, ctx, e);
    if (cards.length === 0) return;
    const bag = bagOf(e, cards.length);
    const tick = state.clock.tick;
    const first = keys(e).hz;
    if (bag.card >= 0) {
      bag.until += 1;
      if (bag.st === 'strike') bag.start += 1;
    }
    bag.cds = bag.cds.map((c) => (c > tick ? c + 1 : c));
    for (const l of bag.later) l.at += 1;
    if (bag.refreshAt >= 0) bag.refreshAt += 1;
    // "Freeze ... pauses the elite, all its clocks, and its marks in place until thaw while shots already
    // loosed fly on" (ENEMIES-elites.md l.20): a loosed shot keeps its ticks; `tick` flies it.
    for (const rec of bag.hz) {
      const h = hazardOf(state, rec.id);
      if (h && loosed(h)) continue;
      rec.end += 1;
      // The module shifts the hazard of its key `hz` itself (../frame.ts, CardKeys).
      if (rec.id !== first && h && h.phase !== 'spent') {
        h.liveAt += 1;
        h.endAt += 1;
      }
      // "Its marks in place until thaw" (l.20): a mark the module's pass set live on the very tick the hold
      // began waits as a mark again; it strikes, and sends its strike, at the thaw.
      if (h && h.phase === 'live' && tick < h.liveAt) h.phase = 'tell';
    }
    show(state, ctx, e);
  },

  /**
   * The shots in flight, once a tick before any body thinks: each is the capsule from where it was to where
   * it is, whether its caster thinks on this tick or is held. A group of shots lands one hit between them
   * (l.143 "capped at one Hit total", l.341 "Hit once maximum", l.486 "capped at one Hit maximum"): when one of a flock is gone before its end, the rest go.
   */
  tick(state: State, ctx: Ctx, host: Host): void {
    // On the tick a warning falls due no ridge rises: the marks are ended first, below (O3067).
    const warned = warningDue(state);
    if (!warned) packRidges(state, ctx);
    // The planted zones, whether their bodies think on this tick or are held.
    for (const e of state.enemies) {
      const bag = e.ai['elite'] as unknown as EliteBag | undefined;
      // The links that are over, whether their caster thinks on this tick or is held.
      if (bag && bag.rallied.length > 0) shed(state, bag);
      if (bag && bag.zone && !e.gone) tendZone(state, ctx, e, host, bag);
      // A held body does not think: its place is given back here when its last shot in flight is gone.
      if (bag && bag.place && !e.gone && state.clock.tick < e.stunUntil) givePlace(state, e, host, bag, cardsFor(state, ctx, e));
    }
    // A warning falls due on this tick: the marks of the living elites are over before anything strikes (O3067),
    // a ridge whose tell ends on it among them: it packs no crest and says no strike. The ridges are read after.
    if (warned) {
      endAtWarning(state, ctx);
      packRidges(state, ctx);
    }
    const flying = new Map<string, number>();
    const key = (h: Hazard): string => `${h.ownerId}:${String(h.own['cast'])}:${String(h.own['g'])}`;
    for (const h of state.hazards) if (loosed(h)) flying.set(key(h), (flying.get(key(h)) ?? 0) + 1);
    const tick = state.clock.tick;
    // The strike of what no body tends: a shot on the tick it leaves, whether its caster thinks or is held.
    for (const h of state.hazards) if (strikes(h) && loosed(h)) struck(ctx, h);
    for (const h of state.hazards) {
      if (!loosed(h)) continue;
      const flock = h.own['flock'] as number;
      if (flock > 0 && (flying.get(key(h)) ?? 0) < flock) {
        h.phase = 'spent';
        continue;
      }
      // The module moves the hazard of a held body's key `hz` by a tick: a loosed shot is no longer that hazard.
      const by = enemyById(state, h.ownerId);
      if (by && keys(by).hz === h.id) keys(by).hz = -1;
      if (tick >= h.endAt) continue;
      // A shot whose disk stood at its wall when this tick began is over: "a shot ends where its disk first
      // meets a wall" (the manager's BUILD-28, 2e). "Clipped individually" (l.143, l.341): it lands nothing
      // for its group and its flock flies on, one fewer; a mark that waits on its clean travel is not laid
      // (l.286).
      const m = h.own['m'] as unknown as Motion;
      if (m.k === 'sweep' && m.walls === true) {
        const open = shotOpen(state, m);
        // The line on the ground is the ground the disk will sweep: a wall that rose since makes it shorter.
        if (h.mark && open < (m.open ?? m.len)) {
          m.open = open;
          h.mark.shape = flight(m.x, m.y, m.ux, m.uy, 0, open, m.r);
        }
        if (open < m.len && headAt(m, tick - h.liveAt, h.endAt - h.liveAt) >= open) {
          h.phase = 'spent';
          for (const o of state.hazards) if (o !== h && o.phase !== 'spent' && o.own['elite'] === true && o.own['form'] === 'shot' && key(o) === key(h) && (o.own['flock'] as number) > 0) o.own['flock'] = (o.own['flock'] as number) - 1;
          const bag = by?.ai['elite'] as unknown as EliteBag | undefined;
          const g = h.own['g'] as number;
          if (bag) {
            bag.hz = bag.hz.filter((r) => r.id !== h.id);
            if (g > 0 && !bag.landed.includes(stoppedKey(h.own['cast'] as number, g))) bag.landed.push(stoppedKey(h.own['cast'] as number, g));
            // A mark that follows this shot to its end is laid where the wall ended it, and now (./cards.ts `Mark.ends`).
            if (g > 0 && by) {
              const cards = cardsFor(state, ctx, by);
              for (const l of bag.later) {
                if (l.cast !== h.own['cast'] || cards[l.card]?.acts[l.act]?.marks[l.mark]?.ends !== g) continue;
                l.at = tick;
                l.lock = { ...l.lock, far: open };
              }
            }
          }
          continue;
        }
      }
      const shape = moved(state, h.own['m'] as unknown as Motion, tick - h.liveAt, h.endAt - h.liveAt, by ?? null, null);
      if (shape) h.shape = shape;
    }
  },

  /**
   * The ring of a veteran's death (l.390, Ashen Finality): "an actual lethal hit ... warns a 1.10 L radius
   * double-rimmed crimson Landing ring (0.90 s tell ... 1 impact key pulsing Hit once over 0.14 s ...; skipped
   * cleanly on ... withdrawal or blocked exit ...)", "using an elite `WarningBudget` place". The module calls
   * this for a kill and never for a removal (../frame.ts), so a withdrawal leaves none. The ring is a hazard of
   * its own that stays after its body (`own.stays`): the module turns its phases by the clock, and `leave`
   * below does not end it.
   * The manager's BUILD-31, item 7d: "Ashen Finality holds an elite place from the lethal hit through its Hit;
   * a place its body's own attack held is free for it on the lethal tick; with none free it is skipped as the
   * card skips it; it never waits and never goes over the ceiling." That is the frame's follow-up (Host.follow,
   * ENEMIES-behaviours.md l.519: the place first, the body's own passing to it; then the way out, asked of the
   * ring on the ground; `own.place` holds the place from the tell to the ring's end, the last tick of its Hit):
   * the module calls `died` while the body still stands with its place, before it lets it go. Null: no place,
   * or no way out; nothing is laid and nothing waits.
   * What the body had warned ends with it on this tick (`leave` below): it is ended here first, so that the
   * way out is asked of the ring and not of a mark that dies with the body.
   * A host with no follow-up (a test's): the ring asks with no body (Host.room) and holds no place.
   * PICK (as the Troll's pool: SOUND.md names no cue of the ring, and under the card's name it would sound
   * the X-Cleave's tell and strike once more): the ring sends no beat. To undo: `told` here.
   */
  died(state: State, ctx: Ctx, e: Enemy, host: Host): void {
    const cards = cardsFor(state, ctx, e);
    const card = cards.find((c) => c.death !== null);
    if (!card || !card.death) return;
    const d = card.death;
    const tick = state.clock.tick;
    const liveAt = tick + d.tell;
    const shape: Shape = { kind: 'circle', x: e.pos.x, y: e.pos.y, r: d.r };
    const bag = bagOf(e, cards.length);
    for (const rec of bag.hz) {
      const h = hazardOf(state, rec.id);
      if (h) h.phase = 'spent';
    }
    // The ring is a tell ("warns a 1.10 L radius double-rimmed crimson Landing ring (0.90 s tell", l.390), so
    // it begins whole in the window or not at all (ENEMIES-behaviours.md l.37; O925, the second stage;
    // `shown`): asked before the place and the way out, so that a ring the window hides asks the frame nothing.
    // PICK (l.390: "skipped cleanly on arena clear, withdrawal or blocked exit, leaving ordinary death art
    // harmless", and "a visible Level 6 Dread Champion"; l.37 names no card): a ring whose paint the window
    // does not show whole is skipped as cleanly, and never waits. The ring is read whole, not as the walls
    // cut it (`clip`): a ring a wall cuts short of the window's edge is skipped though its drawn part is
    // shown. To undo: this line.
    if (!shown(state, ctx, shape)) return;
    const follow = host.follow;
    const init: Omit<Hazard, 'id'> = {
      ownerId: e.id, owner: 'enemies', attack: card.name, card: card.heading, class: d.cls, phase: 'tell', shape,
      liveAt, endAt: liveAt + d.live, once: true, raw: host.raw(d.cls), tellAt: tick,
      // "Pulsing Hit once over 0.14 s clipped at walls" (l.390): the contract's key, shadowed from where he fell.
      clip: d.clip,
      own: { elite: true, form: 'disk', harm: true, g: 0, cast: bag.cast, flock: 0, m: { k: 'stand' }, stays: true, ...(follow ? { place: true } : {}) },
    };
    if (follow) {
      // The body's place is the ring's from this tick, or the module frees it with the body: either way
      // `leave` below, which the module calls next, forgets it, and the hand gives none back.
      follow(e, init);
      return;
    }
    if (!hasRoom(host, null, [{ shape, from: liveAt, to: liveAt + d.live }])) return;
    addHazard(state, init);
  },

  leave(state: State, ctx: Ctx, e: Enemy): void {
    const cards = cardsFor(state, ctx, e);
    if (cards.length === 0) return;
    const bag = bagOf(e, cards.length);
    const tick = state.clock.tick;
    // PICK (the frame's `leave`, ../frame.ts, "spend its hazards and links", names no kind; ENEMIES-elites.md
    // l.20 has "shots already loosed fly on" through a Freeze and no line names a loosed shot whose elite is
    // killed or withdraws; ENEMIES-behaviours.md l.269, "Shooter death does not cancel a warned released
    // glob", is said of the Toad alone): every hazard of his list goes with a body that leaves, killed or
    // withdrawn, a shot already loosed too, as the module spends a regular's (../index.ts, `spendHazards`).
    // For the withdrawn half ENEMIES-bosses.md l.72 goes the same way, of the field clearing in which every
    // living elite withdraws: "Enemy shots and harmful ground marks still on screen vanish". The killed half
    // rests on no line. To undo: pass by a `loosed` one here, and the module's own.
    for (const rec of bag.hz) {
      const h = hazardOf(state, rec.id);
      if (h) h.phase = 'spent';
    }
    // Boss withdrawal (LR4): "every living elite halts, cancels any in-progress attack tell, active ground
    // hazard, rally link or pending summon, and withdraws" (l.19); the Obsidian Scarab-Guard "cancels charge,
    // fissure and any active Sand Ridge" (l.235), the Bile-Belly Troll "stampede, belch and active trail
    // puddles" (l.169), the Alpha Dire Wolf "halts any lunge chain, clears marks" (l.103). What a card left
    // to the ground to outlive its body (`own.stays`: a ridge, a pool, a patch) goes with a living elite who
    // leaves at a warning, pending or live, and a ridge's crest is lowered on that tick with its mark
    // (`lowerCrest`), as on the land's boundary (`packRidges`). No end is told of it: it was cancelled.
    // The frame's `leave` names no way of leaving (../frame.ts, Hand.leave), so the withdrawal is read off
    // the state: a body with health (a kill has taken it, `die` above runs first) that leaves while a boss's
    // warning runs. The director withdraws on the warning's first tick (../../director, withdrawElites),
    // with the fight's stage already written.
    // PICK (l.19, "active ground hazard", names no kind; l.103, l.135, l.201 and l.267 name no ground mark of
    // their own): the patches that slow and hurt nobody (a snag, the Hex-Cross Root Glyph) go with their
    // elite too, as the pools and the ridge do by their own lines. To undo: the test of `own['harm']` here.
    // PICK (l.19 speaks of a living elite; ENEMIES-behaviours.md l.517, "not merely because their source gets
    // hit"): what a dead elite left stands to its own end, the warning or no; the boss's clearing takes what
    // of it harms (ENEMIES-bosses.md l.72), and a ridge is left to its own clock. To undo: `e.hp > 0` here.
    if (e.hp > 0 && state.boss !== null && state.boss.stage === 'warning') {
      for (const h of state.hazards) {
        if (h.owner !== 'enemies' || h.ownerId !== e.id || h.own['elite'] !== true || h.own['stays'] !== true || h.phase === 'spent') continue;
        h.phase = 'spent';
        lowerCrest(state, ctx, h);
      }
    }
    // "Killing Houndmaster during Wind-up cancels all pending births" (l.77): the sites go with the attack.
    bag.left = bag.cds.map((c, at) => (c > 0 || !cards.some((x) => x.after === at) ? Math.max(0, c - tick) : NEVER_MADE));
    bag.hz = [];
    bag.later = [];
    bag.landed = [];
    bag.spots = [];
    // "Killing Chime Caller ... snaps all links immediately and cancels the 1.50 s refresh" (l.554); the zone
    // ends "immediately when Sun-Priestess dies" (l.275). The links themselves are the module's to end.
    forget(state, bag);
    bag.card = -1;
    bag.first = -1;
    bag.st = 'idle';
    bag.lock = null;
    bag.guard = 'up';
    const k = keys(e);
    k.st = 'move';
    k.hz = -1;
    delete e.act;
    // The module frees the place of a body that leaves; the bag forgets it.
    bag.place = false;
    // "Killing Chime Caller before 1.40 s also dissolves the planted staff harmlessly with zero pulse" (l.542):
    // the module takes a part off the field with the body that holds it (contract 3A3); the bag forgets it.
    bag.part = null;
  },

  /**
   * A hit of the rider's on the thing this body planted (contract 3A3; ../frame.ts, Hand.partHit): the hand
   * keeps the thing's health and says how much of the hit landed. Nothing lands on a thing that is no target
   * on this tick (`aimable`). The hit that takes the last of its health breaks it (`shatter`).
   */
  partHit(state: State, ctx: Ctx, holder: Enemy, part: Enemy, amount: number, _hit: EnemyHit, host: Host): number {
    const cards = cardsFor(state, ctx, holder);
    if (cards.length === 0) return 0;
    const bag = bagOf(holder, cards.length);
    const card = cards[bag.card];
    if (!bag.part || bag.part.id !== part.id || !card || !card.prop || !part.targetable) return 0;
    const landed = Math.min(amount, bag.part.hp);
    bag.part.hp -= landed;
    part.hp = bag.part.hp;
    if (bag.part.hp <= 0) shatter(state, ctx, holder, host, bag, card, part.pos);
    return landed;
  },
};
