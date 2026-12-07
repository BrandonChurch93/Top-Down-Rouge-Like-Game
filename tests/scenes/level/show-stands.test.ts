// A LOOK THAT RAN OUT UNDER A LEVEL UP HAND (the lead's order of Dec 7, 2026, 2:23 AM MT, on the weapons
// builder's measure: the Frost Horn's gust, live from tick 12733 to 12747, a hand opened on tick 12737 and
// stood 20 steps; the rules listed the same id on every one of those steps and again on ticks 12738 to
// 12747, where it still struck; the scene had run its look out on its own clock under the hand and did not
// list it again: "the gust strikes for up to ten ticks with no picture"). THE ORDER: "a look of a shape
// stands by the WORLD's ticks while the world stands under a hand, a pause or a chest, and goes on from
// where it stood."
// WHOSE LINE DROPPED IT: the scene's (model.ts, shapes: a short show's clock `off` ran on by the gate's
// ticks from the tick the scene first saw it, and one that had ended by that clock was listed no more
// though the rules listed it), built on the ruling of Dec 6, 2026, 1:12 AM MT ("the scene lets a short show
// of the rules run out on its own clock while the hand is open") and held by show-runs-out.test.ts.
// HELD HERE:
//  - a show WITH LIFE LEFT (its `until` ahead of the world's tick), with the rules' word `show` or told by
//    its ticks, caught by a stand, told of the held steps or not: the picture of every held step is the
//    picture of the step the world stopped on; when the world goes on it is listed on every tick the rules
//    list it, with the rules' own ticks and its share by the world's tick; then kept the scene's short time
//    and gone, as a show no stand met is;
//  - on the real loop, the stored ride of land 1's first level (the starter alone): every hand and chest
//    that opens on a shape with life left;
//  - THE PICK's two controls (kinds.ts, SHOW_RUNS_OUT_WHEN): a show ON ITS LAST TICK when the world stops
//    has nothing left in the world (the rules list it no more after the stand, it strikes no more), so it
//    runs out by the gate's ticks as it did; and after a run's END, where the world never goes on, a show
//    runs out by the app's count of its steps, as every mark of the scene does.
// The rule reads no view: the bed is laid at no view by name. No tick of a life is typed: each is read from
// the scene's own names and the data.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CHARGE_ARMED, HORN_LOOK, PYRE_LOOK, SHAPE_KEPT_S, riderRadius, shapeCases, shortShowTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';
import { storedRide } from './stored-ride';

/** The limit of a test of this file that rides no loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The limit of the test that rides the real loop. */
const RIDE_MS = 240_000;
/** The stored ride of the starter alone: land 1's first level, no pick of the rider's. */
const RIDE = 'replays/la1-1-none-seed-0.json';
/** How many stands of the ride that opened on a shape with life left are ridden through before the test ends (a bound of the test, no number of the game). */
const STANDS_RIDDEN = 6;

/** The longest life a short show has where it does not say the word, in ticks, and the scene's short kept time. */
const SHORT = shortShowTicks();
const KEPT = ticksOf(SHAPE_KEPT_S);
/** A weapon of the data that is no mutation line's, and the two the fault was measured on. */
const WEAPON = shapeCases().map(([look]) => look).find((look) => !look.startsWith('mutation_'))!;
const LOOKS = [...new Set([WEAPON, HORN_LOOK, PYRE_LOOK])];

interface Bed { model: SceneModel; state: State; shapes: WeaponShape[] }

/** The scene's demo state, its body laid at no view by name (the rule reads no view), and no shape in it. */
function begin(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
  state.shapes = [];
  return { model: new SceneModel(), state, shapes: [] };
}
function shapesOf(bed: Bed): DrawItem[] {
  return copy(bed.model.list(bed.state, 0)).filter((it) => it.kind === 'shape');
}
/** One more tick of the rules: the list written whole, a shape on it from its first tick to its last. */
function step(bed: Bed): DrawItem[] {
  bed.state.clock.tick++;
  bed.state.run.gateTick++;
  const now = bed.state.clock.tick;
  bed.state.shapes = bed.shapes.filter((sh) => sh.from <= now && now <= sh.until);
  bed.model.tick(bed.state, []);
  return shapesOf(bed);
}
/** One more step of the game with the world held: the gate's tick goes on, the world's stands. */
function held(bed: Bed, told: boolean): DrawItem[] {
  bed.state.run.gateTick++;
  if (told) bed.model.tick(bed.state, []);
  return shapesOf(bed);
}
/** Every item of a shape in a picture: its first listing and, where the scene lists it once more, its twin. */
const all = (list: DrawItem[], id: number): DrawItem[] => list.filter((it) => it.id === id);

let ids = 1;
/** A show of the rules about the knight, from the next tick, `life` ticks long; with the rules' word or without. */
function show(bed: Bed, look: string, life: number, word: boolean): WeaponShape {
  const r = bed.state.rider;
  const from = bed.state.clock.tick + 1;
  const sh: WeaponShape = { id: ids++, slot: 0, weapon: look, form: 'base', from, until: from + life - 1, phase: 'live', ...(word ? { show: true as const } : {}), shape: { kind: 'sector', x: r.pos.x, y: r.pos.y, rInner: 0, rOuter: riderRadius() * life, dir: 0, halfAngle: 1 } };
  bed.shapes.push(sh);
  return sh;
}

describe('a show of the rules with life left where the world stands', () => {
  it('the lengths the beds are laid by: a short show has more than two ticks, so one can be caught with life left and with life behind it', () => {
    expect(SHORT).toBeGreaterThan(2);
    expect(KEPT).toBeGreaterThan(0);
    expect(LOOKS.length).toBeGreaterThan(1);
  });

  it('caught with life left it stands at every held step, told or not, as the picture of the step the world stopped on; when the world goes on it is listed on every tick the rules list it, with their ticks and its share by the world\'s tick; then kept the short time and gone', () => {
    // A show told by its ticks is one tick under the short time at the longest; one that says the word may be longer.
    const cases = LOOKS.flatMap((look) => [
      { look, word: false, life: SHORT },
      { look, word: true, life: SHORT },
      { look, word: true, life: SHORT + KEPT + 2 },
    ]);
    for (const c of cases) {
      for (const told of [true, false]) {
        // Caught on each tick of its life but the last (the last is the pick's control below).
        for (let caught = 1; caught < c.life; caught++) {
          const bed = begin();
          const sh = show(bed, c.look, c.life, c.word);
          let first: DrawItem[] = [];
          for (let n = 0; n < caught; n++) first = step(bed);
          const name = `${c.look}, word ${c.word}, life ${c.life}, caught on its tick ${caught}, told ${told}`;
          const stoppedAt = bed.state.clock.tick;
          expect(all(first, sh.id).length, name).toBeGreaterThan(0);
          for (const it of all(first, sh.id)) expect([it.endAt, it.stateSince, it.until], name).toEqual([undefined, sh.from, sh.until]);
          // The stand: longer than the show's rest and its kept time, so a look on the scene's clock would be gone in it.
          for (let n = 1; n <= c.life + KEPT + 2; n++) expect(held(bed, told), `${name}, held step ${n}`).toEqual(first);
          // The world goes on from where it stood.
          let listedLive = 0;
          for (let n = 0; n < c.life - caught + KEPT + 2; n++) {
            const items = all(step(bed), sh.id);
            const now = bed.state.clock.tick;
            const at = `${name}, tick ${now - stoppedAt} after the stand`;
            if (now <= sh.until) {
              expect(items.length, at).toBe(all(first, sh.id).length);
              for (const it of items) {
                expect([it.endAt, it.stateSince, it.until], at).toEqual([undefined, sh.from, sh.until]);
                expect(it.t, at).toBeCloseTo((now - sh.from) / (sh.until - sh.from));
              }
              listedLive++;
            } else if (now <= sh.until + KEPT) {
              expect(items.length, at).toBeGreaterThan(0);
              for (const it of items) expect([it.t, it.endAt, it.keptUntil], at).toEqual([1, sh.until, sh.until + KEPT]);
            } else {
              expect(items, at).toEqual([]);
            }
          }
          expect(listedLive, name).toBe(c.life - caught);
        }
      }
    }
  }, TEST_MS);

  it('THE PICK, first control: a show on its LAST tick when the world stops has nothing left in the world, and runs out by the gate\'s ticks: kept the short time, gone, and not back when the world goes on', () => {
    for (const c of [{ word: false, life: SHORT }, { word: true, life: SHORT }, { word: true, life: 1 }]) {
      for (const told of [true, false]) {
        const bed = begin();
        const sh = show(bed, WEAPON, c.life, c.word);
        let first: DrawItem[] = [];
        for (let n = 0; n < c.life; n++) first = step(bed);
        const now = bed.state.clock.tick;
        const name = `word ${c.word}, life ${c.life}, told ${told}`;
        expect(now, name).toBe(sh.until);
        expect(all(first, sh.id)[0]?.endAt, name).toBeUndefined();
        for (let n = 1; n <= KEPT + 2; n++) {
          const items = all(held(bed, told), sh.id);
          const at = `${name}, held step ${n}`;
          if (n <= KEPT) {
            expect(items.length, at).toBeGreaterThan(0);
            for (const it of items) {
              expect(it.t, at).toBe(1);
              expect(now - it.endAt!, at).toBe(n);
              expect(it.keptUntil! - it.endAt!, at).toBe(KEPT);
            }
          } else {
            expect(items, at).toEqual([]);
          }
        }
        for (let n = 0; n < KEPT + 2; n++) expect(all(step(bed), sh.id), `${name}, after the stand`).toEqual([]);
      }
    }
  }, TEST_MS);

  it('THE PICK, second control: after a run\'s end, where the world never goes on, a show with life left runs out by the app\'s count of its steps: its share goes on, it ends, it is kept the short time and is gone', () => {
    for (const word of [false, true]) {
      const bed = begin();
      const sh = show(bed, WEAPON, SHORT, word);
      step(bed);
      const now = bed.state.clock.tick;
      const left = sh.until - now;
      expect(left, 'the bed: the show has life left').toBeGreaterThan(0);
      // The run ends on the tick the state stands at, as the rules end it: the scene is told the step.
      bed.state.run.end = { route: 'death', tick: now, bankedGold: 0, runLevel: bed.state.xp.level, kills: bed.state.stats.kills };
      bed.model.tick(bed.state, []);
      for (let k = 0; k <= left + KEPT + 1; k++) {
        bed.model.setSinceEnd(k);
        const items = all(shapesOf(bed), sh.id);
        const at = `word ${word}, ${k} steps after the end`;
        if (k <= left) {
          expect(items.length, at).toBeGreaterThan(0);
          for (const it of items) {
            expect(it.endAt, at).toBeUndefined();
            expect(it.t, at).toBeCloseTo((now + k - sh.from) / (sh.until - sh.from));
          }
        } else if (k <= left + KEPT) {
          expect(items.length, at).toBeGreaterThan(0);
          for (const it of items) expect([it.t, now - it.endAt!], at).toEqual([1, k - left]);
        } else {
          expect(items, at).toEqual([]);
        }
      }
    }
  }, TEST_MS);

  it('on the stored ride of land 1 (the starter alone): at every hand and chest that opens on a shape with life left, the shape stands as it was at each held step, and when the world goes on it is in the picture, live, on every tick the rules list it', () => {
    const { file, sim, inputsAt } = storedRide(RIDE);
    const model = new SceneModel();
    const shapesNow = (): DrawItem[] => copy(model.list(sim.state, 0)).filter((it) => it.kind === 'shape');
    /** A shape with life left that no flight carries and that waits on nothing (the Charge's shield is hidden under its own flash). */
    const left = (sh: WeaponShape): boolean => sh.flight !== true && sh.phase !== CHARGE_ARMED && sh.until > sim.state.clock.tick;
    const ridden: { stoppedAt: number; kind: string; heldSteps: number; shapes: { id: number; weapon: string; until: number }[] }[] = [];
    const unseen: string[] = [];
    const moved: string[] = [];
    let n = 0;
    const next = (): void => {
      const report = sim.step(inputsAt(n));
      n++;
      model.tick(sim.state, report.events);
    };
    // The ride's own steps bound every loop.
    while (n < file.steps && ridden.length < STANDS_RIDDEN) {
      const before = sim.state.clock.tick;
      next();
      const overlay = sim.state.run.overlay;
      if (overlay === null || sim.state.clock.tick === before) continue;
      const stoppedAt = sim.state.clock.tick;
      const watched = (sim.state.shapes ?? []).filter(left).map((sh) => ({ ...sh }));
      if (watched.length === 0) continue;
      const first = shapesNow();
      for (const sh of watched) expect(all(first, sh.id).length, `tick ${stoppedAt}: ${sh.weapon} is in the picture of the step the world stops on`).toBeGreaterThan(0);
      // The stand: the ride's own steps until the world's tick moves.
      let heldSteps = 0;
      while (n < file.steps) {
        next();
        if (sim.state.clock.tick !== stoppedAt) break;
        heldSteps++;
        const now = shapesNow();
        for (const sh of watched) {
          if (JSON.stringify(all(now, sh.id)) !== JSON.stringify(all(first, sh.id))) moved.push(`${sh.weapon} ${sh.id}, stopped at ${stoppedAt}, held step ${heldSteps}`);
        }
      }
      // The world goes on: every tick the rules list a watched shape, the picture lists it live with the rules' ticks.
      const last = Math.max(...watched.map((sh) => sh.until));
      while (n < file.steps && sim.state.clock.tick <= last && sim.state.run.overlay === null) {
        const now = shapesNow();
        for (const sh of watched) {
          const inRules = (sim.state.shapes ?? []).find((s) => s.id === sh.id);
          if (inRules === undefined) continue;
          const items = all(now, sh.id);
          if (items.length === 0 || items.some((it) => it.endAt !== undefined || it.stateSince !== inRules.from || it.until !== inRules.until)) unseen.push(`${sh.weapon} ${sh.id}, stopped at ${stoppedAt}, tick ${sim.state.clock.tick} of ${inRules.from} to ${inRules.until}`);
        }
        next();
      }
      ridden.push({ stoppedAt, kind: overlay.kind, heldSteps, shapes: watched.map((sh) => ({ id: sh.id, weapon: sh.weapon, until: sh.until })) });
    }
    expect(ridden.length, 'the ride holds that many stands that open on a shape with life left').toBe(STANDS_RIDDEN);
    // Each stand is longer than a step: the picture had steps to move in.
    for (const r of ridden) expect(r.heldSteps, `the stand at tick ${r.stoppedAt}`).toBeGreaterThan(0);
    expect(moved, 'a shape with life left moved under a stand').toEqual([]);
    expect(unseen, 'a shape the rules list after a stand is not in the picture as they list it').toEqual([]);
  }, RIDE_MS);
});
