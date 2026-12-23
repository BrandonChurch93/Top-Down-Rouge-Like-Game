// THE KNIGHT'S OWN PICTURE NEVER COVERS THE BAR UNDER HIS MOUNT (the lead's row of Dec 6, 2026, 10:34 PM MT,
// on the effects painter's finding on main 6315bbcc: "AT THE PICTURE OF A HIT THE KNIGHT'S WHITE SHAPE IS
// DRAWN ABOUT 12 PX LOWER THAN THE STEP BEFORE AND COVERS HIS OWN HEALTH BAR for that picture ... 10 px of the
// bar's red found under him against 471 at tick 961; with his picture hidden on the same tick the bar stands
// whole").
// WHAT LAYS IT: his painter throws his picture at a hit, away from who dealt it (src/world/rider/index.ts,
// poseAt: `rider_hit_recoil_L` over `rider_hit_recoil_s`; game-plan/BALANCE-feel.md l.252, "a crisp visual
// flinch offset ... away from the attacker"). The bar's top stands on the lower edge of his ground shadow
// (mount-bar.ts: half `contact_shadow_h_L` under his place), and the throw is longer than that: a hit dealt
// from straight over him throws his picture down onto the bar. The scene listed the bar right before his
// item, so his picture, and the white of his flash, lay over it.
// THE CURE (the scene's pick, said to the lead at 10:41 PM MT): the bar is listed right AFTER his own item:
// over his picture, still over every enemy's body and health mark and under every damage number (the lead's
// ruling of Dec 5, 2026, 4:23 PM MT: "listed above the bodies and under the damage numbers"). The plan
// names no layer of the bar against his picture (game-plan/GAME-PLAN-settings.md l.32).
// Held here, in the four windows of Phase 1, at every step of the throw and at two parts of a picture:
//  - RED CONTROL, by his painter's own rule: at the step of such a hit his picture is thrown down past the
//    bar's top; a hit dealt from under him throws it up and away from the bar;
//  - the bar's item is listed right after his own: nothing of his picture is laid over it.
// WHAT THIS IS NOT: a measure of pixels on a page. It holds the order the painters are called in, and that
// the fault's cause is real by the painter's own answer.
// Not a test of the view: the bed is laid at a view of 1 by name. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { asWorldItem, isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { MOUNT_BAR_LOOK } from '../../../src/scenes/level/mount-bar';
import { ANY, unregister } from '../../../src/world/index';
import { healthTopL } from '../../../src/world/marks/field';
import { installField } from '../../../src/world/marks/index';
import { poseAt, riderPlan } from '../../../src/world/rider/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: it reads a committed pack. */
const TEST_MS = 60_000;
const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
beforeAll(() => {
  hold(COMMON);
  expect(installField()).toBe(true);
});
afterAll(() => {
  unregister('number', ANY, ANY);
  unregister('health', ANY, ANY);
  drop(COMMON);
});

const R = riderRadius();
/** The throw's length in steps: the plan's own, and the bound of the test's loop. */
const THROW = ticksOf(settingNumber('rider_hit_recoil_s'));
const PARTS = [0, 1] as const;
const isBar = (it: DrawItem): boolean => it.kind === 'health' && it.look === MOUNT_BAR_LOOK;

interface Bed { state: State; model: SceneModel; dealer: number }
/** The demo's crowd with one body moved straight over the knight (`over` 1) or straight under him (-1), which deals the hit. */
function bed(name: (typeof PHASE_1_WINDOWS)[number], over: 1 | -1): Bed {
  const state = demoScene(aspectOf(name), undefined, ZOOM_NONE).state;
  state.hazards = [];
  const body = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
  body.pos.x = state.rider.pos.x;
  body.pos.y = state.rider.pos.y - over * R * 4;
  const model = new SceneModel();
  model.setMountHealthBar(true);
  model.setDamageNumbers('all');
  model.tick(state, []);
  return { state, model, dealer: body.id };
}
/** One step of the rules' clock; at the first, the hit. */
function step(b: Bed, hit: boolean): void {
  b.state.clock.tick++;
  const events: SimEvent[] = hit ? [{ type: 'riderHit', tick: b.state.clock.tick, class: 'Hit', raw: 1, taken: 1, attack: 'a test blow', from: b.dealer }] : [];
  b.model.tick(b.state, events);
}

describe('the knight\'s own picture never covers the bar under his mount', () => {
  it('RED CONTROL: the peak helm throw exceeds the gap to the bar on a downward hit; an upward hit reverses it', () => {
    for (const name of PHASE_1_WINDOWS) {
      for (const over of [1, -1] as const) {
        const b = bed(name, over);
        step(b, true);
        const list = copy(b.model.list(b.state, 0));
        const knight = list.find(isKnight)!;
        const bar = list.find(isBar)!;
        expect(knight.hitAt, name).toBe(b.state.clock.tick);
        const first = poseAt(asWorldItem(knight), knight.hitAt!);
        expect(Math.hypot(first.dx, first.dy)).toBe(0);
        const pose = poseAt(asWorldItem(knight), knight.hitAt! + riderPlan().recoilTicks / 2);
        expect(Math.abs(pose.dy)).toBeCloseTo(settingNumber('rider_hit_recoil_L'), 10);
        // How far under his place the bar's top stands, and how far down his painter throws his picture.
        const room = bar.y - healthTopL(bar.size) - knight.y;
        expect(room, name).toBeGreaterThan(0);
        if (over === 1) expect(pose.dy, `${name}: thrown down`).toBeGreaterThan(room);
        else expect(pose.dy, `${name}: thrown up`).toBeLessThan(0);
      }
    }
  }, TEST_MS);

  it('the bar is listed right after his own item, at every step of a hit\'s throw and with no hit: over his picture, over every body, under every number', () => {
    for (const name of PHASE_1_WINDOWS) {
      const b = bed(name, 1);
      // The step before the hit, the hit's, and every step of the throw after it.
      for (let s = -1; s <= THROW; s++) {
        if (s >= 0) step(b, s === 0);
        for (const a of PARTS) {
          const list = copy(b.model.list(b.state, a));
          const where = `${name}, step ${s}, ${a}`;
          const bars = list.filter(isBar);
          expect(bars.length, where).toBe(1);
          const at = list.indexOf(bars[0]!);
          const knight = list.findIndex(isKnight);
          expect(knight, where).toBeGreaterThanOrEqual(0);
          expect(at, where).toBe(knight + 1);
          let lastBody = -1;
          let firstNumber = list.length;
          list.forEach((it, i) => {
            if ((it.kind === 'enemy' && !it.windPart) || (it.kind === 'health' && !isBar(it))) lastBody = i;
            if (it.kind === 'number' && i < firstNumber) firstNumber = i;
          });
          expect(lastBody, where).toBeGreaterThan(0);
          expect(at, where).toBeGreaterThan(lastBody);
          expect(at, where).toBeLessThan(firstNumber);
        }
      }
    }
  }, TEST_MS);
});
