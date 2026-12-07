// THE OGRE'S SHUFFLE DUST (the effects' painter's row of Dec 7, 2026, 7:10 AM MT, by the lead's rulings of
// 5:57 AM and 6:47 AM MT: "under the marks and under the bodies"; card game-plan/boss-cards/
// LA1-borderland-keep.md l.37, "It turns to face the rider on heavy shuffle steps, one step for every 30
// degrees ... every step kicks a puff of dust"; kinds.ts, RING_SHUFFLE_DUST):
// on each rules' event `bossBeat` whose moment is the cue of the shuffle step, ONE item `ring` of the look
// `shuffleDust`, kept for the life of that cue and then dropped: `x`, `y` the body's ground point on the
// step's tick, never moved after; `size` his radius; `angle` his bearing to the rider on that tick; `facing`
// the sign of his turn on that tick (1 as the angle grows); `stateSince` the step's tick; `t` the share of
// the life gone. Under the danger marks and under the bodies. Each step its own item. The same item under
// Reduce motion and under every word of Flashing.
// RED before the row: no item for the event.
// PLAINLY: the hand's bed is the scene's demo state with one of its bodies named in the events; the ride is
// the real loop with every real module (the recipe of fox-trail.test.ts), with the integration bed's rider,
// the knight's health filled before each tick, and there the sign is held against the RULES' own count
// (src/sim/boss/breaker-la1.ts, WrongFootOwn.stepped: what is left of the turn after a step keeps the
// step's sign), read by the TEST from the fight's bag; the scene reads no bag for it. No number of the game
// is typed: the life is the cue's length of the data's sound list, every place the state's own. The row
// reads no view: the hand's bed is laid at no view BY NAME (ZOOM_NONE); the ride's is the data's own.
import { describe, expect, it } from 'vitest';
import { atan2 } from '../../../src/core/math';
import { soundCues } from '../../../src/data/index';
import { WRONG_FOOT_KEY, wrongFoot } from '../../../src/sim/boss/breaker-la1';
import type { WrongFootOwn } from '../../../src/sim/boss/breaker-la1';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FLASHING, RING_LOOKS, RING_SHUFFLE_DUST, SHUFFLE_STEP_CUE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf } from '../../../src/scenes/level/table';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** This file's own time limits, in milliseconds: a made-up run that reads no file, and a ride of the real loop. */
const TEST_MS = 60_000;
const RIDE_MS = 240_000;
/** The life of a puff: the length of the step's cue in the data's sound list, in ticks. */
const LIFE = ticksOf(Number(soundCues[SHUFFLE_STEP_CUE].length_s));
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
const STEPS_WANTED = 3;
/** How many shuffle steps the ride is ridden to: a count of the test. */
const RIDE_STEPS_WANTED = 12;
const NO_EVENTS: SimEvent[] = [];
const SIGN = wrongFoot();

type Beat = Extract<SimEvent, { type: 'bossBeat' }>;
interface Bed { state: State; model: SceneModel; body: Enemy }

function begin(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  const model = new SceneModel();
  model.tick(state, NO_EVENTS);
  // The body that steps: the demo state's body nearest the knight (in the picture, whatever the window).
  const r = state.rider.pos;
  const body = [...state.enemies].sort((p, q) => Math.hypot(p.pos.x - r.x, p.pos.y - r.y) - Math.hypot(q.pos.x - r.x, q.pos.y - r.y))[0]!;
  return { state, model, body };
}
const beat = (bed: Bed, moment: string = SHUFFLE_STEP_CUE, id: number = bed.body.id): Beat => ({ type: 'bossBeat', tick: bed.state.clock.tick, id, body: bed.body.body, moment });
/** One more tick of the rules, with the events said on it. */
function step(bed: Bed, events: (bed: Bed) => SimEvent[] = () => NO_EVENTS): void {
  bed.state.clock.tick++;
  bed.state.run.gateTick++;
  bed.model.tick(bed.state, events(bed));
}
/** The knight laid on the body's far side or near side of the last tick's bearing: he rides round the body by a quarter of its radius, the way the angle grows (`grows`) or the other. */
function ridesRound(bed: Bed, grows: boolean): void {
  const r = bed.state.rider;
  const b = bed.body;
  const dx = r.pos.x - b.pos.x;
  const dy = r.pos.y - b.pos.y;
  const turn = (grows ? ONE : -ONE) * (b.radius / Math.hypot(dx, dy)) / [b, b, b, b].length;
  r.prev = { ...r.pos };
  r.pos = { x: b.pos.x + dx * Math.cos(turn) - dy * Math.sin(turn), y: b.pos.y + dx * Math.sin(turn) + dy * Math.cos(turn) };
  b.prev = { ...b.pos };
}
const listOf = (bed: Bed, a = 0): DrawItem[] => copy(bed.model.list(bed.state, a));
const puffs = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'ring' && it.look === RING_SHUFFLE_DUST);
const bearing = (state: State, body: Enemy): number => atan2(state.rider.pos.y - body.pos.y, state.rider.pos.x - body.pos.x);

describe('the Ogre\'s shuffle dust: one item a step, where the step fell (the effects\' painter\'s row of Dec 7, 2026, 7:10 AM MT)', () => {
  it('the names: a look of its own on the kind ring, in no list of the effects\'; the scene lists it among the ring\'s cases; the life is the cue\'s own length', () => {
    expect(RING_LOOKS).not.toContain(RING_SHUFFLE_DUST);
    expect(casesOf('ring').map(([look]) => look)).toContain(RING_SHUFFLE_DUST);
    expect(Object.keys(soundCues)).toContain(SHUFFLE_STEP_CUE);
    expect(LIFE).toBeGreaterThan(ONE);
  }, TEST_MS);

  it('RED CONTROL: no event, a moment of another cue, and a step of a body that is not on the field lay no puff', () => {
    const bed = begin();
    step(bed);
    expect(puffs(listOf(bed)).length).toBe(NONE);
    const other = Object.keys(soundCues).find((id) => id !== SHUFFLE_STEP_CUE)!;
    step(bed, (b) => [beat(b, other)]);
    expect(puffs(listOf(bed)).length).toBe(NONE);
    const gone = Math.max(...bed.state.enemies.map((e) => e.id)) + ONE;
    step(bed, (b) => [beat(b, SHUFFLE_STEP_CUE, gone)]);
    expect(puffs(listOf(bed)).length).toBe(NONE);
  }, TEST_MS);

  for (const grows of [true, false]) {
    it(`on the step's tick, the knight riding round him the way the angle ${grows ? 'grows' : 'falls'}: one item at his ground point, his radius, his bearing to the rider, the sign of his turn ${grows ? '1' : '-1'}, the step's tick, t 0`, () => {
      const bed = begin();
      ridesRound(bed, grows);
      step(bed, (b) => [beat(b)]);
      const got = puffs(listOf(bed));
      expect(got.length).toBe(ONE);
      const it0 = got[0]!;
      expect([it0.x, it0.y]).toEqual([bed.body.pos.x, bed.body.pos.y]);
      expect(it0.size).toBe(bed.body.radius);
      expect(it0.angle).toBe(bearing(bed.state, bed.body));
      expect(it0.facing).toBe(grows ? ONE : -ONE);
      expect(it0.stateSince).toBe(bed.state.clock.tick);
      expect(it0.t).toBe(NONE);
      expect(it0.flags).toBe(NONE);
    }, TEST_MS);
  }

  it('stays where the step fell and as it was told, while he and the knight move on; listed for the cue\'s life, t the share of it gone, and on no tick after', () => {
    const bed = begin();
    ridesRound(bed, true);
    step(bed, (b) => [beat(b)]);
    const first = puffs(listOf(bed))[0]!;
    for (let age = ONE; age < LIFE; age++) {
      // He walks off and the knight rides round the other way: nothing of the puff follows.
      bed.body.prev = { ...bed.body.pos };
      bed.body.pos = { x: bed.body.pos.x + bed.body.radius, y: bed.body.pos.y };
      ridesRound(bed, false);
      step(bed);
      const got = puffs(listOf(bed));
      expect(got.length, `age ${age}`).toBe(ONE);
      const it0 = got[0]!;
      expect(it0.t, `age ${age}: t`).toBeCloseTo(age / LIFE, 12);
      expect({ ...it0, t: first.t }, `age ${age}: every other word as on the step's tick`).toEqual(first);
    }
    step(bed);
    expect(puffs(listOf(bed)).length, 'the life is out').toBe(NONE);
  }, TEST_MS);

  it('more than one lives at once: three quick steps, three items, each its own id, its own place and its own tick', () => {
    const bed = begin();
    const places: [number, number][] = [];
    const ticks: number[] = [];
    for (let k = NONE; k < STEPS_WANTED; k++) {
      bed.body.prev = { ...bed.body.pos };
      bed.body.pos = { x: bed.body.pos.x, y: bed.body.pos.y + bed.body.radius };
      ridesRound(bed, true);
      step(bed, (b) => [beat(b)]);
      places.push([bed.body.pos.x, bed.body.pos.y]);
      ticks.push(bed.state.clock.tick);
    }
    const got = puffs(listOf(bed));
    expect(got.length).toBe(STEPS_WANTED);
    expect(new Set(got.map((it0) => it0.id)).size).toBe(STEPS_WANTED);
    expect(got.map((it0) => [it0.x, it0.y])).toEqual(places);
    expect(got.map((it0) => it0.stateSince)).toEqual(ticks);
    // Two steps said on one tick (the turn passed two strides): two items.
    step(bed, (b) => [beat(b), beat(b)]);
    expect(puffs(listOf(bed)).length).toBe(STEPS_WANTED + [beat, beat].length);
  }, TEST_MS);

  it('lies under the danger marks and under the bodies: before the first mark that hurts, the first body and the knight', () => {
    const bed = begin();
    step(bed, (b) => [beat(b)]);
    const list = listOf(bed);
    const at = list.findIndex((it0) => it0.kind === 'ring' && it0.look === RING_SHUFFLE_DUST);
    expect(at).toBeGreaterThan(-ONE);
    let asked = NONE;
    for (const kind of ['hazard', 'enemy', 'rider'] as const) {
      const firstOf = list.findIndex((it0) => it0.kind === kind);
      if (firstOf < NONE) continue;
      asked += ONE;
      expect(at, `under the first ${kind}`).toBeLessThan(firstOf);
    }
    expect(asked, 'the demo state holds a mark, a body and the knight').toBe(['hazard', 'enemy', 'rider'].length);
    // Over the floor: the ground's own item comes before it.
    expect(at).toBeGreaterThan(list.findIndex((it0) => it0.kind === 'ground'));
  }, TEST_MS);

  it('is the same item under Reduce motion and under every word of Flashing: the cloud whole, no bit of motion on it', () => {
    const told = (set: (model: SceneModel) => void): DrawItem[] => {
      const bed = begin();
      set(bed.model);
      ridesRound(bed, true);
      step(bed, (b) => [beat(b)]);
      step(bed);
      return puffs(listOf(bed));
    };
    const plain = told(() => undefined);
    expect(plain.length).toBe(ONE);
    expect(plain[0]!.flags & FLAG.reduceMotion).toBe(NONE);
    expect(told((m) => m.setReduceMotion(true)), 'Reduce motion').toEqual(plain);
    for (const word of [FLASHING.on, FLASHING.reduced, FLASHING.off]) expect(told((m) => m.setFlashing(word)), `Flashing ${word}`).toEqual(plain);
  }, TEST_MS);

  it('ridden on real modules, the Ogre\'s own fight: every step the rules say is one item at his place of that tick with his radius and his bearing, and its sign is the rules\' own', () => {
    const where = fightOf(SIGN.role, false, SIGN.land);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - ONE;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const cap = 2 * ticksOf(row.lengthS);
    let steps = NONE;
    let said = NONE;
    let signed = NONE;
    let plus = NONE;
    let last = -ONE;
    let known = new Set<number>();
    while (state.run.end === null && steps < cap && said < RIDE_STEPS_WANTED) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += ONE;
      model.tick(state, events);
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      const beats = events.filter((e): e is Beat & { tick: number } => e.type === 'bossBeat' && e.moment === SHUFFLE_STEP_CUE);
      const got = puffs(copy(model.list(state, NONE)));
      const fresh = got.filter((it0) => !known.has(it0.id));
      known = new Set(got.map((it0) => it0.id));
      const what = `${where.level} ${SIGN.role}, tick ${state.clock.tick}`;
      expect(fresh.length, `${what}: an item a step`).toBe(beats.length);
      if (beats.length === NONE) continue;
      said += beats.length;
      const fight = state.boss!;
      const body = state.enemies.find((e) => e.id === beats[0]!.id)!;
      expect(body.id, `${what}: the fight's body`).toBe(fight.enemyId);
      const own = fight.own[WRONG_FOOT_KEY] as unknown as WrongFootOwn;
      for (const it0 of fresh) {
        expect([it0.x, it0.y], `${what}: his ground point`).toEqual([body.pos.x, body.pos.y]);
        expect(it0.size, `${what}: his radius`).toBe(body.radius);
        expect(it0.angle, `${what}: his bearing to the rider`).toBe(bearing(state, body));
        expect(it0.stateSince, `${what}: the step's tick`).toBe(state.clock.tick);
        // What is left of the turn after a step keeps the step's sign; nothing left tells none.
        if (own.stepped !== NONE) {
          signed += ONE;
          expect(it0.facing, `${what}: the rules' own sign (${own.stepped} left of the turn)`).toBe(Math.sign(own.stepped));
          if (own.stepped > NONE) plus += ONE;
        }
      }
    }
    console.log(`shuffle-dust: ${where.level} ${SIGN.role}: ${steps} steps of the game, ${said} shuffle steps said, ${signed} with a sign in the rules (${plus} as the angle grows, ${signed - plus} the other way)`);
    expect(said, 'the ride reached the Ogre\'s shuffle').toBeGreaterThanOrEqual(RIDE_STEPS_WANTED);
    expect(signed, 'the rules told a sign').toBeGreaterThan(NONE);
  }, RIDE_MS);
});
