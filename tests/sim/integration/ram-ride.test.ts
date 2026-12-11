// THE BATTERING RAMMER'S RAM ON THE REAL LOOP (the keeper's row O1940, the next role of the first land by
// my own choice, rule 24 (6), after the Siege Sapper's fuses): the regular's card of the Telegraphed
// Charger, on the level the roster names as the Battering Rammer's first. No file of this folder rode a
// Ram before this one (the folder searched, Dec 10, 2026); the enemies' own tests lay the body on a
// fixture (tests/sim/enemies/).
// THE PLAN, game-plan/ENEMIES-behaviours.md:
//   l.205: "**When**: From 1.10 to 3.00 L with a straight passable lane, no turning during the tell.
//     `cooldown_s` 3.80 s. One active through LA5, two thereafter if non-crossing and safe".
//   l.206: "**Tell**: Charge lane FX6-3, 0.90 s; a bright band advances inside a full rectangular fill."
//   l.207: "W3 holds a taut line, no creeping."
//   l.208: "**Strike**: 0.55 s, 3.20 L by 0.75 L lane, Heavy. ... Maintain a straight advance. Move the
//     front of a 0.75 L deep hurtbox along the lane, using the full width and clipping its rear edge at
//     the locked origin. Only this moving front hurts, never the whole rectangle. Stop the body at a
//     wall, pillar or ridge and cut the remaining lane; no extra collision hit."
//   l.209: "**Recovery**: 0.72 s, class-table push."
//   l.28: "death cancels the tell and removes the mark."
// THE RIDES: the level of the first land that the roster names as the Battering Rammer's first, both seeds
// of the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the
// level; once the knight stands and once he is the bed's fighter.
// THE WATCH: the real modules, and round four of their doors a watch that writes nothing. Before
// `rider.move` it reads the knight's place. Before `enemies.move` it reads the knight's place and the
// bodies a push waits on. Round `rider.takeHits` it reads, before, the knight's safety and every lane of
// the card with its shape, and after, the hits the call told. Before `enemies.cleanUp` it reads the step
// whole: every Rammer in the card (a CHARGE, step by step: its tell, its strike, its recovery), every
// Rammer that left, every lane of the card, every beat of it.
// THE LANE'S OWN GROUND, as the clauses read it: the ORIGIN is the body's place on the first step of the
// tell, the BEARING is the one the body's act says, ALONG is the way from the origin by the bearing and
// ACROSS the way to its side. The FRONT of a step of the strike is how far along the body stands.
// One clause a test, of each ride:
//   the ride's Rammers are regulars of the plain tier and the one body the roster names, each charge was
//     seen from its first step, and the bed's guards find no fault;
//   l.205, "From 1.10 to 3.00 L": on the first step of a tell the body is that far from the knight;
//   l.205, "no turning during the tell", l.207, "no creeping": through the tell the body stands on one
//     place and through the whole charge its bearing is one;
//   l.205, "One active through LA5": on no step are more bodies in a tell or a strike than one;
//   l.205, "`cooldown_s` 3.80 s": a body's next tell begins no sooner than that after its tell before
//     (the weakest reading: the card names no step the time runs from; the least time from the
//     recovery's end is printed);
//   l.206, "0.90 s": the tell says the card's time on its first step, and its end moves by one step for
//     each step the body is held and by nothing else;
//   l.206, "a full rectangular fill", l.208, "3.20 L by 0.75 L lane, Heavy": on every step of the tell
//     the body has one lane of the card, in its tell, of the card's class and that class's damage of
//     the level, live from the tell's end for the strike's time, its mark a lane: the rectangle from
//     the origin the lane's length along and half its width to each side; and what hurts lies in it;
//   l.208, "0.55 s", "Maintain a straight advance": on every step of the strike it is not held on the
//     body goes one step's share of the lane along the bearing, and held it keeps its place; a strike of
//     the card's whole time ends the lane's length from the origin; a strike cut short ends on the lane,
//     no further than it had come and one step's share;
//   l.208, "Move the front of a 0.75 L deep hurtbox along the lane, using the full width and clipping its
//     rear edge at the locked origin": on every step of the strike until its hit (landed, or turned by a
//     carried shield: the landed hit of nothing, row O2717) the body has one lane
//     of the card and after its hit none (the lane hits once and leaves the list at that step's
//     clean-up, READ in src/sim/rider/words.ts, spend); the lane's mark is a rectangle of
//     the lane's width whose leading edge is the front, whose rear edge is never behind the origin, no
//     nearer the front than the card's depth (or the origin) and no further than that and one step's
//     share; and what hurts lies in it;
//   l.208, "Only this moving front hurts", "Heavy", "no extra collision hit": every hit of the Ram on the
//     knight is of the card's class and its damage, from a body in its strike on that step, with the
//     knight's way of that step within his own reach of what hurts; no charge hits him twice;
//   and the knight who stands within his reach of a live lane with his safety run out takes that hit or
//     another on that step, or a carried weapon's shield says its beat `block` in that taking (the
//     shield is asked after the safety and turns the hit to nothing: READ in src/sim/rider/index.ts,
//     land, and src/sim/weapons/index.ts, block);
//   l.209, "0.72 s": the recovery says the card's time on its first step, and the body takes no step of
//     its own in it: after its first step it stands off its place of the step before only where a push
//     waited on it;
//   l.28, "death cancels the tell and removes the mark": a lane of the card in its tell or live belongs
//     to a body in its tell or strike on that step, or to one that left on that very step;
//   the beats: one of the tell on its first step, at the origin, naming the lane and the step it is live
//     from; one of the strike on its first step; one of the recovery on its first step; none else, but
//     of a body that left on the very step it turned (the watch reads no step of a body that is gone).
// And of the four rides together: tells, whole strikes, strikes cut short by a death, tells cut short by
// a death, the Ram on the knight, the knight within his reach of a live lane with his safety out. (A
// ride's own luck is asked of no ride: the count of each is printed with its ride.)
// NOT MET BY THESE RIDES, so the clause of it is empty here and is printed so: a body that rams twice
// (the cooldown), and a strike cut short with the body alive (a solid or a root).
// WHEN A BODY IS HELD, as the watch reads it: a step where the state of the step before said a stun past
// that step.
// NOT HELD HERE: "a straight passable lane" and "Stop the body at a wall, pillar or ridge" by a stage
// (the strikes that ended short with the body alive are counted and asked only to end on the lane); "two
// thereafter if non-crossing and safe"; "class-table push" by its share (the recovery asks only that a
// step off the place has a push); the tougher tier (l.212: none comes on this level); the Turnback Ram
// and the Giant Ram; the frames, the dust, the sounds; "Rider answer"; other levels and lands.
// No number of the game is typed: the times, the class and the cooldown are the card's by the data's
// attack cards; the lane's length, width and depth are the card's measures, read by their place in its
// Strike; the range and the land the cap changes on are read from the card's own words; the knight's
// reach is the setting's; the level is the roster's; the seeds are the bed's; every count is of what the
// rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { attackCard, catalogue, enemyCards, rosters } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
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
/** The card, by its data id (ENEMIES-behaviours.md l.203), and the set of the data's attack cards it stands in. */
const RAM = 'Ram, Telegraphed Charger';
const SET = 'behaviours';
/** The card's name as a lane and a beat say it: its heading before the comma. */
const RAM_NAME = RAM.slice(NONE, RAM.indexOf(',')).trim();
/** The body, by the roster's name of it (ENEMIES-rosters.md, the first land). */
const RAMMER = 'Battering Rammer';
const REGULAR = 'regular';
const CARD = attackCard(SET, RAM);
const WORDS = enemyCards.find((c) => c.heading === RAM);
/** The nth length of the card's Strike: the lane's length, its width, the front's depth (l.208, in that order). */
const lengthOf = (n: number): number => WORDS?.fields['Strike']?.measures.filter((m) => m.unit === 'L')[n]?.value ?? NONE;
const LEN = lengthOf(NONE);
const WIDTH = lengthOf(ONCE);
const DEPTH = lengthOf(TWO);
const HALF = WIDTH / TWO;
/** l.205, "From 1.10 to 3.00 L": the two ends of the range, read from the card's own words; not numbers where they are not found. */
const RANGE = /From (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) L/.exec(WORDS?.fields['When']?.raw ?? '');
const FROM = Number(RANGE?.[ONCE]);
const TO = Number(RANGE?.[TWO]);
/** l.205, "One active through LA5": the last land of the one charge, read from the card's own words. */
const ONE_THROUGH = Number(/One active through LA(\d+)/.exec(WORDS?.fields['When']?.raw ?? '')?.[ONCE]);
/** The card's times, in steps, and its class. */
const TELL = ticksOf(CARD.tell_s ?? NONE);
const STRIKE = ticksOf(CARD.strike_s ?? NONE);
const RECOVERY = ticksOf(CARD.recovery_s ?? NONE);
const COOLDOWN = ticksOf(CARD.cooldown_s ?? NONE);
const CLASS = CARD.strikeClass;
/** One step's share of the lane. */
const SHARE = LEN / STRIKE;
/** The knight's reach of a hit: the radius of his hurt circle. */
const REACH = data.number('rider_hurt_radius_L');
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === RAMMER);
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
const isRammer = (body: string): boolean => shownOf(body) === RAMMER;

type Pair = readonly [number, number];
const far = (a: Pair, b: Pair): number => hypot(a[NONE] - b[NONE], a[ONCE] - b[ONCE]);
const same = (a: Pair, b: Pair): boolean => a[NONE] === b[NONE] && a[ONCE] === b[ONCE];
/** How far a point lies along a bearing from an origin, and how far to its side. */
const along = (p: Pair, o: Pair, d: Pair): number => (p[NONE] - o[NONE]) * d[NONE] + (p[ONCE] - o[ONCE]) * d[ONCE];
const across = (p: Pair, o: Pair, d: Pair): number => (p[NONE] - o[NONE]) * d[ONCE] - (p[ONCE] - o[ONCE]) * d[NONE];
/** How far a point lies from a stretch a to b. */
function fromStretch(p: Pair, a: Pair, b: Pair): number {
  const [dx, dy] = [b[NONE] - a[NONE], b[ONCE] - a[ONCE]];
  const whole = dx * dx + dy * dy;
  const t = whole > NONE ? Math.min(ONCE, Math.max(NONE, ((p[NONE] - a[NONE]) * dx + (p[ONCE] - a[ONCE]) * dy) / whole)) : NONE;
  return far(p, [a[NONE] + dx * t, a[ONCE] + dy * t]);
}
/** How far two stretches lie from each other: none where they cross. */
function between(a: Pair, b: Pair, c: Pair, d: Pair): number {
  const side = (p: Pair, q: Pair, r: Pair): number => Math.sign((q[NONE] - p[NONE]) * (r[ONCE] - p[ONCE]) - (q[ONCE] - p[ONCE]) * (r[NONE] - p[NONE]));
  if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) return NONE;
  return Math.min(fromStretch(a, c, d), fromStretch(b, c, d), fromStretch(c, a, b), fromStretch(d, a, b));
}

/** The four corners of a box, in their order round it (src/sim/contract/types.ts, BoxShape: the middle plus and minus the half length, plus and minus the unit normal times the half width). */
function ring(b: { x: number; y: number; hx: number; hy: number; w: number }): Pair[] {
  const long = hypot(b.hx, b.hy);
  const [nx, ny] = long > NONE ? [(-b.hy / long) * b.w, (b.hx / long) * b.w] : [NONE, NONE];
  return [[b.x + b.hx + nx, b.y + b.hy + ny], [b.x + b.hx - nx, b.y + b.hy - ny], [b.x - b.hx - nx, b.y - b.hy - ny], [b.x - b.hx + nx, b.y - b.hy + ny]];
}
/** True where a point lies in a box of four corners in their order: on one side of every edge, or on an edge. A box of no ground holds no point. */
function inside(p: Pair, box: readonly Pair[]): boolean {
  const sides = box.map((a, i) => { const b = box[(i + ONCE) % box.length]!; return (b[NONE] - a[NONE]) * (p[ONCE] - a[ONCE]) - (b[ONCE] - a[ONCE]) * (p[NONE] - a[NONE]); });
  return sides.some((v) => v !== NONE) && (sides.every((v) => v >= NONE) || sides.every((v) => v <= NONE));
}
/** How far a stretch a to b lies from a box of four corners in their order: none where it touches or lies in it. A point is a stretch of one end. */
function fromBox(a: Pair, b: Pair, box: readonly Pair[]): number {
  if (inside(a, box) || inside(b, box)) return NONE;
  return Math.min(...box.map((c, i) => between(a, b, c, box[(i + ONCE) % box.length]!)));
}

/** A lane of the card as a step saw it: what hurts (the four corners of its box in their order, or none where it is no box: a lane hurts by its card's rectangle, src/sim/enemies/charger.ts, laneOf and advance, the keeper's row O778) and its mark's four corners (none where the mark is no box). */
interface Lane { hz: number; owner: number; card: string | undefined; cls: string; phase: string; raw: number | undefined; liveAt: number; endAt: number; hurt: readonly Pair[] | null; mark: string | undefined; corners: readonly Pair[] | null }
function laneOf(h: Hazard): Lane {
  const s = h.shape;
  const m = h.mark?.shape;
  const corners = m !== undefined && m.kind === 'box' ? ring(m) : null;
  return {
    hz: h.id, owner: h.ownerId, card: h.card, cls: h.class, phase: h.phase, raw: h.raw, liveAt: h.liveAt, endAt: h.endAt,
    hurt: s.kind === 'box' ? ring(s) : null, mark: h.mark?.kind, corners,
  };
}
/** One step of a charge: the tick, the act's state and two ticks, the body's place and bearing, the stun it stood under, whether a push waited on it as the enemies moved, its lanes of the card. */
interface Row { tick: number; state: string; since: number; until: number; pos: Pair; dir: Pair; stun: number; pushed: boolean; lanes: Lane[] }
/** One charge: its body, the knight's place as the enemies moved on its first step, its steps, and how it ended: with the body back in its walk, in the body's leaving, or with the ride. */
interface Charge { id: number; him: Pair; rows: Row[]; end: 'done' | 'left' | 'open'; endTick: number }
/** A beat of the card. */
interface Beat { tick: number; id: number; cls: string; beat: string; hazard: number; pos: Pair; liveAt: number | undefined }
/** A hit of the card on the knight: who, of what class and damage, the knight's way of that step, and the lane of that body as it lay before the hits were taken. */
interface Hurt { tick: number; from: number; cls: string; raw: number; was: Pair; him: Pair; lane: Lane | undefined }

/** What the watch saw of one ride. */
interface Seen {
  charges: Charge[]; beats: Beat[]; hurts: Hurt[];
  /** The Rammers seen, by what they were; the most in a tell or a strike on one step, and with those in a recovery; the steps a body stood held in a charge; the last step read. */
  bodies: Map<string, number>; most: number; mostAll: number; held: number; last: number;
  /** The knight within his reach of a live lane with his safety out: those that hit him, those where another hit took the step, those a carried shield turned; and with his safety on. */
  landed: number; other: number; blocked: number; safe: number;
  /** The bodies that left, each as its id and the step. */
  gone: Set<string>;
  /** The clauses' finds, each a line. */
  unhit: string[]; stray: string[];
  /** The steps a carried shield turned the Ram on, each with the weapon that said the block: told; and each as the step and the lane's body, by which a lane is read as spent (the clause of the strike's front). */
  shield: string[]; turns: { tick: number; from: number }[];
}

/** True where a push waits in a body's status (the contract's SharedStatus.push), read by its three keys. */
function waits(status: unknown): boolean {
  const p = (status as { push?: { x?: unknown; y?: unknown; tick?: unknown } } | undefined)?.push;
  return p !== undefined && typeof p.x === 'number' && typeof p.y === 'number' && typeof p.tick === 'number';
}
const eventsOf = (ctx: Ctx): readonly SimEvent[] => (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
const IN_CARD: readonly string[] = ['tell', 'strike', 'recover'];

/** The real modules with the watch on their doors. It calls the real ones with what it was given and writes nothing of the state. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen: Seen = { charges: [], beats: [], hurts: [], bodies: new Map(), most: NONE, mostAll: NONE, held: NONE, last: NONE, landed: NONE, other: NONE, blocked: NONE, safe: NONE, gone: new Set(), shield: [], turns: [], unhit: [], stray: [] };
  const open = new Map<number, Charge>();
  const known = new Set<number>();
  /** The knight's place before he moved on this step, and as the enemies moved; the bodies a push waited on as they moved. */
  let was: Pair = [NONE, NONE];
  let met: Pair = [NONE, NONE];
  let pushed = new Set<number>();

  /** The step whole, before the enemies clean up. */
  const read = (state: State, ctx: Ctx): void => {
    const tick = state.clock.tick;
    seen.last = tick;
    for (const e of eventsOf(ctx)) {
      if (e.tick === tick && e.type === 'attackBeat' && e.attack === RAM_NAME) seen.beats.push({ tick, id: e.id, cls: e.class, beat: e.beat, hazard: e.hazard, pos: [e.pos.x, e.pos.y], liveAt: e.liveAt });
    }
    const lanes = state.hazards.filter((h) => h.attack === RAM_NAME).map(laneOf);
    const busy = new Map<number, string>();
    for (const e of state.enemies) {
      if (!isRammer(e.body)) continue;
      if (!known.has(e.id)) {
        known.add(e.id);
        const what = `${e.form}${e.tougher === true ? ', tougher' : ''}`;
        seen.bodies.set(what, (seen.bodies.get(what) ?? NONE) + ONCE);
      }
      const act = e.act;
      if (e.gone || act === undefined || act.card !== RAM || !IN_CARD.includes(act.state)) continue;
      busy.set(e.id, act.state);
      if (tick < e.stunUntil) seen.held += ONCE;
      let charge = open.get(e.id);
      if (charge === undefined) {
        charge = { id: e.id, him: met, rows: [], end: 'open', endTick: tick };
        open.set(e.id, charge);
        seen.charges.push(charge);
      }
      charge.rows.push({ tick, state: act.state, since: act.since, until: act.until, pos: [e.pos.x, e.pos.y], dir: [act.dir.x, act.dir.y], stun: e.stunUntil, pushed: pushed.has(e.id), lanes: lanes.filter((l) => l.owner === e.id) });
    }
    const front = [...busy.values()].filter((s) => s !== 'recover').length;
    seen.most = Math.max(seen.most, front);
    seen.mostAll = Math.max(seen.mostAll, busy.size);
    const left = new Set(state.departed.filter((d) => d.tick === tick).map((d) => d.enemyId));
    for (const id of left) seen.gone.add(`${id} ${tick}`);
    // l.28: a lane in its tell or live is a body's in its tell or its strike, or one's that left on this step.
    for (const l of lanes) {
      if (l.phase !== 'tell' && l.phase !== 'live') continue;
      const at = busy.get(l.owner);
      if (at !== 'tell' && at !== 'strike' && !left.has(l.owner)) seen.stray.push(`the step ${tick}: the lane ${l.hz} of the body ${l.owner} is ${l.phase}; the body is ${at ?? 'in no charge'} and did not leave on this step`);
    }
    // A charge whose body is not in the card on this step has ended.
    for (const [id, charge] of open) {
      if (busy.has(id)) continue;
      charge.end = left.has(id) ? 'left' : 'done';
      charge.endTick = tick;
      open.delete(id);
    }
    pushed = new Set();
  };

  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move(state: State, ctx: Ctx): void {
        met = [state.rider.pos.x, state.rider.pos.y];
        pushed = new Set(state.enemies.filter((e) => !e.gone && waits(e.status)).map((e) => e.id));
        real.enemies.move(state, ctx);
      },
      cleanUp(state: State, ctx: Ctx): void {
        read(state, ctx);
        real.enemies.cleanUp(state, ctx);
      },
    },
    rider: {
      ...real.rider,
      move(state: State, ctx: Ctx): void {
        was = [state.rider.pos.x, state.rider.pos.y];
        real.rider.move(state, ctx);
      },
      takeHits(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        const safe = state.rider.safetyUntil;
        const him: Pair = [state.rider.pos.x, state.rider.pos.y];
        const lanes = state.hazards.filter((h) => h.attack === RAM_NAME).map(laneOf);
        const sent = eventsOf(ctx);
        const from = sent.length;
        real.rider.takeHits(state, ctx);
        const hits = sent.slice(from).filter((e) => e.type === 'riderHit');
        for (const e of hits) {
          if (e.type === 'riderHit' && e.attack === RAM_NAME) seen.hurts.push({ tick, from: e.from, cls: e.class, raw: e.raw, was, him, lane: lanes.find((l) => l.owner === e.from) });
        }
        // The knight within his reach of a live lane, his safety run out, takes that hit or another on this step.
        for (const l of lanes) {
          if (l.phase !== 'live' || l.hurt === null || fromBox(him, him, l.hurt) > REACH - ROOM) continue;
          if (tick < safe) seen.safe += ONCE;
          else if (hits.some((e) => e.type === 'riderHit' && e.attack === RAM_NAME && e.from === l.owner)) seen.landed += ONCE;
          else if (hits.length > NONE) seen.other += ONCE;
          // (A carried weapon's shield turns one to nothing and says its beat `block`: src/sim/weapons/index.ts, block.)
          else if (sent.slice(from).some((e) => e.type === 'weaponFired' && e.beat === 'block')) {
            seen.blocked += ONCE;
            seen.turns.push({ tick, from: l.owner });
            seen.shield.push(`the step ${tick}, by ${sent.slice(from).flatMap((e) => (e.type === 'weaponFired' && e.beat === 'block' ? [e.weapon] : [])).join(' and ')}`);
          }
          else seen.unhit.push(`the step ${tick}: the knight stands ${fromBox(him, him, l.hurt)} from what hurts of the live lane ${l.hz} of the body ${l.owner}; his reach is ${REACH}, his safety ran to ${safe}, and no hit is told on this step (told in the taking: ${sent.slice(from).map((e) => (e.type === 'weaponFired' ? `${e.weapon} ${e.beat}` : e.type)).join(', ') || 'nothing'}; the model's way ${state.meta.start.modelWay === true ? 'on' : 'off'})`);
        }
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

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const { modules, seen } = watched();
  const run = bedRun(`the Battering Rammer's Ram on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules });
  return { how, seed, seen, run };
}));

/** The steps of a charge in one state of the card. */
const rowsOf = (c: Charge, state: string): Row[] => c.rows.filter((r) => r.state === state);
const first = (c: Charge): Row => c.rows[NONE]!;
const last = (c: Charge): Row => c.rows[c.rows.length - ONCE]!;
/** The lane's ground of a charge: its origin and its bearing. */
const origin = (c: Charge): Pair => first(c).pos;
const bearing = (c: Charge): Pair => first(c).dir;
/** A charge whose strike ran the card's whole time; one whose strike ended short with the body alive; one that ended in the body's leaving, by the state it left in. */
const whole = (c: Charge): boolean => rowsOf(c, 'strike').length === STRIKE;
const short = (c: Charge): boolean => rowsOf(c, 'strike').length < STRIKE && rowsOf(c, 'recover').length > NONE;
const leftIn = (c: Charge, state: string): boolean => c.end === 'left' && last(c).state === state;
/** The ends along the lane and the furthest to a side of a lane's mark, on a charge's ground; null where the mark is no box. */
function reachOf(c: Charge, l: Lane): { rear: number; front: number; side: number } | null {
  if (l.corners === null) return null;
  const a = l.corners.map((p) => along(p, origin(c), bearing(c)));
  const s = l.corners.map((p) => Math.abs(across(p, origin(c), bearing(c))));
  return { rear: Math.min(...a), front: Math.max(...a), side: Math.max(...s) };
}
/** True where what hurts of a lane lies in its mark: each of its four corners. */
function within(c: Charge, l: Lane, box: { rear: number; front: number; side: number }): boolean {
  return l.hurt !== null && l.hurt.every((p) => along(p, origin(c), bearing(c)) >= box.rear - ROOM && along(p, origin(c), bearing(c)) <= box.front + ROOM && Math.abs(across(p, origin(c), bearing(c))) <= box.side + ROOM);
}

describe('the plan\'s words of the Ram', () => {
  it('are its three times and its cooldown, the lane\'s length, width and depth, the two ends of its range and the knight\'s reach, none of them none, and a class', () => {
    for (const n of [TELL, STRIKE, RECOVERY, COOLDOWN, LEN, WIDTH, DEPTH, FROM, TO, REACH]) expect(n).toBeGreaterThan(NONE);
    expect(FROM).toBeLessThan(TO);
    expect(typeof CLASS).toBe('string');
    expect(scaled(CLASS!, REF)).toBeGreaterThan(NONE);
  });

  it('l.205 names the last land of the one charge, and the first land is no later', () => {
    expect(Number.isInteger(ONE_THROUGH)).toBe(true);
    expect(LAND.number).toBeLessThanOrEqual(ONE_THROUGH);
  });

  it('and the roster of the first land names the body and the level it is first met on, a level of that land', () => {
    expect(ROSTERED).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
  });
});

describe.each(RIDES)(`the Ram of ${ID} beside a knight who $how, seed $seed`, ({ how, seed, seen, run }) => {
  const charges = seen.charges;
  const beatsOf = (id: number, beat: string): Beat[] => seen.beats.filter((b) => b.id === id && b.beat === beat);
  /** The charge of a body that holds a step. */
  const chargeAt = (id: number, tick: number): Charge | undefined => charges.find((c) => c.id === id && first(c).tick <= tick && last(c).tick >= tick);

  it('the ride is whole: its Rammers are regulars of the plain tier and the one body the roster names, each charge was seen from its first step, and the bed\'s guards find no fault', () => {
    const again = charges.filter((c, i) => charges.findIndex((o) => o.id === c.id) !== i);
    const rests = again.map((c) => {
      const before = [...charges].reverse().find((o) => o.id === c.id && first(o).tick < first(c).tick)!;
      return first(c).tick - (rowsOf(before, 'recover').at(-ONCE)?.until ?? Number.NaN);
    }).filter((n) => !Number.isNaN(n));
    console.log([
      `the Battering Rammer's Ram on ${ID}, he ${how}, seed ${seed}: ${run.steps} steps; Rammers ${[...seen.bodies].map(([what, n]) => `${n} ${what}`).join(', ') || 'none'}`,
      `  charges ${charges.length}: ${charges.filter(whole).length} with a whole strike, ${charges.filter(short).length} with a strike cut short and the body alive, ${charges.filter((c) => leftIn(c, 'tell')).length} left in the tell, ${charges.filter((c) => leftIn(c, 'strike')).length} in the strike, ${charges.filter((c) => leftIn(c, 'recover')).length} in the recovery, ${charges.filter((c) => c.end === 'open').length} open at the ride's end; a second charge of one body ${again.length}, the least steps from a recovery's end to the next tell ${rests.length > NONE ? Math.min(...rests) : 'none'} (the cooldown has ${COOLDOWN})`,
      `  the most in a tell or a strike on one step ${seen.most}, with the recoveries ${seen.mostAll}; steps held in a charge ${seen.held}; steps of a charge with a push waiting ${charges.reduce((n, c) => n + c.rows.filter((r) => r.pushed).length, NONE)}, of them in a tell ${charges.reduce((n, c) => n + rowsOf(c, 'tell').filter((r) => r.pushed).length, NONE)}, in a strike ${charges.reduce((n, c) => n + rowsOf(c, 'strike').filter((r) => r.pushed).length, NONE)}`,
      `  the knight: ${seen.hurts.length} hits of the Ram; within his reach of a live lane with his safety out ${seen.landed + seen.other + seen.blocked + seen.unhit.length} (${seen.landed} hit by it, ${seen.other} by another, ${seen.blocked} turned by a shield${seen.shield.map((line) => `: ${line}`).join('')}), with his safety on ${seen.safe}`,
    ].join('\n'));
    expect(run.steps).toBe(WATCH);
    expect(run.faultCount, run.faults.join('\n')).toBe(NONE);
    expect([...seen.bodies.keys()].filter((what) => what !== REGULAR)).toEqual([]);
    none(charges.filter((c) => first(c).state !== 'tell' || first(c).tick !== first(c).since).map((c) => `the body ${c.id}: its charge was first seen on the step ${first(c).tick} in its ${first(c).state}, which says it began on ${first(c).since}`), 'a charge not seen from its first step');
  });

  it('l.205, "From 1.10 to 3.00 L": on the first step of a tell the body is that far from the knight', () => {
    none(charges.filter((c) => far(origin(c), c.him) < FROM - ROOM || far(origin(c), c.him) > TO + ROOM).map((c) => `the body ${c.id}, the step ${first(c).tick}: ${far(origin(c), c.him)} from the knight; the range is ${FROM} to ${TO}`), 'a tell begun outside the range');
  });

  it('l.205, "no turning during the tell", l.207, "no creeping": through the tell the body stands on one place, and through the whole charge its bearing is one', () => {
    none(charges.flatMap((c) => rowsOf(c, 'tell').filter((r) => !same(r.pos, origin(c))).map((r) => `the body ${c.id}, the step ${r.tick} of its tell: at ${r.pos.join(', ')}, off its origin ${origin(c).join(', ')}${r.pushed ? ', a push waiting' : ''}`)), 'a step of a tell off the origin');
    none(charges.flatMap((c) => c.rows.filter((r) => !same(r.dir, bearing(c))).map((r) => `the body ${c.id}, the step ${r.tick} (${r.state}): its bearing is ${r.dir.join(', ')} after ${bearing(c).join(', ')}`)), 'a step of a charge on another bearing');
    none(charges.filter((c) => Math.abs(hypot(bearing(c)[NONE], bearing(c)[ONCE]) - ONCE) > ROOM).map((c) => `the body ${c.id}: its bearing ${bearing(c).join(', ')} is no unit`), 'a bearing that is no unit');
  });

  it('l.205, "One active through LA5": on no step are more bodies in a tell or a strike than one', () => {
    expect(seen.most).toBeLessThanOrEqual(ONCE);
  });

  it('l.205, "`cooldown_s` 3.80 s": a body\'s next tell begins no sooner than the cooldown after its tell before', () => {
    none(charges.flatMap((c, i) => {
      const before = charges.slice(NONE, i).reverse().find((o) => o.id === c.id);
      return before !== undefined && first(c).tick - first(before).tick < COOLDOWN ? [`the body ${c.id}: a tell on the step ${first(c).tick} after its tell of the step ${first(before).tick}; the cooldown has ${COOLDOWN} steps`] : [];
    }), 'a tell inside the cooldown');
  });

  it('l.206, "0.90 s": the tell says the card\'s time on its first step, and its end moves by one step for each step the body is held and by nothing else', () => {
    none(charges.flatMap((c) => {
      const rows = rowsOf(c, 'tell');
      const a = rows[NONE]!;
      if (a.until - a.since !== TELL) return [`the body ${c.id}: the first step ${a.tick} of its tell says ${a.since} to ${a.until}, where the card has ${TELL} steps`];
      for (let i = ONCE; i < rows.length; i += ONCE) {
        const [p, r] = [rows[i - ONCE]!, rows[i]!];
        const held = r.tick < p.stun ? ONCE : NONE;
        if (r.tick !== p.tick + ONCE || r.since !== p.since || r.until - p.until !== held) return [`the body ${c.id}: the step ${r.tick} of its tell says ${r.since} to ${r.until} after ${p.since} to ${p.until} on the step ${p.tick}${held === ONCE ? ', held' : ''}`];
      }
      return [];
    }), 'a tell whose time is not the card\'s');
  });

  it('l.206, "a full rectangular fill", l.208, "3.20 L by 0.75 L lane, Heavy": on every step of the tell the body has one lane of the card, in its tell, of the card\'s class and damage, live from the tell\'s end for the strike\'s time, its mark the rectangle from the origin the lane\'s length along and half its width to each side; and what hurts lies in it', () => {
    const raw = scaled(CLASS!, REF);
    none(charges.flatMap((c) => rowsOf(c, 'tell').flatMap((r) => {
      const who = `the body ${c.id}, the step ${r.tick} of its tell`;
      if (r.lanes.length !== ONCE) return [`${who}: ${r.lanes.length} lanes of the card`];
      const l = r.lanes[NONE]!;
      if (l.phase !== 'tell' || l.card !== RAM || l.cls !== CLASS || l.mark !== 'lane') return [`${who}: its lane says phase ${l.phase}, card ${l.card}, class ${l.cls}, mark ${l.mark}`];
      if (l.raw === undefined || Math.abs(l.raw - raw) > ROOM) return [`${who}: its lane's damage is ${l.raw}; the class's of the level is ${raw}`];
      if (l.liveAt !== r.until || l.endAt - l.liveAt !== STRIKE) return [`${who}: its lane is live from ${l.liveAt} to ${l.endAt}; the tell ends on ${r.until} and the strike has ${STRIKE} steps`];
      const box = reachOf(c, l);
      if (box === null || Math.abs(box.rear) > ROOM || Math.abs(box.front - LEN) > ROOM || Math.abs(box.side - HALF) > ROOM) return [`${who}: its mark reaches from ${box?.rear} to ${box?.front} along and ${box?.side} to a side; the lane is ${LEN} by ${WIDTH}`];
      return within(c, l, box) ? [] : [`${who}: what hurts (${l.hurt === null ? 'no box' : `the corners ${l.hurt.map((p) => p.join(', ')).join(' | ')}`}) lies beyond its mark`];
    })), 'a step of a tell whose lane is not the card\'s');
  });

  it('l.208, "0.55 s", "Maintain a straight advance": on every step of the strike it is not held on the body goes one step\'s share of the lane along the bearing, and held it keeps its place; a whole strike ends the lane\'s length from the origin; a strike cut short ends on the lane, no further than it had come and one step\'s share', () => {
    none(charges.flatMap((c) => {
      const who = `the body ${c.id}, whose strike began on the step ${rowsOf(c, 'strike')[NONE]?.tick}`;
      const strike = rowsOf(c, 'strike');
      // A step the body stood held on (its stun, as it stood at the step before) is no step of the strike: it keeps its place.
      let went = NONE;
      for (const r of strike) {
        const p = c.rows[c.rows.indexOf(r) - ONCE]!;
        const [lies, off] = [along(r.pos, origin(c), bearing(c)), across(r.pos, origin(c), bearing(c))];
        if (p.state === 'strike' && r.tick < p.stun) {
          if (!same(r.pos, p.pos)) return [`${who}: on the step ${r.tick}, held, it went from ${p.pos.join(', ')} to ${r.pos.join(', ')}`];
          continue;
        }
        went += ONCE;
        if (went > STRIKE) return [`${who}: ${went} steps of strike by the step ${r.tick}; the card has ${STRIKE}`];
        if (Math.abs(lies - went * SHARE) > ROOM || Math.abs(off) > ROOM) return [`${who}: on the step ${r.tick}, its ${went}. of the strike, it stands ${lies} along and ${off} across; ${went * SHARE} along is owed`];
      }
      const after = rowsOf(c, 'recover')[NONE];
      if (after === undefined) return [];
      const [came, lies] = [went * SHARE, along(after.pos, origin(c), bearing(c))];
      if (Math.abs(across(after.pos, origin(c), bearing(c))) > ROOM) return [`${who}: its recovery begins ${across(after.pos, origin(c), bearing(c))} across the lane`];
      if (whole(c)) return Math.abs(lies - LEN) > ROOM ? [`${who}: after a whole strike it stands ${lies} along; the lane has ${LEN}`] : [];
      return lies < came - ROOM || lies > came + SHARE + ROOM ? [`${who}: cut short after ${went} steps, it stands ${lies} along; it had come ${came}`] : [];
    }), 'a strike that is not a straight advance');
  });

  it('l.208, "Move the front of a 0.75 L deep hurtbox along the lane, using the full width and clipping its rear edge at the locked origin": on every step of the strike until its hit, landed or turned by a carried shield, the body has one lane of the card and after it none; the lane\'s mark is a rectangle of the lane\'s width whose leading edge is the front, its rear edge never behind the origin, no nearer the front than the card\'s depth or the origin, no further than that and one step\'s share; and what hurts lies in it', () => {
    none(charges.flatMap((c) => rowsOf(c, 'strike').flatMap((r) => {
      const who = `the body ${c.id}, the step ${r.tick} of its strike`;
      const live = r.lanes.filter((l) => l.phase !== 'spent');
      // (The lane hits once: after its hit it is spent, and gone from the list at that step's clean-up. A hit a
      // carried shield turned is the landed hit of nothing and spends the lane as one that landed: the lead's
      // ruling of Dec 10, 2026, 9:53 AM MT, row O2717; src/sim/rider/index.ts, takeHits.)
      const hit = [...seen.hurts, ...seen.turns].some((h) => h.from === c.id && h.tick >= first(c).tick && h.tick < r.tick);
      if (r.lanes.length !== (hit ? NONE : ONCE)) return [`${who}: ${r.lanes.length} lanes of the card${hit ? ', after its hit' : ''}`];
      if (live.length === NONE) return [];
      const l = live[NONE]!;
      const front = along(r.pos, origin(c), bearing(c));
      const box = reachOf(c, l);
      if (l.phase !== 'live' || l.mark !== 'lane' || box === null) return [`${who}: its lane says phase ${l.phase}, mark ${l.mark}${box === null ? ', no box' : ''}`];
      if (Math.abs(box.front - front) > ROOM || Math.abs(box.side - HALF) > ROOM) return [`${who}: its mark's leading edge is ${box.front} along and it reaches ${box.side} to a side; the body stands ${front} along and the lane is ${WIDTH} wide`];
      if (box.rear < -ROOM || box.rear > Math.max(front - DEPTH, NONE) + ROOM || box.rear < Math.max(front - DEPTH - SHARE, NONE) - ROOM) return [`${who}: its mark's rear edge is ${box.rear} along; the front is ${front}, the depth ${DEPTH} and a step's share ${SHARE}`];
      return within(c, l, box) ? [] : [`${who}: what hurts (${l.hurt === null ? 'no box' : `the corners ${l.hurt.map((p) => p.join(', ')).join(' | ')}`}) lies beyond its mark`];
    })), 'a step of a strike whose front is not the card\'s');
  });

  it('l.208, "Only this moving front hurts", "Heavy", "no extra collision hit": every hit of the Ram on the knight is of the card\'s class and damage, from a body in its strike on that step, with the knight\'s way of that step within his reach of what hurts; and no charge hits him twice', () => {
    const raw = scaled(CLASS!, REF);
    none(seen.hurts.flatMap((h) => {
      const who = `the step ${h.tick}: a hit of the Ram from the body ${h.from}`;
      const c = chargeAt(h.from, h.tick);
      const row = c?.rows.find((r) => r.tick === h.tick);
      if (c === undefined || row === undefined || row.state !== 'strike') return [`${who}, which is ${row === undefined ? 'in no charge' : `in its ${row.state}`} on that step`];
      if (h.cls !== CLASS || Math.abs(h.raw - raw) > ROOM) return [`${who} of class ${h.cls} and damage ${h.raw}; the card's are ${CLASS} and ${raw}`];
      if (h.lane === undefined || h.lane.hurt === null || h.lane.phase !== 'live') return [`${who}, whose lane before the hits was ${h.lane === undefined ? 'none' : h.lane.phase}`];
      const gap = fromBox(h.was, h.him, h.lane.hurt);
      return gap > REACH + ROOM ? [`${who}: the knight's way of the step (${h.was.join(', ')} to ${h.him.join(', ')}) lies ${gap} from what hurts; his reach is ${REACH}`] : [];
    }), 'a hit of the Ram that is not the card\'s');
    none(seen.hurts.filter((h, i) => seen.hurts.findIndex((o) => o.from === h.from && chargeAt(o.from, o.tick) === chargeAt(h.from, h.tick)) !== i).map((h) => `the step ${h.tick}: a second hit of one charge of the body ${h.from}`), 'a second hit of one charge');
  });

  it('and the knight who stands within his reach of a live lane with his safety run out takes that hit or another on that step, or a carried shield says its block', () => {
    none(seen.unhit, 'the knight within his reach of a live lane, his safety run out, and no hit');
  });

  it('l.209, "0.72 s": the recovery says the card\'s time on its first step, and the body takes no step of its own in it: after its first step it stands off its place of the step before only where a push waited on it', () => {
    none(charges.flatMap((c) => {
      const rows = rowsOf(c, 'recover');
      const a = rows[NONE];
      if (a === undefined) return [];
      if (a.since !== a.tick || a.until - a.since !== RECOVERY) return [`the body ${c.id}: the first step ${a.tick} of its recovery says ${a.since} to ${a.until}, where the card has ${RECOVERY} steps`];
      return rows.filter((r, i) => i > NONE && !same(r.pos, rows[i - ONCE]!.pos) && !r.pushed).map((r) => `the body ${c.id}, the step ${r.tick} of its recovery: at ${r.pos.join(', ')}, off its place of the step before, and no push waited on it`);
    }), 'a recovery that is not the card\'s');
  });

  it('l.28, "death cancels the tell and removes the mark": a lane of the card in its tell or live is a body\'s in its tell or its strike on that step, or one\'s that left on that very step', () => {
    none(seen.stray, 'a lane of no charge');
  });

  it('the beats: one of the tell on its first step, at the origin, naming the lane and the step it is live from; one of the strike on its first step; one of the recovery on its first step; none else, but of a body that left on the step it turned', () => {
    none(charges.flatMap((c) => {
      const who = `the body ${c.id}, whose charge began on the step ${first(c).tick}`;
      const mine = (beat: string): Beat[] => beatsOf(c.id, beat).filter((b) => b.tick >= first(c).tick && b.tick <= c.endTick);
      const tells = mine('tell');
      const lane = first(c).lanes[NONE];
      if (tells.length !== ONCE || tells[NONE]!.tick !== first(c).tick || !same(tells[NONE]!.pos, origin(c)) || tells[NONE]!.cls !== CLASS || tells[NONE]!.hazard !== lane?.hz || tells[NONE]!.liveAt !== first(c).until) return [`${who}: ${tells.length} beats of its tell${tells.map((b) => `, on the step ${b.tick} at ${b.pos.join(', ')}, class ${b.cls}, lane ${b.hazard}, live from ${b.liveAt}`).join('')}; its lane is ${lane?.hz}, its tell ends on ${first(c).until}`];
      for (const state of ['strike', 'recover'] as const) {
        const beats = mine(state === 'recover' ? 'recovery' : state);
        const a = rowsOf(c, state)[NONE];
        // (A body that left on the step it turned has no step of that state here, and its beat is said on that step.)
        const at = a?.tick ?? (c.end === 'left' && beats.length === ONCE && beats[NONE]!.tick === c.endTick ? c.endTick : undefined);
        if (beats.length !== (at === undefined ? NONE : ONCE) || (at !== undefined && (beats[NONE]!.tick !== at || beats[NONE]!.cls !== CLASS))) return [`${who}: ${beats.length} beats of its ${state}${beats.map((b) => `, on the step ${b.tick}, class ${b.cls}`).join('')}; its ${state} began on ${a?.tick}`];
      }
      return [];
    }), 'a charge whose beats are not its steps');
    none(seen.beats.filter((b) => chargeAt(b.id, b.tick) === undefined && !seen.gone.has(`${b.id} ${b.tick}`)).map((b) => `the step ${b.tick}: a beat ${b.beat} of the Ram of the body ${b.id}, which is in no charge on that step`), 'a beat of no charge');
  });
});

describe('the four rides together', () => {
  const all = RIDES.map((r) => r.seen);
  const sum = (of: (seen: Seen) => number): number => all.reduce((n, seen) => n + of(seen), NONE);

  it('met what the clauses ask of: tells, whole strikes, a strike and a tell cut short by the body\'s leaving, the Ram on the knight, the knight within his reach of a live lane with his safety out', () => {
    expect(sum((s) => s.charges.length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.charges.filter(whole).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.charges.filter((c) => leftIn(c, 'strike')).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.charges.filter((c) => leftIn(c, 'tell')).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.hurts.length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.landed)).toBeGreaterThan(NONE);
  });
});
