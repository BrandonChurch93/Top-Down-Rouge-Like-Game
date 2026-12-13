// THE STEEL LINE'S PULSE IN A STORED RIDE (the keeper's row O599, lot RO of Dec 12, 2026, 1:02 AM MT: "a test that names the
// Steel 3 pulse in the ride you found (replays/la1-1-all-seed-0.json), read only, nothing stored").
//
// The pulse is the third stage of the mount's steel line (game-plan/BALANCE-build.md l.148, `mutation_steel_ironclad`: "reactive
// pulse radius, requested push L and cooldown s"): the rules lay a circle at the knight for ONE tick (src/sim/weapons/mutation.ts)
// and the scene lists it, and a capsule for every body it pushed, under the kind `shape` with the look `mutation_steel`
// (src/world/effects/mutations.ts, the head). Until this test nothing of the tree said a stored ride ever reaches it.
//
// WHAT IT HOLDS, on the ride made again by the real rules at the view it was recorded at (tests/scenes/level/stored-ride.ts, the
// scenes' helper, read and not changed):
//   1. the ride REACHES the pulse: on some step the rules list a shape of the weapon `mutation_steel`;
//   2. on that step it is ONE circle, at the knight's place, no smaller than the radius the data names (the second number of
//      `mutation_steel_ironclad`; the rules widen it by the mount's own share, src/sim/weapons/mutation.ts, `radius * m.pw.G`:
//      MEASURED in this ride 2.1875 L beside the data's 1.75), listed for that tick alone;
//   3. the scene lists it: one item of the kind `shape` and the look `mutation_steel` on the circle, with the rules' id, place
//      and radius, and one on a capsule for every body pushed, from the knight's place to a place off it;
//   4. the effects' own line for that look lays paint on each of them in the pictures that follow (the scene keeps the shape
//      for its shown life; each picture is painted from the scene's own item of that step, at the rules' tick of that step):
//      the crescents at the circle's middle and never wider than the circle of the rules, one streak a pushed body.
// The step is the RIDE's fact and not the game's: it is found, not typed, and said in the failure's line where one fails.
// MEASURED on agent/world-effects-looks over main c8fa7029 (Dec 12, 2026, 1:19 AM MT): step 16871, the world's tick 16449,
// 1 circle and 2 capsules. A ride
// stored anew may reach it on another step; the test then holds on that step. A ride that reaches it no more is a red here, and
// the row is open again: the other rides of replays/ that reach it were, on the same tree, la7-5-all-seed-0 alone.
//
// READ ONLY: no file is written, no ride stored. The book is the test's own (every key of the pulse's part answered by a square
// of the pulse's own width), since the pack is Q1's and a test of the painter's place needs no pixel of it.
//
// Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumbers } from '../../../src/data/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { mutationLines, sunderLifeTicks } from '../../../src/world/effects/index';
import { MUTATION_STEEL, PULSE, PULSE_PART } from '../../../src/world/effects/mutations';
import type { FrameBook } from '../../../src/world/effects/steel';
import { storedRide } from '../../scenes/level/stored-ride';

// A real loop of the rules over a stored ride: its time limit is a named number of its own (the lead's rule of Dec 4, 2026,
// 1:22 AM MT: at least 240,000 ms for a test that plays the real loop; none stands on vitest's own).
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

const RIDE = 'replays/la1-1-all-seed-0.json';
/** How near two lengths in L are one: the test's own, no number of the game. */
const NEAR = 1e-9;

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; alpha: number; add: boolean };
function paint(painter: WorldPainter, item: WorldItem, now: number): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now,
    add: () => { throw new Error('a painted piece lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, _rot: number, _tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, alpha, add: add === true }); },
  };
  painter(item, sink as unknown as WorldSink);
  return laid;
}

interface Found {
  step: number;
  tick: number;
  knight: { x: number; y: number };
  rules: { id: number; kind: string; x: number; y: number; r: number; from: number; until: number }[];
  items: DrawItem[];
  /** The scene's items of the look on the steps that follow, each with the rules' tick of its step. */
  after: { tick: number; items: DrawItem[] }[];
}

/** The first step of the ride on which the rules list a shape of the steel line, with the scene's list of that step. */
function firstPulse(): { found: Found | null; steps: number } {
  const { file, sim, inputsAt } = storedRide(RIDE);
  const model = new SceneModel();
  // Bound: the ride's own steps.
  for (let n = 0; n < file.steps; n++) {
    const report = sim.step(inputsAt(n));
    model.tick(sim.state, report.events);
    const mine = (sim.state.shapes ?? []).filter((sh) => sh.weapon === MUTATION_STEEL);
    if (mine.length === 0) continue;
    const items = model.list(sim.state, 0).filter((it) => it.kind === 'shape' && it.look === MUTATION_STEEL).map((it) => ({ ...it }));
    const rules = mine.map((sh) => {
      const g = sh.shape as { kind: string; x?: number; y?: number; r?: number };
      return { id: sh.id, kind: g.kind, x: g.x ?? NaN, y: g.y ?? NaN, r: g.r ?? NaN, from: sh.from, until: sh.until };
    });
    const found: Found = { step: n, tick: sim.state.clock.tick, knight: { x: sim.state.rider.pos.x, y: sim.state.rider.pos.y }, rules, items, after: [] };
    // The pictures that follow, for the shown life of a mutation's flash (index.ts, sunderLifeTicks: by name) and no longer;
    // bound besides by the ride's own steps.
    for (let k = 1, m = n + 1; k <= sunderLifeTicks() && m < file.steps; k++, m++) {
      const next = sim.step(inputsAt(m));
      model.tick(sim.state, next.events);
      found.after.push({ tick: sim.state.clock.tick, items: model.list(sim.state, 0).filter((it) => it.kind === 'shape' && it.look === MUTATION_STEEL).map((it) => ({ ...it })) });
    }
    return { found, steps: file.steps };
  }
  return { found: null, steps: file.steps };
}

describe('the steel line\'s pulse in the stored ride of land 1, level 1, with every pick taken', () => {
  const { found, steps } = firstPulse();
  const radius = settingNumbers('mutation_steel_ironclad')[1] ?? 0;
  const at = found ? `step ${found.step} of ${steps}, the world's tick ${found.tick}` : `no step of ${steps}`;

  it('the ride reaches the pulse: on a step of it the rules list a shape of the weapon mutation_steel', () => {
    expect(found, `${RIDE} lists no shape of ${MUTATION_STEEL} on any of its ${steps} steps`).not.toBeNull();
  });

  it('there the rules lay ONE circle, at the knight, of the radius the data names, for that tick alone', () => {
    if (!found) throw new Error('the ride does not reach the pulse');
    expect(radius, 'the data names a radius of the pulse').toBeGreaterThan(0);
    const circles = found.rules.filter((s) => s.kind === 'circle');
    expect(circles.length, at).toBe(1);
    const c = circles[0]!;
    expect(c.r, `${at}: the circle's radius ${c.r} beside the data's ${radius}`).toBeGreaterThanOrEqual(radius - NEAR);
    expect(Math.hypot(c.x - found.knight.x, c.y - found.knight.y), `${at}: the circle's middle beside the knight`).toBeLessThan(NEAR);
    expect([c.from, c.until], at).toEqual([found.tick, found.tick]);
  });

  it('the scene lists it under the kind shape and the look mutation_steel: the circle with the rules\' id, place and radius, and a capsule from the knight to every body pushed', () => {
    if (!found) throw new Error('the ride does not reach the pulse');
    const c = found.rules.find((s) => s.kind === 'circle')!;
    const circles = found.items.filter((it) => it.shape === 'circle');
    const capsules = found.items.filter((it) => it.shape === 'capsule');
    expect(circles.length, at).toBe(1);
    expect(circles.length + capsules.length, `${at}: every item of the look is the circle or a capsule`).toBe(found.items.length);
    const item = circles[0]!;
    expect(item.id, at).toBe(c.id);
    expect(Math.hypot(item.x - c.x, item.y - c.y), at).toBeLessThan(NEAR);
    expect(Math.abs(item.size - c.r), at).toBeLessThan(NEAR);
    for (const cap of capsules) {
      expect(Math.hypot(cap.x - found.knight.x, cap.y - found.knight.y), `${at}: a capsule begins at the knight`).toBeLessThan(NEAR);
      expect(Math.hypot(cap.x2 - cap.x, cap.y2 - cap.y), `${at}: a capsule ends at a body, off the knight`).toBeGreaterThan(0);
      expect(cap.size, `${at}: a capsule carries the body's radius`).toBeGreaterThan(0);
    }
  });

  it('the effects\' line of the look lays paint on each: the crescents inside the circle of the rules, one streak on every capsule', () => {
    if (!found) throw new Error('the ride does not reach the pulse');
    // The test's own book: every key of the pulse's part a square of the pulse's own width, held at its middle.
    const book: FrameBook = (name) => (name.startsWith(`${PULSE_PART}/`) ? { wL: 2 * radius, hL: 2 * radius, ax: 0.5, ay: 0.5 } : null);
    const line = mutationLines(book).find((l) => l.look === MUTATION_STEEL);
    expect(line, 'the effects name a line of the look').toBeDefined();
    const painter = line!.painter;
    const circleId = found.items.find((it) => it.shape === 'circle')!.id;
    const pushed = found.items.filter((it) => it.shape === 'capsule').map((it) => it.id);
    let crescents = 0;
    const streaked = new Set<number>();
    for (const picture of [{ tick: found.tick, items: found.items }, ...found.after]) {
      const where = `${at}, the picture of tick ${picture.tick}`;
      for (const it0 of picture.items) {
        const laid = paint(painter, it0 as unknown as WorldItem, picture.tick);
        if (laid.length === 0) continue;
        if (it0.id === circleId) {
          crescents++;
          expect(laid.length, where).toBe(PULSE.crescents);
          for (const p of laid) {
            expect(p.frame.startsWith(`${PULSE_PART}/crescent-`), `${where}: ${p.frame}`).toBe(true);
            expect(Math.hypot(p.x - it0.x, p.y - it0.y), `${where}: a crescent is laid at the circle's middle`).toBeLessThan(NEAR);
            expect(Math.abs(p.sx), `${where}: a crescent is no wider than the circle of the rules`).toBeLessThanOrEqual(2 * it0.size + NEAR);
            expect(p.alpha, where).toBeGreaterThan(0);
            expect(p.add, `${where}: the pulse is paint, not light`).toBe(false);
          }
        } else {
          expect(laid.length, `${where}: one streak a pushed body`).toBe(1);
          expect(laid[0]!.frame, where).toBe(`${PULSE_PART}/streak`);
          streaked.add(it0.id);
        }
      }
    }
    expect(crescents, `${at}: the pulse's circle is painted in a picture of its shown life (${found.after.length} followed)`).toBeGreaterThan(0);
    expect([...streaked].sort(), `${at}: every pushed body's streak is painted in one`).toEqual([...pushed].sort());
  });
});
