// AN ELITE'S HEALTH MARK AGAINST THE LEAN OF HIS WALK (the lead's gp176 of Dec 10, 2026, 6:35 PM MT: "failing
// test first: a test that holds the height of an elite's bar against the lean").
// WHAT WAS FOUND (Dec 10, 2026, on clips of the Ironclad Captain before and after the lean by the way,
// src/world/bodies/big/way.ts): the scene measures the top a body rests under by asking its painter for a body
// that says no way, no speed and no state (src/scenes/level/model.ts, restTopOf, REST_SPEEDS: the speed "not
// known, which the bodies' painters draw as a walk"). Answered upright, that top was lower than before the lean:
// his mark stood lower over him, and ROSE in the raised tell of his Heavy Cleave by what the rest had lost.
// HELD HERE, on the scene's own model and the demo state's Captain, in every window of Phase 1:
//   1. his mark stands over his feet where the walk at its WHOLE lean puts it (the lean as it was before the
//      way turned it; the walk straight down the screen is that lean), in every step of a second;
//   2. it stands there whichever way he walks: level, down, up and the four between;
//   3. no way he walks draws him higher than that top, so no walk lifts the mark;
//   4. in the raised tell of his Heavy Cleave the mark rises by no more than the tell is drawn over that top.
// The ways are the test's own; the tops are the painter's, asked as the scene asks them. No number of the game
// is typed.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { WorldPainter } from '../../../../src/contracts/world';
import { ZOOM_NONE, ticksOf } from '../../../../src/sim/contract/index';
import type { Enemy } from '../../../../src/sim/contract/index';
import { paintedHealthBarLiftOver } from '../../../../src/scenes/level/bodies';
import { blankItem, bodyLook } from '../../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../../src/scenes/level/kinds';
import { demoScene } from '../../../../src/scenes/level/dev/demo-state';
import { drawnTopOver } from '../../../../src/scenes/level/measure';
import { SceneModel, shareOf } from '../../../../src/scenes/level/model';
import { ANY, frameInfo, lookFor, register, unregister } from '../../../../src/world/index';
import { bodyLines } from '../../../../src/world/bodies/index';
import { CAPTAIN_PART, captainBody } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { installField } from '../../../../src/world/marks/index';
import { drop, hold } from '../../../../src/world/sheets/pack';
import type { PackJson } from '../../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from '../../../scenes/level/run';

/** The limit of a test of this file, in milliseconds: it reads two packs and builds the demo scene some times (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 120_000;
/** Two lengths are one where they part by less than this share of a L: the sums' own rounding, no length of the game. */
const SAME = 1e-9;
/** The steps he is watched walking: a second of the rules, the scene's own measure of a rest (model.ts, restTopOf). */
const WALKED = ticksOf(1);
/** A quarter turn: the way straight down the screen (src/contracts/world.ts, `moveAngle`: "0 to the right, a quarter turn down"). */
const DOWN = Math.PI / 2;
/** The ways he is walked, as a velocity's two shares: level both sides, down, up and the four between. The test's own. */
const WAYS: readonly (readonly [string, number, number])[] = [
  ['level to the right', 1, 0], ['level to the left', -1, 0], ['straight down', 0, 1], ['straight up', 0, -1],
  ['down to the right', 1, 1], ['down to the left', -1, 1], ['up to the right', 1, -1], ['up to the left', -1, -1],
];

const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);
const keys = partKeys(CAPTAIN_PART);
const cleave = captainBody().clips.attacks.find((a) => a.prefix === 'cleave')!;

interface Bed { state: ReturnType<typeof demoScene>['state']; model: SceneModel; captain: Enemy; pixelL: number }
/** The demo state in a window, its Captain found by his look, the scene's model ticked once on it. */
function bed(window: string): Bed {
  const win = windowPx(window);
  const dev = demoScene(aspectOf(window), undefined, ZOOM_NONE);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  model.tick(dev.state, dev.events);
  model.list(dev.state, 0);
  const cam = model.camera;
  const captain = dev.state.enemies.find((e) => !e.gone && bodyLook(e.body).id === keys.look && e.form === keys.form)!;
  expect(captain, `${window}: the demo state holds the Captain`).toBeDefined();
  return { state: dev.state, model, captain, pixelL: 1 / Math.max(win.width / cam.w, win.height / cam.h) };
}

/** One step more of the rules' clock with his velocity as told, and his two items of the picture after it. */
function step(b: Bed, vx: number, vy: number): { body: DrawItem; bar: DrawItem; now: number } {
  b.captain.vel = { x: vx, y: vy };
  b.state.clock.tick++;
  b.model.tick(b.state, []);
  const list = copy(b.model.list(b.state, 0));
  const body = list.find((o) => o.kind === 'enemy' && o.id === b.captain.id && o.windPart !== true)!;
  const bar = list.find((o) => o.kind === 'health' && o.id === b.captain.id)!;
  expect(body, 'his body is listed').toBeDefined();
  expect(bar, 'his health mark is listed').toBeDefined();
  return { body, bar, now: b.state.clock.tick + shareOf(b.state, 0) };
}

/**
 * The highest his walk at one way is drawn over his place in a second, in L: his painter asked as the scene
 * asks it for his rest (a body of his look, form and size that does nothing, of no id, at every whole step of
 * a second, at no pixel), but walking at the speed `speed` the way `way`.
 */
function walkTop(painter: WorldPainter, r: number, speed: number, way: number): number {
  const item = blankItem() as DrawItem & { moveAngle?: number | undefined };
  item.kind = 'enemy';
  item.look = keys.look;
  item.form = keys.form;
  item.size = r;
  item.speed = speed;
  item.moveAngle = way;
  let top = 0;
  for (let now = 0; now < WALKED; now++) top = Math.max(top, drawnTopOver(painter, item, now, 0));
  return top;
}

describe('the health mark of an elite against the lean of his walk', () => {
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    for (const l of bodyLines()) register('enemy', l.look, l.form, l.painter(frameInfo));
    expect(installField()).toBe(true);
  }, TEST_MS);
  afterAll(() => {
    for (const l of bodyLines()) unregister('enemy', l.look, l.form);
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    for (const p of PACKS) drop(p);
  });

  it('stands over the Captain where his walk at its whole lean puts it, in every step of a second, whichever way he walks, in each window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      for (const [way, sx, sy] of WAYS) {
        const b = bed(name);
        const r = b.captain.radius;
        const painter = lookFor('enemy', keys.look, keys.form)!;
        expect(painter, 'a painter answers for the Captain').not.toBeNull();
        const whole = walkTop(painter, r, r, DOWN);
        expect(whole, 'his walk is drawn over his place').toBeGreaterThan(0);
        const stands = paintedHealthBarLiftOver(whole, r);
        for (let t = 0; t < WALKED; t++) {
          const s = step(b, sx * r, sy * r);
          expect(s.body.state, `${name}, ${way}, step ${t}: he walks, in no card`).toBeUndefined();
          expect(Math.abs(s.body.y - s.bar.y - stands), `${name}, ${way}, step ${t}: the mark's middle over his feet, against the whole lean's`).toBeLessThan(SAME);
        }
      }
    }
  }, TEST_MS);

  it('no way he walks draws him higher than the walk at its whole lean: asked of his painter at sixteen ways round, slow and fast', () => {
    const r = bed(PHASE_1_WINDOWS[0]!).captain.radius;
    const painter = lookFor('enemy', keys.look, keys.form)!;
    const whole = walkTop(painter, r, r, DOWN);
    const turns = 16;
    for (let i = 0; i < turns; i++) {
      const way = (i / turns) * 2 * Math.PI - Math.PI;
      for (const speed of [r / turns, r, r * turns]) {
        expect(walkTop(painter, r, speed, way), `the way ${i} of ${turns}, speed ${speed / r} radii a second`).toBeLessThan(whole + SAME);
      }
    }
  }, TEST_MS);

  it('in the raised tell of his Heavy Cleave the mark rises by no more than the tell is drawn over the top of his walk at its whole lean', () => {
    for (const name of PHASE_1_WINDOWS) {
      const b = bed(name);
      const r = b.captain.radius;
      const painter = lookFor('enemy', keys.look, keys.form)!;
      const whole = walkTop(painter, r, r, DOWN);
      const stands = paintedHealthBarLiftOver(whole, r);
      const since = b.state.clock.tick + 1;
      b.captain.act = { state: 'tell', since, until: since + cleave.tell.ticks, card: cleave.names[0]!, dir: { x: 1, y: 0 } };
      const rises: number[] = [];
      let top = 0;
      for (let t = 0; t < cleave.tell.ticks; t++) {
        const s = step(b, 0, 0);
        expect(s.body.state, `${name}, step ${t}: the scene says his tell`).toBe('tell');
        rises.push(s.body.y - s.bar.y - stands);
        top = Math.max(top, drawnTopOver(painter, s.body, s.now, b.pixelL));
      }
      const most = Math.max(0, top - whole);
      rises.forEach((rise, t) => {
        expect(rise, `${name}, step ${t} of the tell: the mark stands no lower than over his walk`).toBeGreaterThan(-SAME);
        expect(rise, `${name}, step ${t} of the tell: the mark's rise, against the ${most / r} radii the tell is drawn over his walk's top`).toBeLessThan(most + SAME);
      });
    }
  }, TEST_MS);
});
