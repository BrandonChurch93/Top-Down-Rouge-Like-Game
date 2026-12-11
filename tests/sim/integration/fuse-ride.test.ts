// THE SIEGE SAPPER'S FUSES ON THE REAL LOOP (the keeper's row O1940, the next role of the first land by my
// own choice, rule 24 (6); the lead's ct92 of Dec 10, 2026, 11:11 PM MT: "YES to your pick"): the Sapper's
// two cards a player of the first land meets, the Lit Fuse and the Dead Fuse, on the level whose lesson
// the Sapper is. No file of this folder rode a fuse before this one (the folder searched, Dec 10, 2026);
// the enemies' own tests lay the body on a fixture (tests/sim/enemies/).
// THE PLAN, game-plan/ENEMIES-behaviours.md:
//   l.280: "**When**: At most 1.35 L. Once per life. One live fuse through LA5, two from LA6 only if
//     their disks do not overlap. Once armed it stays rooted and targetable; cannot abandon a visible
//     fuse voluntarily."
//   l.281: "**Tell**: Landing ring FX6-7, 1.05 s".
//   l.283: "**Strike**: 0.12 s inside radius 1.35 L, Heavy to rider and enemies. Solid walls stop the
//     hit ... Self dies at S1 and leaves its normal experience ... A self-detonation is not a rider kill."
//   l.284: "**Recovery**: 0.35 s visual only."
//   l.286: "It cannot hurt the rider if killed before detonation."
//   l.302: "**When**: On lethal damage before the exact live-blast time. ... Works even if unarmed. One
//     blast per dead Sapper; chain births delayed by 0.10 s per link to show cause, with no loop back to
//     already dead units."
//   l.303: "**Tell**: No danger mark and no wait for the first blast. Show a neutral broken spark at the
//     death point ... Chain links show a growing neutral spark during their 0.10 s delay."
//   l.305: "**Strike**: 0.10 s, radius 1.35 L, Heavy to enemies only. ... Clip against solid terrain as
//     with the live blast."
//   l.309: "its later Dead Fuse is never a second rider hit."
// THE RIDES: the level of the first land that the roster names as the Siege Sapper's first, both seeds of
// the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the level;
// once the knight stands and once he is the bed's fighter.
// THE WATCH: the real modules, and round six of their doors a watch that writes nothing. Round
// `enemies.move`, `boss.move`, `weapons.fire` and `field.collect` it reads where every body stood before
// the call and, after it, the events the call sent: a BLAST is a beat `strike` of one of the two cards.
// Before `rider.takeHits` it reads the knight's safety. Before `enemies.cleanUp` it reads the step whole:
// every Sapper in a wind-up (a FUSE, step by step), every Sapper that left and how (by its own blast; by
// a kill the knight earned; by a blast's hit, a LINK; otherwise), every shape of the two cards, every hit
// of them on the knight, every gem new on the field.
// One clause a test, of each ride:
//   the ride's Sappers are regulars of the plain tier and the one body the roster names, each fuse was
//     seen from its first step, and the bed's guards find no fault;
//   l.280, "At most 1.35 L": on the first step of a fuse the body is no further from the knight;
//   l.280, "Once per life": no body lights a second fuse;
//   l.280, "One live fuse through LA5": on no step are more bodies in a fuse than one;
//   l.280, "stays rooted and targetable": the body may be aimed at on every step of its fuse and takes
//     no step of its own: it stands off its place of the step before only where a push waited on it;
//   l.280, "cannot abandon a visible fuse voluntarily": a fuse ends in the body's own blast or in its
//     death, never with the body alive;
//   l.281, "1.05 s": the fuse says the card's time on its first step, and its end moves by one step for
//     each step the body is held and by nothing else;
//   l.281, "Landing ring", l.283, "0.12 s inside radius 1.35 L, Heavy": on every step of a fuse the body
//     has one shape of the card: a circle of the card's reach about the place of the fuse's first step
//     ("outer outline stays fixed"), in its tell, of the
//     card's class and that class's damage of the level, cut by the walls, live on the step the fuse
//     names as its end and for the strike's time, and its mark is not 'none';
//   l.283, "Self dies at S1", "A self-detonation is not a rider kill", l.284, "0.35 s visual only": a
//     fuse that ran out ended on the step it named, with the strike's beat on that step at the middle
//     of its shape, the body gone, its leaving with no credit and no weapon and with the two ends of the card
//     (the strike's, then the recovery's), and no kill told of it;
//   l.283, "0.12 s": the blast is live on its first step unless it was spent on the knight on that
//     step, and on no step from the strike's end;
//   l.283, "Heavy to rider": every hit of the Lit Fuse on the knight is of the card's class and its
//     damage, from a body whose blast is in its strike's time; and the knight who stands inside a live
//     blast, uncut by a wall and with his safety run out, takes that hit or another on that step;
//   l.283 and l.305, "and enemies", "to enemies": a body of the wave that stood inside a blast's reach
//     before and after the call that raised it, alive, to be aimed at and uncut by a wall, took a hit
//     from the blast's middle in that call; and every hit from a blast's middle is on a body whose hurt
//     circle reaches the blast and is not behind a wall;
//   l.283, "leaves its normal experience", and behaviours l.59: where a Sapper left by its own blast or
//     by a death a gem is new on that step on its place, or on the free place the field gives for it;
//   l.286, "It cannot hurt the rider if killed before detonation": a body that died in its fuse says no
//     strike of the Lit Fuse, its shape is never live, and no hit of the Lit Fuse names it;
//   l.302, "Works even if unarmed", "One blast per dead Sapper", "no loop back": every Sapper the
//     knight's kill or a blast's hit felled, in a fuse or out of one, has one Dead Fuse, on its place,
//     from the step of its death; a Sapper that left by its own blast has none; no body has two;
//   l.303, "no wait for the first blast", l.302, "chain births delayed by 0.10 s per link": the beat of
//     a Sapper the knight felled is on the step of its death, a link's the delay later (one the knight
//     felled on a step a blast hit it is asked of the rides together, FAULT 2 below);
//   l.303, "No danger mark", "a neutral broken spark at the death point", l.305, "0.10 s, radius 1.35 L,
//     Heavy", "Clip against solid terrain": the Dead Fuse's shape is a circle of the card's reach about
//     the place of death, of the card's class and its damage, with the effect 'none', cut by the walls,
//     never live, ending the strike's time after its beat; its mark is a neutral kind, the same circle,
//     from the step of the death;
//   l.305, "to enemies only", l.309, "never a second rider hit": no hit on the knight names the Dead
//     Fuse.
// And of the four rides together: fuses ran out and fuses were cut short; Sappers were felled in a fuse
// and out of one, by the knight and by a blast; a blast hit a body and the Lit Fuse hit the knight; the
// knight stood inside a Dead Fuse; a gem was left. (A ride's own luck is asked of no ride: the count of
// each is printed with its ride.)
// TWO FAULTS, each held as an expected failure of the four rides together until its cure (the lead's ruling
// en54; the enemies' builder's cure in src/sim/enemies/sapper.ts, who took the two marks and their rows of
// tests/tools/skips.list.ts out in its sha), and a plain clause of the rides together since:
//   FAULT 1 (O2991, ONE_MIDDLE): a push moves a Sapper in its fuse off its ring; at the blast the beat and the
//     ring lie where the fuse was lit and the wave is hit about the body's place.
//   FAULT 2 (O2992, FIRST_BLAST): a Sapper the knight felled on a step a blast hit it without felling it waits
//     a link's delay for its Dead Fuse.
// WHEN A BODY IS HELD, as the watch reads it: a step where the state of the step before said a stun past
// that step.
// NOT HELD HERE: "two from LA6 only if their disks do not overlap"; "Rank an already queued lethal
// player hit before a live detonation at an equal time"; "Ignores crowd warning slots"; "any assigned
// carrier gold" and "except in a no-drop fight helper context"; that the gem is the body's ordinary
// class's (a gem on its place is asked, not its worth); "Solid walls stop the hit" on the knight by a
// stage (the walls' reading is the contract's, used here to set a cut body or a cut knight aside; how
// many were cut is printed); a body of the wave that may not be aimed at and a body of a boss in a blast
// (counted, asked of nothing); a Sapper that left neither by a blast, a kill nor a blast's hit (a
// removal: counted; that it pops nothing is not asked); a link whose beat falls after the ride's end or
// after a boss's warning cleared it (counted and set aside); the tougher tier (l.287, l.309: none comes
// on this level); the Deep Fuse; the land rules that hang on a Lit Fuse (l.550, l.572); the lesson's
// beat of the role; other levels and lands; anything painted or heard.
// No number of the game is typed: the times and the classes are the cards' by the data's attack cards;
// the range, the reaches and the chain's delay are the cards' measures, read by their place in their
// fields; the land the cap changes on is read from the card's own words; the level is the roster's; the
// cards and the body are named by their data ids; the seeds are the bed's; every count is of what the
// rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { attackCard, catalogue, enemyCards, rosters } from '../../../src/data/index';
import { NEUTRAL_MARK_KINDS, ZOOM_NONE, buildModules, clipWalls, cutFrom, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, Hazard, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How many of a clause's finds are printed. */
const SAID = TWO + TWO + TWO;
/** The two cards, by their data ids (ENEMIES-behaviours.md l.278, l.300), and the set of the data's attack cards they stand in. */
const LIT = 'Lit Fuse, Sapper';
const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const SET = 'behaviours';
/** A card's name as a shape and a beat say it: its heading before the comma. */
const nameOf = (heading: string): string => heading.slice(NONE, heading.indexOf(',')).trim();
const LIT_NAME = nameOf(LIT);
const DEAD_NAME = nameOf(DEAD);
/** The body, by the roster's name of it (ENEMIES-roster.md, the first land). */
const SAPPER = 'Siege Sapper';
const REGULAR = 'regular';
/** The cards as the data's attack cards hold them. */
const LIT_CARD = attackCard(SET, LIT);
const DEAD_CARD = attackCard(SET, DEAD);
/** A card's own words, for the measures no view names: the nth measure of a unit in a field, or none. */
function measure(heading: string, field: string, unit: string, n: number): number {
  return enemyCards.find((c) => c.heading === heading)?.fields[field]?.measures.filter((m) => m.unit === unit)[n]?.value ?? NONE;
}
/** l.280, "One live fuse through LA5": the last land of the one fuse, read from the card's own words; not a number where they are not found. */
const ONE_THROUGH = Number(/One live fuse through LA(\d+)/.exec(enemyCards.find((c) => c.heading === LIT)?.fields['When']?.raw ?? '')?.[ONCE]);
/** l.280: the range, in L (the first length of the card's When). l.283: the blast's reach (the first length of its Strike). */
const RANGE = measure(LIT, 'When', 'L', NONE);
const REACH = measure(LIT, 'Strike', 'L', NONE);
/** l.281, l.283, l.284: the three times of the Lit Fuse, in steps. */
const TELL = ticksOf(LIT_CARD.tell_s ?? NONE);
const STRIKE = ticksOf(LIT_CARD.strike_s ?? NONE);
const RECOVERY = ticksOf(LIT_CARD.recovery_s ?? NONE);
const CLASS = LIT_CARD.strikeClass;
/** l.305: the Dead Fuse's reach, its strike in steps and its class. l.302: the delay of a link, in steps (the first time of its When). */
const DEAD_REACH = measure(DEAD, 'Strike', 'L', NONE);
const DEAD_STRIKE = ticksOf(DEAD_CARD.strike_s ?? NONE);
const DEAD_CLASS = DEAD_CARD.strikeClass;
const LINK = ticksOf(measure(DEAD, 'When', 's', NONE));
/** The field's most gems on the ground (BALANCE.md, the gem merge): at it a new gem joins another and none is new. */
const MERGE_OVER = data.number('gem_merge_over');
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === SAPPER);
/** The level the roster names as the body's first. */
const FIRST_MET = ROSTERED?.fields['First met']?.level;
const ROW = LAND.levels.find((r) => r.level === FIRST_MET) ?? LAND.levels[NONE]!;
const ID = levelId({ land: LAND.number, level: ROW.level });
const LEVEL = data.level(ID);
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(LEVEL.lengthS) / TWO);
/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, level: ID, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/**
 * The damage before armour of a class on a level, by the plan's rule of it (BALANCE.md, the growth by the
 * level and by the land, and the land's own multiplier where the data names one), as the siblings read it.
 */
function scaled(cls: string, ref: { land: number; level: number }): number {
  const base = data.number(cls.toLowerCase() as Parameters<typeof data.number>[number]) * (ONCE + data.number('level_dmg_step') * (ref.level - ONCE)) * (ONCE + data.number('land_dmg_step') * (ref.land - ONCE));
  const cell = data.columns('wave_dmg_land_mult')[`Land ${ref.land}`];
  return typeof cell === 'number' ? base * cell : base;
}
const REF = { land: LAND.number, level: ROW.level };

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
const isSapper = (body: string): boolean => shownOf(body) === SAPPER;

type Pair = readonly [number, number];
const far = (a: Pair, b: Pair): number => hypot(a[NONE] - b[NONE], a[ONCE] - b[ONCE]);
const same = (a: Pair, b: Pair): boolean => a[NONE] === b[NONE] && a[ONCE] === b[ONCE];
/** A shape of one of the two cards, as a step saw it. A shape that is no circle has no place and no reach. */
interface Ring { hz: number; owner: number; attack: string; card: string | undefined; cls: string; phase: string; raw: number | undefined; clip: string | undefined; effect: string | undefined; liveAt: number; endAt: number; circle: boolean; at: Pair; r: number; mark: string | undefined; markFrom: number | undefined; markAt: Pair | null; markR: number }
function ringOf(h: Hazard): Ring {
  const s = h.shape;
  const m = h.mark?.shape;
  return {
    hz: h.id, owner: h.ownerId, attack: h.attack, card: h.card, cls: h.class, phase: h.phase, raw: h.raw, clip: h.clip, effect: h.effect, liveAt: h.liveAt, endAt: h.endAt,
    circle: s.kind === 'circle', at: s.kind === 'circle' ? [s.x, s.y] : [Number.NaN, Number.NaN], r: s.kind === 'circle' ? s.r : Number.NaN,
    mark: h.mark?.kind, markFrom: h.mark?.from, markAt: m !== undefined && m.kind === 'circle' ? [m.x, m.y] : null, markR: m !== undefined && m.kind === 'circle' ? m.r : Number.NaN,
  };
}
/** One step of a fuse: the tick, the act's two ticks, the body's place, the stun it stood under, whether it may be aimed at, whether a push waited on it as the enemies moved, its shapes of the card. */
interface Row { tick: number; since: number; until: number; pos: Pair; stun: number; aimed: boolean; pushed: boolean; rings: Ring[] }
/** One fuse: its body, the knight's place on its first step, its steps, and how it ended: in its own blast, in the body's death, with the body alive, or with the ride. */
interface Fuse { id: number; him: Pair; rows: Row[]; end: 'blast' | 'died' | 'alive' | 'open'; endTick: number }
/** A Sapper that left: when, where, how, whether it stood in a fuse, its leaving's words, the gems new on that step on its place (or on the free place the field gives for it), whether the field held its most gems at a door of that step, whether a blast's hit was told of it on that step. */
interface Leave { id: number; tick: number; pos: Pair; how: 'own' | 'rider' | 'link' | 'other'; armed: boolean; credit: boolean; weapon: string | null; blast: { strikeUntil: number; recoverUntil: number } | undefined; gems: number; full: boolean; struck: boolean }
/** A beat of one of the two cards. */
interface Beat { tick: number; id: number; attack: string; cls: string; beat: string; hazard: number; pos: Pair }
/** A blast: the strike's beat of one of the two cards, the call that raised it, how far its body stood from the beat's place after the call, and what the call's events said of the bodies. */
interface Blast { tick: number; id: number; dead: boolean; at: Pair; call: string; off: number; owed: number; hits: number; knightIn: boolean; knightCut: boolean }
/** A Dead Fuse's shape: as first seen, the step of that, and the phases it showed. */
interface Pop { ring: Ring; first: number; phases: Set<string> }
/** A Lit Fuse's shape: its body, the steps it was live on, the last step it was in its tell. */
interface Lit { owner: number; live: number[]; tellLast: number }
/** A hit on the knight that names one of the two cards. */
interface Hurt { tick: number; attack: string; cls: string; raw: number; from: number; him: Pair }

/** What the watch saw of one ride. */
interface Seen {
  fuses: Fuse[]; leaves: Leave[]; beats: Beat[]; blasts: Blast[]; pops: Map<number, Pop>; lits: Map<number, Lit>; hurts: Hurt[];
  /** The Sappers seen, by what they were; the most in a fuse on one step; the steps a body stood held in a fuse; the kills told of a Sapper, by its id; the steps of a boss's warning; the last step read. */
  bodies: Map<string, number>; most: number; held: number; kills: Map<number, number>; warnings: number[]; last: number;
  /** Live blasts with the knight inside, uncut and his safety run out: those that hit him, those where another hit took the step. Blasts with him inside and cut by a wall. Bodies set aside in a blast: behind a wall, not to be aimed at, a boss's. Hits from a foe that come from no blast's middle. */
  landed: number; other: number; cutKnight: number; cutBodies: number; warded: number; boss: number; strays: number;
  /** The clauses' finds, each a line; `apart` holds those of a blast whose body stood off the beat's place. */
  unhit: string[]; unstruck: string[]; struck: string[]; apart: string[];
}

/** True where a push waits in a body's status (the contract's SharedStatus.push), read by its three keys. */
function waits(status: unknown): boolean {
  const p = (status as { push?: { x?: unknown; y?: unknown; tick?: unknown } } | undefined)?.push;
  return p !== undefined && typeof p.x === 'number' && typeof p.y === 'number' && typeof p.tick === 'number';
}
const eventsOf = (ctx: Ctx): readonly SimEvent[] => (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
const isBlast = (e: SimEvent): boolean => e.type === 'attackBeat' && e.beat === 'strike' && (e.attack === LIT_NAME || e.attack === DEAD_NAME);

/** The real modules with the watch on their doors. It calls the real ones with what it was given and writes nothing of the state. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen: Seen = {
    fuses: [], leaves: [], beats: [], blasts: [], pops: new Map(), lits: new Map(), hurts: [], bodies: new Map(), most: NONE, held: NONE, kills: new Map(), warnings: [], last: NONE,
    landed: NONE, other: NONE, cutKnight: NONE, cutBodies: NONE, warded: NONE, boss: NONE, strays: NONE, unhit: [], unstruck: [], struck: [], apart: [],
  };
  const open = new Map<number, Fuse>();
  const known = new Set<number>();
  const gems = new Set<number>();
  /** The gems new on the field at a door of this step, each with its place; the doors of this step before which the field held its most gems. */
  let fresh: Pair[] = [];
  let full = false;
  /** The bodies a push waited on as the enemies moved on this step (the contract's SharedStatus.push). */
  let pushed = new Set<number>();
  /** The live blasts whose hit on the knight is not yet settled; the knight's safety before this step's hits, or none. */
  let waiting: { id: number; at: Pair; from: number }[] = [];
  let safe: number | null = null;

  /** Round a door: where the bodies stood before it, and the blasts among the events it sent. */
  const around = (call: string, state: State, ctx: Ctx, run: () => void): void => {
    const sent = eventsOf(ctx);
    const from = sent.length;
    const before = new Map(state.enemies.filter((e) => !e.gone).map((e): [number, Pair] => [e.id, [e.pos.x, e.pos.y]]));
    for (const g of state.field.gems) gems.add(g.id);
    if (state.field.gems.length >= MERGE_OVER) full = true;
    if (call === 'enemies.move') pushed = new Set(state.enemies.filter((e) => !e.gone && waits(e.status)).map((e) => e.id));
    run();
    for (const g of state.field.gems) {
      if (gems.has(g.id)) continue;
      gems.add(g.id);
      fresh.push([g.pos.x, g.pos.y]);
    }
    const news = sent.slice(from);
    const tick = state.clock.tick;
    const raised = news.filter(isBlast);
    for (const e of news) {
      // A foe's hit that comes from no blast's middle: told, asked of nothing.
      if (e.type === 'enemyHit' && e.source === 'enemy' && !raised.some((b) => b.type === 'attackBeat' && e.from !== undefined && e.from.x === b.pos.x && e.from.y === b.pos.y)) seen.strays += ONCE;
    }
    if (raised.length === NONE) return;
    const walls = clipWalls(state);
    const him: Pair = [state.rider.pos.x, state.rider.pos.y];
    for (const b of raised) {
      if (b.type !== 'attackBeat') continue;
      const dead = b.attack === DEAD_NAME;
      const reach = dead ? DEAD_REACH : REACH;
      const at: Pair = [b.pos.x, b.pos.y];
      const cut = (p: Pair): boolean => cutFrom(walls, at[NONE], at[ONCE], p[NONE], p[ONCE]);
      const self = state.enemies.find((o) => o.id === b.id);
      const off = self === undefined ? Number.NaN : far([self.pos.x, self.pos.y], at);
      // The finds of a blast whose body stands off the beat's place are kept apart.
      const [unstruck, struck] = off === NONE ? [seen.unstruck, seen.struck] : [seen.apart, seen.apart];
      const blast: Blast = { tick, id: b.id, dead, at, call, off, owed: NONE, hits: NONE, knightIn: far(him, at) <= reach, knightCut: cut(him) };
      seen.blasts.push(blast);
      const hitsOf = (id: number): SimEvent[] => news.filter((e) => e.type === 'enemyHit' && e.id === id && e.source === 'enemy' && e.from !== undefined && e.from.x === at[NONE] && e.from.y === at[ONCE]);
      // "and enemies", "to enemies": a body of the wave inside the reach before and after the call.
      for (const e of state.enemies) {
        const was = before.get(e.id);
        const now: Pair = [e.pos.x, e.pos.y];
        if (was === undefined || e.gone || e.hp <= NONE || e.id === b.id || e.form === 'part' || far(was, at) > reach || far(now, at) > reach) continue;
        if (e.owner !== 'enemies') seen.boss += ONCE;
        else if (!e.targetable) seen.warded += ONCE;
        else if (cut(was) || cut(now)) seen.cutBodies += ONCE;
        else {
          blast.owed += ONCE;
          if (hitsOf(e.id).length === NONE) unstruck.push(`the step ${tick}, ${call}: the body ${e.id} (${e.body}, ${e.form}) stood ${far(was, at)} and stands ${far(now, at)} from the middle of the ${b.attack} of the body ${b.id}, whose reach is ${reach}, alive, to be aimed at, uncut, and no hit from that middle is told of it`);
        }
      }
      // And every hit from the blast's middle is on a body whose hurt circle reaches it, not behind a wall.
      for (const e of news) {
        if (e.type !== 'enemyHit' || e.source !== 'enemy' || e.from === undefined || e.from.x !== at[NONE] || e.from.y !== at[ONCE]) continue;
        blast.hits += ONCE;
        const body = state.enemies.find((o) => o.id === e.id);
        const place: Pair = [e.pos.x, e.pos.y];
        const room = reach + (body?.hurtRadius ?? NONE) + ROOM;
        if (body === undefined) struck.push(`the step ${tick}, ${call}: a hit from the middle of the ${b.attack} of the body ${b.id} names the body ${e.id}, which is not in the list`);
        else if (far(place, at) > room) struck.push(`the step ${tick}, ${call}: the body ${e.id} took a hit from the middle of the ${b.attack} of the body ${b.id} at ${far(place, at)} from it; the reach and its hurt circle are ${room}`);
        else if (cut(place)) struck.push(`the step ${tick}, ${call}: the body ${e.id} took a hit from the middle of the ${b.attack} of the body ${b.id} behind a wall`);
        else if (e.id === b.id) struck.push(`the step ${tick}, ${call}: the ${b.attack} of the body ${b.id} hit its own body`);
      }
      if (!dead) waiting.push({ id: b.id, at, from: tick });
    }
  };

  /** The step whole, before the enemies clean up. */
  const read = (state: State, ctx: Ctx): void => {
    const tick = state.clock.tick;
    seen.last = tick;
    const events = eventsOf(ctx).filter((e) => e.tick === tick);
    const him: Pair = [state.rider.pos.x, state.rider.pos.y];
    for (const e of events) {
      if (e.type === 'attackBeat' && (e.attack === LIT_NAME || e.attack === DEAD_NAME)) seen.beats.push({ tick, id: e.id, attack: e.attack, cls: e.class, beat: e.beat, hazard: e.hazard, pos: [e.pos.x, e.pos.y] });
      if (e.type === 'riderHit' && (e.attack === LIT_NAME || e.attack === DEAD_NAME)) seen.hurts.push({ tick, attack: e.attack, cls: e.class, raw: e.raw, from: e.from, him });
      if (e.type === 'enemyKilled' && isSapper(e.body)) seen.kills.set(e.id, (seen.kills.get(e.id) ?? NONE) + ONCE);
      if (e.type === 'bossWarning') seen.warnings.push(tick);
    }
    // The shapes of the two cards.
    for (const h of state.hazards) {
      if (h.attack === DEAD_NAME) {
        const pop = seen.pops.get(h.id) ?? { ring: ringOf(h), first: tick, phases: new Set<string>() };
        pop.phases.add(h.phase);
        seen.pops.set(h.id, pop);
      } else if (h.attack === LIT_NAME) {
        const lit = seen.lits.get(h.id) ?? { owner: h.ownerId, live: [], tellLast: NONE };
        if (h.phase === 'live') lit.live.push(tick);
        if (h.phase === 'tell') lit.tellLast = tick;
        seen.lits.set(h.id, lit);
      }
    }
    // The fuses: every Sapper in the list that stands in the card's wind-up.
    const lit = new Set<number>();
    for (const e of state.enemies) {
      if (!isSapper(e.body)) continue;
      if (!known.has(e.id)) {
        known.add(e.id);
        const what = `${e.form}${e.tougher === true ? ', tougher' : ''}`;
        seen.bodies.set(what, (seen.bodies.get(what) ?? NONE) + ONCE);
      }
      const act = e.act;
      if (e.gone || act === undefined || act.card !== LIT || act.state !== 'tell') continue;
      lit.add(e.id);
      if (tick < e.stunUntil) seen.held += ONCE;
      let fuse = open.get(e.id);
      if (fuse === undefined) {
        fuse = { id: e.id, him, rows: [], end: 'open', endTick: tick };
        open.set(e.id, fuse);
        seen.fuses.push(fuse);
      }
      fuse.rows.push({ tick, since: act.since, until: act.until, pos: [e.pos.x, e.pos.y], stun: e.stunUntil, aimed: e.targetable, pushed: pushed.has(e.id), rings: state.hazards.filter((h) => h.ownerId === e.id && h.attack === LIT_NAME).map(ringOf) });
    }
    seen.most = Math.max(seen.most, lit.size);
    // The Sappers that left on this step, and how.
    const middles = events.filter(isBlast).flatMap((e) => (e.type === 'attackBeat' ? [[e.pos.x, e.pos.y] as const] : []));
    for (const d of state.departed) {
      if (d.tick !== tick || !isSapper(d.body)) continue;
      const hit = events.some((e) => e.type === 'enemyHit' && e.id === d.enemyId && e.source === 'enemy' && e.from !== undefined && middles.some((m) => m[NONE] === e.from!.x && m[ONCE] === e.from!.y));
      const how = d.blast !== undefined ? 'own' : d.credit ? 'rider' : hit ? 'link' : 'other';
      const pos: Pair = [d.pos.x, d.pos.y];
      // The field lays a gem on the free place nearest the body's (src/sim/contract/modules.ts, field.freePlace).
      const free = real.field.freePlace?.(state, ctx, { x: d.pos.x, y: d.pos.y }, NONE) ?? d.pos;
      const spot: Pair = [free.x, free.y];
      seen.leaves.push({ id: d.enemyId, tick, pos, how, armed: open.has(d.enemyId), credit: d.credit, weapon: d.weapon, blast: d.blast === undefined ? undefined : { ...d.blast }, gems: fresh.filter((g) => same(g, pos) || same(g, spot)).length, full, struck: hit });
    }
    // A fuse whose body is not in its wind-up on this step has ended.
    for (const [id, fuse] of open) {
      if (lit.has(id)) continue;
      const left = seen.leaves.find((l) => l.id === id && l.tick === tick);
      fuse.end = left === undefined ? 'alive' : left.how === 'own' ? 'blast' : 'died';
      fuse.endTick = tick;
      open.delete(id);
    }
    // "Heavy to rider": the knight inside a live blast, uncut, his safety run out, takes that hit or another on that step.
    if (safe !== null) {
      const walls = clipWalls(state);
      waiting = waiting.filter((w) => {
        if (tick >= w.from + STRIKE) return false;
        if (far(him, w.at) > REACH) return true;
        if (cutFrom(walls, w.at[NONE], w.at[ONCE], him[NONE], him[ONCE])) {
          seen.cutKnight += ONCE;
          return false;
        }
        if (tick < safe!) return true;
        if (events.some((e) => e.type === 'riderHit' && e.attack === LIT_NAME && e.from === w.id)) seen.landed += ONCE;
        else if (events.some((e) => e.type === 'riderHit')) seen.other += ONCE;
        else seen.unhit.push(`the step ${tick}: the knight stands ${far(him, w.at)} from the middle of the Lit Fuse of the body ${w.id}, live from the step ${w.from}, uncut; his safety ran to ${safe}, and no hit is told on this step`);
        return false;
      });
    }
    safe = null;
    fresh = [];
    full = false;
    pushed = new Set();
  };

  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move: (state: State, ctx: Ctx): void => around('enemies.move', state, ctx, () => real.enemies.move(state, ctx)),
      cleanUp(state: State, ctx: Ctx): void {
        read(state, ctx);
        real.enemies.cleanUp(state, ctx);
      },
    },
    boss: { ...real.boss, move: (state: State, ctx: Ctx): void => around('boss.move', state, ctx, () => real.boss.move(state, ctx)) },
    weapons: { ...real.weapons, fire: (state: State, ctx: Ctx): void => around('weapons.fire', state, ctx, () => real.weapons.fire(state, ctx)) },
    field: { ...real.field, collect: (state: State, ctx: Ctx): void => around('field.collect', state, ctx, () => real.field.collect(state, ctx)) },
    rider: {
      ...real.rider,
      takeHits(state: State, ctx: Ctx): void {
        safe = state.rider.safetyUntil;
        real.rider.takeHits(state, ctx);
      },
    },
  };
  return { modules, seen };
}

/** The first few of a clause's finds, each on a line. */
const some = (lines: readonly string[]): string => lines.slice(NONE, SAID).join('\n');
/** What a clause found against the plan: none. */
function none(lines: readonly string[], what: string): void {
  expect(lines.length, `${what}: ${lines.length} found\n${some(lines)}`).toBe(NONE);
}

/**
 * The two clauses that were held as expected failures until their cure (the lead's ruling en54 of Dec 10, 2026,
 * 11:56 PM MT; the enemies' builder's cure in src/sim/enemies/sapper.ts, who took the two marks and their rows
 * of tests/tools/skips.list.ts out in the sha of the cure), by their titles.
 */
const ONE_MIDDLE = 'CURED (the lead\'s en54; src/sim/enemies/sapper.ts, `planted`: no push moves a Sapper in its fuse): l.283, "0.12 s inside radius 1.35 L, Heavy to rider and enemies", l.281, "outer outline stays fixed": a blast has one middle: the body stands on the place of its strike\'s beat, the middle of its ring, and the bodies of the wave are hit about that place';
const FIRST_BLAST = 'CURED (the lead\'s en54; src/sim/enemies/sapper.ts, `blastBodies`: a blast that does not fell a Sapper leaves it no tick): l.303, "No danger mark and no wait for the first blast", l.304, "Wind-up: None for the direct kill": a Sapper the knight felled has its Dead Fuse\'s beat on the step of its death, also where a blast\'s hit that did not fell it was told of it on that step';

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const { modules, seen } = watched();
  const run = bedRun(`the Siege Sapper's fuses on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules });
  return { how, seed, seen, run };
}));

/** The fuses of a ride that ran out in their own blast, and those cut short by a death. */
const blown = (seen: Seen): Fuse[] => seen.fuses.filter((f) => f.end === 'blast');
const cutShort = (seen: Seen): Fuse[] => seen.fuses.filter((f) => f.end === 'died');
/** The Sappers a kill of the knight's or a blast's hit felled. */
const felled = (seen: Seen): Leave[] => seen.leaves.filter((l) => l.how === 'rider' || l.how === 'link');
/** A Sapper the knight felled on a step a blast's hit was told of it: the blast came first on that step (the enemies move before the weapons fire) and did not fell it. */
const hitFirst = (l: Leave): boolean => l.how === 'rider' && l.struck;
/** The Lit Fuse's blasts whose body stood off the beat's place. */
const apart = (seen: Seen): Blast[] => seen.blasts.filter((b) => !b.dead && b.off !== NONE);
/** The step a felled Sapper's beat is owed on: its death's, or a link's delay later. */
const beatAt = (l: Leave): number => l.tick + (l.how === 'link' ? LINK : NONE);
/** True where a link's beat is not owed to this ride: it falls after the ride's last step, or a boss's warning came from its death to its beat. */
const setAside = (seen: Seen, l: Leave): boolean => l.how === 'link' && (beatAt(l) > seen.last || seen.warnings.some((w) => w >= l.tick && w <= beatAt(l)));

describe('the plan\'s words of the Sapper\'s two fuses', () => {
  it('are the Lit Fuse\'s three times, its range and its reach, the Dead Fuse\'s strike, its reach and the delay of a link, none of them none, and a class each', () => {
    for (const n of [TELL, STRIKE, RECOVERY, RANGE, REACH, DEAD_STRIKE, DEAD_REACH, LINK]) expect(n).toBeGreaterThan(NONE);
    expect(typeof CLASS).toBe('string');
    expect(typeof DEAD_CLASS).toBe('string');
    expect(scaled(CLASS!, REF)).toBeGreaterThan(NONE);
    expect(scaled(DEAD_CLASS!, REF)).toBeGreaterThan(NONE);
    expect(LIT_NAME).not.toBe(DEAD_NAME);
  });

  it('l.280 names the last land of the one live fuse, and the first land is no later', () => {
    expect(Number.isInteger(ONE_THROUGH)).toBe(true);
    expect(LAND.number).toBeLessThanOrEqual(ONE_THROUGH);
  });

  it('and the roster of the first land names the body and the level it is first met on, which is a level of that land and not its first', () => {
    expect(ROSTERED).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
    expect(ROW.level).toBe(FIRST_MET);
    expect(ROW).not.toBe(LAND.levels[NONE]);
  });
});

describe.each(RIDES)(`the fuses of ${ID} beside a knight who $how, seed $seed`, ({ how, seed, seen, run }) => {
  const fuses = seen.fuses;
  const leaves = seen.leaves;
  const first = (f: Fuse): Row => f.rows[NONE]!;
  const last = (f: Fuse): Row => f.rows[f.rows.length - ONCE]!;
  const popsOf = (id: number): Pop[] => [...seen.pops.values()].filter((p) => p.ring.owner === id);
  const beatsOf = (id: number, attack: string, beat: string): Beat[] => seen.beats.filter((b) => b.id === id && b.attack === attack && b.beat === beat);

  it('the ride is whole: its Sappers are regulars of the plain tier and the one body the roster names, each fuse was seen from its first step, and the bed\'s guards find no fault', () => {
    console.log([
      `the Siege Sapper's fuses on ${ID}, he ${how}, seed ${seed}: ${run.steps} steps; Sappers ${[...seen.bodies].map(([what, n]) => `${n} ${what}`).join(', ') || 'none'}`,
      `  fuses ${fuses.length}: ${blown(seen).length} ran out, ${cutShort(seen).length} cut short by a death, ${fuses.filter((f) => f.end === 'alive').length} left alive, ${fuses.filter((f) => f.end === 'open').length} open at the ride's end; the most on one step ${seen.most}; steps held in a fuse ${seen.held}`,
      `  left: ${(['own', 'rider', 'link', 'other'] as const).map((h) => `${leaves.filter((l) => l.how === h).length} ${h} (${leaves.filter((l) => l.how === h && l.armed).length} in a fuse, ${leaves.filter((l) => l.how === h && l.gems > NONE).length} with a gem)`).join(', ')}; links set aside ${leaves.filter((l) => setAside(seen, l)).length}`,
      `  blasts: ${seen.blasts.filter((b) => !b.dead).length} of the Lit Fuse, ${seen.blasts.filter((b) => b.dead).length} of the Dead Fuse, by the call ${[...new Set(seen.blasts.map((b) => b.call))].map((c) => `${c} ${seen.blasts.filter((b) => b.call === c).length}`).join(', ')}; bodies owed a hit ${seen.blasts.reduce((n, b) => n + b.owed, NONE)}, hits told ${seen.blasts.reduce((n, b) => n + b.hits, NONE)}; set aside: ${seen.cutBodies} behind a wall, ${seen.warded} not to be aimed at, ${seen.boss} of a boss; a foe's hits from no blast ${seen.strays}`,
      `  the knight: ${seen.hurts.filter((h) => h.attack === LIT_NAME).length} hits of the Lit Fuse, ${seen.hurts.filter((h) => h.attack === DEAD_NAME).length} of the Dead Fuse; inside a live blast with his safety out ${seen.landed + seen.other + seen.unhit.length} (${seen.landed} hit by it, ${seen.other} by another), cut from one by a wall ${seen.cutKnight}; inside a Dead Fuse uncut ${seen.blasts.filter((b) => b.dead && b.knightIn && !b.knightCut).length}`,
      `  pushes: ${fuses.filter((f) => f.rows.some((r) => r.pushed)).length} fuses with a push waiting on a step, ${fuses.filter((f) => f.rows.some((r, i) => i > NONE && !same(r.pos, f.rows[i - ONCE]!.pos))).length} with the body moved on a step, the furthest from its first place ${Math.max(NONE, ...fuses.flatMap((f) => f.rows.map((r) => far(r.pos, first(f).pos))))}; blasts of the Lit Fuse with the body off the beat's place ${apart(seen).length}, the furthest ${Math.max(NONE, ...apart(seen).map((b) => b.off))}, their finds ${seen.apart.length}`,
      `  gems: left with none ${leaves.filter((l) => l.gems === NONE).length}, of them with the field at its most ${leaves.filter((l) => l.gems === NONE && l.full).length}; felled by the knight on a step a blast hit it ${leaves.filter(hitFirst).length}`,
    ].join('\n'));
    expect(run.steps).toBe(WATCH);
    expect(run.faultCount, run.faults.join('\n')).toBe(NONE);
    expect([...seen.bodies.keys()].filter((what) => what !== REGULAR)).toEqual([]);
    none(fuses.filter((f) => first(f).tick !== first(f).since).map((f) => `the body ${f.id}: its fuse was first seen on the step ${first(f).tick} and says it began on ${first(f).since}`), 'a fuse not seen from its first step');
  });

  it('l.280, "At most 1.35 L": on the first step of a fuse the body is no further from the knight', () => {
    none(fuses.filter((f) => far(first(f).pos, f.him) > RANGE + ROOM).map((f) => `the body ${f.id}, the step ${first(f).tick}: ${far(first(f).pos, f.him)} from the knight; the range is ${RANGE}`), 'a fuse lit beyond the range');
  });

  it('l.280, "Once per life": no body lights a second fuse', () => {
    none(fuses.filter((f, i) => fuses.findIndex((o) => o.id === f.id) !== i).map((f) => `the body ${f.id} lit a fuse again on the step ${first(f).tick}`), 'a second fuse of one body');
  });

  it('l.280, "One live fuse through LA5": on no step are more bodies in a fuse than one', () => {
    expect(seen.most).toBeLessThanOrEqual(ONCE);
  });

  it('l.280, "stays rooted and targetable": the body may be aimed at on every step of its fuse, and takes no step of its own: it stands off its place of the step before only on a step a push waited on it as the enemies moved', () => {
    none(fuses.flatMap((f) => f.rows.filter((r) => !r.aimed).map((r) => `the body ${f.id}, the step ${r.tick}: not to be aimed at`)), 'a step of a fuse not to be aimed at');
    none(fuses.flatMap((f) => f.rows.filter((r, i) => i > NONE && !same(r.pos, f.rows[i - ONCE]!.pos) && !r.pushed).map((r) => `the body ${f.id}, the step ${r.tick}: at ${r.pos.join(', ')}, off its place of the step before, and no push waited on it`)), 'a step of a fuse off its place with no push');
  });

  it('l.280, "cannot abandon a visible fuse voluntarily": a fuse ends in the body\'s own blast or in its death, never with the body alive', () => {
    none(fuses.filter((f) => f.end === 'alive').map((f) => `the body ${f.id}: its fuse of the step ${first(f).since} ended on the step ${f.endTick} with the body alive`), 'a fuse abandoned');
  });

  it('l.281, "1.05 s": the fuse says the card\'s time on its first step, and its end moves by one step for each step the body is held and by nothing else', () => {
    none(fuses.flatMap((f) => {
      const a = first(f);
      if (a.until - a.since !== TELL) return [`the body ${f.id}: the first step ${a.tick} of its fuse says ${a.since} to ${a.until}, where the card has ${TELL} steps`];
      for (let i = ONCE; i < f.rows.length; i += ONCE) {
        const [p, r] = [f.rows[i - ONCE]!, f.rows[i]!];
        const held = r.tick < p.stun ? ONCE : NONE;
        if (r.tick !== p.tick + ONCE || r.since !== p.since || r.until - p.until !== held) return [`the body ${f.id}: the step ${r.tick} of its fuse says ${r.since} to ${r.until} after ${p.since} to ${p.until} on the step ${p.tick}${held === ONCE ? ', held' : ''}`];
      }
      return [];
    }), 'a fuse whose time is not the card\'s');
  });

  it('l.281, "Landing ring", l.283, "0.12 s inside radius 1.35 L, Heavy": on every step of a fuse the body has one shape of the card, a circle of the card\'s reach about the place the body stood on at the fuse\'s first step ("outer outline stays fixed"), in its tell, of the card\'s class and damage, cut by the walls, live on the step the fuse names as its end and for the strike\'s time, its mark not none', () => {
    const raw = scaled(CLASS!, REF);
    none(fuses.flatMap((f) => f.rows.flatMap((r) => {
      const who = `the body ${f.id}, the step ${r.tick}`;
      if (r.rings.length !== ONCE) return [`${who}: ${r.rings.length} shapes of the card`];
      const g = r.rings[NONE]!;
      if (!g.circle || !same(g.at, first(f).pos) || Math.abs(g.r - REACH) > ROOM) return [`${who}: its shape is ${g.circle ? `a circle of ${g.r} at ${g.at.join(', ')}` : 'no circle'}; the body stood at ${first(f).pos.join(', ')} on the fuse's first step and the reach is ${REACH}`];
      if (g.phase !== 'tell' || g.card !== LIT || g.cls !== CLASS || g.clip !== 'walls' || g.effect !== undefined || g.mark === 'none') return [`${who}: its shape says phase ${g.phase}, card ${g.card}, class ${g.cls}, clip ${g.clip}, effect ${g.effect}, mark ${g.mark}`];
      if (g.raw === undefined || Math.abs(g.raw - raw) > ROOM) return [`${who}: its shape's damage is ${g.raw}; the class's of the level is ${raw}`];
      if (g.liveAt !== r.until || g.endAt - g.liveAt !== STRIKE) return [`${who}: its shape is live from ${g.liveAt} to ${g.endAt}; the fuse ends on ${r.until} and the strike has ${STRIKE} steps`];
      return [];
    })), 'a step of a fuse whose shape is not the card\'s');
  });

  it('l.283, "Self dies at S1", "A self-detonation is not a rider kill", l.284, "0.35 s visual only": a fuse that ran out ended on the step it named, with the strike\'s beat there at the middle of its shape, the body gone with no credit and no weapon and with the two ends of the card, and no kill told of it', () => {
    none(blown(seen).flatMap((f) => {
      const z = last(f);
      const who = `the body ${f.id}, whose fuse ended on the step ${f.endTick}`;
      const held = f.endTick < z.stun ? ONCE : NONE;
      if (f.endTick !== z.tick + ONCE || f.endTick !== z.until + held) return [`${who}: its last step ${z.tick} named ${z.until}${held === ONCE ? ', held' : ''}`];
      const strikes = beatsOf(f.id, LIT_NAME, 'strike');
      const ring = z.rings[NONE];
      if (strikes.length !== ONCE || strikes[NONE]!.tick !== f.endTick || ring === undefined || !same(strikes[NONE]!.pos, ring.at) || strikes[NONE]!.cls !== CLASS || strikes[NONE]!.hazard !== ring?.hz) return [`${who}: ${strikes.length} beats of its strike${strikes.map((b) => `, on the step ${b.tick} at ${b.pos.join(', ')}, class ${b.cls}, shape ${b.hazard}`).join('')}; its shape is ${ring?.hz} at ${ring?.at.join(', ')}`];
      const left = leaves.find((l) => l.id === f.id)!;
      // Where the body stood off the beat's place at the blast, the place of its leaving is asked in the rides together.
      const off = apart(seen).some((b) => b.id === f.id);
      if (left.credit || left.weapon !== null || (!off && !same(left.pos, ring.at))) return [`${who}: its leaving says credit ${left.credit}, weapon ${left.weapon}, at ${left.pos.join(', ')}; its shape lies at ${ring.at.join(', ')}`];
      if (left.blast?.strikeUntil !== f.endTick + STRIKE || left.blast.recoverUntil !== f.endTick + STRIKE + RECOVERY) return [`${who}: its leaving's blast says ${left.blast?.strikeUntil} and ${left.blast?.recoverUntil}; the card has ${STRIKE} steps of strike and ${RECOVERY} of recovery`];
      if (seen.kills.has(f.id)) return [`${who}: ${seen.kills.get(f.id)} kills are told of it`];
      return [];
    }), 'a fuse that ran out and did not end as the card says');
    // And no Sapper left by its own blast without a fuse that ran out.
    none(leaves.filter((l) => l.how === 'own' && !blown(seen).some((f) => f.id === l.id)).map((l) => `the body ${l.id} left by its own blast on the step ${l.tick} with no fuse seen to run out`), 'a blast with no fuse');
  });

  it('l.283, "0.12 s": the blast is live on its first step unless it was spent on the knight on that step, and on no step from the strike\'s end', () => {
    none(blown(seen).flatMap((f) => {
      const ring = last(f).rings[NONE];
      const lit = ring === undefined ? undefined : seen.lits.get(ring.hz);
      if (lit === undefined) return [`the body ${f.id}: no shape of its fuse was seen`];
      const spent = seen.hurts.some((h) => h.attack === LIT_NAME && h.from === f.id && h.tick === f.endTick);
      if (!lit.live.includes(f.endTick) && !spent) return [`the body ${f.id}: its shape is not live on the step ${f.endTick} of its strike, and no hit of it on the knight is told on that step`];
      const late = lit.live.filter((t) => t < f.endTick || t >= f.endTick + STRIKE);
      return late.length > NONE ? [`the body ${f.id}: its shape is live on the steps ${late.join(', ')}; its strike is from ${f.endTick} for ${STRIKE} steps`] : [];
    }), 'a blast not live for the strike\'s time');
  });

  it('l.283, "Heavy to rider": every hit of the Lit Fuse on the knight is of the card\'s class and damage, from a body whose blast is in its strike\'s time; and the knight who stands inside a live blast, uncut by a wall and with his safety run out, takes that hit or another on that step', () => {
    const raw = scaled(CLASS!, REF);
    none(seen.hurts.filter((h) => h.attack === LIT_NAME).flatMap((h) => {
      const f = blown(seen).find((o) => o.id === h.from);
      if (f === undefined) return [`the step ${h.tick}: a hit of the Lit Fuse names the body ${h.from}, whose fuse did not run out`];
      if (h.tick < f.endTick || h.tick >= f.endTick + STRIKE) return [`the step ${h.tick}: a hit of the Lit Fuse of the body ${h.from}, whose strike is from ${f.endTick} for ${STRIKE} steps`];
      if (h.cls !== CLASS || Math.abs(h.raw - raw) > ROOM) return [`the step ${h.tick}: a hit of the Lit Fuse of class ${h.cls} and damage ${h.raw}; the card's are ${CLASS} and ${raw}`];
      return [];
    }), 'a hit of the Lit Fuse that is not the card\'s');
    none(seen.unhit, 'the knight inside a live blast, uncut, his safety run out, and no hit');
  });

  it('l.283 and l.305, "and enemies", "to enemies": a body of the wave that stood inside a blast\'s reach before and after the call that raised it, alive, to be aimed at and uncut, took a hit from the blast\'s middle in that call; and every such hit is on a body whose hurt circle reaches the blast, not behind a wall (the blasts whose body stood off the beat\'s place are asked in the rides together)', () => {
    none(seen.unstruck, 'a body inside a blast and not hit');
    none(seen.struck, 'a hit of a blast outside it');
    // Every blast the watch saw at a door is a beat of the step, and every beat of a strike was seen at a door.
    expect(seen.blasts.length).toBe(seen.beats.filter((b) => b.beat === 'strike').length);
  });

  it('l.283, "leaves its normal experience", and behaviours l.59: where a Sapper left by its own blast or by a death a gem is new on that step on its place, or on the free place the field gives for it; the field at its most gems lays none new and is set aside', () => {
    none(leaves.filter((l) => l.how !== 'other' && l.gems === NONE && !l.full).map((l) => `the body ${l.id} left (${l.how}) on the step ${l.tick} at ${l.pos.join(', ')} and no gem is new on that place`), 'a Sapper that left no gem');
  });

  it('l.286, "It cannot hurt the rider if killed before detonation": a body that died in its fuse says no strike of the Lit Fuse, its shape is never live and stands in no tell after its death, and no hit of the Lit Fuse names it', () => {
    none(cutShort(seen).flatMap((f) => {
      const who = `the body ${f.id}, dead in its fuse on the step ${f.endTick}`;
      if (beatsOf(f.id, LIT_NAME, 'strike').length > NONE) return [`${who}: a strike of the Lit Fuse is told of it`];
      if (seen.hurts.some((h) => h.attack === LIT_NAME && h.from === f.id)) return [`${who}: a hit of the Lit Fuse on the knight names it`];
      const lits = [...seen.lits.values()].filter((l) => l.owner === f.id);
      if (lits.some((l) => l.live.length > NONE || l.tellLast >= f.endTick)) return [`${who}: its shape is live on ${lits.flatMap((l) => l.live).join(', ') || 'no step'} and in its tell to the step ${Math.max(...lits.map((l) => l.tellLast))}`];
      return [];
    }), 'a fuse cut short that still threatens');
  });

  it('l.302, "Works even if unarmed", "One blast per dead Sapper", "no loop back": every Sapper the knight\'s kill or a blast\'s hit felled, in a fuse or out of one, has one Dead Fuse, on its place, from the step of its death; one that left by its own blast has none; no body has two', () => {
    none(felled(seen).flatMap((l) => {
      const pops = popsOf(l.id);
      const who = `the body ${l.id}, felled (${l.how}${l.armed ? ', in a fuse' : ''}) on the step ${l.tick}`;
      if (pops.length !== ONCE) return [`${who}: ${pops.length} Dead Fuses`];
      const p = pops[NONE]!;
      return p.first !== l.tick || !p.ring.circle || !same(p.ring.at, l.pos) ? [`${who} at ${l.pos.join(', ')}: its Dead Fuse is first seen on the step ${p.first} at ${p.ring.at.join(', ')}`] : [];
    }), 'a felled Sapper without its one Dead Fuse');
    none(leaves.filter((l) => l.how === 'own' && (popsOf(l.id).length > NONE || beatsOf(l.id, DEAD_NAME, 'strike').length > NONE)).map((l) => `the body ${l.id} left by its own blast on the step ${l.tick} and has a Dead Fuse`), 'a Dead Fuse after a live blast');
    const owners = [...seen.pops.values()].map((p) => p.ring.owner);
    none(owners.filter((id, i) => owners.indexOf(id) !== i).map((id) => `the body ${id} has more than one Dead Fuse`), 'a second Dead Fuse of one body');
    none([...seen.pops.values()].filter((p) => !leaves.some((l) => l.id === p.ring.owner && l.tick === p.first)).map((p) => `the Dead Fuse ${p.ring.hz} of the step ${p.first} names the body ${p.ring.owner}, which did not leave on that step`), 'a Dead Fuse of no dead Sapper');
  });

  it('l.303, "no wait for the first blast", l.302, "chain births delayed by 0.10 s per link": the beat of a Sapper the knight felled is on the step of its death, a link\'s the delay later, one beat a body, at the place of death, of the class none, naming its shape (one the knight felled on a step a blast hit it is asked in the rides together)', () => {
    none(felled(seen).filter((l) => !setAside(seen, l) && !hitFirst(l)).flatMap((l) => {
      const beats = beatsOf(l.id, DEAD_NAME, 'strike');
      const who = `the body ${l.id}, felled (${l.how}) on the step ${l.tick}`;
      if (beats.length !== ONCE) return [`${who}: ${beats.length} beats of its Dead Fuse`];
      const b = beats[NONE]!;
      if (b.tick !== beatAt(l)) return [`${who}: its beat is on the step ${b.tick}; it is owed on ${beatAt(l)}`];
      return !same(b.pos, l.pos) || b.cls !== 'none' || b.hazard !== popsOf(l.id)[NONE]?.ring.hz ? [`${who} at ${l.pos.join(', ')}: its beat is at ${b.pos.join(', ')}, of the class ${b.cls}, and names the shape ${b.hazard}`] : [];
    }), 'a Dead Fuse whose beat is not on its step');
    none(seen.beats.filter((b) => b.attack === DEAD_NAME && (b.beat !== 'strike' || !felled(seen).some((l) => l.id === b.id))).map((b) => `the step ${b.tick}: a beat ${b.beat} of the Dead Fuse of the body ${b.id}, which was not felled`), 'a beat of the Dead Fuse of no felled Sapper');
  });

  it('l.303, "No danger mark", "a neutral broken spark at the death point", l.305, "0.10 s, radius 1.35 L, Heavy", "Clip against solid terrain": the Dead Fuse\'s shape is a circle of the card\'s reach about the place of death, of the card\'s class and damage, with the effect none, cut by the walls, never live, ending the strike\'s time after its beat; its mark is a neutral kind, the same circle, from the step of the death', () => {
    const raw = scaled(DEAD_CLASS!, REF);
    const neutral: readonly string[] = NEUTRAL_MARK_KINDS;
    none(felled(seen).filter((l) => !hitFirst(l)).flatMap((l) => popsOf(l.id).flatMap((p) => {
      const g = p.ring;
      const who = `the Dead Fuse of the body ${l.id}, felled (${l.how}) on the step ${l.tick}`;
      if (!g.circle || Math.abs(g.r - DEAD_REACH) > ROOM) return [`${who}: its shape is ${g.circle ? `a circle of ${g.r}` : 'no circle'}; the reach is ${DEAD_REACH}`];
      if (g.cls !== DEAD_CLASS || g.effect !== 'none' || g.clip !== 'walls' || g.raw === undefined || Math.abs(g.raw - raw) > ROOM) return [`${who}: its shape says class ${g.cls}, effect ${g.effect}, clip ${g.clip}, damage ${g.raw}; the class's of the level is ${raw}`];
      if (p.phases.has('live')) return [`${who}: its shape was live`];
      if (g.endAt !== beatAt(l) + DEAD_STRIKE) return [`${who}: its shape ends on ${g.endAt}; its beat is owed on ${beatAt(l)} and the strike has ${DEAD_STRIKE} steps`];
      if (g.mark === undefined || !neutral.includes(g.mark) || g.markFrom !== l.tick || g.markAt === null || !same(g.markAt, l.pos) || Math.abs(g.markR - DEAD_REACH) > ROOM) return [`${who} at ${l.pos.join(', ')}: its mark is ${g.mark} from ${g.markFrom} at ${g.markAt?.join(', ')} of ${g.markR}`];
      return [];
    })), 'a Dead Fuse whose shape is not the card\'s');
  });

  it('l.305, "to enemies only", l.309, "never a second rider hit": no hit on the knight names the Dead Fuse', () => {
    none(seen.hurts.filter((h) => h.attack === DEAD_NAME).map((h) => `the step ${h.tick}: a hit of the Dead Fuse on the knight, from ${h.from}`), 'a hit of the Dead Fuse on the knight');
  });
});

describe('the four rides together', () => {
  const all = RIDES.map((r) => r.seen);
  const sum = (of: (seen: Seen) => number): number => all.reduce((n, seen) => n + of(seen), NONE);

  it('met what the clauses ask of: fuses that ran out and fuses cut short; Sappers felled in a fuse and out of one, by the knight and by a blast; a blast that hit a body; the Lit Fuse on the knight; the knight inside a Dead Fuse; a gem left', () => {
    expect(sum((s) => blown(s).length)).toBeGreaterThan(NONE);
    expect(sum((s) => cutShort(s).length)).toBeGreaterThan(NONE);
    expect(sum((s) => felled(s).filter((l) => l.armed).length)).toBeGreaterThan(NONE);
    expect(sum((s) => felled(s).filter((l) => !l.armed).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.leaves.filter((l) => l.how === 'rider').length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.leaves.filter((l) => l.how === 'link' && !setAside(s, l)).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.blasts.filter((b) => b.dead).reduce((n, b) => n + b.owed, NONE))).toBeGreaterThan(NONE);
    expect(sum((s) => s.blasts.filter((b) => !b.dead).reduce((n, b) => n + b.hits, NONE))).toBeGreaterThan(NONE);
    expect(sum((s) => s.landed)).toBeGreaterThan(NONE);
    expect(sum((s) => s.blasts.filter((b) => b.dead && b.knightIn && !b.knightCut).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.leaves.filter((l) => l.gems > NONE).length)).toBeGreaterThan(NONE);
  });

  it('and met the two cases held below: a push that waited on a Sapper in its fuse, and a Sapper the knight felled on a step a blast hit it', () => {
    expect(sum((s) => s.fuses.filter((f) => f.rows.some((r) => r.pushed)).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.leaves.filter(hitFirst).length)).toBeGreaterThan(NONE);
  });

  it(ONE_MIDDLE, () => {
    none(all.flatMap((seen) => [
      ...apart(seen).map((b) => `the step ${b.tick}: the body ${b.id} stands ${b.off} from the place ${b.at.join(', ')} of its strike's beat, the middle of its ring`),
      ...seen.apart,
    ]), 'a blast with two middles');
  });

  it(FIRST_BLAST, () => {
    none(all.flatMap((seen) => seen.leaves.filter(hitFirst).flatMap((l) => {
      const beats = seen.beats.filter((b) => b.id === l.id && b.attack === DEAD_NAME && b.beat === 'strike');
      return beats.length === ONCE && beats[NONE]!.tick === l.tick ? [] : [`the body ${l.id}, felled by the knight (${l.weapon}) on the step ${l.tick}, a blast's hit told of it on that step: its beat is on ${beats.map((b) => b.tick).join(', ') || 'no step'}`];
    })), 'a Sapper the knight felled whose Dead Fuse waits a link\'s delay');
  });
});
