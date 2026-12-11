// THE CARRION CROW-SWARM'S CROW SWEEP ON THE REAL LOOP (the keeper's row O1940, the next role of the first
// land by my own choice, rule 24 (6), after the Rookery Gargoyle's Dive): the event's one card, on the
// level the roster names as the Carrion Crow-Swarm's first. No file of this folder rode the sweep before
// this one (the folder searched, Dec 11, 2026: the words crow and stampede stand in eight files, each for
// a place a sweep cannot be met or a card it is not); the enemies' and the director's own tests lay the
// flock on a fixture.
// THE PLAN, game-plan/ENEMIES-behaviours.md, "Crow Sweep, Carrion Crow-Swarm event only":
//   l.114: "**When**: ... One sweep per wave block (`crow_sweep_limit_per_block`); one event in play. The
//     group forms outside one screen edge, not in the middle of a crowd. No Hook, no independent crow
//     contacts."
//   l.115: "**Tell**: Stampede lane for `ev_stampede_warn_s` in `BALANCE.md` ..."
//   l.117: "**Strike**: 1.40 L wide, straight from entry edge to the opposite camera boundary sampled at
//     lock. `crow_sweep_travel_rate` is 8.00 L per 1.15 s regardless of viewport; crossing time is the
//     locked distance divided by that speed. Front band depth 0.45 L; it slides inside the printed lane
//     and deals Graze."
//   l.118: "**Recovery**: 0.40 s after crossing, harmless and outside the screen. ... no knockback during
//     crossing, ordinary push if hit before launch."
// THE RIDES: the level of the first land that the roster names as the Carrion Crow-Swarm's first, both
// seeds of the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of
// the level; once the knight stands and once he is the bed's fighter.
// THE WATCH: the real modules with a watch on four of their doors, that calls the real ones and writes
// nothing of the state. As the enemies move it keeps the view; as the knight takes his hits it keeps the
// bands as they lay before and the hits told; before the enemies clean up it reads the step whole: every
// crow, by the step its flock formed on (a SWEEP), and every shape of the card's name (a BAND), which is
// the sweep's that stood when it was first seen.
// THE LANE of a sweep, as the watch reads it: the box of its band's mark on the band's first step, laid
// along the flock's heading: where it starts and ends along the heading, and its two sides.
// One clause a test, of each ride:
//   the ride's crows are bodies of the event and the one body the roster names, each sweep was seen from
//     the step it formed on, in its tell, and the bed's guards find no fault;
//   l.114, "one event in play": on no step do two flocks stand, or two bands;
//   l.114, "The group forms outside one screen edge": on the step a flock forms every body of it stands
//     whole beyond the edge of the view its heading comes from;
//   l.115, "Stampede lane for `ev_stampede_warn_s`": a band is first seen in its tell with the mark of a
//     stampede from that step, live the warning's time after it; until then it is in its tell and its
//     mark is one box;
//   l.117, "1.40 L wide, straight from entry edge to the opposite camera boundary sampled at lock": the
//     lane is the card's width, and along the heading it runs from the near edge to the far edge of the
//     view as it stood as the enemies began to move on the band's first step;
//   l.117, "crossing time is the locked distance divided by that speed": the band is live for the lane's
//     length at the card's speed, to the step;
//   l.117, "Front band depth 0.45 L; it slides inside the printed lane and deals Graze": on every step it
//     is live the band's mark is a box across the lane's whole width, its front the card's speed times
//     its live steps from the lane's start and no farther than the lane's end, its depth the card's and
//     its rear never behind the lane's start; what hurts lies in the mark on every step; and it is of the
//     card's class and the level's damage of it;
//   l.117, "deals Graze": every hit of the sweep on the knight is of the card's class and damage, from a
//     band that was live before the hits were taken, with the knight's way of that step within his reach
//     of what hurts; and no sweep hits him twice;
//   and the knight within his reach of a live band, his safety run out, takes that hit or another on that
//     step, or a carried shield says its block;
//   l.114, "No Hook, no independent crow contacts": no crow says a touch on any step, and no hit told on
//     the knight names a crow as its maker;
//   l.118, "ordinary push if hit before launch": in its tell a body stands off its place of the step
//     before only where a push waited on it; and the heading a body says is its flock's one heading on
//     every step;
//   l.117, "straight", l.118, "no knockback during crossing": on every step of its strike it is not held
//     on, a body goes one step's share of the card's speed along the heading and not to a side; and
//     after its strike it goes no way but along the heading, no farther than that share, where no push
//     waited on it;
//   l.118, "0.40 s after crossing, harmless and outside the screen": a body that left with no kill told,
//     its band's live time run out, had stood the recovery's time on one place, whole beyond the far end
//     of the lane; and no band stands past the step it names as its last;
//   l.28, "death cancels the tell and removes the mark": a band in its tell or live has a body of its
//     flock standing on that step, or one that left on that very step.
// And of the four rides together, so that no clause above is asked of nothing: sweeps, a band that ran
// its live time out, the sweep on the knight, a body that left with no kill told.
// TWO FAULTS FOUND, held as `it.fails` over the four rides together (their rows in
// tests/tools/skips.list.ts; the row of work/OWED.md is the keeper's to write; the cure is the enemies'
// builder's, in src/sim/enemies/crow.ts, `think`), both of the contract's E15 of a body's act ("`since` is
// the first tick of that state and `until` the tick it ends", src/sim/contract/types.ts, EnemyAct):
//   FAULT 1 (FAIL_TELL): a crow's tell names the step its band goes live as its end, and its strike begins
//     on the band's launch, steps before it;
//   FAULT 2 (FAIL_PAST): after its band's last step a crow's recovery goes on naming that step as its end,
//     through the flight out and the rest, a step already past.
// On the cure each reports "Expect test to fail": that is the cure's green, and `it.fails` then turns to
// `it` with its row taken out in the sha of the cure.
// NOT HELD HERE: "when its wave calls for a sweep and a safe crossing is available", "One sweep per wave
// block", "not in the middle of a crowd"; the first eligible time and the lesson's beat (l.121); "an edge
// marker showing a silhouette and entry direction", the chevrons, the caws, the frames; "No vulnerability
// change"; the place of a body a root stops in its crossing (the module's pick, none met is not asked);
// a lane on a level whose walls stand across it; "Never pair the sweep with another formation"; the
// tougher flock; other levels and lands.
// No number of the game is typed: the lane's width, the band's depth, the speed's two measures and the
// recovery are the card's by the data's named measures, the warning is the setting's, the class is the
// card's, the damage is the plan's rule of the class on the level, the knight's reach is the setting's;
// the level is the roster's; the seeds are the bed's; every count is of what the rides met.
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
/** The card, by its data id (ENEMIES-behaviours.md l.112), and the set of the data's attack cards it stands in. */
const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';
const SET = 'behaviours';
/** The card's name as a band and a hit say it: its heading before the comma. */
const SWEEP_NAME = SWEEP.slice(NONE, SWEEP.indexOf(',')).trim();
/** The body, by the roster's name of it (ENEMIES-rosters.md, the first land); the form of an event's body; the word of a band's mark. */
const CROWS = 'Carrion Crow-Swarm';
const EVENT = 'event';
const MARK = 'stampede';
/** l.117: the lane's width and the band's depth, in L; the speed, in L a step. */
const WIDTH = behaviourAttackNumber(SWEEP, 'laneWidth_L');
const DEPTH = behaviourAttackNumber(SWEEP, 'frontDepth_L');
const SHARE = behaviourAttackNumber(SWEEP, 'travelReach_L') / behaviourAttackNumber(SWEEP, 'travelTime_s') / ticksOf(ONCE);
/** l.115: the warning, in steps; l.118: the recovery, in steps. */
const WARN = ticksOf(data.number('ev_stampede_warn_s'));
const RECOVERY = ticksOf(behaviourAttackNumber(SWEEP, 'recovery_s'));
/** The card's class. */
const CLASS = attackCard(SET, SWEEP).strikeClass;
/** The knight's reach of a hit: the radius of his hurt circle. */
const REACH = data.number('rider_hurt_radius_L');
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === CROWS);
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
const isCrow = (body: string): boolean => shownOf(body) === CROWS;

type Pair = readonly [number, number];
const far = (a: Pair, b: Pair): number => hypot(a[NONE] - b[NONE], a[ONCE] - b[ONCE]);
const same = (a: Pair, b: Pair): boolean => a[NONE] === b[NONE] && a[ONCE] === b[ONCE];
/** How far a point lies along a bearing from the ground's origin, and how far to its side. */
const along = (p: Pair, d: Pair): number => p[NONE] * d[NONE] + p[ONCE] * d[ONCE];
const across = (p: Pair, d: Pair): number => p[NONE] * d[ONCE] - p[ONCE] * d[NONE];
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

/** The view as a step saw it: its middle and its two sizes. */
interface View { at: Pair; w: number; h: number }
/** The two ends of a view along a bearing: its middle's place along it, less and more the view's half reach that way. */
function endsOf(v: View, d: Pair): { near: number; far: number } {
  const half = (Math.abs(d[NONE]) * v.w + Math.abs(d[ONCE]) * v.h) / TWO;
  return { near: along(v.at, d) - half, far: along(v.at, d) + half };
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

/** A band as a step saw it: what hurts (the four corners of its box in their order, or none where it is no box: a band hurts by its card's rectangle, src/sim/enemies/crow.ts, the keeper's row O778) and its mark's word, four corners (none where the mark is no box) and first step; and the view as the enemies began to move on that step. */
interface Band { tick: number; hz: number; cls: string; phase: string; raw: number | undefined; liveAt: number; endAt: number; hurt: readonly Pair[] | null; mark: string | undefined; corners: readonly Pair[] | null; from: number | undefined; view: View }
function bandOf(h: Hazard, tick: number, view: View): Band {
  const s = h.shape;
  const m = h.mark?.shape;
  const corners = m !== undefined && m.kind === 'box' ? ring(m) : null;
  return {
    tick, hz: h.id, cls: h.class, phase: h.phase, raw: h.raw, liveAt: h.liveAt, endAt: h.endAt,
    hurt: s.kind === 'box' ? ring(s) : null, mark: h.mark?.kind, corners, from: h.mark?.from, view,
  };
}
/** One step of a crow: the tick, the act's state, two ticks and bearing, its place and radius, the stun it stood under, whether a push waited on it as the enemies moved. */
interface Row { tick: number; state: string; since: number; until: number; dir: Pair; pos: Pair; r: number; stun: number; pushed: boolean }
/** One crow: its steps, and how it left: with a kill told, with none, or not at all. */
interface Crow { id: number; rows: Row[]; left: 'killed' | 'away' | 'here' }
/** One sweep: the step its flock formed on, the view as the enemies began to move on the step it was first seen, its crows, and its band step by step, with the spent ones. */
interface Sweep { key: number; seen: number; view: View; crows: Map<number, Crow>; band: Band[]; hz: number | null }
/** A hit of the card on the knight: of what class and damage, who it names, the knight's way of that step, and the band as it lay before the hits were taken. */
interface Hurt { tick: number; from: number; cls: string; raw: number; was: Pair; him: Pair; band: Band | undefined }

/** What the watch saw of one ride. */
interface Seen {
  sweeps: Sweep[]; hurts: Hurt[];
  /** The crows seen, by what they were; the steps a crow stood held; the steps a crow was read on. */
  bodies: Map<string, number>; held: number; steps: number;
  /** The knight within his reach of a live band with his safety out: those that hit him, those where another hit took the step, those a carried shield turned; and with his safety on. */
  landed: number; other: number; blocked: number; safe: number;
  /** The clauses' finds, each a line: a live band that did not hit; a band with no flock; two flocks or two bands on one step; a hit that names a crow; a crow that says a touch. */
  unhit: string[]; stray: string[]; double: string[]; touch: string[]; contact: string[];
}

/** True where a push waits in a body's status (the contract's SharedStatus.push), read by its three keys. */
function waits(status: unknown): boolean {
  const p = (status as { push?: { x?: unknown; y?: unknown; tick?: unknown } } | undefined)?.push;
  return p !== undefined && typeof p.x === 'number' && typeof p.y === 'number' && typeof p.tick === 'number';
}
const eventsOf = (ctx: Ctx): readonly SimEvent[] => (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];

/** The real modules with the watch on their doors. It calls the real ones with what it was given and writes nothing of the state. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen: Seen = { sweeps: [], hurts: [], bodies: new Map(), held: NONE, steps: NONE, landed: NONE, other: NONE, blocked: NONE, safe: NONE, unhit: [], stray: [], double: [], touch: [], contact: [] };
  const known = new Set<number>();
  const byKey = new Map<number, Sweep>();
  /** The knight's place before he moved on this step; the view as the enemies began to move; the bodies a push waited on then. */
  let was: Pair = [NONE, NONE];
  let view: View = { at: [NONE, NONE], w: NONE, h: NONE };
  let pushed = new Set<number>();

  /** The step whole, before the enemies clean up. */
  const read = (state: State): void => {
    const tick = state.clock.tick;
    const left = new Map(state.departed.filter((d) => d.tick === tick).map((d) => [d.enemyId, d.credit] as const));
    const standing = new Set<number>();
    for (const e of state.enemies) {
      if (!isCrow(e.body)) continue;
      if (!known.has(e.id)) {
        known.add(e.id);
        const what = `${e.form}${e.tougher === true ? ', tougher' : ''}`;
        seen.bodies.set(what, (seen.bodies.get(what) ?? NONE) + ONCE);
      }
      let sweep = byKey.get(e.spawnTick);
      if (sweep === undefined) {
        sweep = { key: e.spawnTick, seen: tick, view, crows: new Map(), band: [], hz: null };
        byKey.set(e.spawnTick, sweep);
        seen.sweeps.push(sweep);
      }
      let crow = sweep.crows.get(e.id);
      if (crow === undefined) {
        crow = { id: e.id, rows: [], left: 'here' };
        sweep.crows.set(e.id, crow);
      }
      if (e.gone) {
        if (crow.left === 'here') crow.left = left.get(e.id) === true ? 'killed' : 'away';
        continue;
      }
      standing.add(sweep.key);
      seen.steps += ONCE;
      if (tick < e.stunUntil) seen.held += ONCE;
      if (e.contact) seen.contact.push(`the crow ${e.id} on the step ${tick}, in its ${e.act?.state ?? 'walk'}`);
      const act = e.act;
      crow.rows.push({ tick, state: act?.state ?? 'move', since: act?.since ?? tick, until: act?.until ?? tick, dir: [act?.dir.x ?? NONE, act?.dir.y ?? NONE], pos: [e.pos.x, e.pos.y], r: e.radius, stun: e.stunUntil, pushed: pushed.has(e.id) });
    }
    // A crow that is no longer in the list and was not seen gone: it left as the list says of this step, or away.
    for (const sweep of byKey.values()) {
      for (const crow of sweep.crows.values()) {
        if (crow.left !== 'here' || state.enemies.some((e) => e.id === crow.id)) continue;
        crow.left = left.get(crow.id) === true ? 'killed' : 'away';
      }
    }
    // The bands: each is the sweep's that stood when it was first seen, the last formed of them.
    const bands = state.hazards.filter((h) => h.attack === SWEEP_NAME);
    for (const h of bands) {
      let sweep = seen.sweeps.find((s) => s.hz === h.id);
      if (sweep === undefined) {
        sweep = [...seen.sweeps].reverse().find((s) => s.hz === null && standing.has(s.key));
        if (sweep === undefined) {
          seen.stray.push(`the step ${tick}: the band ${h.id}, ${h.phase}, is first seen with no flock standing that has none`);
          continue;
        }
        sweep.hz = h.id;
      }
      sweep.band.push(bandOf(h, tick, view));
      // l.28: a band in its tell or live has a body of its flock standing, or one that left on this step.
      if ((h.phase === 'tell' || h.phase === 'live') && !standing.has(sweep.key) && ![...sweep.crows.keys()].some((id) => left.has(id))) seen.stray.push(`the step ${tick}: the band ${h.id} is ${h.phase}; no body of its flock stands and none left on this step`);
    }
    const open = bands.filter((h) => h.phase !== 'spent').length;
    if (standing.size > ONCE || open > ONCE) seen.double.push(`the step ${tick}: ${standing.size} flocks stand (formed on ${[...standing].join(', ')}) and ${open} bands`);
    pushed = new Set();
  };

  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move(state: State, ctx: Ctx): void {
        view = { at: [state.view.x, state.view.y], w: state.view.w, h: state.view.h };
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
        const bands = state.hazards.filter((h) => h.attack === SWEEP_NAME && h.phase !== 'spent').map((h) => bandOf(h, tick, view));
        const sent = eventsOf(ctx);
        const from = sent.length;
        real.rider.takeHits(state, ctx);
        const told = sent.slice(from);
        const hits = told.filter((e) => e.type === 'riderHit');
        for (const e of hits) {
          if (e.type !== 'riderHit') continue;
          if (state.enemies.some((b) => b.id === e.from && isCrow(b.body))) seen.touch.push(`the step ${tick}: a hit of ${e.attack}, class ${e.class}, names the crow ${e.from}`);
          if (e.attack === SWEEP_NAME) seen.hurts.push({ tick, from: e.from, cls: e.class, raw: e.raw, was, him, band: bands[NONE] });
        }
        // The knight within his reach of a live band, his safety run out, takes that hit or another on this step.
        for (const l of bands) {
          if (l.phase !== 'live' || l.hurt === null || fromBox(him, him, l.hurt) > REACH - ROOM) continue;
          if (tick < safe) seen.safe += ONCE;
          else if (hits.some((e) => e.type === 'riderHit' && e.attack === SWEEP_NAME)) seen.landed += ONCE;
          else if (hits.length > NONE) seen.other += ONCE;
          // (A carried weapon's shield turns one to nothing and says its beat `block`: src/sim/weapons/index.ts, block.)
          else if (told.some((e) => e.type === 'weaponFired' && e.beat === 'block')) seen.blocked += ONCE;
          else seen.unhit.push(`the step ${tick}: the knight stands ${fromBox(him, him, l.hurt)} from what hurts of the live band ${l.hz}; his reach is ${REACH}, his safety ran to ${safe}, and no hit is told on this step`);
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
  const run = bedRun(`the Carrion Crow-Swarm's Crow Sweep on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules });
  return { how, seed, seen, run };
}));

/** The heading of a sweep: the bearing its first crow says on its first step. */
const headingOf = (s: Sweep): Pair => [...s.crows.values()][NONE]?.rows[NONE]?.dir ?? [NONE, NONE];
/** The steps of a sweep's band that are not spent, and those in one phase. */
const stands = (s: Sweep): Band[] => s.band.filter((b) => b.phase !== 'spent');
const phaseOf = (s: Sweep, phase: string): Band[] => s.band.filter((b) => b.phase === phase);
/** The reach of a box along a heading and to its sides; null where the mark is no box. */
function reachOf(b: Band, d: Pair): { rear: number; front: number; left: number; right: number } | null {
  if (b.corners === null) return null;
  const a = b.corners.map((p) => along(p, d));
  const s = b.corners.map((p) => across(p, d));
  return { rear: Math.min(...a), front: Math.max(...a), left: Math.min(...s), right: Math.max(...s) };
}
/** The lane of a sweep: its band's mark on the band's first step, along the heading. */
const laneOf = (s: Sweep): ReturnType<typeof reachOf> => (s.band[NONE] === undefined ? null : reachOf(s.band[NONE], headingOf(s)));
/** True where what hurts of a band lies in a reach: each of its four corners. */
function within(b: Band, d: Pair, box: { rear: number; front: number; left: number; right: number }): boolean {
  return b.hurt !== null && b.hurt.every((p) => along(p, d) >= box.rear - ROOM && along(p, d) <= box.front + ROOM && across(p, d) >= box.left - ROOM && across(p, d) <= box.right + ROOM);
}
/** A sweep whose band ran its live time out: seen live on the step before the one it names as its last. */
const FAIL_TELL = 'EXPECTED FAIL (mailed to the lead and to the enemies\' builder; the row is the keeper\'s to write; the cure is the enemies\' builder\'s, in src/sim/enemies/crow.ts, `think`): the contract\'s E15 of a body\'s act, "`until` the tick it ends": on the four rides the strike of a crow begins on the step its tell named as its end';
const FAIL_PAST = 'EXPECTED FAIL (mailed to the lead and to the enemies\' builder; the row is the keeper\'s to write; the cure is the enemies\' builder\'s, in src/sim/enemies/crow.ts, `think`): the contract\'s E15 of a body\'s act, "`until` the tick it ends": on the four rides no crow\'s act names as its end a step that is past on the step it is read';

/** The crows whose strike did not begin on the step their tell named as its end (FAULT 1). */
function tellStrays(seen: Seen): string[] {
  return seen.sweeps.flatMap((s) => [...s.crows.values()].flatMap((c) => {
    const [tell, strike] = [rowsOf(c, 'tell').at(-ONCE), rowsOf(c, 'strike')[NONE]];
    return tell === undefined || strike === undefined || strike.tick === tell.until ? [] : [`the sweep formed on ${s.key}, the crow ${c.id}: its tell, last seen on ${tell.tick}, names ${tell.until} as its end; its strike begins on ${strike.tick}`];
  }));
}

/** The crows whose act named an end already past, with the first such step and how many there were (FAULT 2). */
function pastStrays(seen: Seen): string[] {
  return seen.sweeps.flatMap((s) => [...s.crows.values()].flatMap((c) => {
    const past = c.rows.filter((r) => r.until < r.tick);
    return past.length === NONE ? [] : [`the sweep formed on ${s.key}, the crow ${c.id}: on ${past.length} steps, the first ${past[NONE]!.tick} in its ${past[NONE]!.state}, which names ${past[NONE]!.until} as its end`];
  }));
}

const ranOut = (s: Sweep): boolean => s.band.some((b) => b.phase === 'live' && b.tick >= b.endAt - ONCE);
/** The steps of a crow in one state of the card. */
const rowsOf = (c: Crow, state: string): Row[] => c.rows.filter((r) => r.state === state);

describe('the plan\'s words of the Crow Sweep', () => {
  it('are the lane\'s width, the band\'s depth, the speed, the warning, the recovery and the knight\'s reach, none of them none, and a class', () => {
    for (const n of [WIDTH, DEPTH, SHARE, WARN, RECOVERY, REACH]) expect(n).toBeGreaterThan(NONE);
    expect(DEPTH).toBeLessThan(WIDTH);
    expect(typeof CLASS).toBe('string');
    expect(scaled(CLASS!, REF)).toBeGreaterThan(NONE);
  });

  it('and the roster of the first land names the body and the level it is first met on, a level of that land', () => {
    expect(ROSTERED).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
  });
});

describe.each(RIDES)(`the Crow Sweep of ${ID} beside a knight who $how, seed $seed`, ({ how, seed, seen, run }) => {
  const sweeps = seen.sweeps;
  const crows = (s: Sweep): Crow[] => [...s.crows.values()];

  it('the ride is whole: its crows are bodies of the event and the one body the roster names, each sweep was seen from the step it formed on, in its tell, and the bed\'s guards find no fault', () => {
    console.log([
      `the Carrion Crow-Swarm's Crow Sweep on ${ID}, he ${how}, seed ${seed}: ${run.steps} steps; crows ${[...seen.bodies].map(([what, n]) => `${n} ${what}`).join(', ') || 'none'}, read on ${seen.steps} steps, held on ${seen.held}`,
      ...sweeps.map((s) => {
        const lane = laneOf(s);
        const launch = Math.min(...crows(s).map((c) => rowsOf(c, 'strike')[NONE]?.tick ?? Infinity));
        const live = phaseOf(s, 'live');
        const rests = crows(s).filter((c) => c.left === 'away').map((c) => c.rows.filter((r) => same(r.pos, c.rows.at(-ONCE)!.pos)).length);
        return `  the sweep formed on ${s.key}: ${s.crows.size} crows heading ${headingOf(s).join(', ')}; its band from ${s.band[NONE]?.tick ?? 'never'}, live ${s.band[NONE]?.liveAt} to ${s.band[NONE]?.endAt}, a lane of ${lane === null ? 'none' : lane.front - lane.rear} L; the first launch ${launch === Infinity ? 'none' : `${(s.band[NONE]?.liveAt ?? NONE) - launch} steps before it is live`}; seen live on ${live.length} steps, to ${live.at(-ONCE)?.tick ?? 'none'}${s.band.some((b) => b.phase === 'spent') ? ', then spent' : ''}; crows killed ${crows(s).filter((c) => c.left === 'killed').length}, away with no kill ${crows(s).filter((c) => c.left === 'away').length} (their last steps on one place: ${[...new Set(rests)].join(', ') || 'none'}; the card: ${RECOVERY}), still there ${crows(s).filter((c) => c.left === 'here').length}`;
      }),
      `  the knight: ${seen.hurts.length} hits of the sweep; within his reach of a live band with his safety out ${seen.landed + seen.other + seen.blocked + seen.unhit.length} (${seen.landed} hit by it, ${seen.other} by another, ${seen.blocked} turned by a shield), with his safety on ${seen.safe}`,
    ].join('\n'));
    expect(run.steps).toBe(WATCH);
    expect(run.faultCount, run.faults.join('\n')).toBe(NONE);
    expect([...seen.bodies.keys()].filter((what) => what !== EVENT)).toEqual([]);
    none(sweeps.filter((s) => s.seen !== s.key || crows(s).some((c) => c.rows[NONE]?.tick !== s.key || c.rows[NONE]?.state !== 'tell')).map((s) => `the sweep formed on ${s.key} was first seen on ${s.seen}; its crows' first steps: ${[...new Set(crows(s).map((c) => `${c.rows[NONE]?.tick} ${c.rows[NONE]?.state}`))].join('; ')}`), 'a sweep not seen from its first step');
  });

  it('l.114, "one event in play": on no step do two flocks stand, or two bands', () => {
    none(seen.double, 'two sweeps on one step');
  });

  it('l.114, "The group forms outside one screen edge": on the step a flock forms every body of it stands whole beyond the edge of the view its heading comes from', () => {
    none(sweeps.flatMap((s) => {
      const d = headingOf(s);
      const edge = endsOf(s.view, d).near;
      return crows(s).filter((c) => c.rows[NONE] !== undefined && along(c.rows[NONE].pos, d) + c.rows[NONE].r > edge + ROOM).map((c) => `the sweep formed on ${s.key}: the crow ${c.id} stands ${along(c.rows[NONE]!.pos, d)} along the heading, its radius ${c.rows[NONE]!.r}; the view's near edge is at ${edge}`);
    }), 'a crow formed inside the view');
  });

  it('l.115, "Stampede lane for `ev_stampede_warn_s`": a band is first seen in its tell with the mark of a stampede from that step, live the warning\'s time after it; until then it is in its tell and its mark is one box', () => {
    none(sweeps.flatMap((s) => {
      const a = s.band[NONE];
      if (a === undefined) return [];
      const who = `the sweep formed on ${s.key}, its band first seen on ${a.tick}`;
      if (a.phase !== 'tell' || a.mark !== MARK || a.from !== a.tick || a.corners === null) return [`${who}: in its ${a.phase}, its mark ${a.mark ?? 'none'} from ${a.from}${a.corners === null ? ', no box' : ''}`];
      if (a.liveAt - a.tick !== WARN) return [`${who}: live from ${a.liveAt}, where the warning is ${WARN} steps`];
      const off = s.band.find((b) => b.tick < a.liveAt && b.phase !== 'spent' && (b.phase !== 'tell' || b.liveAt !== a.liveAt || b.endAt !== a.endAt || b.corners === null || b.corners.some((p, i) => !same(p, a.corners![i]!))));
      return off === undefined ? [] : [`${who}: on the step ${off.tick} it is in its ${off.phase}, live ${off.liveAt} to ${off.endAt}, its mark ${off.corners === null ? 'no box' : 'a box'} that is not the first step's`];
    }), 'a band whose warning is not the plan\'s');
  });

  it('l.117, "1.40 L wide, straight from entry edge to the opposite camera boundary sampled at lock": the lane is the card\'s width, and along the heading it runs from the near edge to the far edge of the view as it stood as the enemies began to move on the band\'s first step', () => {
    none(sweeps.flatMap((s) => {
      const [a, lane] = [s.band[NONE], laneOf(s)];
      if (a === undefined || lane === null) return [];
      const ends = endsOf(a.view, headingOf(s));
      const who = `the sweep formed on ${s.key}`;
      if (Math.abs(lane.right - lane.left - WIDTH) > ROOM) return [`${who}: its lane is ${lane.right - lane.left} L wide; the card has ${WIDTH}`];
      return Math.abs(lane.rear - ends.near) > ROOM || Math.abs(lane.front - ends.far) > ROOM ? [`${who}: its lane runs from ${lane.rear} to ${lane.front} along the heading; the view of that step from ${ends.near} to ${ends.far}`] : [];
    }), 'a lane that is not the card\'s');
  });

  it('l.117, "crossing time is the locked distance divided by that speed": the band is live for the lane\'s length at the card\'s speed, to the step', () => {
    none(sweeps.flatMap((s) => {
      const [a, lane] = [s.band[NONE], laneOf(s)];
      if (a === undefined || lane === null) return [];
      const steps = (lane.front - lane.rear) / SHARE;
      return Math.abs(a.endAt - a.liveAt - steps) >= ONCE ? [`the sweep formed on ${s.key}: its band is live ${a.endAt - a.liveAt} steps; its lane of ${lane.front - lane.rear} L at the card's speed is ${steps} steps`] : [];
    }), 'a crossing whose time is not the lane\'s at the card\'s speed');
  });

  it('l.117, "Front band depth 0.45 L; it slides inside the printed lane and deals Graze": on every step it is live the band\'s mark is a box across the lane\'s whole width, its front the card\'s speed times its live steps from the lane\'s start and no farther than the lane\'s end, its depth the card\'s and its rear never behind the lane\'s start; what hurts lies in the mark on every step; and it is of the card\'s class and the level\'s damage of it', () => {
    const raw = scaled(CLASS!, REF);
    none(sweeps.flatMap((s) => {
      const d = headingOf(s);
      const lane = laneOf(s);
      if (lane === null) return [];
      for (const b of stands(s)) {
        const who = `the sweep formed on ${s.key}, its band on the step ${b.tick}, ${b.phase}`;
        const box = reachOf(b, d);
        if (b.cls !== CLASS || b.raw === undefined || Math.abs(b.raw - raw) > ROOM) return [`${who}: of class ${b.cls} and damage ${b.raw}; the card's are ${CLASS} and ${raw}`];
        if (box === null || !within(b, d, box)) return [`${who}: ${box === null ? 'its mark is no box' : `what hurts (${b.hurt === null ? 'no box' : `the corners ${b.hurt.map((p) => p.join(', ')).join(' | ')}`}) does not lie in its mark, ${box.rear} to ${box.front} along the heading and ${box.left} to ${box.right} to its sides`}`];
        if (b.phase !== 'live') continue;
        const front = lane.rear + Math.min((b.tick - b.liveAt + ONCE) * SHARE, lane.front - lane.rear);
        const rear = Math.max(front - DEPTH, lane.rear);
        if (Math.abs(box.front - front) > ROOM || Math.abs(box.rear - rear) > ROOM || Math.abs(box.left - lane.left) > ROOM || Math.abs(box.right - lane.right) > ROOM) return [`${who}, live from ${b.liveAt}: its mark reaches ${box.rear} to ${box.front} along the heading and ${box.left} to ${box.right} to its sides; the card has ${rear} to ${front} and the lane's ${lane.left} to ${lane.right}`];
      }
      return [];
    }), 'a band that is not the card\'s');
  });

  it('l.117, "deals Graze": every hit of the sweep on the knight is of the card\'s class and damage, from a band that was live before the hits were taken, with the knight\'s way of that step within his reach of what hurts; and no sweep hits him twice', () => {
    const raw = scaled(CLASS!, REF);
    none(seen.hurts.flatMap((h) => {
      const who = `the step ${h.tick}: a hit of the sweep`;
      if (h.cls !== CLASS || Math.abs(h.raw - raw) > ROOM) return [`${who} of class ${h.cls} and damage ${h.raw}; the card's are ${CLASS} and ${raw}`];
      if (h.band === undefined || h.band.hurt === null || h.band.phase !== 'live') return [`${who}, whose band before the hits was ${h.band === undefined ? 'none' : h.band.phase}`];
      const gap = fromBox(h.was, h.him, h.band.hurt);
      return gap > REACH + ROOM ? [`${who}: the knight's way of the step (${h.was.join(', ')} to ${h.him.join(', ')}) lies ${gap} from what hurts; his reach is ${REACH}`] : [];
    }), 'a hit of the sweep that is not the card\'s');
    none(seen.hurts.filter((h, i) => seen.hurts.findIndex((o) => o.band?.hz === h.band?.hz) !== i).map((h) => `the step ${h.tick}: a second hit of the band ${h.band?.hz}`), 'a second hit of one sweep');
  });

  it('and the knight who stands within his reach of a live band with his safety run out takes that hit or another on that step, or a carried shield says its block', () => {
    none(seen.unhit, 'the knight within his reach of a live band, his safety run out, and no hit');
  });

  it('l.114, "No Hook, no independent crow contacts": no crow says a touch on any step, and no hit told on the knight names a crow as its maker', () => {
    none(seen.contact, 'a crow that says a touch');
    none(seen.touch, 'a hit that names a crow');
  });

  it('l.118, "ordinary push if hit before launch": in its tell a body stands off its place of the step before only where a push waited on it; and the heading a body says is its flock\'s one heading on every step', () => {
    none(sweeps.flatMap((s) => crows(s).flatMap((c) => {
      const turned = c.rows.find((r) => !same(r.dir, headingOf(s)));
      if (turned !== undefined) return [`the sweep formed on ${s.key}, the crow ${c.id}: on the step ${turned.tick} it says the heading ${turned.dir.join(', ')}; the flock's is ${headingOf(s).join(', ')}`];
      return c.rows.filter((r, i) => i > NONE && r.state === 'tell' && !r.pushed && !same(r.pos, c.rows[i - ONCE]!.pos)).map((r) => `the sweep formed on ${s.key}, the crow ${c.id}, the step ${r.tick} of its tell: at ${r.pos.join(', ')}, off its place of the step before, and no push waited on it`);
    })), 'a crow that moved in its tell or turned');
  });

  it('l.117, "straight", l.118, "no knockback during crossing": on every step of its strike it is not held on, a body goes one step\'s share of the card\'s speed along the heading and not to a side; and after its strike it goes no way but along the heading, no farther than that share, where no push waited on it', () => {
    none(sweeps.flatMap((s) => {
      const d = headingOf(s);
      return crows(s).flatMap((c) => c.rows.flatMap((r, i) => {
        const p = c.rows[i - ONCE];
        if (p === undefined || r.state === 'tell') return [];
        const [went, aside] = [along(r.pos, d) - along(p.pos, d), across(r.pos, d) - across(p.pos, d)];
        const held = r.tick < p.stun;
        const who = `the sweep formed on ${s.key}, the crow ${c.id}, the step ${r.tick} of its ${r.state}${held ? ', held' : ''}: it went ${went} L along the heading and ${aside} L to a side`;
        if (r.state === 'strike') return (held ? went === NONE && aside === NONE : Math.abs(went - SHARE) <= ROOM && Math.abs(aside) <= ROOM) ? [] : [`${who}; a step's share is ${SHARE}`];
        return r.pushed || (Math.abs(aside) <= ROOM && went >= -ROOM && went <= SHARE + ROOM) ? [] : [`${who}; a step's share is ${SHARE}`];
      }));
    }), 'a crow off its straight flight');
  });

  it('l.118, "0.40 s after crossing, harmless and outside the screen": a body that left with no kill told, its band\'s live time run out, had stood the recovery\'s time on one place, whole beyond the far end of the lane; and no band stands past the step it names as its last', () => {
    none(sweeps.flatMap((s) => {
      const d = headingOf(s);
      const lane = laneOf(s);
      const late = stands(s).find((b) => b.tick >= b.endAt);
      if (late !== undefined) return [`the sweep formed on ${s.key}: its band is ${late.phase} on the step ${late.tick}, and names ${late.endAt} as its last`];
      if (lane === null || !ranOut(s)) return [];
      return crows(s).filter((c) => c.left === 'away').flatMap((c) => {
        const end = c.rows.at(-ONCE)!;
        const rest = c.rows.filter((r) => same(r.pos, end.pos)).length;
        return rest === RECOVERY && end.state === 'recover' && along(end.pos, d) - end.r >= lane.front - ROOM ? [] : [`the sweep formed on ${s.key}, the crow ${c.id}: it left after the step ${end.tick}, in its ${end.state}, having stood ${rest} steps (the card: ${RECOVERY}) at ${along(end.pos, d)} along the heading, its radius ${end.r}; the lane ends at ${lane.front}`];
      });
    }), 'a recovery that is not the card\'s');
  });

  it('l.28, "death cancels the tell and removes the mark": a band in its tell or live has a body of its flock standing on that step, or one that left on that very step', () => {
    none(seen.stray, 'a band of no flock');
  });
});

describe('the four rides together', () => {
  const all = RIDES.map((r) => r.seen);
  const sum = (of: (seen: Seen) => number): number => all.reduce((n, seen) => n + of(seen), NONE);

  it('met what the clauses ask of: sweeps, a band that ran its live time out, the sweep on the knight, a body that left with no kill told', () => {
    expect(sum((s) => s.sweeps.length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.sweeps.filter(ranOut).length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.hurts.length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.sweeps.reduce((n, w) => n + [...w.crows.values()].filter((c) => c.left === 'away').length, NONE))).toBeGreaterThan(NONE);
  });

  it.fails(FAIL_TELL, () => {
    const lines = all.flatMap(tellStrays);
    console.log(`FAULT 1, a tell that does not end where it says: ${lines.length} crows of ${sum((s) => s.sweeps.reduce((n, w) => n + w.crows.size, NONE))}; the first: ${lines[NONE] ?? 'none'}`);
    none(lines, 'a tell that does not end where it says');
  });

  it.fails(FAIL_PAST, () => {
    const lines = all.flatMap(pastStrays);
    const by = new Map<string, number>();
    for (const seen of all) for (const s of seen.sweeps) for (const c of s.crows.values()) for (const r of c.rows) if (r.until < r.tick) by.set(r.state, (by.get(r.state) ?? NONE) + ONCE);
    console.log(`FAULT 2, an end already past: ${lines.length} crows, steps by state: ${[...by].map(([st, n]) => `${n} ${st}`).join(', ') || 'none'}; the first: ${lines[NONE] ?? 'none'}`);
    none(lines, 'an act that names a past step as its end');
  });
});
