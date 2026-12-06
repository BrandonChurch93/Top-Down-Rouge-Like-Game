// THE JOIN OF A DISPLAY SETTING AND THE FIELD (the mapper's row O1706: "The mount's health bar from Settings to
// the field: one test owed by the contract's builder at the next join"; the lead's first row of T51, Dec 5,
// 2026, 11:56 PM MT: "a player who turns ... Damage numbers or the Health bar under the mount in Settings sees
// no change on the field"). Each side has its own test with a stand-in for the other: the app's teller with a
// scene that only listens (tests/app/display-doors.test.ts), the scene's door with a hand that calls it
// (tests/scenes/level/mount-bar-door.test.ts). Here both are the real ones: the app's store keeps the setting,
// the app's teller (src/app/display-doors.ts, DisplayDoors) hands it through the contract's optional member
// (src/contracts/level-scene.ts), and the level's own view (src/scenes/level/view.ts, LevelView) says what the
// field holds. Of the five doors the view answers for two by a reader of its own, the Health bar under mount
// and the Damage numbers: those two are held here; the other three have no reader on the view.
// No number and no word of the game is typed: every value is a row of the plan's settings as the app reads
// it (valuesOf), and the start is the data's.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { DISPLAY_DOORS, DisplayDoors, valuesOf } from '../../../src/app/display-doors';
import type { TakesDisplay } from '../../../src/app/display-doors';
import { settingFlag, settingWord } from '../../../src/data/index';
import { flagWords } from '../../../src/ui/settings-rows';
import { installField } from '../../../src/world/marks/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { readLimit } from './limits';

// The file reads a committed pack and makes the level's view.
readLimit();

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
beforeAll(async () => {
  hold(COMMON);
  expect(installField()).toBe(true);
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});
afterAll(() => {
  drop(COMMON);
  vi.unstubAllGlobals();
});

/** The two settings of this file, by the plan's names, as the app's list of doors holds them. */
const BAR = 'show_mount_health_bar';
const NUMBERS = 'damage_numbers';
const [ON] = flagWords();

/** A fresh store, a fresh teller and a fresh view, and the telling as the page does it: the store read by name. */
function joined(): { core: ReturnType<typeof makeCore>; view: InstanceType<ViewModule['LevelView']>; tell: () => void } {
  const core = makeCore(WINDOW_NAMES[0]!);
  const view = new viewModule.LevelView();
  const doors = new DisplayDoors();
  // tsc holds the join's form: the level's own view is a scene that takes the five.
  const scene: TakesDisplay = view;
  return { core, view, tell: () => doors.tell(scene, (name) => core.store.setting(name)) };
}

describe('a display setting of the player reaches the level\'s own field: the app\'s store, the app\'s teller and the scene\'s view, all three the real ones', () => {
  it('the two settings are among the app\'s doors, and the view has the member of each', () => {
    const { view } = joined();
    for (const setting of [BAR, NUMBERS]) {
      const door = DISPLAY_DOORS.find((d) => d.setting === setting);
      expect(door, setting).toBeDefined();
      expect([setting, typeof view[door!.member]]).toEqual([setting, 'function']);
      expect(valuesOf(setting).length, `${setting}: more values than one`).toBeGreaterThan(1);
    }
  });

  it('a fresh store and a fresh view agree before anything is told and after the first telling: the Health bar under mount stands at the data\'s start', () => {
    const { core, view, tell } = joined();
    expect(core.store.setting(BAR) === ON).toBe(settingFlag(BAR));
    expect(view.fieldMountHealthBar()).toBe(settingFlag(BAR));
    tell();
    expect(view.fieldMountHealthBar()).toBe(settingFlag(BAR));
  });

  it('the Health bar under mount: every value its row can take, set in the store, is on the field at the next telling, and the first again', () => {
    const { core, view, tell } = joined();
    tell();
    const first = core.store.setting(BAR);
    const others = valuesOf(BAR).filter((value) => value !== first);
    expect(others.length).toBeGreaterThan(0);
    for (const value of [...others, first]) {
      const before = view.fieldMountHealthBar();
      core.store.setSetting(BAR, value);
      // Not before the telling: the store does not reach the field by itself.
      expect([value, view.fieldMountHealthBar()]).toEqual([value, before]);
      tell();
      expect([value, view.fieldMountHealthBar()]).toEqual([value, value === ON]);
    }
    // Off and on were both met: the field moved.
    expect(new Set([...others, first].map((value) => value === ON)).size).toBe(flagWords().length);
  });

  it('a fresh store and a fresh view agree on the Damage numbers before anything is told and after the first telling: the data\'s start', () => {
    const { core, view, tell } = joined();
    expect(core.store.setting(NUMBERS)).toBe(settingWord(NUMBERS));
    expect(view.fieldDamageNumbers()).toBe(settingWord(NUMBERS));
    tell();
    expect(view.fieldDamageNumbers()).toBe(settingWord(NUMBERS));
  });

  it('the Damage numbers: every word its row can take, set in the store, is the field\'s word at the next telling, and the first again', () => {
    const { core, view, tell } = joined();
    tell();
    const first = core.store.setting(NUMBERS);
    const others = valuesOf(NUMBERS).filter((value) => value !== first);
    expect(others.length).toBeGreaterThan(0);
    for (const value of [...others, first]) {
      core.store.setSetting(NUMBERS, value);
      tell();
      expect(view.fieldDamageNumbers()).toBe(value);
    }
  });

  it('one setting moved moves the other not: the bar turned leaves the numbers\' word, and the word changed leaves the bar', () => {
    const { core, view, tell } = joined();
    tell();
    const word = view.fieldDamageNumbers();
    const bar = view.fieldMountHealthBar();
    core.store.setSetting(BAR, valuesOf(BAR).find((value) => value !== core.store.setting(BAR))!);
    tell();
    expect(view.fieldDamageNumbers()).toBe(word);
    expect(view.fieldMountHealthBar()).toBe(!bar);
    core.store.setSetting(NUMBERS, valuesOf(NUMBERS).find((value) => value !== core.store.setting(NUMBERS))!);
    tell();
    expect(view.fieldMountHealthBar()).toBe(!bar);
    expect(view.fieldDamageNumbers()).not.toBe(word);
  });
});
