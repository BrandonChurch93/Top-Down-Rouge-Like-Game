// THE FACING BLADE ON A STORED RIDE, AT THE KNIGHT'S FIRST HIT (MARKS 212, Dec 10, 2026; the keeper's row O2552:
// "the dark spike over the knight at his first hit of the stored ride of level 1"; its origin, the knight
// painter's line of Dec 10, 2026, 1:24 AM MT through the keeper: at the knight's first hit of
// replays/la1-1-none-seed-0.json "a dark spike ahead of him is my facing blade (`warning`, look `facing`) ...
// No fault claimed by him").
//
// THE SPIKE IS THE BLADE (src/world/marks/facing.ts; the lead's row of Dec 5, 2026, 10:01 PM MT, on Brandon's
// words of 9:31 PM MT after playing: "I have no way to know where my attack is coming from"; ruled: "one slim
// sliver on the way he rides, CLEAR OF HIS PICTURE ..., still, no pulse, under every body and every danger
// mark"). facing-blade.test.ts holds the painter on a set of the test's own numbers and on items laid by
// hand. THIS FILE HOLDS THE SAME LAW WIRED, NOTHING BY HAND, at the moment of the row: the real rules play the
// stored ride (tests/scenes/level/stored-ride.ts, at the view it was recorded at), the scene's own model
// (src/scenes/level/model.ts, SceneModel) lists every picture, the register's own painter (installMarks,
// lookFor) paints the item as it comes, with the data's numbers (bladeNumbers).
//
// WHAT IT HOLDS, at every step of the field from the ride's first to its first hit of the knight and a few
// steps past it (the hit is FOUND in the ride by the rules' event `riderHit`; no step is typed):
//   - ONE ITEM (warning, facing) at every one of them, at the place of the knight's own item, its angle the
//     way his forward weapons go by the scene's reader of the rules (aim.ts, aimAngle);
//   - UNDER EVERY BODY AND EVERY DANGER MARK: listed before every enemy, the knight, every other warning,
//     every hazard, swing, status mark, health mark, shot and number of the same picture;
//   - TWO PARTS AND NO PICTURE, the hair and the core, both the seam's `tri` turned to the item's angle;
//   - CLEAR OF HIS PICTURE: no point of the core inside the oval about his picture (the data's, by name);
//   - STILL, AND NO PART OF THE HIT: what is laid, told from his place, is ONE thing for each way, at
//     whatever tick; at the hit and after it the blade is the blade of the same way before it.
//
// A HELD LAW, GREEN AT ITS FIRST RUN (no painter is changed by this file and no red is claimed): the row asks
// what the spike is, and the stills of the game's own page (work/reports/marks_painter.md, MARKS 212) show no
// fault of paint in it. Its teeth are proved by unhooking the painter (the report names each).
// No number of the game is typed: the oval and the blade are read by name, the hit is found in the ride.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { aimAngle } from '../../../src/scenes/level/aim';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, lookFor, unregister } from '../../../src/world/index';
import { FACING, FACING_KIND, bladeNumbers } from '../../../src/world/marks/facing';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { RIDE_LIMIT_MS } from './limits';
import { recorder, type Part } from './raster';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The stored ride of the row: land 1, level 1, on the computer's window. */
const RIDE = 'replays/la1-1-none-seed-0.json';
const WINDOW = 'wide';
/** How many steps past the hit are looked at: the test's own patience, no number of the game. */
const PAST_THE_HIT = 24;
/** Everything the order names over the blade: the bodies, the danger marks and what stands over them. */
const OVER_IT: readonly WorldItem['kind'][] = ['enemy', 'rider', 'warning', 'hazard', 'swing', 'status', 'health', 'shot', 'number'];
/** How near two lengths in L, or two ways in radians, are one. */
const NEAR = 1e-9;

afterAll(() => {
  for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
});

interface Seen {
  step: number;
  /** True from the step of the hit on. */
  past: boolean;
  /** How many items of the look the picture lists, and how many things named over the blade stand before it. */
  listed: number;
  before: number;
  /** The blade's item beside the knight's and the rules' way. */
  dx: number;
  dy: number;
  angle: number;
  way: number;
  parts: Part[];
  /** His place, as the knight's own item says it. */
  at: { x: number; y: number };
}

/** The ride to its first hit of the knight and PAST_THE_HIT steps on: every picture of the field. */
function ride(): { seen: Seen[]; hitStep: number; steps: number } {
  installMarks();
  const painter = lookFor(FACING_KIND, FACING.look, '');
  if (painter === null) throw new Error('no painter answers (warning, facing)');
  const { file, sim, inputsAt } = storedRide(RIDE);
  const win = windowPx(WINDOW);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  const seen: Seen[] = [];
  let hitStep = -1;
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps && sim.state.run.end === null; n++) {
    const report = sim.step(inputsAt(sim.state.run.gateTick));
    model.tick(sim.state, report.events);
    const step = n + 1;
    if (hitStep < 0 && report.events.some((e) => e.type === 'riderHit')) hitStep = step;
    if (hitStep >= 0 && step > hitStep + PAST_THE_HIT) break;
    if (sim.state.run.overlay !== null) continue;
    const list = model.list(sim.state, 0);
    const blades = list.filter((d) => d.kind === FACING_KIND && d.look === FACING.look);
    const knight = list.find((d) => d.kind === 'rider');
    if (!knight) throw new Error(`step ${step}: the picture lists no knight`);
    const own = blades[0];
    const index = own ? list.indexOf(own) : list.length;
    const rec = recorder(0, sim.state.clock.tick);
    if (own) painter(own as unknown as WorldItem, rec.sink);
    seen.push({
      step, past: hitStep >= 0, listed: blades.length,
      before: list.slice(0, index).filter((d) => OVER_IT.includes(d.kind as WorldItem['kind'])).length,
      dx: own ? own.x - knight.x : NaN, dy: own ? own.y - knight.y : NaN,
      angle: own ? own.angle : NaN, way: aimAngle(sim.state),
      parts: rec.parts, at: { x: knight.x, y: knight.y },
    });
  }
  return { seen, hitStep, steps: file.steps };
}

/** A part told from his place, so that two pictures of two places can be held together. */
const told = (s: Seen): string => s.parts.map((p) => [p.shape, p.x - s.at.x, p.y - s.at.y, p.sx, p.sy, p.rot, p.colour, p.alpha].map((v) => (typeof v === 'number' ? v.toFixed(7) : v)).join(' ')).join(' | ');
/** A way as a word, so that the ways of the ride can be counted. */
const wayWord = (way: number): string => way.toFixed(7);

describe('the facing blade on the stored ride of land 1, at the knight\'s first hit (the keeper\'s row O2552)', () => {
  let seen: Seen[] = [];
  let hitStep = -1;
  let steps = 0;
  let past: Seen[] = [];
  let before: Seen[] = [];
  // The ride is played once for the file's laws.
  beforeAll(() => {
    ({ seen, hitStep, steps } = ride());
    past = seen.filter((s) => s.past);
    before = seen.filter((s) => !s.past);
  }, RIDE_LIMIT_MS);

  it('the ride holds the moment: a hit of the knight, pictures of the field before it, at it and after it', () => {
    expect(hitStep).toBeGreaterThan(0);
    expect(hitStep).toBeLessThan(steps);
    expect(before.length).toBeGreaterThan(PAST_THE_HIT);
    expect(past.length).toBeGreaterThan(1);
    expect(past[0]!.step).toBe(hitStep);
  });

  it('ONE item of the look at every picture, at the knight\'s own place, its angle the way his forward weapons go', () => {
    expect(seen.filter((s) => s.listed !== 1).map((s) => s.step)).toEqual([]);
    expect(seen.filter((s) => !(Math.abs(s.dx) <= NEAR && Math.abs(s.dy) <= NEAR)).map((s) => s.step)).toEqual([]);
    expect(seen.filter((s) => !(Math.abs(s.angle - s.way) <= NEAR)).map((s) => s.step)).toEqual([]);
  });

  it('under every body and every danger mark: nothing the order names over it is listed before it', () => {
    expect(seen.filter((s) => s.before !== 0).map((s) => s.step)).toEqual([]);
  });

  it('two parts and no picture: the hair and then the core, both the seam\'s tri turned to the item\'s angle', () => {
    const n = bladeNumbers();
    const odd = seen.filter((s) => {
      const [hair, core] = s.parts;
      return s.parts.length !== 2 || !hair || !core || hair.shape !== 'tri' || core.shape !== 'tri'
        || Math.abs(hair.rot - s.angle) > NEAR || Math.abs(core.rot - s.angle) > NEAR
        || core.colour !== n.core || hair.colour !== n.hair
        || Math.abs(core.sx - n.longL) > NEAR || Math.abs(core.sy - n.wideL) > NEAR;
    });
    expect(odd.map((s) => s.step)).toEqual([]);
  });

  it('clear of his picture: no point of the core lies inside the oval about his picture, the data\'s by name', () => {
    const n = bladeNumbers();
    const inside: number[] = [];
    for (const s of seen) {
      const core = s.parts[1];
      if (!core) { inside.push(s.step); continue; }
      const ux = Math.cos(core.rot);
      const uy = Math.sin(core.rot);
      let least = Infinity;
      // Along the tri from its foot to its point, and across it to both of its sides.
      for (let i = 0; i <= 20; i++) {
        const along = -0.5 + i / 20;
        const halfV = 0.5 * (0.5 - along);
        for (const v of [-halfV, 0, halfV]) {
          const dx = core.x + ux * along * core.sx - uy * v * core.sy - s.at.x;
          const dy = core.y + uy * along * core.sx + ux * v * core.sy - s.at.y;
          least = Math.min(least, (dx / n.halfWideL) ** 2 + ((dy + n.upL) / n.halfHighL) ** 2);
        }
      }
      if (!(least >= 1)) inside.push(s.step);
    }
    expect(inside).toEqual([]);
  });

  it('still, and no part of the hit: told from his place the blade is one thing for each way, and at the hit and after it the blade of that way before it', () => {
    const byWay = new Map<string, string>();
    for (const s of before) {
      const word = wayWord(s.angle);
      const first = byWay.get(word);
      if (first === undefined) byWay.set(word, told(s));
      else expect(told(s), `step ${s.step}`).toBe(first);
    }
    // The ride turns him before the hit: the law is held on more ways than one.
    expect(byWay.size).toBeGreaterThan(1);
    // The way he is hit on stood before the hit, so the hit's blade has a blade to be held to.
    expect(byWay.has(wayWord(past[0]!.angle))).toBe(true);
    for (const s of past) {
      const want = byWay.get(wayWord(s.angle));
      if (want !== undefined) expect(told(s), `step ${s.step}`).toBe(want);
    }
    expect(told(past[0]!)).not.toBe('');
  });
});
