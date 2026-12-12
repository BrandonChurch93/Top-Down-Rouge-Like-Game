// THE OTHER FORWARD WEAPONS AT A LET-GO, ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md,
// rule 2: "The blade and the forward weapons turn with a roll for its ticks and are back on the kept way on
// the let-go tick"; game-plan/GAME-PLAN-systems.md l.92, "Facing is the last direction ridden; he keeps it
// while standing still. Forward weapons use it"; row O1940 of work/OWED.md). The rides of the let-go in this
// folder hold it for the run's first weapon (let-go-ride.test.ts) and for the Cinder Hatchets
// (roll-strike-ride.test.ts), and addendum 051 names UNKNOWN, in this builder's words, "a weapon other than
// the run's first". Here it is held for the plan's other starters whose aim is the facing
// (game-plan/BALANCE-weapons.md): the Knight's Lance (l.221, "Aim: Facing"), the Frost Horn (l.494, "Aim:
// Facing") and the Rune Stones (l.734, "Aim: Facing, then bounce"). Each is ridden as the run's starter on
// the bed's first level. Each LIFT rides a way, rolls a quarter turn or a half turn for no more than
// rider_stop_s, and lets go; beside it its TWIN, who rode the same steps straight and let go on the same
// step. One clause a test:
//   rule 2 and l.92: every shape of the weapon born after his let-go goes the way of the twin's shape of
//     the same tick and place among them;
//   THE RED CONTROL, rule 2's other half ("a turn of more than rider_stop_s steps is kept, as built"): where
//     the turn lasted one step more, every such shape goes another way than the twin's: so the clause above
//     is held by the rule, and not by a weapon that reads no way;
//   and the bed's guards on every such ride.
// THE WAY OF A SHAPE, read from the state alone: a sector's is its `dir` as written (the horn's cone); a
// capsule's is its end less its start (the lance's lane); a circle's is its place on the second step it was
// seen less its place on the first (a stone in flight). Two ways are one where they lie no further apart
// than the rounding of the places they were written from (as roll-strike-ride.test.ts reads a hatchet's).
// Not of the same id: the ids of a ride are shared among all that lays a shape.
// THE SECOND BLOCK, the same clauses for two starters whose aim is a fixed pattern laid on the facing: the
// Iron Snares (l.637, "Aim: Fixed pattern behind the knight"; the table's l.133, "a line straight behind
// the knight") and the Saint's Ray (l.871, "Aim: Fixed pattern, sweep"; the table's l.139, "The beam appears
// on the facing ... the start angle is fixed when it appears"). A snare's way is its place less his on the
// step it was first seen (he stands by then); a beam's is its box's half length as first seen. The Ray's
// second sweep comes after its cooldown, so its rides are of the whole first caption.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// HELD IN A FILE OF ITS OWN: the Flail's first place (the table's l.126: "the ball starts on the facing when
// the weapon is taken", which for a starter is the run's first tick, before any let-go: the Flail taken in
// the middle of a ride, about a let-go, flail-taken-lift-ride.test.ts).
// NOT HELD HERE: the evolved forms and the
// fusions; a second snare of a drop (the first rank drops one); a shape born inside the roll
// (roll-strike-ride.test.ts, for two weapons); a stone's way after its first bounce; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, the weapons are named by their data ids, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Starter = RunStart['loadout']['starter'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How a circle's way is read: a thing in flight by its second place seen less its first; a thing laid down by its place less his on the step it was first seen. */
type CircleWay = 'flight' | 'fromHim';
/** A weapon of this file: its data id, how its circles are read, and the steps of its rides (a bound, not a figure of the rule). */
interface Reader { weapon: Starter; circle: CircleWay; steps: number }
/** The starters of the Armoury, in the catalogue's order. */
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt, so he rode his way for more than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The time of the first caption, in his steps. */
const CAPTION = ticksOf(settingNumber('teach_ride_caption_s'));
/** The steps of a ride of this file: half the time of the first caption, in which his weapon strikes after his let-go. A bound, not a figure of the rule. */
const STEPS = CAPTION / TWO;
/** The plan's other starters whose aim is the facing, by their data ids (BALANCE-weapons.md l.221, l.494, l.734). */
const FORWARD: readonly Reader[] = [
  { weapon: 'knight_lance', circle: 'flight', steps: STEPS },
  { weapon: 'frost_horn', circle: 'flight', steps: STEPS },
  { weapon: 'rune_stones', circle: 'flight', steps: STEPS },
];
/** The starters whose fixed pattern is laid on the facing (l.637, l.871). The Ray sweeps again only after its cooldown: its rides are of the whole caption. */
const PATTERNS: readonly Reader[] = [
  { weapon: 'iron_snares', circle: 'fromHim', steps: STEPS },
  { weapon: 'saints_ray', circle: 'flight', steps: CAPTION },
];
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

/** A shape of the weapon as the ride saw it: what it is, and the way it goes. `reach`: the size of the places its way was written from. */
interface Sent { id: number; from: number; what: string; way: readonly [number, number] | null; reach: number }
/** What a ride of this file met. */
interface Met { name: string; letGoAt: number; sent: Sent[]; faults: number; firstFault: string; ridden: number }

/** One ride on the real modules with `weapon` as the starter: `way` for RIDE steps, `turn` for `roll` more (`way` on, where `turn` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, reader: Reader, way: Steer, turn: Steer | null, roll: number): Met {
  const { weapon } = reader;
  const byId = new Map<number, Sent>();
  /** Where a circle was on the first step it was seen. */
  const first = new Map<number, readonly [number, number]>();
  const rider = new LiftRider(way, RIDE, turn, roll, (state: State) => {
    for (const s of state.shapes) {
      if (s.weapon !== weapon) continue;
      const shape = s.shape;
      const what = `${s.form} ${s.phase} ${shape.kind}`;
      if (!byId.has(s.id)) {
        if (shape.kind === 'sector') byId.set(s.id, { id: s.id, from: s.from, what, way: [shape.dir, NONE], reach: NONE });
        else if (shape.kind === 'capsule') byId.set(s.id, { id: s.id, from: s.from, what, way: [shape.x1 - shape.x0, shape.y1 - shape.y0], reach: Math.abs(shape.x0) + Math.abs(shape.y0) + Math.abs(shape.x1) + Math.abs(shape.y1) });
        else if (shape.kind === 'box') byId.set(s.id, { id: s.id, from: s.from, what, way: [shape.hx, shape.hy], reach: TWO * (Math.abs(shape.x) + Math.abs(shape.y) + Math.abs(shape.hx) + Math.abs(shape.hy)) });
        else if (shape.kind === 'circle' && reader.circle === 'fromHim') {
          const him = state.rider.pos;
          byId.set(s.id, { id: s.id, from: s.from, what, way: [shape.x - him.x, shape.y - him.y], reach: Math.abs(shape.x) + Math.abs(shape.y) + Math.abs(him.x) + Math.abs(him.y) });
        } else if (shape.kind === 'circle') {
          byId.set(s.id, { id: s.id, from: s.from, what, way: null, reach: NONE });
          first.set(s.id, [shape.x, shape.y]);
        } else byId.set(s.id, { id: s.id, from: s.from, what, way: null, reach: NONE });
      } else if (shape.kind === 'circle' && byId.get(s.id)!.way === null && first.has(s.id)) {
        const [x, y] = first.get(s.id)!;
        const seen = byId.get(s.id)!;
        seen.way = [shape.x - x, shape.y - y];
        seen.reach = Math.abs(x) + Math.abs(y) + Math.abs(shape.x) + Math.abs(shape.y);
      }
    }
  });
  const name = `${view}, ${String(weapon)}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y} for ${roll}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...st, loadout: { ...st.loadout, starter: weapon } }, capSteps: reader.steps });
  return { name, letGoAt: rider.letGoAt, sent: [...byId.values()], faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A lift and its twin: the knight who rolled, and the knight who rode the same steps straight. */
interface Pair { name: string; reader: Reader; lift: Met; twin: Met }

/** Every lift of a weapon at a view whose roll is `roll` steps, each beside its twin. */
function pairsOf(view: string, st: RunStart, reader: Reader, roll: number): Pair[] {
  const pairs: Pair[] = [];
  for (const way of WAYS) {
    const twin = rideOf(view, st, reader, way, null, roll);
    for (const [, turned] of TURNS) {
      const lift = rideOf(view, st, reader, way, turned(way), roll);
      pairs.push({ name: lift.name, reader, lift, twin });
    }
  }
  return pairs;
}

/** The shapes of a ride born after its let-go. */
function bornAfter(m: Met): Sent[] {
  return m.sent.filter((s) => s.from > m.letGoAt);
}

/**
 * How far the ways of two shapes lie apart, over the most that rounding can part them: a way here is the
 * difference of two written places, so two knights who strike the same way from two places write ways that
 * differ by no more than the rounding of those places, Number.EPSILON of their size. NONE where the two
 * are written alike (a sector's `dir`, read from his way alone); no more than ONCE where the ways are one.
 */
function apart(a: Sent, b: Sent): number {
  const gap = Math.abs(a.way![NONE] - b.way![NONE]) + Math.abs(a.way![ONCE] - b.way![ONCE]);
  return gap === NONE ? NONE : gap / (Number.EPSILON * (a.reach + b.reach));
}

/** The rides of a block: the lifts that are not kept, and those of one step more. */
interface Rides { notKept: Pair[]; kept: Pair[] }
/** The rides of a block, ridden once at the first asking. */
const ridden = new Map<readonly Reader[], Rides>();
function ridesOf(readers: readonly Reader[]): Rides {
  if (!ridden.has(readers)) {
    ridden.set(readers, {
      notKept: readers.flatMap((reader) => VIEWS.flatMap(([view, st]) => ROLLS.flatMap((roll) => pairsOf(view, st, reader, roll)))),
      kept: readers.flatMap((reader) => VIEWS.flatMap(([view, st]) => pairsOf(view, st, reader, STOP + ONCE))),
    });
  }
  return ridden.get(readers)!;
}

/** The four clauses of a block, one a test. */
function clauses(readers: readonly Reader[], said: string): void {
  it('the rides are whole: each weapon is a starter of the Armoury and not the run\'s first, every lift let go on its twin\'s step, and the weapon struck after it with a way to read', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = ridesOf(readers);
    for (const { weapon } of readers) {
      expect(STARTERS).toContain(weapon);
      expect(weapon).not.toBe(start.loadout.starter);
    }
    expect(NOT_KEPT.length).toBe(readers.length * VIEWS.length * ROLLS.length * WAYS.length * TURNS.length);
    expect(KEPT.length).toBe(readers.length * VIEWS.length * WAYS.length * TURNS.length);
    for (const { name, reader, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      for (const m of [lift, twin]) expect(m.ridden, m.name).toBe(reader.steps);
      expect(lift.letGoAt, name).not.toBe(NO_TICK);
      expect(lift.letGoAt, name).toBe(twin.letGoAt);
      const mine = bornAfter(lift);
      const his = bornAfter(twin);
      expect(his.length, name).toBeGreaterThanOrEqual(ONCE);
      // The two struck as often, on the same ticks, with the same kinds of shape.
      expect(mine.map((s) => `${s.from} ${s.what}`), name).toEqual(his.map((s) => `${s.from} ${s.what}`));
      // Every such shape has a way to read.
      for (const s of [...mine, ...his]) expect([s.id, s.what, s.way === null], name).toEqual([s.id, s.what, false]);
    }
    const met = readers.map(({ weapon }) => {
      const of = NOT_KEPT.filter((p) => p.reader.weapon === weapon);
      const counts = of.map((p) => bornAfter(p.lift).length);
      const kinds = [...new Set(of.flatMap((p) => bornAfter(p.lift).map((s) => s.what)))];
      return `${String(weapon)} ${Math.min(...counts)} to ${Math.max(...counts)} (${kinds.join(', ')})`;
    });
    console.log(`  ${said} at a let-go: ${NOT_KEPT.length} lifts of ${ROLLS.join(' and ')} steps and ${KEPT.length} of ${STOP + ONCE} at ${VIEWS.length} views, each beside its twin; shapes born after a let-go: ${met.join('; ')}`);
  });

  it('rule 2 and the plan\'s l.92: every shape of the weapon born after his let-go goes the way of the twin\'s shape of the same tick and place among them', () => {
    let most = NONE;
    for (const { name, lift, twin } of ridesOf(readers).notKept) {
      const his = bornAfter(twin);
      bornAfter(lift).forEach((s, i) => {
        const gap = apart(s, his[i]!);
        most = Math.max(most, gap);
        expect(gap, `${name}, the shape ${s.id} of tick ${s.from}`).toBeLessThanOrEqual(ONCE);
      });
    }
    console.log(`  ${said}: the widest gap to the twin's way is ${most} of what rounding allows`);
  });

  it('THE RED CONTROL: a turn of one step more than rider_stop_s is kept, and every shape of the weapon born after his let-go goes another way than the twin\'s', () => {
    for (const { name, lift, twin } of ridesOf(readers).kept) {
      const his = bornAfter(twin);
      bornAfter(lift).forEach((s, i) => expect(apart(s, his[i]!), `${name}, the shape ${s.id} of tick ${s.from}`).toBeGreaterThan(ONCE));
    }
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    const { notKept: NOT_KEPT, kept: KEPT } = ridesOf(readers);
    for (const { name, lift, twin } of [...NOT_KEPT, ...KEPT]) {
      expect([name, lift.faults, lift.firstFault], name).toEqual([name, NONE, '']);
      expect([name, twin.faults, twin.firstFault], name).toEqual([name, NONE, '']);
    }
  });
}

describe('addendum 046, rule 2, on the real loop: the plan\'s other forward weapons are back on the kept way after a let-go', () => {
  clauses(FORWARD, 'the other forward weapons');
});

describe('addendum 046, rule 2, on the real loop: a fixed pattern laid on the facing is laid on the kept way after a let-go', () => {
  clauses(PATTERNS, 'the fixed patterns laid on the facing');
});
