// THE ROOKERY GARGOYLE'S DIVE ON THE REAL LOOP (the keeper's row O1940, the next role of the first land by
// my own choice, rule 24 (6), after the Warhorn Herald's Rally): the regular's card of the Flier, on the
// level the roster names as the Rookery Gargoyle's first. No file of this folder rode the Dive before this
// one (the folder searched, Dec 11, 2026: the word Flier stands in the two rides of the named elite's
// Rally, in the Herald's and in the walls', and none of them asks the card); the enemies' own tests lay the
// body on a fixture (tests/sim/enemies/).
// THE PLAN, game-plan/ENEMIES-behaviours.md, "Flier" and "Dive, Flier":
//   l.436: "Elevated flight is targetable at the shadow with ordinary weapon targeting and throws no touch
//     hit."
//   l.440: "**When**: Rider from 1.25 to 3.30 L from its ground shadow, with landable ground.
//     `cooldown_s` 3.35 s. One dive through LA3, two from LA4 if rings do not overlap. Choose the ground
//     point from the rider's position plus `dive_lead_s` 0.20 s of its last velocity, with the lead capped
//     at `dive_lead_cap_L` 0.60 L. ... Lock it for the full tell."
//   l.441: "**Tell**: Landing ring FX6-6, 0.95 s. ... the flier's shadow drifts toward the centre."
//   l.443: "**Strike**: 0.28 s total, first 0.18 s is harmless downward movement. ... S2 feet spread and
//     touch exactly at 0.18 s ... From S2 through the last 0.10 s, radius 0.90 L, Hit, one landing hit.
//     ... Only the disk hurts, never the unmarked route overhead."
//   l.444: "**Recovery**: 0.60 s at the mark. ... no separate body contact until takeoff finishes."
//   l.28: "death cancels the tell and removes the mark."
// THE RIDES: the level of the first land that the roster names as the Rookery Gargoyle's first, both seeds
// of the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the
// level; once the knight stands and once he is the bed's fighter.
// THE WATCH: the real modules with a watch on four of their doors, that calls the real ones and writes
// nothing of the state. As the enemies move it keeps the knight's place and speed and each Gargoyle's
// place; as the knight takes his hits it keeps the rings as they lay before and the hits told; before the
// enemies clean up it reads the step whole: every Gargoyle, and every one in the card (a DIVE, step by
// step: its tell, its strike, its recovery) with its rings.
// THE TOUCHDOWN of a dive, as the watch reads it: the first step of its strike on which its ring is live,
// or on which its ring is gone and the ring of the step before named that step or a sooner one as its
// first live step. A dive whose strike has no such step did not land (its body left, or its ring was
// cleared in the descent): counted and printed, and asked of nothing that follows a landing.
// One clause a test, of each ride:
//   the ride's Gargoyles are regulars of the plain tier and the one body the roster names, each dive was
//     seen from its first step, and the bed's guards find no fault;
//   l.440, "from 1.25 to 3.30 L from its ground shadow": on the first step of a tell the body, as the
//     enemies began to move, is that far from the knight;
//   l.440, "One dive through LA3": on no step are more Gargoyles in a tell or a strike than the card's
//     cap;
//   l.440, "`cooldown_s` 3.35 s": a body's next tell begins no sooner than that after its tell before
//     (the weakest reading: the card names no step the time runs from; the least time from the
//     recovery's end is printed);
//   l.440, "the lead capped at `dive_lead_cap_L` 0.60 L", "Lock it for the full tell": the ring's centre
//     lies no farther than the cap from the knight as the enemies began to move on the tell's first step,
//     and it is one place on every step the ring stands;
//   l.441, "0.95 s": the tell says the card's time on its first step, and its end moves by one step for
//     each step the body is held and by nothing else;
//   l.441, "Landing ring", l.443, "radius 0.90 L, Hit": on every step of the tell the body has one ring
//     of the card, in its tell, a circle of the card's radius, of the card's class and the level's damage
//     of it, with the mark of a dive on that same circle, live from the descent's end to the strike's;
//   l.441, "the flier's shadow drifts toward the centre": on a step of the tell the body is not held on
//     and no push waits on it, it stands no farther from the ring's centre than on the step before;
//   l.443, "0.28 s total": the strike says the card's time on its first step, and its end moves by held
//     steps alone;
//   l.443, "first 0.18 s is harmless downward movement", "touch exactly at 0.18 s": on the strike's first
//     step the ring names its first live step the descent's time on; until that step it is in its tell;
//     and on the touchdown the body stands on the ring's centre;
//   l.443, "one landing hit", "Hit": every hit of the Dive on the knight is of the card's class and
//     damage, from a body in its strike whose ring was live before the hits were taken, with the knight's
//     way of that step within his reach of the disk; and no dive hits him twice;
//   and the knight within his reach of a live ring, his safety run out, takes that hit or another on that
//     step, or a carried shield says its block;
//   l.436, "throws no touch hit", l.443, "Only the disk hurts", l.444, "no separate body contact": no hit
//     told on the knight is a Gargoyle's but the Dive's, and no Gargoyle says a touch on any step;
//   l.444, "0.60 s at the mark": the recovery says the card's time on its first step; from the touchdown
//     to the strike's end the body keeps its place, and in the recovery it stands off its place of the
//     step before only where a push waited on it;
//   l.436, "Elevated flight", l.444, "until takeoff finishes": a Gargoyle's pose is the air on every step
//     outside the card, in the tell and in the strike while its ring is in its tell; and the ground in the
//     strike while its ring is live and through the recovery;
//   l.28, "death cancels the tell and removes the mark": a ring of the card in its tell or live is a
//     body's in its tell or its strike on that step, or one's that left on that very step.
// And of the four rides together, so that no clause above is asked of nothing: dives, touchdowns, the Dive
// on the knight, the knight within his reach of a live ring with his safety out.
// NOT HELD HERE: the orbit (l.436: "at a ground-shadow distance of `flier_orbit_L` 3.00 L, side assigned
// on arrival", "Crosses ground blockers and water"); "targetable at the shadow"; "with landable ground",
// "If the point is blocked, choose the nearest open point"; "two from LA4 if rings do not overlap"; the
// lead itself (the ring is asked within the cap of the knight, not on the one point the lead names; how
// many stood on that point is printed); the speed of the drift; "Full push" of the recovery beyond the
// place it keeps; "kicks away into the original orbit"; the beats, the frames, the sounds; the tougher
// tier (l.447) and the Echo Dive; other levels and lands.
// No number of the game is typed: the times, the range, the radius, the lead's cap and the cap of the
// dives are the card's by the data's named measures, its class is the card's, the damage is the plan's
// rule of the class on the level, the knight's reach is the setting's; the level is the roster's; the
// seeds are the bed's; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { attackCard, behaviourAttackNumber, catalogue, rosters } from '../../../src/data/index';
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
/** The card, by its data id (ENEMIES-behaviours.md l.438), and the set of the data's attack cards it stands in. */
const DIVE = 'Dive, Flier';
const SET = 'behaviours';
/** The card's name as a hit says it: its heading before the comma. */
const DIVE_NAME = DIVE.slice(NONE, DIVE.indexOf(',')).trim();
/** The body, by the roster's name of it (ENEMIES-rosters.md, the first land). */
const GARGOYLE = 'Rookery Gargoyle';
const REGULAR = 'regular';
/** The word of a ring's mark, and the pose of a body aloft (the contract's words). */
const MARK = 'dive';
const AIR = 'air';
/** The card's times, in steps: the tell, the whole strike, its harmless descent, the recovery, the cooldown. */
const TELL = ticksOf(behaviourAttackNumber(DIVE, 'tell_s'));
const STRIKE = ticksOf(behaviourAttackNumber(DIVE, 'strike_s'));
const DESCENT = ticksOf(behaviourAttackNumber(DIVE, 'descent_s'));
const RECOVERY = ticksOf(behaviourAttackNumber(DIVE, 'recovery_s'));
const COOLDOWN = ticksOf(behaviourAttackNumber(DIVE, 'cooldown_s'));
/** l.440: the two ends of the range, the lead's time and its cap; l.443: the disk's radius; all but the time in L. */
const FROM = behaviourAttackNumber(DIVE, 'rangeFrom_L');
const TO = behaviourAttackNumber(DIVE, 'range_L');
const LEAD_S = behaviourAttackNumber(DIVE, 'lead_s');
const LEAD_CAP = behaviourAttackNumber(DIVE, 'leadCap_L');
const RADIUS = behaviourAttackNumber(DIVE, 'ringRadius_L');
/** l.440, "One dive through LA3, two from LA4": the cap, and the land the later one begins on. */
const CAP = behaviourAttackNumber(DIVE, 'cap');
const CAP_LATER_FROM = behaviourAttackNumber(DIVE, 'capLaterFromLand');
/** The card's class. */
const CLASS = attackCard(SET, DIVE).strikeClass;
/** The knight's reach of a hit: the radius of his hurt circle. */
const REACH = data.number('rider_hurt_radius_L');
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === GARGOYLE);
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
const isGargoyle = (body: string): boolean => shownOf(body) === GARGOYLE;

type Pair = readonly [number, number];
const far = (a: Pair, b: Pair): number => hypot(a[NONE] - b[NONE], a[ONCE] - b[ONCE]);
const same = (a: Pair, b: Pair): boolean => a[NONE] === b[NONE] && a[ONCE] === b[ONCE];
/** How far a point lies from a stretch a to b. */
function fromStretch(p: Pair, a: Pair, b: Pair): number {
  const [dx, dy] = [b[NONE] - a[NONE], b[ONCE] - a[ONCE]];
  const whole = dx * dx + dy * dy;
  const t = whole > NONE ? Math.min(ONCE, Math.max(NONE, ((p[NONE] - a[NONE]) * dx + (p[ONCE] - a[ONCE]) * dy) / whole)) : NONE;
  return far(p, [a[NONE] + dx * t, a[ONCE] + dy * t]);
}

/** A ring of the card as a step saw it: what hurts (a centre and a radius, or none where it is no circle) and its mark's word, circle and first step. */
interface Ring { hz: number; owner: number; cls: string; phase: string; raw: number | undefined; liveAt: number; endAt: number; at: Pair | null; r: number; mark: string | undefined; markAt: Pair | null; markR: number; markFrom: number | undefined }
function ringOf(h: Hazard): Ring {
  const s = h.shape;
  const m = h.mark?.shape;
  return {
    hz: h.id, owner: h.ownerId, cls: h.class, phase: h.phase, raw: h.raw, liveAt: h.liveAt, endAt: h.endAt,
    at: s.kind === 'circle' ? [s.x, s.y] : null, r: s.kind === 'circle' ? s.r : Number.NaN,
    mark: h.mark?.kind, markAt: m !== undefined && m.kind === 'circle' ? [m.x, m.y] : null, markR: m !== undefined && m.kind === 'circle' ? m.r : Number.NaN, markFrom: h.mark?.from,
  };
}
/** One step of a dive: the tick, the act's state and two ticks, the body's place, the stun it stood under, whether a push waited on it as the enemies moved, its pose, its rings of the card not yet spent. */
interface Row { tick: number; state: string; since: number; until: number; pos: Pair; stun: number; pushed: boolean; pose: string | undefined; rings: Ring[] }
/** One dive: its body; the knight's place and speed and the body's place as the enemies began to move on its first step; its steps; and how it ended: with the body back in its flight, in the body's leaving, or with the ride. */
interface Dive { id: number; him: Pair; vel: Pair; from: Pair; rows: Row[]; end: 'done' | 'left' | 'open' }
/** A hit of the card on the knight: who, of what class and damage, the knight's way of that step, and the ring of that body as it lay before the hits were taken. */
interface Hurt { tick: number; from: number; cls: string; raw: number; was: Pair; him: Pair; ring: Ring | undefined }

/** What the watch saw of one ride. */
interface Seen {
  dives: Dive[]; hurts: Hurt[];
  /** The Gargoyles seen, by what they were; the most in a tell or a strike on one step, and with those in a recovery; the steps a body stood held in a dive; the steps a Gargoyle was read on. */
  bodies: Map<string, number>; most: number; mostAll: number; held: number; steps: number;
  /** The knight within his reach of a live ring with his safety out: those that hit him, those where another hit took the step, those a carried shield turned; and with his safety on. */
  landed: number; other: number; blocked: number; safe: number;
  /** The clauses' finds, each a line: a live ring that did not hit; a ring of no dive; a hit of a Gargoyle that is no Dive's; a Gargoyle that says a touch; a Gargoyle outside the card that is not aloft. */
  unhit: string[]; stray: string[]; touch: string[]; contact: string[]; low: string[];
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
  const seen: Seen = { dives: [], hurts: [], bodies: new Map(), most: NONE, mostAll: NONE, held: NONE, steps: NONE, landed: NONE, other: NONE, blocked: NONE, safe: NONE, unhit: [], stray: [], touch: [], contact: [], low: [] };
  const known = new Set<number>();
  const open = new Map<number, Dive>();
  /** The knight's place before he moved on this step; his place and speed as the enemies began to move; the Gargoyles' places then, and those a push waited on. */
  let was: Pair = [NONE, NONE];
  let met: Pair = [NONE, NONE];
  let vel: Pair = [NONE, NONE];
  let stood = new Map<number, Pair>();
  let pushed = new Set<number>();

  /** The step whole, before the enemies clean up. */
  const read = (state: State): void => {
    const tick = state.clock.tick;
    const rings = state.hazards.filter((h) => h.card === DIVE).map(ringOf);
    const busy = new Map<number, string>();
    for (const e of state.enemies) {
      if (!isGargoyle(e.body)) continue;
      if (!known.has(e.id)) {
        known.add(e.id);
        const what = `${e.form}${e.tougher === true ? ', tougher' : ''}`;
        seen.bodies.set(what, (seen.bodies.get(what) ?? NONE) + ONCE);
      }
      if (e.gone) continue;
      seen.steps += ONCE;
      if (e.contact) seen.contact.push(`the body ${e.id} on the step ${tick}, in its ${e.act?.state ?? 'flight'}`);
      const act = e.act;
      if (act === undefined || act.card !== DIVE || !IN_CARD.includes(act.state)) {
        if (e.pose !== AIR) seen.low.push(`the body ${e.id} on the step ${tick}, outside the card: its pose is ${e.pose ?? 'the ground'}`);
        continue;
      }
      busy.set(e.id, act.state);
      if (tick < e.stunUntil) seen.held += ONCE;
      let dive = open.get(e.id);
      if (dive === undefined) {
        dive = { id: e.id, him: met, vel, from: stood.get(e.id) ?? [e.pos.x, e.pos.y], rows: [], end: 'open' };
        open.set(e.id, dive);
        seen.dives.push(dive);
      }
      dive.rows.push({ tick, state: act.state, since: act.since, until: act.until, pos: [e.pos.x, e.pos.y], stun: e.stunUntil, pushed: pushed.has(e.id), pose: e.pose, rings: rings.filter((l) => l.owner === e.id && l.phase !== 'spent') });
    }
    const front = [...busy.values()].filter((s) => s !== 'recover').length;
    seen.most = Math.max(seen.most, front);
    seen.mostAll = Math.max(seen.mostAll, busy.size);
    const left = new Set(state.departed.filter((d) => d.tick === tick).map((d) => d.enemyId));
    // l.28: a ring in its tell or live is a body's in its tell or its strike, or one's that left on this step.
    for (const l of rings) {
      if (l.phase !== 'tell' && l.phase !== 'live') continue;
      const at = busy.get(l.owner);
      if (at !== 'tell' && at !== 'strike' && !left.has(l.owner)) seen.stray.push(`the step ${tick}: the ring ${l.hz} of the body ${l.owner} is ${l.phase}; the body is ${at ?? 'in no dive'} and did not leave on this step`);
    }
    // A dive whose body is not in the card on this step has ended; and one whose body began a tell anew is another.
    for (const [id, dive] of open) {
      if (busy.has(id)) continue;
      dive.end = left.has(id) || !state.enemies.some((e) => e.id === id && !e.gone) ? 'left' : 'done';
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
        vel = [state.rider.vel.x, state.rider.vel.y];
        stood = new Map(state.enemies.filter((e) => !e.gone && isGargoyle(e.body)).map((e) => [e.id, [e.pos.x, e.pos.y] as Pair]));
        pushed = new Set(state.enemies.filter((e) => !e.gone && waits(e.status)).map((e) => e.id));
        real.enemies.move(state, ctx);
      },
      cleanUp(state: State, ctx: Ctx): void {
        read(state);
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
        const rings = state.hazards.filter((h) => h.card === DIVE).map(ringOf);
        const sent = eventsOf(ctx);
        const from = sent.length;
        real.rider.takeHits(state, ctx);
        const told = sent.slice(from);
        const hits = told.filter((e) => e.type === 'riderHit');
        for (const e of hits) {
          if (e.type !== 'riderHit') continue;
          if (e.attack === DIVE_NAME) seen.hurts.push({ tick, from: e.from, cls: e.class, raw: e.raw, was, him, ring: rings.find((l) => l.owner === e.from && l.phase !== 'spent') });
          else if (state.enemies.some((b) => b.id === e.from && isGargoyle(b.body))) seen.touch.push(`the step ${tick}: a hit of ${e.attack}, class ${e.class}, from the Gargoyle ${e.from}`);
        }
        // The knight within his reach of a live ring, his safety run out, takes that hit or another on this step.
        for (const l of rings) {
          if (l.phase !== 'live' || l.at === null || far(him, l.at) > l.r + REACH - ROOM) continue;
          if (tick < safe) seen.safe += ONCE;
          else if (hits.some((e) => e.type === 'riderHit' && e.attack === DIVE_NAME && e.from === l.owner)) seen.landed += ONCE;
          else if (hits.length > NONE) seen.other += ONCE;
          // (A carried weapon's shield turns one to nothing and says its beat `block`: src/sim/weapons/index.ts, block.)
          else if (told.some((e) => e.type === 'weaponFired' && e.beat === 'block')) seen.blocked += ONCE;
          else seen.unhit.push(`the step ${tick}: the knight stands ${far(him, l.at)} from the centre of the live ring ${l.hz} of the body ${l.owner}, whose radius is ${l.r}; his reach is ${REACH}, his safety ran to ${safe}, and no hit is told on this step`);
        }
      },
    },
  };
  return { modules, seen };
}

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
  const run = bedRun(`the Rookery Gargoyle's Dive on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules });
  return { how, seed, seen, run };
}));

/** The steps of a dive in one state of the card. */
const rowsOf = (c: Dive, state: string): Row[] => c.rows.filter((r) => r.state === state);
const first = (c: Dive): Row => c.rows[NONE]!;
const last = (c: Dive): Row => c.rows[c.rows.length - ONCE]!;
/** The ring of a step, where it has the one. */
const ringAt = (r: Row | undefined): Ring | undefined => r?.rings[NONE];
/** The centre the dive locked: its ring's on its first step. */
const centre = (c: Dive): Pair | null => ringAt(first(c))?.at ?? null;
/** The touchdown of a dive: the first step of its strike on which its ring is live, or is gone after the step before named this step or a sooner one as its first live step. */
function touchdown(c: Dive): Row | undefined {
  return c.rows.find((r, i) => {
    if (r.state !== 'strike') return false;
    const now = ringAt(r);
    if (now !== undefined) return now.phase === 'live';
    const before = ringAt(c.rows[i - ONCE]);
    return before !== undefined && before.liveAt <= r.tick;
  });
}
const leftIn = (c: Dive, state: string): boolean => c.end === 'left' && last(c).state === state;
/** What is wrong with the time a state of a dive says, step by step; nothing where it is the card's. */
function timeOf(c: Dive, state: string, steps: number): string[] {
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

describe('the plan\'s words of the Dive', () => {
  it('are its times and its cooldown, the two ends of its range, the lead\'s time and cap, the disk\'s radius, the cap of the dives and the knight\'s reach, none of them none, and a class', () => {
    for (const n of [TELL, STRIKE, DESCENT, RECOVERY, COOLDOWN, FROM, TO, LEAD_S, LEAD_CAP, RADIUS, CAP, REACH]) expect(n).toBeGreaterThan(NONE);
    expect(FROM).toBeLessThan(TO);
    expect(DESCENT).toBeLessThan(STRIKE);
    expect(typeof CLASS).toBe('string');
    expect(scaled(CLASS!, REF)).toBeGreaterThan(NONE);
  });

  it('l.440 names the land the second dive begins on, and the first land is sooner', () => {
    expect(LAND.number).toBeLessThan(CAP_LATER_FROM);
  });

  it('and the roster of the first land names the body and the level it is first met on, a level of that land', () => {
    expect(ROSTERED).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
  });
});

describe.each(RIDES)(`the Dive of ${ID} beside a knight who $how, seed $seed`, ({ how, seed, seen, run }) => {
  const dives = seen.dives;
  /** The dive of a body that holds a step. */
  const diveAt = (id: number, tick: number): Dive | undefined => dives.find((c) => c.id === id && first(c).tick <= tick && last(c).tick >= tick);
  const landings = dives.filter((c) => touchdown(c) !== undefined);

  it('the ride is whole: its Gargoyles are regulars of the plain tier and the one body the roster names, each dive was seen from its first step, and the bed\'s guards find no fault', () => {
    const again = dives.filter((c, i) => dives.findIndex((o) => o.id === c.id) !== i);
    const rests = again.map((c) => {
      const before = [...dives].reverse().find((o) => o.id === c.id && first(o).tick < first(c).tick)!;
      return first(c).tick - (rowsOf(before, 'recover').at(-ONCE)?.until ?? Number.NaN);
    }).filter((n) => !Number.isNaN(n));
    const onLead = dives.filter((c) => {
      const lead: Pair = [c.vel[NONE] * LEAD_S, c.vel[ONCE] * LEAD_S];
      const long = hypot(lead[NONE], lead[ONCE]);
      const share = long > LEAD_CAP ? LEAD_CAP / long : ONCE;
      const at = centre(c);
      return at !== null && far(at, [c.him[NONE] + lead[NONE] * share, c.him[ONCE] + lead[ONCE] * share]) <= ROOM;
    }).length;
    console.log([
      `the Rookery Gargoyle's Dive on ${ID}, he ${how}, seed ${seed}: ${run.steps} steps; Gargoyles ${[...seen.bodies].map(([what, n]) => `${n} ${what}`).join(', ') || 'none'}, read on ${seen.steps} steps`,
      `  dives ${dives.length}: ${landings.length} with a touchdown, ${dives.filter((c) => c.end !== 'left' && touchdown(c) === undefined && rowsOf(c, 'strike').length > NONE).length} with a strike and none and the body alive, ${dives.filter((c) => leftIn(c, 'tell')).length} left in the tell, ${dives.filter((c) => leftIn(c, 'strike')).length} in the strike, ${dives.filter((c) => leftIn(c, 'recover')).length} in the recovery, ${dives.filter((c) => c.end === 'open').length} open at the ride's end`,
      `  the most in a tell or a strike on one step ${seen.most}, with the recoveries ${seen.mostAll}; steps held in a dive ${seen.held}; steps of a dive with a push waiting ${dives.reduce((n, c) => n + c.rows.filter((r) => r.pushed).length, NONE)}, of them in a tell ${dives.reduce((n, c) => n + rowsOf(c, 'tell').filter((r) => r.pushed).length, NONE)}, in a strike ${dives.reduce((n, c) => n + rowsOf(c, 'strike').filter((r) => r.pushed).length, NONE)}`,
      `  a second dive of one body ${again.length}, the least time from the recovery's end to the next tell ${rests.length === NONE ? 'none met' : Math.min(...rests)} steps (the card: ${COOLDOWN}); rings on the very point the lead names ${onLead} of ${dives.length}`,
      `  the knight: ${seen.hurts.length} hits of the Dive; within his reach of a live ring with his safety out ${seen.landed + seen.other + seen.blocked + seen.unhit.length} (${seen.landed} hit by it, ${seen.other} by another, ${seen.blocked} turned by a shield), with his safety on ${seen.safe}`,
    ].join('\n'));
    expect(run.steps).toBe(WATCH);
    expect(run.faultCount, run.faults.join('\n')).toBe(NONE);
    expect([...seen.bodies.keys()].filter((what) => what !== REGULAR)).toEqual([]);
    none(dives.filter((c) => first(c).state !== 'tell' || first(c).tick !== first(c).since).map((c) => `the body ${c.id}: its dive was first seen on the step ${first(c).tick} in its ${first(c).state}, which says it began on ${first(c).since}`), 'a dive not seen from its first step');
  });

  it('l.440, "from 1.25 to 3.30 L from its ground shadow": on the first step of a tell the body, as the enemies began to move, is that far from the knight', () => {
    none(dives.filter((c) => far(c.from, c.him) < FROM - ROOM || far(c.from, c.him) > TO + ROOM).map((c) => `the body ${c.id}, the step ${first(c).tick}: ${far(c.from, c.him)} from the knight; the range is ${FROM} to ${TO}`), 'a tell begun outside the range');
  });

  it('l.440, "One dive through LA3": on no step are more Gargoyles in a tell or a strike than the card\'s cap', () => {
    expect(seen.most).toBeLessThanOrEqual(CAP);
  });

  it('l.440, "`cooldown_s` 3.35 s": a body\'s next tell begins no sooner than the cooldown after its tell before', () => {
    none(dives.flatMap((c, i) => {
      const before = dives.slice(NONE, i).reverse().find((o) => o.id === c.id);
      return before !== undefined && first(c).tick - first(before).tick < COOLDOWN ? [`the body ${c.id}: a tell on the step ${first(c).tick} after its tell on the step ${first(before).tick}`] : [];
    }), 'a tell sooner than the cooldown');
  });

  it('l.440, "the lead capped at `dive_lead_cap_L` 0.60 L", "Lock it for the full tell": the ring\'s centre lies no farther than the cap from the knight as the enemies began to move on the tell\'s first step, and it is one place on every step the ring stands', () => {
    none(dives.flatMap((c) => {
      const at = centre(c);
      if (at === null) return [`the body ${c.id}, the step ${first(c).tick}: no ring of a circle on the first step of its tell`];
      if (far(at, c.him) > LEAD_CAP + ROOM) return [`the body ${c.id}, the step ${first(c).tick}: its ring's centre ${at.join(', ')} lies ${far(at, c.him)} from the knight at ${c.him.join(', ')}; the cap is ${LEAD_CAP}`];
      const off = c.rows.find((r) => r.rings.some((l) => l.at === null || !same(l.at, at)));
      return off === undefined ? [] : [`the body ${c.id}: on the step ${off.tick} its ring stands at ${off.rings.map((l) => l.at?.join(', ') ?? 'no circle').join(' and ')}, locked at ${at.join(', ')}`];
    }), 'a ring off the knight or off its lock');
  });

  it('l.441, "0.95 s": the tell says the card\'s time on its first step, and its end moves by one step for each step the body is held and by nothing else', () => {
    none(dives.flatMap((c) => timeOf(c, 'tell', TELL)), 'a tell whose time is not the card\'s');
  });

  it('l.441, "Landing ring", l.443, "radius 0.90 L, Hit": on every step of the tell the body has one ring of the card, in its tell, a circle of the card\'s radius, of the card\'s class and the level\'s damage of it, with the mark of a dive on that same circle, live from the descent\'s end to the strike\'s', () => {
    const raw = scaled(CLASS!, REF);
    none(dives.flatMap((c) => {
      for (const r of rowsOf(c, 'tell')) {
        const who = `the body ${c.id} on the step ${r.tick} of its tell`;
        const l = r.rings[NONE];
        if (r.rings.length !== ONCE || l === undefined) return [`${who}: ${r.rings.length} rings of the card`];
        if (l.phase !== 'tell' || l.cls !== CLASS) return [`${who}: its ring is in its ${l.phase}, of class ${l.cls}; the card's is ${CLASS}`];
        if (l.raw === undefined || Math.abs(l.raw - raw) > ROOM) return [`${who}: its ring's damage is ${l.raw}; the class's of the level is ${raw}`];
        if (l.at === null || l.r !== RADIUS) return [`${who}: its ring is ${l.at === null ? 'no circle' : `a circle of ${l.r} L`}; the card's radius is ${RADIUS}`];
        if (l.mark !== MARK || l.markAt === null || !same(l.markAt, l.at) || l.markR !== l.r || l.markFrom !== first(c).tick) return [`${who}: its ring's mark is ${l.mark ?? 'none'}, ${l.markAt === null ? 'no circle' : `a circle of ${l.markR} L at ${l.markAt.join(', ')}`}, from the step ${l.markFrom}; the ring is ${l.r} L at ${l.at.join(', ')} and the tell began on ${first(c).tick}`];
        if (l.liveAt !== r.until + DESCENT || l.endAt !== r.until + STRIKE) return [`${who}, to end on ${r.until}: its ring is live from ${l.liveAt} to ${l.endAt}; the card has it from ${r.until + DESCENT} to ${r.until + STRIKE}`];
      }
      return [];
    }), 'a tell without its one ring of the card');
  });

  it('l.441, "the flier\'s shadow drifts toward the centre": on a step of the tell the body is not held on and no push waits on it, it stands no farther from the ring\'s centre than on the step before', () => {
    none(dives.flatMap((c) => {
      const at = centre(c);
      const rows = rowsOf(c, 'tell');
      if (at === null) return [];
      return rows.filter((r, i) => i > NONE && !r.pushed && !(r.tick < rows[i - ONCE]!.stun) && far(r.pos, at) > far(rows[i - ONCE]!.pos, at) + ROOM).map((r) => `the body ${c.id}, the step ${r.tick} of its tell: ${far(r.pos, at)} from the centre, and ${far(rows[rows.indexOf(r) - ONCE]!.pos, at)} on the step before`);
    }), 'a step of the tell away from the centre');
  });

  it('l.443, "0.28 s total": the strike says the card\'s time on its first step, and its end moves by one step for each step the body is held and by nothing else', () => {
    none(dives.flatMap((c) => timeOf(c, 'strike', STRIKE)), 'a strike whose time is not the card\'s');
  });

  it('l.443, "first 0.18 s is harmless downward movement", "touch exactly at 0.18 s": on the strike\'s first step the ring names its first live step the descent\'s time on; until that step it is in its tell; and on the touchdown the body stands on the ring\'s centre', () => {
    none(dives.flatMap((c) => {
      const rows = rowsOf(c, 'strike');
      const a = rows[NONE];
      if (a === undefined) return [];
      const l = ringAt(a);
      if (l !== undefined && l.liveAt - a.since !== DESCENT) return [`the body ${c.id}, the first step ${a.tick} of its strike: its ring is live from ${l.liveAt}, where the card has ${DESCENT} steps of descent`];
      const soon = rows.find((r) => r.rings.some((o) => o.phase === 'live' && r.tick < o.liveAt) || r.rings.some((o) => o.phase === 'tell' && r.tick > o.liveAt));
      if (soon !== undefined) return [`the body ${c.id}, the step ${soon.tick} of its strike: its ring is in its ${ringAt(soon)!.phase} and names ${ringAt(soon)!.liveAt} as its first live step`];
      const down = touchdown(c);
      const at = centre(c);
      return down !== undefined && at !== null && far(down.pos, at) > ROOM ? [`the body ${c.id}, the touchdown on the step ${down.tick}: it stands ${far(down.pos, at)} from the ring's centre`] : [];
    }), 'a descent that is not the card\'s');
  });

  it('l.443, "one landing hit", "Hit": every hit of the Dive on the knight is of the card\'s class and damage, from a body in its strike whose ring was live before the hits were taken, with the knight\'s way of that step within his reach of the disk; and no dive hits him twice', () => {
    const raw = scaled(CLASS!, REF);
    none(seen.hurts.flatMap((h) => {
      const who = `the step ${h.tick}: a hit of the Dive from the body ${h.from}`;
      const row = diveAt(h.from, h.tick)?.rows.find((r) => r.tick === h.tick);
      if (row === undefined || row.state !== 'strike') return [`${who}, which is ${row === undefined ? 'in no dive' : `in its ${row.state}`} on that step`];
      if (h.cls !== CLASS || Math.abs(h.raw - raw) > ROOM) return [`${who} of class ${h.cls} and damage ${h.raw}; the card's are ${CLASS} and ${raw}`];
      if (h.ring === undefined || h.ring.at === null || h.ring.phase !== 'live') return [`${who}, whose ring before the hits was ${h.ring === undefined ? 'none' : h.ring.phase}`];
      const gap = fromStretch(h.ring.at, h.was, h.him);
      return gap > h.ring.r + REACH + ROOM ? [`${who}: the knight's way of the step (${h.was.join(', ')} to ${h.him.join(', ')}) lies ${gap} from the centre of the disk, whose radius is ${h.ring.r}; his reach is ${REACH}`] : [];
    }), 'a hit of the Dive that is not the card\'s');
    none(seen.hurts.filter((h, i) => seen.hurts.findIndex((o) => o.from === h.from && diveAt(o.from, o.tick) === diveAt(h.from, h.tick)) !== i).map((h) => `the step ${h.tick}: a second hit of one dive of the body ${h.from}`), 'a second hit of one dive');
  });

  it('and the knight who stands within his reach of a live ring with his safety run out takes that hit or another on that step, or a carried shield says its block', () => {
    none(seen.unhit, 'the knight within his reach of a live ring, his safety run out, and no hit');
  });

  it('l.436, "throws no touch hit", l.443, "Only the disk hurts", l.444, "no separate body contact": no hit told on the knight is a Gargoyle\'s but the Dive\'s, and no Gargoyle says a touch on any step', () => {
    none(seen.touch, 'a hit of a Gargoyle that is no Dive\'s');
    none(seen.contact, 'a Gargoyle that says a touch');
  });

  it('l.444, "0.60 s at the mark": the recovery says the card\'s time on its first step; from the touchdown to the strike\'s end the body keeps its place, and in the recovery it stands off its place of the step before only where a push waited on it', () => {
    none(dives.flatMap((c) => {
      const time = timeOf(c, 'recover', RECOVERY);
      if (time.length > NONE) return time;
      const down = touchdown(c);
      const i = down === undefined ? c.rows.findIndex((r) => r.state === 'recover') : c.rows.indexOf(down);
      if (i < NONE) return [];
      return c.rows.filter((r, j) => j > i && !same(r.pos, c.rows[j - ONCE]!.pos) && !(r.state === 'recover' && r.pushed)).map((r) => `the body ${c.id}, the step ${r.tick} of its ${r.state}: at ${r.pos.join(', ')}, off its place of the step before${r.pushed ? ', a push waiting on it' : ', and no push waited on it'}`);
    }), 'a landed body that does not keep its place');
  });

  it('l.436, "Elevated flight", l.444, "until takeoff finishes": a Gargoyle\'s pose is the air on every step outside the card, in the tell and in the strike while its ring is in its tell; and the ground in the strike while its ring is live and through the recovery', () => {
    none(seen.low, 'a Gargoyle outside the card that is not aloft');
    none(dives.flatMap((c) => c.rows.flatMap((r) => {
      const l = ringAt(r);
      const aloft = r.state === 'tell' || (r.state === 'strike' && l?.phase === 'tell');
      const down = r.state === 'recover' || (r.state === 'strike' && l?.phase === 'live');
      if (aloft && r.pose !== AIR) return [`the body ${c.id}, the step ${r.tick} of its ${r.state}, its ring in its tell: its pose is ${r.pose ?? 'the ground'}`];
      if (down && r.pose === AIR) return [`the body ${c.id}, the step ${r.tick} of its ${r.state}${r.state === 'strike' ? ', its ring live' : ''}: its pose is the air`];
      return [];
    })), 'a pose that is not the dive\'s');
  });

  it('l.28, "death cancels the tell and removes the mark": a ring of the card in its tell or live is a body\'s in its tell or its strike on that step, or one\'s that left on that very step', () => {
    none(seen.stray, 'a ring of no dive');
  });
});

describe('the four rides together', () => {
  const all = RIDES.map((r) => r.seen);
  const sum = (of: (seen: Seen) => number): number => all.reduce((n, seen) => n + of(seen), NONE);

  it('met what the clauses ask of: dives, touchdowns, the Dive on the knight, the knight within his reach of a live ring with his safety out', () => {
    expect(sum((s) => s.dives.length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.dives.filter((c) => touchdown(c) !== undefined).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.hurts.length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.landed)).toBeGreaterThan(NONE);
  });
});
