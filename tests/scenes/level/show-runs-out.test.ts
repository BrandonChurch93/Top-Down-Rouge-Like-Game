// A short show of the rules where the world stands (the effects' painter's ask of Dec 6, 2026, 1:13 AM MT,
// ruled by the lead at 1:12 AM MT: "your pick stands: the scene lets a short show of the rules run out on
// its own clock while the hand is open"). READ by the effects' painter on main bb9f84f1: the rules stop on
// the step a level is earned, the scene went on laying the knight's stroke that the stopped clock never
// ends, and it hung behind the cards for the whole hand (the ride of la1-1 at the closer view).
// TURNED by the lead's order of Dec 7, 2026, 2:23 AM MT (kinds.ts, SHOW_RUNS_OUT_WHEN; show-stands.test.ts): a
// show that ran out under the hand still struck when the world went on, with no picture ("a look of a shape
// stands by the WORLD's ticks while the world stands under a hand, a pause or a chest, and goes on from where
// it stood"). So a show WITH LIFE LEFT stands with the world; what still runs out by the gate's ticks is a
// show ON ITS LAST TICK when the world stops, which the rules list no more after the stand.
// What is held here: a weapon's shape whose end the rules have told and whose whole life is short
// (kinds.ts, shortShowTicks), caught on its last tick, runs out by the gate's ticks under a held world, as
// the scene's own marks do (marks-held.test.ts): it ends, it is kept on for the scene's short time and is
// gone; when the world goes on it does not come back. One the hand closed on halfway stands and goes on from
// where it stood. A shape kept on (gone from the rules' list) runs its kept time out by the gate's ticks. A
// thing that stands in the world (a shape whose `until` is rewritten each tick, a shot in flight, a shape
// whose life is long) stands with it.
// No tick of a life is typed: each is read from the scene's own names and the data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { ReplayFile } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SHAPE_KEPT_S, riderRadius, shapeCases, shortShowTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file that rides no loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The limit of the test that rides the real loop. */
const RIDE_MS = 240_000;
/** The stored ride the fault was read on (the effects' painter's mail): land 1's first level, no pick of the rider's. */
const RIDE = 'replays/la1-1-none-seed-0.json';

/** The longest life a short show has, in ticks, and the scene's short kept time. */
const SHORT = shortShowTicks();
const KEPT = ticksOf(SHAPE_KEPT_S);
/**
 * The ticks a mutation line's flash of one tick is listed in all, its tick among them (R91; the lead's ruling of
 * Dec 7, 2026, 3:12 AM MT: "LIFE_S.burst less one again" after its tick, apart from the life of a death's burst).
 */
const BURST = ticksOf(LIFE_S.burst);
const lines = shapeCases().map(([look]) => look).filter((look) => look.startsWith('mutation_'));
const LINE = lines[0]!;
const WEAPON = shapeCases().map(([look]) => look).find((look) => !look.startsWith('mutation_'))!;

interface Bed { model: SceneModel; state: State; shapes: WeaponShape[] }

/** The scene's demo state, its body laid at no view by name (the bed tests no view), and no shape in it. */
function begin(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  state.shapes = [];
  return { model: new SceneModel(), state, shapes: [] };
}
/** The rules write the list whole on every tick: a shape is on it from its first tick to its last; one that stands has its end rewritten. */
function write(bed: Bed): void {
  const now = bed.state.clock.tick;
  for (const sh of bed.shapes) if (STANDS.has(sh.id) && sh.from <= now) sh.until = now;
  bed.state.shapes = bed.shapes.filter((sh) => sh.from <= now && now <= sh.until);
}
/** The ids of the bed's shapes that stand in the world: the rules write `until` anew each tick. */
const STANDS = new Set<number>();
/** One more tick of the rules, and the shapes of a picture of it. */
function step(bed: Bed): DrawItem[] {
  bed.state.clock.tick++;
  bed.state.run.gateTick++;
  write(bed);
  bed.model.tick(bed.state, []);
  return shapesOf(bed);
}
/** One more step of the game with the world held: the gate's tick goes on, the world's stands. */
function held(bed: Bed, told: boolean): DrawItem[] {
  bed.state.run.gateTick++;
  if (told) bed.model.tick(bed.state, []);
  return shapesOf(bed);
}
function shapesOf(bed: Bed): DrawItem[] {
  return copy(bed.model.list(bed.state, 0)).filter((it) => it.kind === 'shape');
}
const of = (list: DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.id === id);

let ids = 1;
/** A stroke of the rules: a sector about the knight, from the next tick, `life` ticks long. */
function stroke(bed: Bed, life: number, more: Partial<WeaponShape> = {}): WeaponShape {
  const r = bed.state.rider;
  const from = bed.state.clock.tick + 1;
  const sh: WeaponShape = { id: ids++, slot: 0, weapon: WEAPON, form: 'base', from, until: from + life - 1, phase: 'live', shape: { kind: 'sector', x: r.pos.x, y: r.pos.y, rInner: 0, rOuter: riderRadius() * life, dir: 0, halfAngle: 1 }, ...more };
  bed.shapes.push(sh);
  return sh;
}

describe('a short show of the rules where the world stands', () => {
  it('the lengths are told apart: a short show has more than two ticks, the kept time at least one, and the two are not one length', () => {
    expect(SHORT).toBeGreaterThan(2);
    expect(KEPT).toBeGreaterThan(0);
    expect(BURST - 1).toBeGreaterThan(0);
  });

  it('a stroke caught on its last tick by the step the world stops runs out by the gate\'s ticks, told of the held steps or not: it ends, it is kept the scene\'s short time and is gone; it stands where the gate stands too (RED CONTROL)', () => {
    for (const told of [true, false]) {
      // Its last tick alone: caught sooner it has life left and stands with the world (show-stands.test.ts).
      for (const caught of [SHORT]) {
        const bed = begin();
        const sh = stroke(bed, SHORT);
        let first: DrawItem[] = [];
        for (let n = 0; n < caught; n++) first = step(bed);
        const now = bed.state.clock.tick;
        const name = `caught on tick ${caught} of ${SHORT}, told ${told}`;
        expect(of(first, sh.id)?.endAt, name).toBeUndefined();
        // RED CONTROL: the world and the gate both stand (a picture asked again): the stroke stays as it is.
        for (let n = 0; n < SHORT + KEPT; n++) expect(shapesOf(bed), name).toEqual(first);
        const left = sh.until - now;
        let last = of(first, sh.id)!.t;
        for (let n = 1; n <= left + KEPT + 2; n++) {
          const item = of(held(bed, told), sh.id);
          const at = `${name}, held step ${n}`;
          if (n <= left) {
            // Still in its life by the scene's clock: its share is the age over the life, as the world's tick would have given it.
            expect(item, at).toBeDefined();
            expect(item!.endAt, at).toBeUndefined();
            expect(item!.t, at).toBeCloseTo((now + n - sh.from) / (sh.until - sh.from));
            expect(item!.t, at).toBeGreaterThan(last);
            last = item!.t;
          } else if (n <= left + KEPT) {
            // Ended by the scene's clock: kept on, and every tick it says is that clock's, so a painter that
            // reads `sink.now` (which stands with the world) finds the age the scene's clock gives.
            expect(item, at).toBeDefined();
            expect(item!.t, at).toBe(1);
            expect(now - item!.endAt!, at).toBe(n - left);
            expect(item!.keptUntil! - item!.endAt!, at).toBe(KEPT);
            expect(item!.until! - item!.stateSince!, at).toBe(sh.until - sh.from);
            expect(item!.until, at).toBe(item!.endAt);
          } else {
            expect(item, at).toBeUndefined();
          }
        }
      }
    }
  }, TEST_MS);

  it('when the world goes on a stroke that ran out does not come back, in the rules\' list or after it, and a new stroke runs whole by the world\'s ticks', () => {
    const bed = begin();
    const sh = stroke(bed, SHORT);
    // To its last tick: the loop's bound is the stroke's own life.
    for (let n = 0; n < SHORT; n++) step(bed);
    expect(bed.state.clock.tick).toBe(sh.until);
    for (let n = 0; n < SHORT + KEPT + 1; n++) held(bed, n % 2 === 0);
    expect(of(shapesOf(bed), sh.id)).toBeUndefined();
    const next = stroke(bed, SHORT);
    const seen: number[] = [];
    for (let n = 0; n < SHORT + KEPT + 2; n++) {
      const list = step(bed);
      const now = bed.state.clock.tick;
      expect(of(list, sh.id), `the old stroke at tick ${now}, in the rules' list ${now <= sh.until}`).toBeUndefined();
      const item = of(list, next.id);
      if (now <= next.until) {
        expect(item?.endAt, `tick ${now}`).toBeUndefined();
        expect(item!.t).toBeCloseTo((now - next.from) / (next.until - next.from));
        expect([item!.stateSince, item!.until]).toEqual([next.from, next.until]);
      } else if (now <= next.until + KEPT) {
        expect([item?.endAt, item?.keptUntil], `tick ${now}`).toEqual([next.until, next.until + KEPT]);
      } else {
        expect(item, `tick ${now}`).toBeUndefined();
      }
      if (item) seen.push(now);
    }
    expect(seen.length).toBe(SHORT + KEPT);
  }, TEST_MS);

  it('a stroke the hand closed on halfway stands and goes on from where it stood: its t is the same over the stand, grows by the world\'s tick after it, and it ends on the rules\' own last tick', () => {
    const bed = begin();
    const sh = stroke(bed, SHORT);
    step(bed);
    const stood = Math.floor(SHORT / 2);
    const first = of(shapesOf(bed), sh.id)!;
    for (let n = 0; n < stood; n++) expect(of(held(bed, true), sh.id), `held step ${n}`).toEqual(first);
    let last = first.t;
    let listed = 0;
    for (let n = 0; n < SHORT + KEPT; n++) {
      const item = of(step(bed), sh.id);
      const now = bed.state.clock.tick;
      if (!item) continue;
      listed++;
      if (item.endAt === undefined) {
        expect(item.t, `tick ${now}`).toBeCloseTo((now - sh.from) / (sh.until - sh.from));
        expect(item.t, `tick ${now}`).toBeGreaterThan(last);
        last = item.t;
      } else {
        expect(item.endAt, `tick ${now}`).toBe(sh.until);
      }
    }
    // Its whole time on the list after the stand: what was left of its life and the kept time, whatever the stand's length.
    expect(listed).toBe(SHORT - 1 + KEPT);
  }, TEST_MS);

  it('a thing that stands in the world stands with it: a shape whose end the rules rewrite each tick, a shot in flight, and a shape whose life is a tick longer than a short show\'s are listed as they are at every held step, and go on as the rules give them', () => {
    const bed = begin();
    const standing = stroke(bed, 1);
    STANDS.add(standing.id);
    const flight = stroke(bed, SHORT, { flight: true });
    const long = stroke(bed, SHORT + 1);
    let first: DrawItem[] = [];
    for (let n = 0; n < 2; n++) first = step(bed);
    expect(first.map((it) => it.id).sort()).toEqual([standing.id, flight.id, long.id].sort());
    for (let n = 0; n < SHORT + KEPT + 2; n++) expect(held(bed, n % 2 === 0), `held step ${n}`).toEqual(first);
    const after = step(bed);
    const now = bed.state.clock.tick;
    for (const sh of [flight, long]) {
      const item = of(after, sh.id)!;
      expect([item.endAt, item.stateSince, item.until], String(sh.id)).toEqual([undefined, sh.from, sh.until]);
      expect(item.t).toBeCloseTo((now - sh.from) / (sh.until - sh.from));
    }
    expect([of(after, standing.id)!.endAt, of(after, standing.id)!.until]).toEqual([undefined, now]);
    STANDS.delete(standing.id);
  }, TEST_MS);

  it('a shape kept on runs its kept time out under a held world and does not come back: one of the scene\'s short time, and a line\'s flash of one tick caught on the very step, kept its own life', () => {
    // The stroke left the rules' list a tick before the world stood.
    const bed = begin();
    const sh = stroke(bed, 2);
    for (let n = 0; n < 3; n++) step(bed);
    const now = bed.state.clock.tick;
    expect(of(shapesOf(bed), sh.id)?.endAt).toBe(sh.until);
    for (let n = 1; n <= KEPT + 1; n++) {
      const item = of(held(bed, n % 2 === 0), sh.id);
      if (n < KEPT) {
        expect(now - item!.endAt!, `held step ${n}`).toBe(1 + n);
        expect(item!.keptUntil! - item!.endAt!).toBe(KEPT);
        expect(item!.until! - item!.stateSince!).toBe(sh.until - sh.from);
      } else {
        expect(item, `held step ${n}`).toBeUndefined();
      }
    }
    for (let n = 0; n < KEPT + 1; n++) expect(of(step(bed), sh.id)).toBeUndefined();

    // A line's flash: one tick in the rules' list, the tick the world stops on.
    const line = begin();
    const r = line.state.rider;
    const from = line.state.clock.tick + 1;
    const flash: WeaponShape = { id: ids++, slot: -1, weapon: LINE, form: 'base', from, until: from, phase: 'live', shape: { kind: 'circle', x: r.pos.x, y: r.pos.y, r: riderRadius() } };
    line.shapes.push(flash);
    expect(of(step(line), flash.id)?.endAt).toBeUndefined();
    for (let n = 1; n <= BURST + 1; n++) {
      const item = of(held(line, n % 2 === 0), flash.id);
      if (n <= BURST - 1) {
        expect(from - item!.endAt!, `held step ${n}`).toBe(n);
        expect(item!.keptUntil! - item!.endAt!).toBe(BURST - 1);
      } else {
        expect(item, `held step ${n}`).toBeUndefined();
      }
    }
    for (let n = 0; n < BURST; n++) expect(of(step(line), flash.id)).toBeUndefined();
  }, TEST_MS);

  it('on the stored ride of land 1: a level is earned on a step a short stroke of the knight\'s is in the rules\' list with life left, and it stands in the picture at every held step of the hand, and is in the picture on every tick the rules list it when the world goes on', () => {
    const file = JSON.parse(readFileSync(RIDE, 'utf8')) as ReplayFile;
    const sim = createSim(file.start, file.seed, file.capRow, buildModules());
    const byTick = new Map<number, ReplayFile['inputs']>();
    for (const input of file.inputs) {
      const list = byTick.get(input.tick);
      if (list) list.push(input);
      else byTick.set(input.tick, [input]);
    }
    const model = new SceneModel();
    const shapesNow = (): DrawItem[] => copy(model.list(sim.state, 0)).filter((it) => it.kind === 'shape');
    /** A short stroke whose end the rules have told: it has ticks of its life left, and its whole life is a short show's. */
    const short = (sh: WeaponShape): boolean => sh.flight !== true && sh.until > sim.state.clock.tick && sh.until - sh.from < SHORT;
    let found: { id: number; until: number; heldSteps: number; goneAt: number; seenAt: number[]; listedAt: number[] } | null = null;
    for (let n = 0; n < file.steps && found === null; n++) {
      const report = sim.step(byTick.get(sim.state.run.gateTick) ?? []);
      model.tick(sim.state, report.events);
      if (!report.events.some((e) => e.type === 'levelEarned')) continue;
      const sh = (sim.state.shapes ?? []).find(short);
      if (!sh) continue;
      const world = sim.state.clock.tick;
      const before = of(shapesNow(), sh.id);
      expect(before, 'the stroke is in the picture of the step the level is earned').toBeDefined();
      let heldSteps = 0;
      let goneAt = -1;
      // The hand: the ride's own steps until the world's tick moves. The loop is bound by the ride's own length.
      for (; n < file.steps; n++) {
        const next = sim.step(byTick.get(sim.state.run.gateTick) ?? []);
        model.tick(sim.state, next.events);
        if (sim.state.clock.tick !== world) break;
        heldSteps++;
        const item = of(shapesNow(), sh.id);
        if (item === undefined) { if (goneAt < 0) goneAt = heldSteps; continue; }
        expect(item, `held step ${heldSteps}: the stroke is the picture it was on the step the world stopped`).toEqual(before);
      }
      // The world goes on: the rules list the stroke to its last tick, and the picture does, live.
      const seenAt: number[] = [];
      const listedAt: number[] = [];
      for (; n < file.steps && sim.state.clock.tick <= sh.until + KEPT; n++) {
        if ((sim.state.shapes ?? []).some((s) => s.id === sh.id)) listedAt.push(sim.state.clock.tick);
        if (of(shapesNow(), sh.id)?.endAt === undefined && of(shapesNow(), sh.id) !== undefined) seenAt.push(sim.state.clock.tick);
        const next = sim.step(byTick.get(sim.state.run.gateTick) ?? []);
        model.tick(sim.state, next.events);
      }
      found = { id: sh.id, until: sh.until, heldSteps, goneAt, seenAt, listedAt };
    }
    expect(found, 'no level of the ride was earned with a short stroke in the list').not.toBeNull();
    // The hand of the ride has held steps, and the stroke is gone at none of them; the rules list it after the hand, and so does the picture.
    expect(found!.heldSteps).toBeGreaterThan(0);
    expect(found!.goneAt).toBe(-1);
    expect(found!.listedAt.length).toBeGreaterThan(0);
    expect(found!.seenAt).toEqual(found!.listedAt);
  }, RIDE_MS);
});
