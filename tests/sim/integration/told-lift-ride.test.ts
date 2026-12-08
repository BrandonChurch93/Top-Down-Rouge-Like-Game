// THE LET-GO UNDER A TOLD SIDE ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule
// 6: "Under the option of line 93 nothing changes: the told side is no part of rider.dir (rule 5 of addendum
// 036)"; row O1940 of work/OWED.md). On a computer the mouse tells the side the forward weapons take
// (game-plan/GAME-PLAN-systems.md l.93; GAME-PLAN-settings.md l.49, mouse_control_mode = face), so a player
// with a mouse rides every lift of his keys under a told side from the run's first second. The rider's own
// file holds it on a fixture whose one module is the rider (tests/sim/rider/let-go.test.ts, clause (f)); the
// three files of the let-go in this folder name rule 6 NOT HELD. Held here where every module is the real
// one, on the bed's first level, the side told by the input `face` as the page sends it, each told lift
// beside three knights: the TOLD TWIN, told the same, who never rolled; the PLAIN LIFT, who rolled the same
// and was told nothing; and the PLAIN TWIN, who neither rolled nor was told. One clause a test:
//   rule 6, "the told side is no part of rider.dir": at every step of the ride, through the roll, the
//     let-go and the standstill, his way and his velocity are the plain lift's to the bit;
//   rule 1 under the option: from his let-go on his way is the told twin's, who never rolled;
//   rule 5, "The side his picture shows goes back with the way", with the rider's ruling beside it (src/sim/
//     rider/index.ts, letGo: "a side told that stands rules after it, as now"): while the telling stands
//     his picture shows the told side at every step, through the roll and the let-go;
//   addendum 036, rule 5, as src/sim/contract/state.ts (wayForward) holds it, "While a side is told, the way
//     forward is that side, level": while the telling stands the way forward is the told side, level, at
//     every step, and every weapon's shape born then has the form and the aim of the told twin's shape of
//     the same id: under a telling a thumb's roll turns no blade;
//   the same rule, "when the told side is taken away, the way forward is rider.dir again, at once": from
//     the step the telling is taken away on, as he stands, the way forward is the plain twin's to the bit:
//     the way he rode, not the roll's and not the side told; and every strike of his weapon whose tell is
//     born after it has the form and the aim of the plain twin's shapes of the same ids;
//   the lead's reading of rule 2 (his mail of Dec 7, 2026, 6:01 AM MT, for addendum 051: "the tell is the
//     firing. A cut falls where its tell lay"), AS BUILT: a cut born after the telling is taken away, of a
//     tell born under it, falls where the told twin's falls: the told side;
//   THE RED CONTROL: while the telling stands, wherever the told side, level, is not the way he rides, his
//     weapon does not strike as the plain lift's does: so the clauses above are held by a telling that
//     turned his blade, and not by a word the rules never heard;
//   and the bed's guards on every such ride.
// THE TELLING: a side at the run's first asking, taken away at the ride's middle, long after he has let go
// and come to rest (the first test asks that). THE SIDES: both.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT ASKED: the side his picture shows once the telling is taken away (the rider's R102 (e), held by his
// tests/sim/rider/face-told.test.ts).
// NOT HELD HERE: a bearing told beside the side (src/sim/contract/types.ts, Rider.faceToldDir: the page
// sends none yet); a telling that begins or ends inside the roll (the rider's clause (o), on his fixture);
// a roll that is kept; a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf, wayForward } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, LiftRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Side = State['rider']['facing'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The two sides a telling can name, as the state writes them: names of the state, no number of the game. */
const RIGHT: Side = 1;
const LEFT: Side = -1;
const SIDES: readonly Side[] = [RIGHT, LEFT];
/** The look back of the rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before the turn: twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride of this file: half the time of the first caption. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The asking the telling is taken away at: the ride's middle. A count of the test. */
const AWAY = STEPS / TWO;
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
/** The phase of a weapon's shape that tells its cut (src/sim/contract/types.ts, WeaponShape.phase). */
const TELL = 'tell';
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;

/** What one step of a ride showed, read before the step that follows it. `told` is the side told then, NONE where none. */
interface Seen { tick: number; dir: string; vel: string; facing: number; fwd: string; told: number }
/** A weapon's shape as it was first seen. */
interface Born { id: number; from: number; weapon: string; form: string; tell: boolean; kind: string; aim: string }
/** What a ride of this file met. */
interface Met { name: string; letGoAt: number; awayAt: number; steps: Seen[]; shapes: Born[]; faults: number; firstFault: string; ridden: number }

/** The aim of a shape: every field of it that is no place, as written. */
function aimOf(shape: object): string {
  const { x: _x, y: _y, x0: _x0, y0: _y0, x1: _x1, y1: _y1, ...rest } = shape as Record<string, unknown>;
  return JSON.stringify(rest);
}

/**
 * A rider of the bed with a mouse beside him: at his first asking with no overlay open the side is told, at
 * the asking AWAY the telling is taken away, each by the input `face` laid before what he sends. Where
 * `side` is null nothing is told; `awayAt` is the world's tick of the asking AWAY for him too.
 */
class Told implements BedRider {
  private asked = NONE;
  awayAt: number = NO_TICK;

  constructor(private readonly under: BedRider, private readonly side: Side | null) {}

  inputs(state: State): InputBody[] {
    const sent = this.under.inputs(state);
    if (state.run.overlay !== null) return sent;
    this.asked += ONCE;
    if (this.asked === AWAY) this.awayAt = state.clock.tick;
    if (this.side === null) return sent;
    if (this.asked === ONCE) return [{ type: 'face', side: this.side }, ...sent];
    if (this.asked === AWAY) return [{ type: 'face' }, ...sent];
    return sent;
  }
}

/** One ride on the real modules: `way` for RIDE steps, `turn` for `roll` more, a let-go, and he stands; `side` told from the first asking to the asking AWAY. */
function rideOf(view: string, st: RunStart, way: Steer, turn: Steer | null, roll: number, side: Side | null): Met {
  const steps: Seen[] = [];
  const shapes: Born[] = [];
  let newest = NONE;
  const lift = new LiftRider(way, RIDE, turn, roll, (state) => {
    const r = state.rider;
    const fwd = wayForward(state);
    steps.push({ tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, facing: r.facing, fwd: `${fwd.x},${fwd.y}`, told: r.faceTold ?? NONE });
    for (const s of state.shapes) {
      if (s.id <= newest) continue;
      newest = s.id;
      shapes.push({ id: s.id, from: s.from, weapon: s.weapon, form: `${s.form} ${s.phase}`, tell: s.phase === TELL, kind: s.shape.kind, aim: aimOf(s.shape) });
    }
  });
  const rider = new Told(lift, side);
  const name = `${view}, the way ${way.x},${way.y}, ${turn === null ? 'no turn' : `a turn to ${turn.x},${turn.y} for ${roll}`}, ${side === null ? 'nothing told' : `the side ${side} told`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS });
  return { name, letGoAt: lift.letGoAt, awayAt: rider.awayAt, steps, shapes, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A told lift beside its three: the told twin who never rolled, the plain lift who was told nothing, and the plain twin. */
interface Four { name: string; way: Steer; side: Side; told: Met; toldTwin: Met; plain: Met; plainTwin: Met }

/** Every told lift of a view whose roll is `roll` steps, each beside its three. */
function foursOf(view: string, st: RunStart, roll: number): Four[] {
  const fours: Four[] = [];
  for (const way of WAYS) {
    const plainTwin = rideOf(view, st, way, null, roll, null);
    const toldTwins = SIDES.map((side) => rideOf(view, st, way, null, roll, side));
    for (const [, turned] of TURNS) {
      const plain = rideOf(view, st, way, turned(way), roll, null);
      SIDES.forEach((side, i) => {
        const told = rideOf(view, st, way, turned(way), roll, side);
        fours.push({ name: told.name, way, side, told, toldTwin: toldTwins[i]!, plain, plainTwin });
      });
    }
  }
  return fours;
}

/** The steps of a ride from its let-go on: the step after the one he was asked on, and all after. */
function after(m: Met): Seen[] {
  return m.steps.filter((s) => s.tick > m.letGoAt);
}

/** The steps of a ride the telling stood at: after the step of the first asking, to the asking it is taken away at. */
function whileTold(m: Met): Seen[] {
  return m.steps.filter((s, i) => i >= ONCE && s.tick <= m.awayAt);
}

/** The steps of a ride after the step the telling is taken away on. */
function onceAway(m: Met): Seen[] {
  return m.steps.filter((s) => s.tick > m.awayAt);
}

/** The shapes of a ride born on the steps the telling stood through. */
function bornTold(m: Met): Born[] {
  return m.shapes.filter((s) => s.from <= m.awayAt);
}

/** The shapes of a ride born from the step the telling is taken away on. */
function bornAway(m: Met): Born[] {
  return m.shapes.filter((s) => s.from > m.awayAt);
}

/** The shapes born after the telling is taken away of tells born under it: those before the first tell born after it. */
function cutsOfTold(m: Met): Born[] {
  const away = bornAway(m);
  const first = away.findIndex((s) => s.tell);
  return first < NONE ? away : away.slice(NONE, first);
}

/** The shapes of the strikes whose tell is born after the telling is taken away: the first such tell, and all after. */
function struckAway(m: Met): Born[] {
  const away = bornAway(m);
  const first = away.findIndex((s) => s.tell);
  return first < NONE ? [] : away.slice(first);
}

/** True where the told side, level, is the way he rides: the telling turns no blade of his. */
function along(f: Four): boolean {
  return f.way.y === NONE && Math.sign(f.way.x) === f.side;
}

/** The rides of this file, ridden once at the first asking. */
let ridden: Four[] | null = null;
function rides(): Four[] {
  ridden ??= VIEWS.flatMap(([view, st]) => ROLLS.flatMap((roll) => foursOf(view, st, roll)));
  return ridden;
}

describe('addendum 046, rule 6, on the real loop: under a told side a lift moves nothing but his way, and his way is kept as with no telling', () => {
  it('the rides are whole: every knight let go on the same step, stood at rest long before the telling was taken away, was told his side on just its steps, and a weapon struck under the telling and after it', () => {
    const FOURS = rides();
    expect(FOURS.length).toBe(VIEWS.length * ROLLS.length * WAYS.length * TURNS.length * SIDES.length);
    for (const { name, side, told, toldTwin, plain, plainTwin } of FOURS) {
      for (const m of [told, toldTwin, plain, plainTwin]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.steps.length, m.name).toBe(STEPS);
        expect(m.letGoAt, m.name).not.toBe(NO_TICK);
        expect([m.letGoAt, m.awayAt], m.name).toEqual([told.letGoAt, told.awayAt]);
        expect(m.awayAt, m.name).toBeGreaterThan(m.letGoAt + STOP);
        // At rest when the telling is taken away, and for the look back before it.
        const before = m.steps.filter((s) => s.tick <= m.awayAt).slice(-(STOP + TWO));
        expect(before.map((s) => s.vel), m.name).toEqual(Array.from({ length: STOP + TWO }, () => AT_REST));
        expect(m.steps.map((s) => s.tick), m.name).toEqual(told.steps.map((s) => s.tick));
      }
      for (const m of [told, toldTwin]) expect(m.steps.map((s) => s.told), m.name).toEqual(m.steps.map((_, i) => (i >= ONCE && i < AWAY ? side : NONE)));
      for (const m of [plain, plainTwin]) expect(m.steps.filter((s) => s.told !== NONE).length, m.name).toBe(NONE);
      expect(bornTold(toldTwin).filter((s) => s.from > toldTwin.letGoAt).length, name).toBeGreaterThanOrEqual(ONCE);
      expect(bornAway(toldTwin).length, name).toBeGreaterThanOrEqual(ONCE);
      // The roll had a way to turn him from: on the step of his let-go his way is not the twin's.
      const at = told.steps.findIndex((s) => s.tick === told.letGoAt);
      expect(at, name).toBeGreaterThan(NONE);
      expect(told.steps[at]!.dir, name).not.toBe(toldTwin.steps[at]!.dir);
    }
    const under = FOURS.map((f) => bornTold(f.toldTwin).length);
    const then = FOURS.map((f) => bornAway(f.toldTwin).length);
    console.log(`  the let-go under a told side on the real loop: ${FOURS.length} lifts of ${ROLLS.join(' and ')} steps at ${VIEWS.length} views and ${SIDES.length} sides, each beside its three; he rides ${RIDE} steps, the telling is taken away at the asking ${AWAY} of ${STEPS}; shapes born under the telling: ${Math.min(...under)} to ${Math.max(...under)} a ride, after it: ${Math.min(...then)} to ${Math.max(...then)}`);
  });

  it('rule 6, "the told side is no part of rider.dir": at every step, through the roll, the let-go and the standstill, his way and his velocity are those of the lift told nothing, to the bit', () => {
    for (const { name, told, plain } of rides()) {
      expect(told.steps.map((s) => `${s.tick}: ${s.dir}`), name).toEqual(plain.steps.map((s) => `${s.tick}: ${s.dir}`));
      expect(told.steps.map((s) => `${s.tick}: ${s.vel}`), name).toEqual(plain.steps.map((s) => `${s.tick}: ${s.vel}`));
    }
  });

  it('rule 1 under the option: from his let-go on his way is the way of the told twin who never rolled, to the bit', () => {
    for (const { name, told, toldTwin } of rides()) expect(after(told).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(after(toldTwin).map((s) => `${s.tick}: ${s.dir}`));
  });

  it('rule 5 and the rider\'s ruling, "a side told that stands rules after it": while the telling stands his picture shows the told side at every step, through the roll and the let-go', () => {
    for (const { name, side, told } of rides()) {
      expect(whileTold(told).length, name).toBe(AWAY - ONCE);
      expect(whileTold(told).map((s) => s.facing), name).toEqual(whileTold(told).map(() => side));
    }
  });

  it('addendum 036, rule 5: while a side is told the way forward is that side, level, and every weapon\'s shape born then has the form and the aim of the told twin\'s shape of the same id: a roll turns no blade', () => {
    for (const { name, side, told, toldTwin } of rides()) {
      expect(whileTold(told).map((s) => s.fwd), name).toEqual(whileTold(told).map(() => `${side},${NONE}`));
      expect(bornTold(told), name).toEqual(bornTold(toldTwin));
    }
  });

  it('addendum 036, rule 5: when the told side is taken away the way forward is rider.dir again, at once: as he stands it is the way of the plain twin, who neither rolled nor was told, and every strike told after it is the plain twin\'s', () => {
    const FOURS = rides();
    for (const { name, told, plainTwin } of FOURS) {
      expect(onceAway(told).length, name).toBe(STEPS - AWAY);
      expect(onceAway(told).map((s) => `${s.tick}: ${s.fwd}`), name).toEqual(onceAway(plainTwin).map((s) => `${s.tick}: ${s.fwd}`));
      expect(onceAway(told).map((s) => s.fwd), name).toEqual(onceAway(told).map((s) => s.dir));
      // A tell and its cut at the least.
      expect(struckAway(plainTwin).length, name).toBeGreaterThanOrEqual(TWO);
      expect(struckAway(told), name).toEqual(struckAway(plainTwin));
    }
    const struck = FOURS.map((f) => struckAway(f.told).length);
    console.log(`  once the telling is taken away: the way forward is the plain twin's in all ${FOURS.length}, and the ${Math.min(...struck)} to ${Math.max(...struck)} shapes a ride of the strikes told after it`);
  });

  it('the lead\'s reading of rule 2, as built: a cut born after the telling is taken away, of a tell born under it, falls where the told twin\'s falls, and not where the plain twin\'s does', () => {
    const FOURS = rides();
    let parted = NONE;
    for (const f of FOURS) {
      const { name, told, toldTwin, plainTwin } = f;
      expect(cutsOfTold(toldTwin).length, name).toBeGreaterThanOrEqual(ONCE);
      expect(cutsOfTold(toldTwin).filter((s) => s.tell).length, name).toBe(NONE);
      expect(cutsOfTold(told), name).toEqual(cutsOfTold(toldTwin));
      expect(cutsOfTold(told).map((s) => s.id), name).toEqual(cutsOfTold(plainTwin).map((s) => s.id));
      if (along(f)) continue;
      // The control: where the told side is not along his way, such a cut is not the plain twin's.
      expect(cutsOfTold(told).map((s) => s.aim), name).not.toEqual(cutsOfTold(plainTwin).map((s) => s.aim));
      parted += ONCE;
    }
    const cuts = FOURS.map((f) => cutsOfTold(f.told).length);
    console.log(`  a cut falls where its tell lay: ${Math.min(...cuts)} to ${Math.max(...cuts)} such cuts a ride; in ${parted} of ${FOURS.length} rides they part from the plain twin's, in the other ${FOURS.length - parted} the told side lay along his way`);
  });

  it('THE RED CONTROL: while the telling stands, wherever the told side, level, is not the way he rides, his weapon does not strike as the weapon of the lift told nothing', () => {
    const FOURS = rides();
    const off = FOURS.filter((f) => !along(f));
    expect(off.length).toBeGreaterThan(FOURS.length - off.length);
    expect(FOURS.length - off.length).toBeGreaterThan(NONE);
    for (const { name, told, plain } of off) {
      expect(bornTold(told).map((s) => s.id), name).toEqual(bornTold(plain).map((s) => s.id));
      expect(bornTold(told).map((s) => s.aim), name).not.toEqual(bornTold(plain).map((s) => s.aim));
    }
    console.log(`  the telling turned his blade in ${off.length} of ${FOURS.length} lifts; in the other ${FOURS.length - off.length} the told side lay along his way`);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const { name, told, toldTwin, plain, plainTwin } of rides()) {
      for (const m of [told, toldTwin, plain, plainTwin]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
