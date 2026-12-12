// THE FUSIONS WHOSE AIM NAMES NO FACING, AT A LET-GO, ON THE REAL LOOP (row O1940 of work/OWED.md; named NOT
// HELD in evolved-lift-ride.test.ts: "the three fusions whose aim names no facing (Frostfire Maelstrom
// l.1116, The Wild Hunt l.1123, Comet Flail l.1138)"). THE WORDS:
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 2: "The blade and the forward weapons turn
//     with a roll for its ticks and are back on the kept way on the let-go tick";
//   game-plan/GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while standing
//     still. Forward weapons use it";
//   game-plan/BALANCE-weapons.md l.1116, Frostfire Maelstrom: "Aim: Around the knight"; l.1138, Comet Flail:
//     "Aim: Around the knight, then densest group"; l.1123, The Wild Hunt: "Aim: Strongest within 7.0 L, then
//     nearest within 7.0 L".
// WHAT IS HELD: the two whose aim is "Around the knight". The plan names no facing for them, so a thumb's
// roll at the let-go has nothing of theirs to turn, and neither has a turn that is kept: the pattern of the
// Maw of the Pit in evolved-lift-ride.test.ts, asked here both ways. The Maelstrom's tell and its two rings
// lie round him; the Comet's ball goes round him "one circle a second" (l.1137) from the place it had when
// the form was made. THE FAULT A PLAYER MEETS, were it otherwise: the comet jumps on its chain, or a ring
// starts off his place, on the step he lifts his thumb.
// THE STAGE is evolved-lift-ride.test.ts's, laid by the test's hand and made by the rule: behind the real
// weapons' `init` the hand lays the fusion's parents at the data's rank cap and no more, and the real
// `readyRecipes` and `applyRecipe` make the form at the run's first tick. The field is the bed's own, with
// its foes: what lies round him is asked from his place alone.
// THE RIDES: each LIFT rides a way, rolls a quarter turn or a half turn, and lets go; beside it its TWIN,
// who rode the same steps straight and let go on the same step. The rolls: one step and the whole look back,
// which are not kept, and the look back and one step more, which is kept (rule 2's other half).
// A SHAPE ROUND HIM: every shape of the form but the blast of the Comet's fireball, which lies "at the
// densest group" (l.1137), a foe's place and no way of his. Read from the state alone: the Comet's ball is
// the form's shape born on the tick the form was made (the slot's `since`) that lives to every step; a blast
// is born later. The blasts are counted and said, not held.
// HOW IT LIES, read from the state alone at every asking: each place of the shape (x and y, and the two ends
// of a capsule) less his place on that step; every other field as written. Two shapes lie alike where the
// fields are written alike and the places less his lie no further apart than the rounding of the places
// they were written from.
// One clause a test:
//   rule 2: at every step from the first of the roll, through the let-go and the standstill, where the roll
//     is not kept, the form's shapes round him are the twin's of the same step and place among them, and
//     lie as the twin's;
//   "Aim: Around the knight", the other half: where the roll is kept, the same: no way he rides turns the
//     form;
//   THE CONTROL OF THE READING: read the same way on the same rides, a fusion the plan lays on the facing
//     (the Cathedral of Dawn, l.1130, "Aim: Fixed pattern, star, turned with the facing"; held in
//     evolved-lift-ride.test.ts) lies another way than its twin on the last step of every kept lift: so the
//     two clauses above are held by forms that read no way, and not by a reading that sees no turn; and the
//     Comet's ball does not lie where it lay a look back before: so its clause is of a thing that moves;
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the data's own start and a view of 1 BY NAME.
// NO TEST OF THE LET-GO STANDS FOR THE WILD HUNT, and none is laid: READ in src/sim/weapons/the_wild_hunt.ts,
// its shapes are an arrow that flies to a foe and a mark that lies on a foe, and nothing round the knight;
// it reads his way in one case alone, a foe that stands on the knight himself ("the arrow leaves on the
// facing"), which the weapons' own tests/sim/weapons/the_wild_hunt_facing.test.ts holds on its fixture. On
// the bed a lift and its twin stand in two places after the roll, so their foes, and with them every arrow,
// part by the ride's luck and by no rule.
// NOT HELD HERE: the blast of the Comet's fireball; a form made in the middle of a ride at a chest; the
// base forms of the two fusions' parents (forward-lift-ride.test.ts and its siblings); a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// rank is the data's cap, the seed is the bed's first, the forms are named by their data ids, and every
// count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, fusions, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, buildModules, ticksOf } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, Slot, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Starter = RunStart['loadout']['starter'];
type Shape = State['shapes'][number];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/**
 * A form of this file. `into`: the fusion's data id; `starter`: its first parent, the weapon the run starts
 * with; `beside`: its other parents, laid by the hand; `aimed`: whether a shape of the form lies at a foe's
 * place and is no shape round him (the head of this file), told the tick the form was made on.
 */
interface Subject { said: string; into: string; starter: Starter; beside: readonly string[]; aimed: (s: Shape, since: number) => boolean }
/** A fusion, by its data id: the run starts with its first parent, and the hand lays the others. */
function fused(fusion: string, aimed: Subject['aimed'] = () => false): Subject {
  const [first, ...rest] = fusions[fusion]!.parents;
  return { said: `${fusion}, a fusion of ${fusions[fusion]!.parents.join(' and ')}`, into: fusion, starter: first as Starter, beside: rest, aimed };
}
/** The Frostfire Maelstrom (l.1116): every shape of it lies round him. */
const MAELSTROM = fused('frostfire_maelstrom');
/** The Comet Flail (l.1138): its ball was born on the tick the form was made; a shape born later is a blast. */
const COMET = fused('comet_flail', (s, since) => s.from !== since);
/** The two fusions whose aim is "Around the knight". */
const AROUND: readonly Subject[] = [MAELSTROM, COMET];
/** THE CONTROL OF THE READING: a fusion the plan lays on the facing (l.1130). */
const CATHEDRAL = fused('cathedral_of_dawn');
/** The weapons of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The fusions, in the catalogue's order. */
const FUSIONS = catalogue['Armoury and build IDs (Fusion ID)']!.order;
/** The rank at which a weapon may be made more (GAME-PLAN-systems.md l.138). */
const RANK_CAP = settingNumber('rank_cap');
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride of this file: the time of the first caption, in which the Maelstrom sends its rings and the Comet goes round him after his let-go. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s'));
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
/** The roll that is kept: the look back and one step more. */
const KEPT_ROLL = STOP + ONCE;
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** The fields of a shape that are places across, and those that are places down. */
const ACROSS: readonly string[] = ['x', 'x0', 'x1'];
const DOWN: readonly string[] = ['y', 'y0', 'y1'];

/**
 * THE STAGE (the head of this file): the real modules, and behind the real weapons' `init` the fusion's
 * parents laid at the cap by the hand and the recipe made by the rule's own doors. Nothing else is changed.
 */
function made(subject: Subject): Modules {
  const real = buildModules();
  const w = real.weapons;
  return {
    ...real,
    weapons: {
      ...w,
      init(state, ctx) {
        w.init(state, ctx);
        const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
        state.build.weapons.find((s) => s.item === subject.starter)!.rank = RANK_CAP;
        for (const item of subject.beside) state.build.weapons.push(slot(item, RANK_CAP));
        const recipe = w.readyRecipes(state, ctx).find((r) => r.into === subject.into && r.kind === 'fuse');
        if (recipe === undefined) throw new Error(`the stage of ${subject.said}: the rule says the recipe ${subject.into} is not ready`);
        w.applyRecipe(state, ctx, recipe);
      },
    },
  };
}

/**
 * A shape round him as a step saw it. `what`: its form, phase, kind and word and every field that is no
 * place, as written; `lay`: its places less his, across then down in the order of its fields; `reach`: the
 * size of the places they were written from.
 */
interface Lain { id: number; from: number; what: string; lay: number[]; reach: number }
/** What a ride of this file met. `round`: the shapes round him at each asking, by the world's tick, in the order of their ids; `blasts`: the ids of the shapes left out as aimed at a foe. */
interface Met { name: string; letGoAt: number; ticks: number[]; round: Map<number, Lain[]>; blasts: Set<number>; faults: number; firstFault: string; ridden: number; build: string[] }

/** How a shape lies round a knight at `him`. */
function lainOf(s: Shape, him: { x: number; y: number }): Lain {
  const lay: number[] = [];
  const rest: Record<string, unknown> = {};
  let reach = NONE;
  for (const [key, value] of Object.entries(s.shape)) {
    if (ACROSS.includes(key) || DOWN.includes(key)) {
      const his = ACROSS.includes(key) ? him.x : him.y;
      lay.push((value as number) - his);
      reach += Math.abs(value as number) + Math.abs(his);
    } else rest[key] = value;
  }
  return { id: s.id, from: s.from, what: `${s.form} ${s.phase} ${s.what ?? ''} ${JSON.stringify(rest)}`, lay, reach };
}

/** One ride on the stage of `subject`: `way` for RIDE steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, subject: Subject, way: Steer, turn: Steer | null, roll: number): Met {
  const round = new Map<number, Lain[]>();
  const ticks: number[] = [];
  const blasts = new Set<number>();
  let build: string[] = [];
  const rider = new LiftRider(way, RIDE, turn, roll, (state: State) => {
    build = state.build.weapons.map((s) => `${s.item} ${s.form} ${s.rank}`);
    const slot = state.build.weapons.find((s) => s.item === subject.into);
    const here: Lain[] = [];
    for (const s of state.shapes) {
      if (slot === undefined || s.weapon !== subject.into) continue;
      if (subject.aimed(s, slot.since)) blasts.add(s.id);
      else here.push(lainOf(s, state.rider.pos));
    }
    ticks.push(state.clock.tick);
    round.set(state.clock.tick, here.sort((a, b) => a.id - b.id));
  });
  const name = `${view}, ${subject.said}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y} for ${roll}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: subject.starter } }, capSteps: STEPS, modules: made(subject) });
  return { name, letGoAt: rider.letGoAt, ticks, round, blasts, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps, build };
}

/** How far two shapes lie apart round their knights, over the most that rounding can part them: NONE where they are written alike; no more than ONCE where they lie alike. */
function apart(a: Lain, b: Lain): number {
  const gap = a.lay.reduce((sum, v, i) => sum + Math.abs(v - (b.lay[i] ?? NaN)), NONE);
  return gap === NONE ? NONE : gap / (Number.EPSILON * (a.reach + b.reach));
}
/** Whether the shapes round two knights on a step are the same in number and writing and lie alike; else what parts them. */
function parted(mine: readonly Lain[], his: readonly Lain[]): string {
  if (mine.length !== his.length) return `${mine.length} shapes beside ${his.length}`;
  for (let i = NONE; i < mine.length; i += ONCE) {
    const a = mine[i]!;
    const b = his[i]!;
    if (a.what !== b.what || a.from !== b.from) return `the shape ${i}: ${a.from} ${a.what} beside ${b.from} ${b.what}`;
    if (apart(a, b) > ONCE) return `the shape ${i}, ${a.what}: it lies ${a.lay.join(',')} beside ${b.lay.join(',')}`;
  }
  return '';
}

/** A lift and its twin: the knight who rolled, and the knight who rode the same steps straight. */
interface Pair { name: string; subject: Subject; lift: Met; twin: Met }

/** Every lift of a form at a view whose roll is `roll` steps, each beside its twin. */
function pairsOf(view: string, st: RunStart, subject: Subject, roll: number): Pair[] {
  const pairs: Pair[] = [];
  for (const way of WAYS) {
    const twin = rideOf(view, st, subject, way, null, roll);
    for (const [, turn] of TURNS) {
      const lift = rideOf(view, st, subject, way, turn(way), roll);
      pairs.push({ name: lift.name, subject, lift, twin });
    }
  }
  return pairs;
}

/** The rides: the lifts that are not kept, those that are, and the kept lifts of the control. */
interface Rides { notKept: Pair[]; kept: Pair[]; control: Pair[] }
/** The rides, ridden once at the first asking. */
let ridden: Rides | null = null;
function rides(): Rides {
  ridden ??= {
    notKept: AROUND.flatMap((subject) => VIEWS.flatMap(([view, st]) => ROLLS.flatMap((roll) => pairsOf(view, st, subject, roll)))),
    kept: AROUND.flatMap((subject) => VIEWS.flatMap(([view, st]) => pairsOf(view, st, subject, KEPT_ROLL))),
    control: VIEWS.flatMap(([view, st]) => pairsOf(view, st, CATHEDRAL, KEPT_ROLL)),
  };
  return ridden;
}

/** The ticks of a ride's askings from the first step of its roll on. */
function fromRoll(m: Met): number[] {
  return m.ticks.filter((t) => t > RIDE);
}
/** The first step of a pair on which the shapes round the lift are not the twin's, and what parts them; '' where there is none. */
function firstParted(p: Pair): string {
  for (const t of fromRoll(p.lift)) {
    const why = parted(p.lift.round.get(t) ?? [], p.twin.round.get(t) ?? []);
    if (why !== '') return `after the tick ${t}: ${why}`;
  }
  return '';
}

describe('addendum 046, rule 2, on the real loop: the fusions whose aim is around the knight lie round him as round the twin, through a roll, a let-go and a turn that is kept', () => {
  it('the stage and the rides are whole: the rule made each form and the ride carries it alone; every lift let go on its twin\'s step; the Maelstrom laid its tell and both its rings round him after the let-go, and the Comet\'s ball was round him on every step from the roll on', () => {
    const { notKept: NOT_KEPT, kept: KEPT, control: CONTROL } = rides();
    expect(NOT_KEPT.length).toBe(AROUND.length * VIEWS.length * ROLLS.length * WAYS.length * TURNS.length);
    expect(KEPT.length).toBe(AROUND.length * VIEWS.length * WAYS.length * TURNS.length);
    expect(CONTROL.length).toBe(VIEWS.length * WAYS.length * TURNS.length);
    for (const subject of [...AROUND, CATHEDRAL]) {
      expect(STARTERS, subject.said).toContain(subject.starter);
      expect(FUSIONS, subject.said).toContain(subject.into);
    }
    let blasts = NONE;
    for (const { name, subject, lift, twin } of [...NOT_KEPT, ...KEPT, ...CONTROL]) {
      for (const m of [lift, twin]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.ticks.length, m.name).toBe(STEPS);
        // The made form, as a recipe of the rule writes it: a fusion takes its own id, and nothing of its parents is left.
        expect(m.build, m.name).toEqual([`${subject.into} fusion ${RANK_CAP}`]);
        const after = fromRoll(m).filter((t) => t > m.letGoAt).map((t) => m.round.get(t)!);
        expect(after.length, m.name).toBeGreaterThan(STOP);
        if (subject === MAELSTROM) {
          // Nothing of it is aimed at a foe; its tell, its ice ring and its fire ring were each seen after his let-go.
          expect(m.blasts.size, m.name).toBe(NONE);
          const seen = new Set(after.flatMap((list) => list.map((s) => s.what.split('{')[NONE]!.trim())));
          expect(seen.size, `${m.name}: ${[...seen].join('; ')}`).toBeGreaterThan(TWO);
        }
        if (subject === COMET) {
          // One ball, born when the form was made, round him on every step from the first of the roll.
          expect(fromRoll(m).map((t) => m.round.get(t)!.length), m.name).toEqual(fromRoll(m).map(() => ONCE));
          blasts += m.blasts.size;
        }
        if (subject === CATHEDRAL) expect(after.filter((list) => list.length === NONE).length, m.name).toBe(NONE);
      }
      expect(lift.letGoAt, name).not.toBe(NO_TICK);
      expect(lift.letGoAt, name).toBe(twin.letGoAt);
      expect(lift.ticks, name).toEqual(twin.ticks);
    }
    const all = [...NOT_KEPT, ...KEPT].flatMap((p) => [p.lift, p.twin]);
    const most = (subject: Subject) => Math.max(...[...NOT_KEPT, ...KEPT].filter((p) => p.subject === subject).flatMap((p) => p.lift.ticks.map((t) => p.lift.round.get(t)!.length)));
    console.log(`  the fusions round the knight at a let-go: ${NOT_KEPT.length} lifts that are not kept (rolls of ${ROLLS.join(' and ')} steps) and ${KEPT.length} that are (${KEPT_ROLL} steps), of ${AROUND.map((s) => s.into).join(' and ')}, at ${VIEWS.length} views, each beside its twin; he rides ${RIDE} steps, the ride is ${STEPS}; the most shapes round him on a step: ${AROUND.map((s) => `${s.into} ${most(s)}`).join(', ')}; ${blasts} blasts of the Comet's fireball on ${new Set(all).size} rides, left out and not held; the control: ${CONTROL.length} kept lifts of ${CATHEDRAL.into}`);
  });

  it('rule 2: at every step from the first of the roll, through the let-go and the standstill, where the roll is not kept, the form\'s shapes round him are the twin\'s of the same step and lie as the twin\'s', () => {
    const { notKept: NOT_KEPT } = rides();
    let steps = NONE;
    for (const p of NOT_KEPT) {
      expect([p.name, firstParted(p)]).toEqual([p.name, '']);
      steps += fromRoll(p.lift).length;
    }
    console.log(`  a roll turns nothing of them: ${steps} steps of ${NOT_KEPT.length} lifts read, none parted from its twin's`);
  });

  it('"Aim: Around the knight", the other half: where the roll is kept, at every step from its first, the form\'s shapes round him are the twin\'s still: no way he rides turns the form', () => {
    const { kept: KEPT } = rides();
    let steps = NONE;
    for (const p of KEPT) {
      expect([p.name, firstParted(p)]).toEqual([p.name, '']);
      steps += fromRoll(p.lift).length;
    }
    console.log(`  a kept turn turns nothing of them: ${steps} steps of ${KEPT.length} lifts read, none parted from its twin's`);
  });

  it('THE CONTROL OF THE READING: read the same way, the Cathedral of Dawn lies another way than its twin on the last step of every kept lift; and the Comet\'s ball does not lie where it lay a look back before', () => {
    const { notKept: NOT_KEPT, kept: KEPT, control: CONTROL } = rides();
    for (const p of CONTROL) {
      const last = p.lift.ticks[p.lift.ticks.length - ONCE]!;
      expect([p.name, parted(p.lift.round.get(last)!, p.twin.round.get(last)!) !== ''], p.name).toEqual([p.name, true]);
    }
    let moved = NONE;
    for (const { name, lift } of [...NOT_KEPT, ...KEPT].filter((p) => p.subject === COMET)) {
      const after = fromRoll(lift);
      for (let i = STOP; i < after.length; i += ONCE) {
        const now = lift.round.get(after[i]!)![NONE]!;
        const then = lift.round.get(after[i - STOP]!)![NONE]!;
        expect(apart(now, then), `${name}, after the tick ${after[i]}`).toBeGreaterThan(ONCE);
        moved += ONCE;
      }
    }
    console.log(`  the reading sees a turn: the Cathedral's star parts from its twin's in all ${CONTROL.length} kept lifts; the Comet's ball lay elsewhere than a look back before on all ${moved} steps read`);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { notKept: NOT_KEPT, kept: KEPT, control: CONTROL } = rides();
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT, ...CONTROL]) {
      for (const m of [lift, twin]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
