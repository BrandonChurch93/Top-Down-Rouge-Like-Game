// THE UNBROKEN CHARGE'S TELL BORN BEFORE THE ROLL, ON THE REAL LOOP (row O1940 of work/OWED.md;
// lance-roll-ride.test.ts asks the same of the Knight's Lance and its evolved form and names the Unbroken
// Charge NOT HELD, not ridden there; the lead's word ct121 of Dec 12, 2026, 12:41 PM MT: "write a clause
// for it and ride it before it is called a fault"). THE WORDS:
//   kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-the-firing.md, rule 5: "A tell is
//     the firing. For rule 2 of addendum 046 a weapon fires on the tick its tell is born. What that firing
//     brings, the cut and every shape of it, falls where the tell lay and goes the way he had on the tell's
//     tick, though it is born inside a roll or after the let-go";
//   rule 7: "a tell born on a tick of the roll, or with no tell a first shape born on one, takes the roll's
//     way; a tell born before the roll keeps the ride's way; nothing is turned after its firing";
//   game-plan/BALANCE-weapons.md l.1099, the Unbroken Charge: "Keeps from the Lance: jab and couched thrust
//     on the facing"; l.1101: "Aim: Facing for the lance; around the knight for the wave";
//   the lead's word (ct121): rules 5 and 7 rule the WAY; the plan's "the lane is fixed to the knight while it
//     is live" (l.125) is read as his PLACE alone.
// THE FAULT A PLAYER MEETS, were the rule not held: he lets go while the Charge winds up, his thumb rolls as
// it lifts, and the lane he was shown swings to the side for those steps and back; a foe beside him is
// struck by a thrust he aimed ahead, and the shield's wave answers a hit he never aimed.
// THE RIDES, as lance-roll-ride.test.ts rides them. THE SCOUT of a way rides it and never lets go, and says
// on which tick the tell of the first thrust after his fill is born and on which its cut. Each LIFT rides
// the scout's way, rolls a quarter turn or a half turn for one step or for the whole look back, with the
// roll's first step on each tick from the one after the tell's to the cut's own, and lets go: so the tell
// is born before the roll on the ride's way, and the roll falls in its wind-up or on its cut. It stands
// beside THE STRAIGHT TWIN, who rode the same steps, never rolled and let go on the same step. The fusion is
// made on the stage of the fusions (around-lift-ride.test.ts): the run starts with its first parent, behind
// the real weapons' `init` the hand lays its parents at the data's rank cap and no more, and the real
// `applyRecipe` makes the form.
// THE FIELD IS EMPTIED BY THE TEST'S HAND, and nothing else of the loop is: the real director's `spawn`
// answers nothing, so no body comes to the field, no thrust hits, and no wave is sent.
// THE WAY OF A SHAPE, read from the state alone: a lane's is its far end less its near end. Two ways are ONE
// WAY where they point one way, whatever their lengths, to the rounding of the places they were written
// from.
// One clause a test:
//   the stage and the rides are whole; THE RED CONTROL: on every tick of every roll his own way
//     (`rider.dir`) is another than the straight twin's, so the clauses below ask what a roll could turn;
//   rule 7, "a tell born before the roll keeps the ride's way": on every tick it is seen, the lift's tell
//     points the way the straight twin's tell of the same id points on that tick;
//   rule 5, "the cut ... falls where the tell lay": the same of the cut that tell shows;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the data's own start and a view of 1 BY NAME.
// NOT ASKED: the shape the Charge shows while it waits couched (its phase 'armed': no firing, and no rule
// of the let-go speaks of it); what a thrust hits and the shield's wave (the field is empty).
// NOT HELD HERE: a tell born inside the roll; a roll that is kept; a turn of a knight who rides on; the
// wave's place; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// rank is the data's cap, the seed is the bed's first, the fusion and its parents are named by the data,
// the ticks of the tell and the cut are the scout's own, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, fusions, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, Slot, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Starter = RunStart['loadout']['starter'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The fusion of this file, by its data id (BALANCE-weapons.md l.1097). */
const CHARGE = 'unbroken_charge';
/** Its parents, as the data names them: the run starts with the first, and the hand lays the others. */
const [FIRST, ...BESIDE] = fusions[CHARGE]!.parents;
const STARTER = FIRST as Starter;
/** The form of this file. */
const SAID = `${CHARGE}, a fusion of ${fusions[CHARGE]!.parents.join(' and ')}`;
/** The fusions, in the catalogue's order. */
const FUSIONS = catalogue['Armoury and build IDs (Fusion ID)']!.order;
/** The weapons of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The rank at which a weapon may be made more (GAME-PLAN-systems.md l.138). */
const RANK_CAP = settingNumber('rank_cap');
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His fill of a ride: twice his time to full ride and to a halt, and the look back, so every lift rode its way for more than the look back before its roll. */
const FILL = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP) + STOP;
/** The steps of a ride of this file: the time of the first caption, in which a thrust after his fill comes and ends. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s'));
/** The phase of a weapon's shape that shows where its cut will fall (src/sim/contract/types.ts, WeaponShape). */
const TELL = 'tell';
/** The phase of a shape that waits and cuts nothing (the same type): the Charge's couched lane, not asked here. */
const ARMED = 'armed';
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The two turns of a lift: a quarter turn (a thumb's roll) and a half turn (a stick that swings past its middle). */
const TURNS: readonly (readonly [string, (way: Steer) => Steer])[] = [
  ['a quarter turn', (way) => ({ type: 'steer', x: -way.y, y: way.x })],
  ['a half turn', (way) => ({ type: 'steer', x: -way.x, y: -way.y })],
];
/** The rolls that are not kept: the least, one step, and the most, the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];

/**
 * THE STAGE (the head of this file): the real modules, the field emptied (the real director's `spawn`
 * answers nothing), and behind the real weapons' `init` the fusion's parents laid at the cap by the hand
 * and the recipe made by the rule's own doors. Nothing else of the loop is changed.
 */
function stage(): Modules {
  const real = buildModules();
  const w = real.weapons;
  return {
    ...real,
    director: { ...real.director, spawn() {} },
    weapons: {
      ...w,
      init(state, ctx) {
        w.init(state, ctx);
        const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
        state.build.weapons.find((s) => s.item === STARTER)!.rank = RANK_CAP;
        for (const item of BESIDE) state.build.weapons.push(slot(item, RANK_CAP));
        const recipe = w.readyRecipes(state, ctx).find((r) => r.into === CHARGE && r.kind === 'fuse');
        if (recipe === undefined) throw new Error(`the stage of ${SAID}: the rule says the recipe ${CHARGE} is not ready`);
        w.applyRecipe(state, ctx, recipe);
      },
    },
  };
}

/** A way of a shape on a tick: its two parts, and the size of the places it was written from. */
interface Way { x: number; y: number; reach: number }
/** A shape of the Charge as the ride saw it: its id, the tick it was born on, its phase and kind as first seen, and its way after each tick it was seen (the head of this file). */
interface Seen { id: number; from: number; phase: string; kind: string; ways: Map<number, Way> }
/** What a ride of this file met. `dirs`: his way after each tick of the world, as written; `bodies`: the most bodies on the field on any step. */
interface Met { name: string; letGoAt: number; shapes: Seen[]; dirs: Map<number, string>; bodies: number; faults: number; firstFault: string; ridden: number; build: string[]; relics: string[] }

/** One ride on the stage: `way` for `ride` steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, way: Steer, ride: number, turn: Steer | null, roll: number): Met {
  const byId = new Map<number, Seen>();
  const dirs = new Map<number, string>();
  let build: string[] = [];
  let held: string[] = [];
  let bodies = NONE;
  const rider = new LiftRider(way, ride, turn, roll, (state: State) => {
    dirs.set(state.clock.tick, `${state.rider.dir.x},${state.rider.dir.y}`);
    build = state.build.weapons.map((s) => `${s.item} ${s.form} ${s.rank}`);
    held = state.build.relics.map((s) => `${s.item} ${s.rank}`);
    bodies = Math.max(bodies, state.enemies.length);
    for (const s of state.shapes) {
      if (s.weapon !== CHARGE) continue;
      const sh = s.shape;
      // A lane: its far end less its near end.
      if (sh.kind !== 'capsule') continue;
      const w: Way = { x: sh.x1 - sh.x0, y: sh.y1 - sh.y0, reach: Math.abs(sh.x0) + Math.abs(sh.y0) + Math.abs(sh.x1) + Math.abs(sh.y1) };
      if (!byId.has(s.id)) byId.set(s.id, { id: s.id, from: s.from, phase: s.phase, kind: sh.kind, ways: new Map() });
      byId.get(s.id)!.ways.set(state.clock.tick, w);
    }
  });
  const name = `${view}, ${SAID}, the way ${way.x},${way.y} for ${ride}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y}`} for ${roll}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: STARTER } }, capSteps: STEPS, modules: stage() });
  return { name, letGoAt: rider.letGoAt, shapes: [...byId.values()].sort((a, b) => a.id - b.id), dirs, bodies, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps, build, relics: held };
}

/**
 * How far two ways lie from pointing ONE WAY (the head of this file), over the most that rounding can part
 * them: no more than ONCE where they point one way; Infinity where they point apart by a quarter turn or more.
 */
function askew(a: Way, b: Way): number {
  const dot = a.x * b.x + a.y * b.y;
  if (dot <= NONE) return Infinity;
  const cross = Math.abs(a.x * b.y - a.y * b.x);
  return cross === NONE ? NONE : cross / (Number.EPSILON * (a.reach * (Math.abs(b.x) + Math.abs(b.y)) + b.reach * (Math.abs(a.x) + Math.abs(a.y))));
}

/** A thrust of a ride: its tell and the cut the tell shows (the Charge's next lane that does not wait). */
interface Thrust { tell: Seen; cut: Seen }
/** The thrusts of a ride whose tell and cut were both seen, in their order. */
function thrustsOf(m: Met): Thrust[] {
  const thrusts: Thrust[] = [];
  const tells = m.shapes.filter((s) => s.phase === TELL && s.kind === 'capsule');
  tells.forEach((tell, i) => {
    const next = tells[i + ONCE]?.id ?? Infinity;
    const cut = m.shapes.find((s) => s.id > tell.id && s.id < next && s.phase !== TELL && s.phase !== ARMED && s.kind === 'capsule');
    if (cut === undefined) return;
    thrusts.push({ tell, cut });
  });
  return thrusts;
}
/** The thrust of a ride whose tell has an id. */
function thrustOf(m: Met, id: number): Thrust | undefined {
  return thrustsOf(m).find((t) => t.tell.id === id);
}

/** A lift whose roll begins on the tick `first`, after the tell of the scout's thrust was born, beside its straight twin. */
interface Pair { name: string; tellId: number; tellAt: number; cutAt: number; first: number; roll: number; lift: Met; straight: Met }

/** Every lift at a view: for each way, turn and roll, the roll's first step on each tick from the one after the tell's to the cut's. */
function pairsOf(view: string, st: RunStart): { pairs: Pair[]; scouts: Met[] } {
  const pairs: Pair[] = [];
  const scouts: Met[] = [];
  for (const way of WAYS) {
    // The scout never lets go: he rides the way to the ride's end.
    const scout = rideOf(view, st, way, STEPS, null, NONE);
    scouts.push(scout);
    // The thrust: the first after his fill.
    const thrust = thrustsOf(scout).find((t) => t.tell.from > FILL);
    if (thrust === undefined) continue;
    const straights = new Map<number, Met>();
    for (const [, turnOf] of TURNS) {
      const turn = turnOf(way);
      for (const roll of ROLLS) {
        for (let first = thrust.tell.from + ONCE; first <= thrust.cut.from; first += ONCE) {
          // The roll's steps are the world's ticks ride + 1 to ride + roll.
          const ride = first - ONCE;
          if (!straights.has(ride + roll)) straights.set(ride + roll, rideOf(view, st, way, ride + roll, null, NONE));
          const lift = rideOf(view, st, way, ride, turn, roll);
          pairs.push({ name: `${lift.name}, the tell of tick ${thrust.tell.from} and its cut of tick ${thrust.cut.from}`, tellId: thrust.tell.id, tellAt: thrust.tell.from, cutAt: thrust.cut.from, first, roll, lift, straight: straights.get(ride + roll)! });
        }
      }
    }
  }
  return { pairs, scouts };
}

/** The rides of this file, ridden once at the first asking. */
let ridden: { pairs: Pair[]; scouts: Met[] } | null = null;
function rides(): { pairs: Pair[]; scouts: Met[] } {
  if (ridden === null) {
    const each = VIEWS.map(([view, st]) => pairsOf(view, st));
    ridden = { pairs: each.flatMap((e) => e.pairs), scouts: each.flatMap((e) => e.scouts) };
  }
  return ridden;
}

/** What a clause met of one shape of the lifts beside the twins': the ticks it was read on, the ticks it pointed another way, and the first such, said. */
interface Tally { read: number; turned: number; lifts: Set<Met>; first: string }
function tally(): Tally {
  return { read: NONE, turned: NONE, lifts: new Set(), first: '' };
}
/** Reads a shape of a lift beside the twin's on every tick both were seen. */
function beside(t: Tally, said: string, lift: Met, mine: Seen, his: Seen): void {
  for (const [tick, way] of mine.ways) {
    const other = his.ways.get(tick);
    if (other === undefined) continue;
    t.read += ONCE;
    if (askew(way, other) <= ONCE) continue;
    t.turned += ONCE;
    t.lifts.add(lift);
    if (t.first === '') t.first = `${said}, after tick ${tick}: ${way.x},${way.y} beside the twin's ${other.x},${other.y}`;
  }
}

describe('addendum 051, rules 5 and 7, on the real loop with the field emptied: the Unbroken Charge\'s tell born before the roll keeps the ride\'s way, and its cut falls where it lay', () => {
  it('the stage and the rides are whole: the form is a fusion of the data and its first parent a starter of the Armoury, the rule made it, no body stood on the field, every scout thrust after his fill, every lift bore the scout\'s tell before its roll and the cut on the scout\'s tick, beside a twin who let go on its step; THE RED CONTROL: on every tick of every roll his own way is another than the twin\'s', () => {
    const { pairs: PAIRS, scouts: SCOUTS } = rides();
    expect(FUSIONS).toContain(CHARGE);
    expect(STARTERS).toContain(STARTER);
    expect(SCOUTS.length).toBe(VIEWS.length * WAYS.length);
    for (const scout of SCOUTS) expect(scout.letGoAt, scout.name).toBe(NO_TICK);
    // Every scout gave a thrust: so every way has its lifts.
    const steps = [...new Set(PAIRS.map((p) => p.cutAt - p.tellAt))];
    expect(steps.length).toBe(ONCE);
    expect(PAIRS.length).toBe(VIEWS.length * WAYS.length * TURNS.length * ROLLS.length * steps[NONE]!);
    let rollTicks = NONE;
    for (const { name, tellId, tellAt, cutAt, first, roll, lift, straight } of PAIRS) {
      for (const m of [lift, straight]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.bodies, m.name).toBe(NONE);
        // The made form, as a recipe of the rule writes it: a fusion takes its own id, and nothing of its parents is left.
        expect(m.build, m.name).toEqual([`${CHARGE} fusion ${RANK_CAP}`]);
        expect(m.relics, m.name).toEqual([]);
        // The scout's thrust, in this ride: the tell of that id born on his tick, and its cut on his.
        const thrust = thrustOf(m, tellId);
        expect([thrust?.tell.from, thrust?.cut.from], m.name).toEqual([tellAt, cutAt]);
      }
      expect(first - ONCE, name).toBeGreaterThanOrEqual(FILL);
      expect(lift.letGoAt, name).toBe(first - ONCE + roll);
      expect(straight.letGoAt, name).toBe(lift.letGoAt);
      // The tell is born before the roll, and the roll begins no later than the cut's tick.
      expect(tellAt, name).toBeLessThan(first);
      expect(first, name).toBeLessThanOrEqual(cutAt);
      // THE RED CONTROL: his way on each tick of the roll.
      for (let tick = first; tick < first + roll; tick += ONCE) {
        expect(lift.dirs.get(tick), `${name}, his way after tick ${tick}`).not.toBe(straight.dirs.get(tick));
        rollTicks += ONCE;
      }
    }
    const all = new Set(PAIRS.flatMap((p) => [p.lift, p.straight]));
    console.log(`  the Unbroken Charge's tell before the roll: ${PAIRS.length} lifts (${VIEWS.length} views, ${WAYS.length} ways, ${TURNS.length} turns, rolls of ${ROLLS.join(' and ')} steps, the roll's first step on each of the ${steps.join(' and ')} ticks from the tell's to the cut's), each beside its straight twin: ${all.size} rides and ${SCOUTS.length} scouts; the tells' ticks: ${[...new Set(PAIRS.map((p) => p.tellAt))].join(', ')}; ${rollTicks} ticks of a roll, his way another than the twin's on each; the form made by the rule from ${fusions[CHARGE]!.parents.join(' and ')} at rank ${RANK_CAP}`);
  });

  it('rule 7, "a tell born before the roll keeps the ride\'s way": on every tick it is seen, the lift\'s tell points the way the straight twin\'s tell points on that tick', () => {
    const t = tally();
    for (const { name, tellId, lift, straight } of rides().pairs) beside(t, name, lift, thrustOf(lift, tellId)!.tell, thrustOf(straight, tellId)!.tell);
    console.log(`  the tell: read on ${t.read} ticks; it points another way than the twin's on ${t.turned} of them, in ${t.lifts.size} lifts${t.first === '' ? '' : `; the first: ${t.first}`}`);
    expect(t.read).toBeGreaterThanOrEqual(rides().pairs.length);
    expect([t.turned, t.first]).toEqual([NONE, '']);
  });

  it('rule 5, "the cut ... falls where the tell lay": on every tick it is seen, the cut that tell shows points the way the straight twin\'s cut points on that tick', () => {
    const t = tally();
    for (const { name, tellId, lift, straight } of rides().pairs) beside(t, name, lift, thrustOf(lift, tellId)!.cut, thrustOf(straight, tellId)!.cut);
    console.log(`  the cut: read on ${t.read} ticks; it points another way than the twin's on ${t.turned} of them, in ${t.lifts.size} lifts${t.first === '' ? '' : `; the first: ${t.first}`}`);
    expect(t.read).toBeGreaterThanOrEqual(rides().pairs.length);
    expect([t.turned, t.first]).toEqual([NONE, '']);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { pairs: PAIRS, scouts: SCOUTS } = rides();
    for (const scout of SCOUTS) expect([scout.faults, scout.firstFault], scout.name).toEqual([NONE, '']);
    for (const { name, lift, straight } of PAIRS) {
      for (const m of [lift, straight]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
