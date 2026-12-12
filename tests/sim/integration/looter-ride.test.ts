// The Camp Looter on the real loop: the Plunderer of the first land, ridden on the level the roster names
// as its first (work/OWED.md, row O1940, the next role of the first land; my own pick, rule 24 (6)).
// THE PLAN'S WORDS (game-plan/ENEMIES-behaviours.md):
//   l.488: "Offers a chase and a gold reward, not a build-critical chest. Light, Run. ... In Walled Courtyard
//     and Bridge flee toward a legal authored NPC-only escape gate ..., never through a wall or merely out
//     of view. ... Once within 1.20 L of the rider, can Sprint for `plunderer_burst_s` 0.70 s, then Run for
//     at least `plunderer_burst_rest_s` 2.80 s before bursting again. ... Start `gold_runner_escape_s` from
//     `BALANCE.md` on first visible entry. Do not escape before that clock expires. ... When eligible, only
//     crossing an authored gate on a walled field or reaching off-camera in Open Field finishes the escape.
//     ... Escape pays nothing; a kill drops its ordinary class experience gem and a gold pile, never an
//     upgrade chest. One live Plunderer in a level at a time".
//   l.492: "**When**: The rider is trailing within 0.70 L and behind the flee bearing, and its movement is
//     not already in a Sprint burst. Once per life, one warning."
//   l.493: "**Tell**: No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.70 s."
//   l.496: "**Strike**: 0.12 s, 0.75 L Cone at 60 degrees, Graze. ... feet anchor stays until Recovery."
//   l.497: "**Recovery**: 0.42 s. ... It does not gain a free Sprint because it attacked."
// The roster (game-plan/ENEMIES-rosters.md l.114, l.115): "Camp Looter", "Behaviour: Plunderer", "Light
// health", "Drops: Ordinary Light experience gem and gold pile (`BALANCE.md`), no upgrade chest", "First
// met: Level 6". The pile (game-plan/BALANCE.md l.398): "Gold runner's purse, if caught | 50 | `purse`".
// THE RIDE: the level the roster names, both seeds of the bed, three knights: the one who stands, the bed's
// fighter, and one who rides at the Looter while one stands (ChaseRider below: a rider of this file and no
// rule of the game; he is the stage that meets a kill and may meet a burst). A half of the level each.
// The watch stands on six doors of the real modules (the enemies' move and clean-up, the rider's move and
// his taking of hits, the field's drop, the chests' drop); it calls each real door with what it was given
// and writes nothing of the state.
// WHAT IS ASKED of each ride:
//   the ride is whole: its Looters are the body the roster names, regulars of the role, each seen from the
//     step it was made on, and the bed's guards find no fault;
//   l.488, "One live Plunderer in a level at a time";
//   l.488, "never through a wall": on every step it stays, a Looter stands whole within the field's walls,
//     where the field has them, or in the mouth of a gate it left by (a gate is the plan's way out, no wall);
//   l.488, "Do not escape before that clock expires": a Looter that left with no kill told left no sooner
//     than the clock's time after the first step any part of it stood in the view (the earliest reading
//     of "first visible entry"; the steps it was held on are added, LR80);
//   l.488, "only crossing an authored gate on a walled field or reaching off-camera in Open Field finishes
//     the escape": the place such a Looter left from lies in the mouth of a gate, where the field has
//     walls; whole out of the view, where it has none;
//   l.488, "Escape pays nothing": for such a Looter the field was asked for no drop and the chests for
//     none at its place, and its leaving is told with no credit;
//   l.488, "a kill drops its ordinary class experience gem and a gold pile, never an upgrade chest": for a
//     Looter the knight killed the field was asked once, with the credit; by that asking the experience on
//     the ground rose by the class's gem and the gold on the ground by the purse (and the coin of a body
//     that carries one); and the chests were asked for none at its place;
//   l.488, "Once within 1.20 L of the rider, can Sprint for `plunderer_burst_s`": every step a Looter goes
//     faster than the Run lies within the burst's time (and its held steps) of a step the knight stood
//     within the card's reach of it, a step's Run to spare; and no run of such steps is longer than the
//     burst (and its held steps);
//   l.488, "then Run for at least `plunderer_burst_rest_s` before bursting again": from the first step of
//     one burst to the first of the next is no less than the burst and the rest;
//   l.492 to l.497, the Back Kick where one is met: one tell in a life; the tell, the strike and the
//     recovery each say the card's time (and the held steps); in its tell and its strike the body stands
//     where no push waited on it; no step of them is faster than the Run; and no hazard of its own stands
//     in a tell (l.493, a regular);
//   l.496, "Graze": every hit on the knight of the Kick's name is the card's class and damage, comes on a
//     step the Looter it names stands in its strike, and no Looter hits twice.
// And of the six rides together, so that no clause above is asked of nothing: a Looter, one that left with
// no kill told, one the knight killed. What else the rides met is printed and not asked: the bursts and
// the Kicks. A ride's luck is no rule.
// NOT HELD HERE: the choice of a gate ("the half away from the rider", "the shortest legal path", "gate
// authoring order") and the tangent at a gate reached early; the Open Field's flight "toward the camera
// edge away from the rider" (the level has walls); the glint; "Show the departure through the threshold";
// "it consumes no chest spot"; the Kick's cone (its shape, its bearing, "Do not move the Cone"), "behind
// the flee bearing", "If the safe escape for the rider is not clear, continue running"; the frames and the
// sounds; the tougher tier's shorter rest (the tougher body is not met on this level's first half); the
// first eligible gold-event time (l.648); other levels and lands.
// No number of the game is typed: the card's measures are the data's by their names, the burst, the rest,
// the clock, the purse, the coin and the class's gem are settings, the two speeds are the settings' shares
// of the knight's ride, the class is the card's, the damage is the plan's rule of the class on the level;
// the level is the roster's; the seeds are the bed's; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { attackCard, behaviourAttackNumber, catalogue, rosters } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, Enemy, InputBody, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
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
/** The card, by its data id (ENEMIES-behaviours.md l.490), and the set of the data's attack cards it stands in. */
const KICK = 'Back Kick, Plunderer';
const SET = 'behaviours';
/** The card's name as a hazard and a hit say it: its heading before the comma. */
const KICK_NAME = KICK.slice(NONE, KICK.indexOf(',')).trim();
/** The body, by the roster's name of it (ENEMIES-rosters.md l.114); its role; the form of a regular; the line of its pile (BALANCE.md l.398). */
const LOOTER = 'Camp Looter';
const ROLE = 'Plunderer';
const REGULAR = 'regular';
/** l.488: how near the knight starts a burst, in L; the burst and the rest after it, in steps. */
const WITHIN = behaviourAttackNumber(KICK, 'burstWithin_L');
const BURST = ticksOf(data.number('plunderer_burst_s'));
const REST = ticksOf(data.number('plunderer_burst_rest_s'));
const REST_TOUGHER = ticksOf(behaviourAttackNumber(KICK, 'tougher_burstRest_s'));
/** l.488: the escape's clock, in steps. */
const CLOCK = ticksOf(data.number('gold_runner_escape_s'));
/** l.493, l.496, l.497: the Kick's three times, in steps. */
const TELL = ticksOf(behaviourAttackNumber(KICK, 'tell_s'));
const STRIKE = ticksOf(behaviourAttackNumber(KICK, 'strike_s'));
const RECOVERY = ticksOf(behaviourAttackNumber(KICK, 'recovery_s'));
/** The card's class. */
const CLASS = attackCard(SET, KICK).strikeClass;
/** The Run, in L a second: the setting's share of the knight's ride (BALANCE.md, the four gaits). */
const RUN = data.number('speed_run') * data.number('knight_ride_speed_L_s');
/** A step's Run, in L. */
const RUN_STEP = RUN / ticksOf(ONCE);
/** The class's gem (the roster: "Ordinary Light experience gem"), the purse and the coin of a body that carries one. */
const GEM = data.number('xp_light');
const PURSE = data.number('purse');
const COIN = data.number('coin');
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === LOOTER);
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

type Pair = readonly [number, number];
const far = (a: Pair, b: Pair): number => hypot(a[NONE] - b[NONE], a[ONCE] - b[ONCE]);
const same = (a: Pair, b: Pair): boolean => a[NONE] === b[NONE] && a[ONCE] === b[ONCE];

/** The view as a step saw it: its middle and its two sizes. */
interface View { at: Pair; w: number; h: number }
/** How far a place lies past the edge of a view: none or less inside it. */
const past = (v: View, p: Pair): number => Math.max(Math.abs(p[NONE] - v.at[NONE]) - v.w / TWO, Math.abs(p[ONCE] - v.at[ONCE]) - v.h / TWO);
/** The field's walls as a step saw them, a side with no wall null; null where it has none. */
type Walls = { x0: number | null; y0: number | null; x1: number | null; y1: number | null } | null;
/** True where a circle stands whole within the walls: on each side that has one. */
function inside(w: Walls, p: Pair, r: number): boolean {
  if (w === null) return true;
  return (w.x0 === null || p[NONE] - r >= w.x0 - ROOM) && (w.x1 === null || p[NONE] + r <= w.x1 + ROOM) && (w.y0 === null || p[ONCE] - r >= w.y0 - ROOM) && (w.y1 === null || p[ONCE] + r <= w.y1 + ROOM);
}
/** A gate as the field says it: its middle and its width. */
interface Gate { at: Pair; width: number }

/** One step of a Looter: what its act says; its place as the enemies began to move and at the step's end; how far the knight stood from it as they began; its speed; whether it was held, whether a push waited on it, whether any part of it stood in the view; the hazards of its own, by their phase. */
interface Row { tick: number; state: string; since: number; until: number; before: Pair; pos: Pair; r: number; d: number; speed: number; held: boolean; pushed: boolean; shown: boolean; within: boolean; tells: number }
/** What the field was asked to drop for a body: the step, the credit, and by how much the experience and the gold on the ground rose by that asking; whether the body carries a coin. */
interface Drop { tick: number; credit: boolean; xp: number; gold: number; carries: boolean }
/** One Looter: what it is; its steps; how it left (with a kill told, with none, or not at all), on which step and from where; the gates of the field on that step; the drops asked for it. */
interface Looter {
  id: number; body: string; role: string; form: string; tougher: boolean; made: number; first: number;
  rows: Row[]; left: 'killed' | 'away' | 'here'; leftAt: number; from: Pair; gates: Gate[]; walls: Walls; view: View; drops: Drop[];
}
/** A hit of the Kick's name on the knight: the step, the body it names, its class and its damage. */
interface Hurt { tick: number; from: number; cls: string; raw: number }
/** What the watch saw of one ride. */
interface Seen {
  looters: Looter[]; hurts: Hurt[];
  /** The places the chests were asked to drop at, by their step. */
  chests: { tick: number; at: Pair }[];
  /** The clauses' finds, each a line: two Looters live on one step; other hits that name a Looter, by their attack. */
  double: string[]; other: Map<string, number>;
}

/** True where a push waits in a body's status (the contract's SharedStatus.push), read by its three keys. */
function waits(status: unknown): boolean {
  const p = (status as { push?: { x?: unknown; y?: unknown; tick?: unknown } } | undefined)?.push;
  return p !== undefined && typeof p.x === 'number' && typeof p.y === 'number' && typeof p.tick === 'number';
}
const eventsOf = (ctx: Ctx): readonly SimEvent[] => (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
const isLooter = (e: Pick<Enemy, 'body'>): boolean => shownOf(e.body) === LOOTER;

/** The real modules with the watch on their doors. It calls the real ones with what it was given and writes nothing of the state. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen: Seen = { looters: [], hurts: [], chests: [], double: [], other: new Map() };
  const byId = new Map<number, Looter>();
  /** As the enemies began to move on this step: the view, each Looter's place, how far the knight stood from it, and the bodies a push waited on. */
  let view: View = { at: [NONE, NONE], w: NONE, h: NONE };
  let began = new Map<number, { at: Pair; d: number }>();
  let pushed = new Set<number>();

  const wallsOf = (state: State): Walls => {
    const b = state.field.bounds;
    return b === undefined || (b.x0 === null && b.y0 === null && b.x1 === null && b.y1 === null) ? null : { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 };
  };
  /** Every gate of the field, asked as the plan's readers ask (the field's own door), over the walls' whole reach. */
  const gatesOf = (state: State, ctx: Ctx, at: Pair): Gate[] => {
    const w = wallsOf(state);
    if (w === null) return [];
    // A reach that holds every wall from this place: the walls' spans where both sides stand, and the place's own way from the ground's origin.
    const reach = hypot((w.x1 ?? NONE) - (w.x0 ?? NONE), (w.y1 ?? NONE) - (w.y0 ?? NONE)) + hypot(at[NONE], at[ONCE]);
    return (real.field.gatesNear?.(state, ctx, { x: at[NONE], y: at[ONCE] }, reach) ?? []).map((g) => ({ at: [g.x, g.y] as const, width: g.width }));
  };
  const leaves = (state: State, ctx: Ctx, l: Looter, credit: boolean | undefined, at: Pair): void => {
    l.left = credit === true ? 'killed' : 'away';
    l.leftAt = state.clock.tick;
    l.from = at;
    l.gates = gatesOf(state, ctx, at);
    l.walls = wallsOf(state);
    l.view = { at: [state.view.x, state.view.y], w: state.view.w, h: state.view.h };
  };

  /** The step whole, before the enemies clean up. */
  const read = (state: State, ctx: Ctx): void => {
    const tick = state.clock.tick;
    const left = new Map(state.departed.filter((d) => d.tick === tick).map((d) => [d.enemyId, d] as const));
    let live = NONE;
    for (const e of state.enemies) {
      if (!isLooter(e)) continue;
      let l = byId.get(e.id);
      if (l === undefined) {
        l = { id: e.id, body: e.body, role: e.role, form: e.form, tougher: e.tougher === true, made: e.spawnTick, first: tick, rows: [], left: 'here', leftAt: -ONCE, from: [NONE, NONE], gates: [], walls: null, view, drops: [] };
        byId.set(e.id, l);
        seen.looters.push(l);
      }
      if (e.gone) {
        if (l.left === 'here') leaves(state, ctx, l, left.get(e.id)?.credit, [e.pos.x, e.pos.y]);
        continue;
      }
      live += ONCE;
      const at = began.get(e.id);
      const pos: Pair = [e.pos.x, e.pos.y];
      const before = at?.at ?? pos;
      const now: View = { at: [state.view.x, state.view.y], w: state.view.w, h: state.view.h };
      const act = e.act;
      l.rows.push({
        tick, state: act?.state ?? 'move', since: act?.since ?? tick, until: act?.until ?? tick, before, pos, r: e.radius,
        d: at?.d ?? far(pos, [state.rider.pos.x, state.rider.pos.y]), speed: hypot(e.vel.x, e.vel.y), held: tick < e.stunUntil, pushed: pushed.has(e.id),
        shown: past(view, before) < e.radius || past(now, pos) < e.radius,
        within: inside(wallsOf(state), pos, e.radius),
        tells: state.hazards.filter((h) => h.ownerId === e.id && h.phase === 'tell').length,
      });
    }
    // A Looter that is no longer in the list and was not seen gone: it left as the list says of this step, or away.
    for (const l of byId.values()) {
      if (l.left !== 'here' || state.enemies.some((e) => e.id === l.id)) continue;
      const d = left.get(l.id);
      leaves(state, ctx, l, d?.credit, d ? [d.pos.x, d.pos.y] : l.rows.at(-ONCE)?.pos ?? [NONE, NONE]);
    }
    if (live > ONCE) seen.double.push(`the step ${tick}: ${live} Looters stand`);
    pushed = new Set();
  };

  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move(state: State, ctx: Ctx): void {
        view = { at: [state.view.x, state.view.y], w: state.view.w, h: state.view.h };
        const him: Pair = [state.rider.pos.x, state.rider.pos.y];
        began = new Map(state.enemies.filter((e) => !e.gone && isLooter(e)).map((e) => [e.id, { at: [e.pos.x, e.pos.y] as const, d: far([e.pos.x, e.pos.y], him) }] as const));
        pushed = new Set(state.enemies.filter((e) => !e.gone && waits(e.status)).map((e) => e.id));
        real.enemies.move(state, ctx);
      },
      cleanUp(state: State, ctx: Ctx): void {
        read(state, ctx);
        real.enemies.cleanUp(state, ctx);
      },
    },
    field: {
      ...real.field,
      drop(state: State, ctx: Ctx, from: Enemy, credit: boolean): void {
        const xp = (): number => state.field.gems.reduce((n, g) => n + g.xp, NONE);
        const gold = (): number => state.field.coins.reduce((n, c) => n + c.gold, NONE);
        const [xpWas, goldWas] = [xp(), gold()];
        real.field.drop(state, ctx, from, credit);
        if (!isLooter(from)) return;
        const l = byId.get(from.id);
        const drop: Drop = { tick: state.clock.tick, credit, xp: xp() - xpWas, gold: gold() - goldWas, carries: from.carriesGold };
        if (l !== undefined) l.drops.push(drop);
        else seen.double.push(`the step ${state.clock.tick}: a drop is asked for the Looter ${from.id}, which no step saw`);
      },
    },
    chests: {
      ...real.chests,
      drop(state: State, ctx: Ctx, pos: Parameters<Modules['chests']['drop']>[2], source: Parameters<Modules['chests']['drop']>[3]): ReturnType<Modules['chests']['drop']> {
        seen.chests.push({ tick: state.clock.tick, at: [pos.x, pos.y] });
        return real.chests.drop(state, ctx, pos, source);
      },
    },
    rider: {
      ...real.rider,
      takeHits(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        const sent = eventsOf(ctx);
        const from = sent.length;
        real.rider.takeHits(state, ctx);
        for (const e of sent.slice(from)) {
          if (e.type !== 'riderHit') continue;
          if (e.attack === KICK_NAME) seen.hurts.push({ tick, from: e.from, cls: e.class, raw: e.raw });
          else if (byId.has(e.from)) seen.other.set(e.attack, (seen.other.get(e.attack) ?? NONE) + ONCE);
        }
      },
    },
  };
  return { modules, seen };
}

/**
 * The knight who rides at the Looter: at every asking with no reward open and a Looter standing he says one
 * thing, the steer at it at full tilt on the steer's grid; with none standing he lets go; a hand, a chest and
 * the prompt he answers as the bed's knight who stands does. A rider of this file and no rule of the game.
 */
class ChaseRider implements BedRider {
  private readonly stand = new StandRider();
  private sent = '';

  inputs(state: State): InputBody[] {
    if (state.run.overlay !== null) {
      this.sent = '';
      return this.stand.inputs(state);
    }
    const l = state.enemies.find((e) => !e.gone && isLooter(e));
    const d = l === undefined ? NONE : far([l.pos.x, l.pos.y], [state.rider.pos.x, state.rider.pos.y]);
    // `+ 0` so that no minus zero goes into an input, as the bed's fighter's steer.
    const [x, y] = l === undefined || d <= NONE ? [NONE, NONE] : [Math.round(((l.pos.x - state.rider.pos.x) / d) * STEER_GRID) + NONE, Math.round(((l.pos.y - state.rider.pos.y) / d) * STEER_GRID) + NONE];
    const key = `${x} ${y}`;
    if (key === this.sent) return [];
    this.sent = key;
    return [{ type: 'steer', x, y }];
  }
}

const some = (lines: readonly string[]): string => lines.slice(NONE, SAID).join('\n');
/** What a clause found against the plan: none. */
function none(lines: readonly string[], what: string): void {
  expect(lines.length, `${what}: ${lines.length} found\n${some(lines)}`).toBe(NONE);
}

/** The riders: the one who stands, the bed's fighter, and the one who rides at the Looter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
  ['rides at the Looter', () => new ChaseRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const { modules, seen } = watched();
  const run = bedRun(`the Camp Looter on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules });
  return { how, seed, seen, run };
}));

/** The steps a Looter was held on, from one step up to another, both in. */
const heldIn = (l: Looter, from: number, to: number): number => l.rows.filter((r) => r.held && r.tick >= from && r.tick <= to).length;
/** A step faster than the Run: a step of a burst. (A slow only takes from a speed; a step a push waited on is not read.) */
const fast = (r: Row): boolean => !r.pushed && r.speed > RUN + ROOM;
/** The first steps of a Looter's bursts: a fast step with none before it inside the burst's time and the held steps between. */
function burstsOf(l: Looter): Row[] {
  const starts: Row[] = [];
  let last: Row | undefined;
  for (const r of l.rows.filter(fast)) {
    if (last === undefined || r.tick - last.tick >= BURST + heldIn(l, last.tick, r.tick)) {
      starts.push(r);
      last = r;
    }
  }
  return starts;
}
/** The runs of a Looter's steps in one state: each a first row and a last. */
function runsOf(l: Looter, state: string): { first: Row; last: Row; rows: Row[] }[] {
  const runs: { first: Row; last: Row; rows: Row[] }[] = [];
  for (const r of l.rows) {
    const open = runs.at(-ONCE);
    if (r.state !== state) continue;
    if (open !== undefined && open.last.tick === r.tick - ONCE) {
      open.last = r;
      open.rows.push(r);
    } else runs.push({ first: r, last: r, rows: [r] });
  }
  return runs;
}

describe('the plan\'s words of the Camp Looter', () => {
  it('are the burst\'s reach, time and rest, the clock, the Kick\'s three times, the two speeds, the gem and the purse, none of them none, and a class', () => {
    for (const n of [WITHIN, BURST, REST, REST_TOUGHER, CLOCK, TELL, STRIKE, RECOVERY, RUN, GEM, PURSE, COIN]) expect(n).toBeGreaterThan(NONE);
    expect(data.number('speed_sprint')).toBeGreaterThan(data.number('speed_run'));
    expect(typeof CLASS).toBe('string');
    expect(scaled(CLASS!, REF)).toBeGreaterThan(NONE);
  });

  it('and the roster of the first land names the body and the level it is first met on, a level of that land', () => {
    expect(ROSTERED).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
  });
});

describe.each(RIDES)(`the Camp Looter of ${ID} beside a knight who $how, seed $seed`, ({ how, seed, seen, run }) => {
  const looters = seen.looters;
  const away = looters.filter((l) => l.left === 'away');
  const killed = looters.filter((l) => l.left === 'killed');

  it('the ride is whole: its Looters are the body the roster names, regulars of the role, each seen from the step it was made on, and the bed\'s guards find no fault', () => {
    console.log([
      `the Camp Looter on ${ID}, he ${how}, seed ${seed}: ${run.steps} steps; Looters ${looters.length}; hits of the Kick ${seen.hurts.length}; other hits that name a Looter: ${[...seen.other].map(([what, n]) => `${n} ${what}`).join(', ') || 'none'}`,
      ...looters.map((l) => {
        const shown = l.rows.find((r) => r.shown)?.tick;
        const near = l.rows.reduce((n, r) => Math.min(n, r.d), Infinity);
        return `  the Looter ${l.id}${l.tougher ? ', tougher' : ''}, made on ${l.made}: first in the view on ${shown ?? 'no step'}; ${l.left === 'here' ? 'still there' : `${l.left === 'killed' ? 'killed' : 'away with no kill'} on ${l.leftAt}${shown === undefined ? '' : `, ${l.leftAt - shown} steps after (the clock: ${CLOCK})`}`}; held on ${l.rows.filter((r) => r.held).length} steps; the knight's nearest ${near} L (a burst within ${WITHIN}); fast steps ${l.rows.filter(fast).length}, bursts ${burstsOf(l).length} (the burst: ${BURST} steps); tells ${runsOf(l, 'tell').length}, strikes ${runsOf(l, 'strike').length}; drops asked ${l.drops.map((d) => `${d.credit ? 'with' : 'without'} credit, experience ${d.xp}, gold ${d.gold}`).join('; ') || 'none'}; gates of the field ${l.gates.length}`;
      }),
    ].join('\n'));
    expect(run.steps).toBe(WATCH);
    expect(run.faultCount, run.faults.join('\n')).toBe(NONE);
    none(looters.flatMap((l) => (l.role === ROLE && l.form === REGULAR && l.first === l.made ? [] : [`the body ${l.id} (${l.body}): role ${l.role}, form ${l.form}, made on ${l.made}, first seen on ${l.first}`])), 'a Looter that is not what the roster says, or was not seen from its first step');
  });

  it('l.488, "One live Plunderer in a level at a time": on no step do two Looters stand', () => {
    none(seen.double, 'two Looters on one step');
  });

  it('l.488, "never through a wall": on every step it stays, a Looter stands whole within the field\'s walls, where the field has them, or in the mouth of a gate it left by', () => {
    none(looters.flatMap((l) => l.rows.filter((r) => !r.within && !l.gates.some((g) => far(r.pos, g.at) <= g.width / TWO + r.r + ROOM)).slice(NONE, ONCE).map((r) => `the Looter ${l.id} on the step ${r.tick}: at ${r.pos.join(', ')}, radius ${r.r}`)), 'a Looter beyond the walls');
  });

  it('l.488, "Do not escape before that clock expires": a Looter that left with no kill told left no sooner than the clock\'s time, and the steps it was held on, after the first step any part of it stood in the view', () => {
    none(away.flatMap((l) => {
      const shown = l.rows.find((r) => r.shown)?.tick;
      if (shown === undefined) return [`the Looter ${l.id}: it left on ${l.leftAt} and no step saw it in the view`];
      const due = shown + CLOCK + heldIn(l, shown, l.leftAt);
      return l.leftAt >= due ? [] : [`the Looter ${l.id}: first in the view on ${shown}, it left on ${l.leftAt}; the clock ran to ${due}`];
    }), 'an escape before its clock');
  });

  it('l.488, "only crossing an authored gate on a walled field or reaching off-camera in Open Field finishes the escape": such a Looter left from the mouth of a gate where the field has walls, and whole out of the view where it has none', () => {
    none(away.flatMap((l) => {
      const r = l.rows.at(-ONCE)?.r ?? NONE;
      if (l.walls === null) return past(l.view, l.from) >= r - ROOM ? [] : [`the Looter ${l.id}: it left on ${l.leftAt} from ${l.from.join(', ')}, in the view`];
      return l.gates.some((g) => far(l.from, g.at) <= g.width / TWO + r + ROOM) ? [] : [`the Looter ${l.id}: it left on ${l.leftAt} from ${l.from.join(', ')}; the gates stand at ${l.gates.map((g) => `${g.at.join(', ')} (width ${g.width})`).join('; ') || 'no place'}`];
    }), 'an escape that is by no gate');
  });

  it('l.488, "Escape pays nothing": for such a Looter the field was asked for no drop and the chests for none at its place', () => {
    none(away.flatMap((l) => {
      const chest = seen.chests.filter((c) => c.tick === l.leftAt && same(c.at, l.from)).length;
      return l.drops.length === NONE && chest === NONE ? [] : [`the Looter ${l.id}, away on ${l.leftAt}: ${l.drops.length} drops asked of the field, ${chest} of the chests at its place`];
    }), 'an escape that paid');
  });

  it('l.488, "a kill drops its ordinary class experience gem and a gold pile, never an upgrade chest": for a Looter the knight killed the field was asked once, with the credit; the experience on the ground rose by the class\'s gem and the gold by the purse, and the coin of a body that carries one; and the chests were asked for none at its place', () => {
    none(killed.flatMap((l) => {
      const [drop] = l.drops;
      const chest = seen.chests.filter((c) => c.tick === l.leftAt && same(c.at, l.from)).length;
      if (l.drops.length !== ONCE || drop === undefined || !drop.credit) return [`the Looter ${l.id}, killed on ${l.leftAt}: ${l.drops.length} drops asked${drop === undefined ? '' : `, the first ${drop.credit ? 'with' : 'without'} the credit`}`];
      const pile = PURSE + (drop.carries ? COIN : NONE);
      return drop.xp === GEM && drop.gold === pile && chest === NONE ? [] : [`the Looter ${l.id}, killed on ${l.leftAt}: the experience rose by ${drop.xp} (the gem: ${GEM}), the gold by ${drop.gold} (the pile: ${pile}); ${chest} chests asked at its place`];
    }), 'a kill that did not pay its gem and its pile');
  });

  it('l.488, "Once within 1.20 L of the rider, can Sprint for `plunderer_burst_s`": every step faster than the Run lies within the burst\'s time, and the held steps, of a step the knight stood within the card\'s reach of it, a step\'s Run to spare; and no run of such steps is longer than the burst and its held steps', () => {
    none(looters.flatMap((l) => {
      const near = l.rows.filter((r) => r.d <= WITHIN + RUN_STEP);
      const lines = l.rows.filter(fast).filter((r) => !near.some((n) => n.tick <= r.tick && r.tick - n.tick < BURST + heldIn(l, n.tick, r.tick))).slice(NONE, ONCE).map((r) => `the Looter ${l.id} on the step ${r.tick}: its speed is ${r.speed} (the Run: ${RUN}); the knight stood ${r.d} from it, and no nearer than ${WITHIN} in the ${BURST} steps before`);
      let run: Row[] = [];
      for (const r of [...l.rows, undefined]) {
        if (r !== undefined && fast(r) && (run.length === NONE || run.at(-ONCE)!.tick === r.tick - ONCE)) {
          run.push(r);
          continue;
        }
        if (run.length > NONE && run.length > BURST + heldIn(l, run[NONE]!.tick, run.at(-ONCE)!.tick)) lines.push(`the Looter ${l.id}: ${run.length} steps faster than the Run from ${run[NONE]!.tick}; the burst is ${BURST}`);
        run = r !== undefined && fast(r) ? [r] : [];
      }
      return lines;
    }), 'a Sprint that is not the plan\'s burst');
  });

  it('l.488, "then Run for at least `plunderer_burst_rest_s` before bursting again": from the first step of one burst to the first of the next is no less than the burst and the rest', () => {
    none(looters.flatMap((l) => {
      const starts = burstsOf(l);
      const rest = l.tougher ? REST_TOUGHER : REST;
      return starts.slice(ONCE).flatMap((b, i) => (b.tick - starts[i]!.tick >= BURST + rest ? [] : [`the Looter ${l.id}: a burst from ${starts[i]!.tick} and the next from ${b.tick}; the burst and the rest are ${BURST + rest} steps`]));
    }), 'a burst before its rest was over');
  });

  it('l.492 to l.497, the Back Kick where one is met: one tell in a life; the tell, the strike and the recovery say the card\'s times and the held steps; in its tell and its strike the body stands where no push waited on it, and no step of them is faster than the Run; no hazard of its own stands in a tell', () => {
    none(looters.flatMap((l) => {
      const [tells, strikes, recoveries] = [runsOf(l, 'tell'), runsOf(l, 'strike'), runsOf(l, 'recover')];
      const lines: string[] = [];
      if (tells.length > ONCE) lines.push(`the Looter ${l.id}: ${tells.length} tells, from ${tells.map((t) => t.first.tick).join(', ')}`);
      for (const [what, runs, time] of [['tell', tells, TELL], ['strike', strikes, STRIKE], ['recovery', recoveries, RECOVERY]] as const) {
        for (const run of runs) {
          const a = run.first;
          if (a.until - a.since !== time + (a.held ? ONCE : NONE)) lines.push(`the Looter ${l.id}: the first step ${a.tick} of its ${what} says ${a.since} to ${a.until}; the card has ${time} steps`);
          if (what === 'recovery') continue;
          for (const r of run.rows) {
            if (!r.pushed && !same(r.pos, r.before)) lines.push(`the Looter ${l.id} on the step ${r.tick} of its ${what}: it went from ${r.before.join(', ')} to ${r.pos.join(', ')} with no push waiting`);
            if (fast(r)) lines.push(`the Looter ${l.id} on the step ${r.tick} of its ${what}: its speed is ${r.speed}`);
            if (what === 'tell' && l.form === REGULAR && r.tells > NONE) lines.push(`the Looter ${l.id} on the step ${r.tick} of its tell: ${r.tells} hazards of its own stand in a tell`);
          }
        }
      }
      return lines;
    }), 'a Kick that is not the card\'s');
  });

  it('l.496, "Graze": every hit on the knight of the Kick\'s name is the card\'s class and damage, on a step the Looter it names stands in its strike; and no Looter hits twice', () => {
    const raw = scaled(CLASS!, REF);
    none(seen.hurts.flatMap((h) => {
      const l = looters.find((o) => o.id === h.from);
      const row = l?.rows.find((r) => r.tick === h.tick);
      const lines: string[] = [];
      if (h.cls !== CLASS || Math.abs(h.raw - raw) > ROOM) lines.push(`the step ${h.tick}: a hit of class ${h.cls}, ${h.raw}; the card: ${CLASS}, ${raw}`);
      if (row === undefined || row.state !== 'strike') lines.push(`the step ${h.tick}: the hit names the body ${h.from}, ${l === undefined ? 'no Looter' : `a Looter in its ${row?.state ?? 'no step'}`}`);
      if (seen.hurts.filter((o) => o.from === h.from).length > ONCE && seen.hurts.find((o) => o.from === h.from) === h) lines.push(`the Looter ${h.from} hit the knight ${seen.hurts.filter((o) => o.from === h.from).length} times`);
      return lines;
    }), 'a hit of the Kick that is not the card\'s');
  });
});

describe('the six rides together', () => {
  const all = RIDES.map((r) => r.seen);
  const sum = (of: (seen: Seen) => number): number => all.reduce((n, seen) => n + of(seen), NONE);

  it('met what the clauses ask of: a Looter, one that left with no kill told, one the knight killed', () => {
    console.log(`the six rides: Looters ${sum((s) => s.looters.length)}, away with no kill ${sum((s) => s.looters.filter((l) => l.left === 'away').length)}, killed ${sum((s) => s.looters.filter((l) => l.left === 'killed').length)}; not asked: bursts ${sum((s) => s.looters.reduce((n, l) => n + burstsOf(l).length, NONE))}, second bursts of one Looter ${sum((s) => s.looters.reduce((n, l) => n + Math.max(NONE, burstsOf(l).length - ONCE), NONE))}, tells of the Kick ${sum((s) => s.looters.reduce((n, l) => n + runsOf(l, 'tell').length, NONE))}, hits of the Kick ${sum((s) => s.hurts.length)}, steps held ${sum((s) => s.looters.reduce((n, l) => n + l.rows.filter((r) => r.held).length, NONE))}`);
    expect(sum((s) => s.looters.length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.looters.filter((l) => l.left === 'away').length)).toBeGreaterThan(NONE);
    expect(sum((s) => s.looters.filter((l) => l.left === 'killed').length)).toBeGreaterThan(NONE);
  });
});
