// THE WARHORN HERALD'S RALLY ON THE REAL LOOP (the keeper's row O1940, the next role of the first land by
// my own choice, rule 24 (6), after the Battering Rammer's Ram): the regular's card of the War Banner, on
// the level the roster names as the Warhorn Herald's first. No file of this folder rode the regular's
// Rally before this one (the folder searched, Dec 11, 2026: captain-rally-ride and
// captain-rally-link-ride ride the named elite's Shield-Wall Rally, and hook-ride a linked body's raised
// strike); the enemies' own tests lay the body on a fixture (tests/sim/enemies/).
// THE PLAN, game-plan/ENEMIES-behaviours.md, "Rally, War Banner":
//   l.414: "**When**: An eligible unbuffed ally is inside radius 2.40 L. `cooldown_s` 5.00 s, one active
//     cast, two from LA7 only if the coverage does not overlap. Pick at most `rally_targets` four nearest
//     living walking regulars; break ties by arrival. No bosses, lords, elites, other Banners, Sappers,
//     Plunderers, air or underground units, pets or children. One link per ally, no stacking or re-roll
//     during its life."
//   l.415: "**Tell**: No danger mark. A broken, warm bone outline, circle by default ..., unfolds from
//     the bearer's feet ... 0.70 s."
//   l.417: "**Strike**: No direct harm. Over 0.18 s, snapshot up to four targets inside radius 2.40 L at
//     S1. ... Keep the link until `rally_duration_s` 3.00 s or death of the Banner."
//   l.418: "**Recovery**: 0.55 s. ... A Banner death snaps every link before its fall."
//   l.28: "death cancels the tell and removes the mark."
// THE RIDES: the level of the first land that the roster names as the Warhorn Herald's first, both seeds
// of the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the
// level; once the knight stands and once he is the bed's fighter.
// THE WATCH: a rider of the bed that reads the state before each step's asking and writes nothing: every
// Herald in the card (a CAST, step by step: its tell, its strike, its recovery) with the outlines it owns,
// every body about the first step of a strike, every link a Herald's strike laid, to its end.
// A LINK, as the watch reads it: the contract's Enemy.rallyUntil past the step's tick, the word the scene
// reads for the pennant. The level holds another body that links (the named elite's Shield-Wall Rally),
// and the contract tells no linker: so a strike is judged where it is ALONE, the one Herald's strike begun
// on its step with no strike of a body that is no regular begun on it; the others are counted and printed.
// A BODY OF THE KIND, in two readings, since l.414's "air or underground units, pets or children" has no
// one word in the state: SURELY of the kind is a regular of the wave with no parent, on the ground, of
// none of the roles l.414 names (the Banner, the Sapper, the Plunderer, the Flier, the Burrower); MAYBE of
// the kind is a regular of the wave that is no Banner, Sapper or Plunderer. What a strike links must be
// MAYBE of the kind; what it must not leave out is asked only of the SURELY.
// One clause a test, of each ride:
//   the ride's Heralds are regulars and the one body the roster names, each cast was seen from its first
//     step, and the bed's guards find no fault;
//   l.414, "An eligible unbuffed ally is inside radius 2.40 L": on the first step of a tell a body that
//     may be of the kind, unlinked on the step or on the step before, stood within the radius on one of
//     the two;
//   l.414, "one active cast": on no step are more Heralds in a tell or a strike than the card's cap;
//   l.414, "`cooldown_s` 5.00 s": a body's next tell begins no sooner than that after its tell before
//     (the weakest reading: the card names no step the time runs from; the least time from the
//     recovery's end is printed);
//   l.415, "0.70 s": the tell says the card's time on its first step, and its end moves by one step for
//     each step the body is held and by nothing else;
//   l.415, "No danger mark ... unfolds from the bearer's feet", l.417, "No direct harm": on every step of
//     the tell the Herald owns one shape of the card, in its tell, a circle of the card's radius
//     about the place the Herald stood on the tell's first step, that says no damage and has no live
//     time (it ends on the step it would go live);
//   l.417, "Over 0.18 s", l.418, "0.55 s": the strike and the recovery say the card's times on their
//     first steps;
//   l.417, "snapshot ... at S1": a link is laid on the first step of a strike (a Herald's, or a body's
//     that is no regular) and on no other step;
//   l.414, "living walking regulars", "No ... other Banners, Sappers, Plunderers", "unbuffed", l.417,
//     "inside radius 2.40 L": a body a strike alone links may be of the kind, was unlinked on the step
//     before, and stood within the radius on the step or the step before;
//   l.414, "Pick at most `rally_targets` four": no strike alone links more than the card's count;
//   l.414, "Pick at most": a strike alone that links fewer than the count leaves out no unlinked body
//     surely of the kind that stood inside the radius on both steps;
//   l.414, "nearest": a strike alone that links the full count leaves out no unlinked body surely of the
//     kind that was nearer on both steps than a linked one was on either;
//   l.417, "Keep the link until `rally_duration_s` 3.00 s", l.414, "no stacking or re-roll during its
//     life": a link names, on the step it is laid, the card's time from that step, and its end stands
//     where it was named on every step its body is not held;
//   l.417, "or death of the Banner": what ends a link is its time, its body gone, or its Herald gone, and
//     nothing else;
//   l.418, "A Banner death snaps every link before its fall": on the step a Herald is gone no link of his
//     stands;
//   l.28, "death cancels the tell and removes the mark": a shape of the card is a regular Herald's in its
//     tell on that step.
// And of the four rides together, so that no clause above is asked of nothing: tells, strikes alone that
// linked, a link that lived to its time, a link ended by its Herald's going.
// NOT HELD HERE: the Banner's way between two casts (l.410: the seeking, the rider's circle); "break ties
// by arrival"; "pets or children" beyond the parent's word; "two from LA7"; what a link does to a body
// (its gait a class up, its next Graze a Hit: captain-rally-link-ride and hook-ride hold those of a
// link, whoever laid it); "Buffed attacks already in tell keep their displayed damage class"; "Full
// knockback"; the tougher tier (l.421: none comes on this level) and the Marching Rally; the frames, the
// pennant, the sounds; "Rider answer"; other levels and lands.
// No number of the game is typed: the times, the radius, the count, the link's time, the cooldown and
// the cap are the card's by the data's named measures; the level is the roster's; the seeds are the
// bed's; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { behaviourAttackNumber, catalogue, rosters } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { Enemy, InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How many lines of what a clause found are said. */
const SAID = TWO + TWO + TWO;
/** The card, by its data id: the word a body's act and a shape carry. */
const RALLY = 'Rally, War Banner';
/** The body, by the roster's name; its role, by the plan's word; the form of a regular. */
const HERALD = 'Warhorn Herald';
const BANNER = 'War Banner';
const REGULAR = 'regular';
/** l.414: the roles a rally never links, by the plan's role words; and the pose of a body on the ground. */
const NEVER: readonly string[] = [BANNER, 'Sapper', 'Plunderer'];
const NOT_WALKING: readonly string[] = ['Flier', 'Burrower'];
const GROUND = 'ground';
/** The card's times, in steps. */
const TELL = ticksOf(behaviourAttackNumber(RALLY, 'tell_s'));
const STRIKE = ticksOf(behaviourAttackNumber(RALLY, 'strike_s'));
const RECOVERY = ticksOf(behaviourAttackNumber(RALLY, 'recovery_s'));
const COOLDOWN = ticksOf(behaviourAttackNumber(RALLY, 'cooldown_s'));
/** l.414, l.417: the radius, in L; the count of the links; their time, in steps. */
const RADIUS = behaviourAttackNumber(RALLY, 'range_L');
const TARGETS = behaviourAttackNumber(RALLY, 'targets');
const DURATION = ticksOf(behaviourAttackNumber(RALLY, 'linkDuration_s'));
/** l.414, "one active cast, two from LA7": the cap, the later cap, and the land the later one begins on. */
const CAP = behaviourAttackNumber(RALLY, 'cap');
const CAP_LATER_FROM = behaviourAttackNumber(RALLY, 'capLaterFromLand');
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === HERALD);
/** The level the roster names as the body's first. */
const FIRST_MET = ROSTERED?.fields['First met']?.level;
const ROW = LAND.levels.find((r) => r.level === FIRST_MET) ?? LAND.levels[NONE]!;
const ID = levelId({ land: LAND.number, level: ROW.level });
const LEVEL = data.level(ID);
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(LEVEL.lengthS) / TWO);
/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, level: ID, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The roster's name of a body by its data id, kept once read; null where the catalogue names none. */
const names = new Map<string, string | null>();
function shownOf(body: string): string | null {
  const kept = names.get(body);
  if (kept !== undefined) return kept;
  let found: string | null = null;
  for (const group of Object.values(catalogue)) found = group.items[body]?.['Shown name']?.raw ?? found;
  names.set(body, found);
  return found;
}

/** Whether a body may be of the kind a rally links (the wide reading), and whether it surely is (the narrow one). */
function maybe(e: Enemy): boolean {
  return e.owner === 'enemies' && e.form === REGULAR && !NEVER.includes(e.role);
}
function surely(e: Enemy): boolean {
  return maybe(e) && e.parent === undefined && !NOT_WALKING.includes(e.role) && (e.pose ?? GROUND) === GROUND;
}

type Pair = readonly [number, number];
const same = (a: Pair, b: Pair): boolean => a[NONE] === b[NONE] && a[ONCE] === b[ONCE];

/** A body as a step saw it: its place, whether it may be and whether it surely is of the kind, whether a link stands on it and to which tick, and the stun it stood under. */
interface Snap { x: number; y: number; maybe: boolean; surely: boolean; linked: boolean; until: number; stun: number }
/** A shape of the card a Herald owns, as a step saw it. */
interface Mark { phase: string; kind: string; at: Pair; r: number; liveAt: number; endAt: number; raw: number }
/** A step of a cast: the tick, the card's state with its first step and its end, the Herald's place and stun, and the shapes of the card it owns. */
interface Row { tick: number; state: string; since: number; until: number; pos: Pair; stun: number; marks: Mark[] }
/** A cast: its Herald, its steps, and how it was last seen: still open, through its recovery, out of the card before it, or with the Herald gone. */
interface Cast { id: number; rows: Row[]; end: 'open' | 'whole' | 'out' | 'left' }
/** A body about a tell or a strike: its id, how far it stood from the Herald before the step and after it (null where it was not there), what it was, and whether the step linked it. */
interface About { id: number; before: number | null; after: number | null; maybe: boolean; surely: boolean; linkedBefore: boolean; linkedAfter: boolean; fresh: boolean }
/** The first step of a tell or of a strike: the tick, the Herald, whether no other strike that may link began on the step, and every body about him on that step or the step before. */
interface Begun { tick: number; by: number; alone: boolean; about: About[] }
/** A link a strike alone laid: its body, its Herald, the step it was laid, the end it named then, the end it last named, the steps its body was held under it, the first thing wrong with how that end moved, and how it ended. */
interface Link { id: number; by: number; laid: number; said: number; until: number; held: number; moved: string; end: 'open' | 'time' | 'gone' | 'herald' | 'other'; ended: number }

/** A rider of the bed and the watch. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private before = new Map<number, Snap>();
  private readonly openCasts = new Map<number, Cast>();
  private readonly openLinks = new Map<number, Link>();
  readonly casts: Cast[] = [];
  readonly tells: Begun[] = [];
  readonly strikes: Begun[] = [];
  readonly links: Link[] = [];
  /** The Heralds seen, by their form and their roster's name. */
  readonly bodies = new Map<string, Set<number>>();
  /** The links laid on a step where no strike began; the links that stood on the step their Herald was gone; the shapes of the card that were no regular Herald's in its tell. */
  readonly stray: string[] = [];
  readonly kept: string[] = [];
  readonly late: string[] = [];
  /** The most Heralds in a tell or a strike on one step; the links laid on a step that was not a Herald's alone; the steps a Herald stood held in a cast; the land the rides were on. */
  most = NONE;
  others = NONE;
  held = NONE;
  land: number = NO_TICK;

  constructor(private readonly rider: BedRider) {}

  private read(state: State): void {
    const tick = state.clock.tick;
    this.land = state.meta.level.land;
    const now = new Map<number, Snap>();
    for (const e of state.enemies) {
      if (e.gone || e.owner !== 'enemies') continue;
      now.set(e.id, { x: e.pos.x, y: e.pos.y, maybe: maybe(e), surely: surely(e), linked: e.rallyUntil !== undefined && e.rallyUntil > tick, until: e.rallyUntil ?? NO_TICK, stun: e.stunUntil });
    }
    const heralds = state.enemies.filter((e) => !e.gone && e.owner === 'enemies' && e.role === BANNER);
    for (const e of heralds) {
      const what = `${e.form} ${shownOf(e.body) ?? e.body}`;
      if (!this.bodies.has(what)) this.bodies.set(what, new Set());
      this.bodies.get(what)!.add(e.id);
    }
    const inCard = heralds.filter((e) => e.act !== undefined && e.act.card === RALLY && e.act.state !== 'move');
    this.most = Math.max(this.most, inCard.filter((e) => e.act!.state === 'tell' || e.act!.state === 'strike').length);

    // The casts, step by step.
    const seen = new Set<number>();
    for (const e of inCard) {
      const act = e.act!;
      seen.add(e.id);
      let cast = this.openCasts.get(e.id);
      const last = cast?.rows[cast.rows.length - ONCE];
      if (cast !== undefined && last !== undefined && (last.tick + ONCE !== tick || (act.state === 'tell' && last.state !== 'tell'))) {
        cast.end = last.state === 'recover' ? 'whole' : 'out';
        cast = undefined;
      }
      if (cast === undefined) {
        cast = { id: e.id, rows: [], end: 'open' };
        this.openCasts.set(e.id, cast);
        this.casts.push(cast);
      }
      const marks = state.hazards.filter((h) => h.ownerId === e.id && h.card === RALLY).map((h): Mark => ({
        phase: h.phase, kind: h.shape.kind, at: h.shape.kind === 'circle' ? [h.shape.x, h.shape.y] : [Number.NaN, Number.NaN], r: h.shape.kind === 'circle' ? h.shape.r : Number.NaN, liveAt: h.liveAt, endAt: h.endAt, raw: h.raw ?? NONE,
      }));
      if (tick < (this.before.get(e.id)?.stun ?? NO_TICK)) this.held += ONCE;
      cast.rows.push({ tick, state: act.state, since: act.since, until: act.until, pos: [e.pos.x, e.pos.y], stun: e.stunUntil, marks });
    }
    for (const [id, cast] of this.openCasts) {
      if (seen.has(id)) continue;
      const last = cast.rows[cast.rows.length - ONCE]!;
      cast.end = !now.has(id) ? 'left' : last.state === 'recover' ? 'whole' : 'out';
      this.openCasts.delete(id);
    }

    // The bodies about a Herald on the first step of his tell and of his strike.
    const fresh = [...now.entries()].filter(([id, s]) => s.linked && !(this.before.get(id)?.linked ?? false)).map(([id]) => id);
    const aboutOf = (c: Enemy): About[] => {
      const far = (s: Snap | undefined): number | null => (s === undefined ? null : hypot(s.x - c.pos.x, s.y - c.pos.y));
      const about: About[] = [];
      for (const id of new Set([...this.before.keys(), ...now.keys()])) {
        if (id === c.id) continue;
        const [b, a] = [this.before.get(id), now.get(id)];
        if (!((b ?? a)!.maybe) && !fresh.includes(id)) continue;
        about.push({ id, before: far(b), after: far(a), maybe: (b ?? a)!.maybe, surely: (b ?? a)!.surely, linkedBefore: b?.linked ?? false, linkedAfter: a?.linked ?? false, fresh: fresh.includes(id) });
      }
      return about;
    };
    const began = (state_: string): Enemy[] => inCard.filter((e) => e.act!.state === state_ && e.act!.since === tick);
    /** The strikes begun on this step by a body that is no regular: the level's other bodies that may link. */
    const otherStrikes = state.enemies.filter((e) => !e.gone && e.form !== REGULAR && e.act?.state === 'strike' && e.act.since === tick).length;
    const striking = began('strike');
    const alone = striking.length === ONCE && otherStrikes === NONE;
    for (const c of began('tell')) this.tells.push({ tick, by: c.id, alone: true, about: aboutOf(c) });
    for (const c of striking) this.strikes.push({ tick, by: c.id, alone, about: aboutOf(c) });

    // The links.
    if (striking.length === NONE && otherStrikes === NONE) for (const id of fresh) this.stray.push(`the body ${id} on the step ${tick}`);
    if (!alone) this.others += fresh.length;
    // A link of the watch that a step ended or laid anew.
    for (const [id, link] of this.openLinks) {
      const [b, a] = [this.before.get(id), now.get(id)];
      const herald = now.has(link.by);
      const held = b !== undefined && tick < b.stun ? ONCE : NONE;
      if (a?.linked === true && herald && a.until - link.until === held) {
        link.until = a.until;
        link.held += held;
        continue;
      }
      // Ended, or its end moved: by its time (another link may stand on the body from this very step), by
      // its body's going, by its Herald's going; a link that still stands with its Herald gone is kept.
      if (a?.linked === true && !herald && a.until - link.until === held) this.kept.push(`the link of the body ${id}, laid on the step ${link.laid} to ${link.until} by the Herald ${link.by}, on the step ${tick}`);
      if (a?.linked === true && herald && tick !== link.until) link.moved = `the link of the body ${id} laid on the step ${link.laid}: its end went from ${link.until} to ${a.until} on the step ${tick}, the body held ${held} step`;
      link.end = a === undefined ? 'gone' : !herald ? 'herald' : tick === link.until ? 'time' : 'other';
      link.ended = tick;
      this.openLinks.delete(id);
    }
    if (alone) {
      for (const id of fresh) {
        const link: Link = { id, by: striking[NONE]!.id, laid: tick, said: now.get(id)!.until, until: now.get(id)!.until, held: NONE, moved: '', end: 'open', ended: NO_TICK };
        this.openLinks.set(id, link);
        this.links.push(link);
      }
    }

    // The shapes of the card: each a regular Herald's in its tell on this step.
    for (const h of state.hazards) {
      if (h.card !== RALLY) continue;
      const o = state.enemies.find((e) => e.id === h.ownerId);
      if (o === undefined || o.gone || o.role !== BANNER || o.form !== REGULAR || o.act?.card !== RALLY || o.act.state !== 'tell') this.late.push(`the shape ${h.id} of the body ${h.ownerId} on the step ${tick}: in its ${h.phase}, to ${h.endAt}, the body ${o === undefined ? 'not on the field' : o.gone ? 'gone' : `a ${o.form} ${o.role} in its ${o.act?.state ?? 'walk'}`}`);
    }
    this.before = now;
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    return this.rider.inputs(state);
  }
}

const some = (lines: readonly string[]): string => lines.slice(NONE, SAID).join('\n');
/** What a clause found against the plan: none. */
function none(lines: readonly string[], what: string): void {
  expect(lines.length, `${what}: ${lines.length} found\n${some(lines)}`).toBe(NONE);
}
/** The steps of a cast in one state of the card. */
const rowsOf = (c: Cast, state: string): Row[] => c.rows.filter((r) => r.state === state);
const first = (c: Cast): Row => c.rows[NONE]!;
/** The bodies a step linked; the unlinked bodies surely of the kind it left out, that stood by before it and after it. */
const linkedBy = (s: Begun): About[] => s.about.filter((a) => a.fresh);
const leftOut = (s: Begun): About[] => s.about.filter((a) => !a.fresh && a.surely && !a.linkedBefore && !a.linkedAfter && a.before !== null && a.after !== null);
/** The nearest a body may have stood to the Herald at his pick, and the furthest. */
const nearest = (a: About): number => Math.min(a.before ?? Infinity, a.after ?? Infinity);
const furthest = (a: About): number => Math.max(a.before ?? Infinity, a.after ?? Infinity);
/** What is wrong with the time a state of a cast says, step by step; nothing where it is the card's. */
function timeOf(c: Cast, state: string, steps: number): string[] {
  const rows = rowsOf(c, state);
  const a = rows[NONE];
  if (a === undefined) return [];
  if (a.since !== a.tick || a.until - a.since !== steps) return [`the body ${c.id}: the first step ${a.tick} of its ${state} says ${a.since} to ${a.until}, where the card has ${steps} steps`];
  for (let i = ONCE; i < rows.length; i += ONCE) {
    const [p, r] = [rows[i - ONCE]!, rows[i]!];
    const held = r.tick < p.stun ? ONCE : NONE;
    if (r.tick !== p.tick + ONCE || r.since !== p.since || r.until - p.until !== held) return [`the body ${c.id}: the step ${r.tick} of its ${state} says ${r.since} to ${r.until} after ${p.since} to ${p.until} on the step ${p.tick}${held === ONCE ? ', held' : ''}`];
  }
  return [];
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watcher = new Watcher(make());
  const run = bedRun(`the Warhorn Herald's Rally on ${ID}, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe('the plan\'s words of the Rally', () => {
  it('are its three times, its cooldown, its radius, its count and its links\' time, none of them none', () => {
    for (const n of [TELL, STRIKE, RECOVERY, COOLDOWN, RADIUS, TARGETS, DURATION, CAP]) expect(n).toBeGreaterThan(NONE);
  });

  it('l.414 names the land the second cast begins on, and the first land is sooner', () => {
    expect(LAND.number).toBeLessThan(CAP_LATER_FROM);
  });

  it('and the roster of the first land names the body and the level it is first met on, a level of that land', () => {
    expect(ROSTERED).toBeDefined();
    expect(FIRST_MET).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
    expect(ROW.level).toBe(FIRST_MET);
  });
});

describe.each(RIDES)('the Warhorn Herald\'s Rally on the level the roster first names him on, beside a knight who $how, seed $seed', ({ how, seed, watcher, run }) => {
  const { casts, tells, strikes, links } = watcher;
  const judged = strikes.filter((s) => s.alone);

  it('the ride is whole: its Heralds are regulars and the one body the roster names, each cast was seen from its first step, and the bed\'s guards find no fault', () => {
    const count = (end: Link['end']): number => links.filter((l) => l.end === end).length;
    const again = casts.filter((c, i) => casts.findIndex((o) => o.id === c.id) !== i);
    const rests = again.map((c) => {
      const before = [...casts].reverse().find((o) => o.id === c.id && first(o).tick < first(c).tick)!;
      return first(c).tick - (rowsOf(before, 'recover').at(-ONCE)?.until ?? Number.NaN);
    }).filter((n) => !Number.isNaN(n));
    console.log([
      `the Warhorn Herald's Rally on ${ID}, he ${how}, seed ${seed}: ${run.steps} steps; Heralds ${[...watcher.bodies].map(([what, ids]) => `${ids.size} ${what}`).join(', ') || 'none'}`,
      `  casts ${casts.length}: ${casts.filter((c) => c.end === 'whole').length} through the recovery, ${casts.filter((c) => c.end === 'left').length} ended by the Herald's going (${casts.filter((c) => c.end === 'left' && c.rows.at(-ONCE)!.state === 'tell').length} in the tell), ${casts.filter((c) => c.end === 'out').length} out of the card before its recovery, ${casts.filter((c) => c.end === 'open').length} open at the ride's end; the most in a tell or a strike on one step ${watcher.most}; steps held in a cast ${watcher.held}`,
      `  a second cast of one body ${again.length}, the least time from the recovery's end to the next tell ${rests.length === NONE ? 'none met' : Math.min(...rests)} steps (the card: ${COOLDOWN})`,
      `  strikes ${strikes.length}, alone on their step ${judged.length}; the bodies each of those linked (the card: up to ${TARGETS}), with the unlinked it left inside on both steps: ${judged.map((s) => `${linkedBy(s).length}+${leftOut(s).filter((a) => furthest(a) <= RADIUS - ROOM).length}`).join(', ')}`,
      `  links of the strikes alone ${links.length}: ended by their time ${count('time')}, the body gone ${count('gone')}, the Herald gone ${count('herald')}, otherwise ${count('other')}, open at the ride's end ${count('open')}; steps a body was held under its link ${links.reduce((n, l) => n + l.held, NONE)}, the longest life of a link ended by its body's going ${Math.max(NONE, ...links.filter((l) => l.end === 'gone').map((l) => l.ended - l.laid))} steps (the card: ${DURATION}); links laid on a step that was not a Herald's alone ${watcher.others}`,
    ].join('\n'));
    expect(run.steps).toBe(WATCH);
    expect(run.faultCount, run.faults.join('\n')).toBe(NONE);
    expect([...watcher.bodies.keys()].filter((what) => what !== `${REGULAR} ${HERALD}`)).toEqual([]);
    expect(watcher.land).toBe(LAND.number);
    none(casts.filter((c) => first(c).state !== 'tell' || first(c).tick !== first(c).since).map((c) => `the body ${c.id}: its cast was first seen on the step ${first(c).tick} in its ${first(c).state}, which says it began on ${first(c).since}`), 'a cast not seen from its first step');
  });

  it('l.414, "An eligible unbuffed ally is inside radius 2.40 L": on the first step of a tell a body that may be of the kind, unlinked on the step or on the step before, stood within the radius on one of the two', () => {
    none(tells.filter((t) => !t.about.some((a) => a.maybe && (!a.linkedBefore || !a.linkedAfter) && nearest(a) <= RADIUS + ROOM)).map((t) => `the tell of the Herald ${t.by} begun on the step ${t.tick}: the nearest unlinked body that may be of the kind stood ${Math.min(...t.about.filter((a) => a.maybe && (!a.linkedBefore || !a.linkedAfter)).map(nearest))} L off`), 'a tell begun with no ally to link');
  });

  it('l.414, "one active cast": on no step are more Heralds in a tell or a strike than the card\'s cap', () => {
    expect(watcher.most).toBeLessThanOrEqual(CAP);
  });

  it('l.414, "`cooldown_s` 5.00 s": a body\'s next tell begins no sooner than the cooldown after its tell before', () => {
    none(casts.flatMap((c, i) => {
      const before = casts.slice(NONE, i).reverse().find((o) => o.id === c.id);
      return before !== undefined && first(c).tick - first(before).tick < COOLDOWN ? [`the body ${c.id}: a tell on the step ${first(c).tick} after its tell on the step ${first(before).tick}`] : [];
    }), 'a tell sooner than the cooldown');
  });

  it('l.415, "0.70 s": the tell says the card\'s time on its first step, and its end moves by one step for each step the body is held and by nothing else', () => {
    none(casts.flatMap((c) => timeOf(c, 'tell', TELL)), 'a tell whose time is not the card\'s');
  });

  it('l.415, "No danger mark ... unfolds from the bearer\'s feet", l.417, "No direct harm": on every step of the tell the Herald owns one shape of the card, in its tell, a circle of the card\'s radius about his place of the tell\'s first step, that says no damage and has no live time', () => {
    none(casts.flatMap((c) => {
      const feet = first(c).pos;
      return rowsOf(c, 'tell').flatMap((r) => {
        const m = r.marks[NONE];
        const right = r.marks.length === ONCE && m !== undefined && m.phase === 'tell' && m.kind === 'circle' && same(m.at, feet) && m.r === RADIUS && m.raw === NONE && m.liveAt === m.endAt && m.endAt === r.until;
        return right ? [] : [`the body ${c.id}, the step ${r.tick} of its tell to ${r.until}: ${r.marks.length} shapes${m === undefined ? '' : `, the first in its ${m.phase}, a ${m.kind} of ${m.r} L at ${m.at.join(', ')} (his feet ${feet.join(', ')}), damage ${m.raw}, live ${m.liveAt} to ${m.endAt}`}`];
      });
    }), 'a tell without its one harmless outline');
  });

  it('l.417, "Over 0.18 s", l.418, "0.55 s": the strike and the recovery say the card\'s times on their first steps, and their ends move by one step for each step the body is held and by nothing else', () => {
    none(casts.flatMap((c) => [...timeOf(c, 'strike', STRIKE), ...timeOf(c, 'recover', RECOVERY)]), 'a strike or a recovery whose time is not the card\'s');
  });

  it('l.417, "snapshot ... at S1": a link is laid on the first step of a strike, a Herald\'s or a body\'s that is no regular, and on no other step', () => {
    none(watcher.stray, 'a link laid on a step where no strike began');
  });

  it('l.414, "living walking regulars", "No ... other Banners, Sappers, Plunderers", "unbuffed", l.417, "inside radius 2.40 L": a body a strike alone links may be of the kind, was unlinked on the step before, and stood within the radius on the step or the step before', () => {
    none(judged.flatMap((s) => linkedBy(s).filter((a) => !(a.maybe && !a.linkedBefore && nearest(a) <= RADIUS + ROOM)).map((a) => `the strike of the step ${s.tick} linked the body ${a.id}: may be of the kind ${a.maybe}, linked before ${a.linkedBefore}, ${a.before} L off before the step and ${a.after} L off after it`)), 'a link on a body the card does not name');
  });

  it('l.414, "Pick at most `rally_targets` four": no strike alone links more bodies than the card\'s count', () => {
    for (const s of judged) expect(linkedBy(s).length, `the strike of the step ${s.tick}`).toBeLessThanOrEqual(TARGETS);
  });

  it('l.414, "Pick at most": a strike alone that links fewer than the count leaves out no unlinked body surely of the kind that stood inside the radius on both steps', () => {
    none(judged.filter((s) => linkedBy(s).length < TARGETS).flatMap((s) => {
      const out = leftOut(s).filter((a) => furthest(a) <= RADIUS - ROOM);
      return out.length === NONE ? [] : [`the strike of the step ${s.tick} linked ${linkedBy(s).length} and left out the bodies ${out.map((a) => `${a.id} (${a.before} L, ${a.after} L)`).join(', ')}`];
    }), 'a strike that left a body out with room in its count');
  });

  it('l.414, "nearest": a strike alone that links the full count leaves out no unlinked body surely of the kind that was nearer on both steps than a linked one was on either', () => {
    none(judged.filter((s) => linkedBy(s).length === TARGETS).flatMap((s) => {
      const least = Math.max(...linkedBy(s).map(nearest));
      const out = leftOut(s).filter((a) => furthest(a) < least - ROOM);
      return out.length === NONE ? [] : [`the strike of the step ${s.tick} linked a body no nearer than ${least} L and left out the bodies ${out.map((a) => `${a.id} (${a.before} L, ${a.after} L)`).join(', ')}`];
    }), 'a strike that left out a nearer body');
  });

  it('l.417, "Keep the link until `rally_duration_s` 3.00 s", l.414, "no stacking or re-roll during its life": a link names, on the step it is laid, the card\'s time from that step, and its end stands where it was named on every step its body is not held', () => {
    none(links.filter((l) => l.said - l.laid !== DURATION).map((l) => `the link of the body ${l.id} laid on the step ${l.laid} names ${l.said}`), 'a link that does not name the card\'s time');
    none(links.filter((l) => l.moved !== '').map((l) => l.moved), 'a link whose end moved');
  });

  it('l.417, "or death of the Banner": what ends a link is its time, its body gone, or its Herald gone, and nothing else', () => {
    none(links.filter((l) => l.end === 'other').map((l) => `the link of the body ${l.id}, laid on the step ${l.laid} to ${l.until} by the Herald ${l.by}, ended on the step ${l.ended}`), 'a link ended by nothing the card names');
  });

  it('l.418, "A Banner death snaps every link before its fall": on the step a Herald is gone no link of his stands', () => {
    none(watcher.kept, 'a link that outlived its Herald');
  });

  it('l.28, "death cancels the tell and removes the mark": a shape of the card is a regular Herald\'s in its tell on that step', () => {
    none(watcher.late, 'an outline of no tell');
  });
});

describe('the four rides together', () => {
  const all = RIDES.map((r) => r.watcher);
  const sum = (of: (w: Watcher) => number): number => all.reduce((n, w) => n + of(w), NONE);

  it('met what the clauses ask of: tells, strikes alone that linked, a link that lived to its time, a link ended by its Herald\'s going', () => {
    expect(sum((w) => w.tells.length)).toBeGreaterThan(NONE);
    expect(sum((w) => w.strikes.filter((s) => s.alone && linkedBy(s).length > NONE).length)).toBeGreaterThan(NONE);
    expect(sum((w) => w.links.filter((l) => l.end === 'time').length)).toBeGreaterThan(NONE);
    expect(sum((w) => w.links.filter((l) => l.end === 'herald').length)).toBeGreaterThan(NONE);
  });
});
