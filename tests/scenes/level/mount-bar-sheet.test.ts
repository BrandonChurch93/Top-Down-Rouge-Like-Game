// THE HEALTH BAR UNDER THE MOUNT, THE SHEET'S STAND-IN (the lead's working ruling of Dec 5, 2026, 3:17 PM MT:
// "a thin bar centred under the mount, just below the lower edge of his ground shadow so that it never lies
// on the horses legs; one fixed length of about the mounts body breadth at every health; the height and the
// dark surround of the enemy health mark (the marks painters painter ..., not painted anew); the fill ...
// emptying from the right as the HUDs bar does; no number; shown through the whole ride while the setting is
// on ..., gone with the knight when he falls. THE ONE THING I DO NOT RULE BLIND: whether it is drawn over
// the bodies near him or under them. A SHEET FIRST, nothing wired"). The scene lists it for the sheet's page
// alone (SceneModel.mountBarDev); the game lists none until the lead rules.
// No number of the game is typed: the shadow's width and height are the plan's settings, the mark's measures
// the marks' painter's own answers.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { laidBoxOf } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { MOUNT_BAR_ID, MOUNT_BAR_WAYS } from '../../../src/scenes/level/mount-bar';
import { ANY, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: it reads a committed pack. */
const TEST_MS = 60_000;
/** How near two lengths in L are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;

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

/** The list of one picture of the demo scene, the bar laid the way named (null: as the game is). */
function listed(way: string | null, hpShare = 1): { items: DrawItem[]; bars: DrawItem[]; rider: { x: number; y: number } } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  state.rider.hp = state.rider.maxHp * hpShare;
  const model = new SceneModel();
  model.mountBarDev = way;
  model.tick(state, dev.events);
  const items = copy(model.list(state, 1));
  return { items, bars: items.filter((it) => it.kind === 'health' && it.id === MOUNT_BAR_ID), rider: { ...state.rider.pos } };
}

/** An enemy's body or its health mark; not the striking part of a winding body, which the stand-in lays as a second item over the knight (model.ts, winders). */
const isBody = (it: DrawItem): boolean => (it.kind === 'enemy' && !it.windPart) || (it.kind === 'health' && it.id !== MOUNT_BAR_ID);

describe('the health bar under the mount, a sheet\'s stand-in (nothing wired)', () => {
  it('the game lists none: no setting is read, the bar is the sheet page\'s alone', () => {
    expect(listed(null).bars).toEqual([]);
    expect(new SceneModel().mountBarDev).toBeNull();
    expect([...MOUNT_BAR_WAYS].sort()).toEqual(['over', 'under']);
    expect(() => { const m = new SceneModel(); m.mountBarDev = 'a word of no way'; m.tick(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state, []); m.list(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state, 1); }).toThrow(/mount/);
  }, TEST_MS);

  it('one bar, centred under him: as long as his ground shadow is wide, its top at the shadow\'s lower edge; the same at every health, and its item carries the share left', () => {
    const wide = settingNumber('contact_shadow_w_L');
    const tall = settingNumber('contact_shadow_h_L');
    const lengths: number[] = [];
    for (const way of MOUNT_BAR_WAYS) for (const share of [1, 1 / 2, 1 / 10]) {
      const got = listed(way, share);
      expect(got.bars.length, `${way}, ${share}`).toBe(1);
      const bar = got.bars[0]!;
      expect(bar.x).toBe(got.rider.x);
      expect(bar.value).toBeCloseTo(share);
      const box = laidBoxOf(bar, 0, null, { x0: 0, y0: 0, x1: 0, y1: 0 })!;
      expect(box).not.toBeNull();
      expect((box.x0 + box.x1) / 2, 'centred').toBeCloseTo(0);
      expect(box.x1 - box.x0, 'as long as the shadow is wide').toBeCloseTo(wide);
      expect(Math.abs(bar.y + box.y0 - (got.rider.y + tall / 2)), 'its top at the shadow\'s lower edge').toBeLessThan(NEAR);
      lengths.push(box.x1 - box.x0);
    }
    expect(new Set(lengths.map((l) => l.toFixed(9))).size, 'one length at every health').toBe(1);
  }, TEST_MS);

  it('under: listed before every enemy\'s body; over: after every enemy\'s body and health mark, and before the knight\'s own item', () => {
    const under = listed('under').items;
    const firstBody = under.findIndex(isBody);
    expect(firstBody).toBeGreaterThan(0);
    expect(under.findIndex((it) => it.kind === 'health' && it.id === MOUNT_BAR_ID)).toBeLessThan(firstBody);
    const over = listed('over').items;
    const at = over.findIndex((it) => it.kind === 'health' && it.id === MOUNT_BAR_ID);
    let lastBody = -1;
    let knight = -1;
    over.forEach((it, i) => { if (isBody(it)) lastBody = i; if (it.kind === 'rider') knight = i; });
    expect(lastBody).toBeGreaterThan(0);
    expect(at).toBeGreaterThan(lastBody);
    expect(at).toBeLessThan(knight);
    // Nothing else of the list moves for it.
    const bare = listed(null).items;
    for (const items of [under, over]) expect(items.filter((it) => !(it.kind === 'health' && it.id === MOUNT_BAR_ID))).toEqual(bare);
  }, TEST_MS);

  it('gone with the knight when he falls', () => {
    for (const way of MOUNT_BAR_WAYS) expect(listed(way, 0).bars, way).toEqual([]);
  }, TEST_MS);
});
