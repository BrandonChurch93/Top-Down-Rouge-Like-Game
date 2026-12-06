// THE ONE TEST OF THE FIVE DISPLAY SETTINGS ON THE FIELD (the lead's order of Dec 5, 2026, 11:55 PM MT, the
// first row of T51: "the app's call and your ONE test in one join"; the finding of 11:54 PM MT: no line of
// src/app called the scene's five doors, so a player who turned Damage numbers, Screen shake, Effect
// brightness, Blood or the Health bar under mount in Settings saw no change on the field). Three builders
// meet here and each holds its own part elsewhere: the contract's five optional members
// (src/contracts/level-scene.ts; tests/sim/integration/level-scene-display-doors.test.ts and
// level-scene-mount-bar.test.ts), the app's teller (src/app/display-doors.ts; tests/app/display-doors.test.ts,
// against a listening scene), the scene's doors (src/scenes/level/view.ts; tests/scenes/level/*-door.test.ts,
// each told by hand). THIS test alone goes the whole way: a setting is set in the app's own Settings store,
// the app's own teller tells the level's REAL scene, and the field is read where a player meets it: the word
// in force for the numbers, the bar under the mount, the shake of the picture of a hit, and the blood and the
// brightness as a painter of the field is handed them in a drawn picture.
// The settings are the plan's rows (game-plan/GAME-PLAN-settings.md l.32 to l.38). No number of the game is
// typed: every value is a value the setting's own row can take (valuesOf), the flag's word is the data's, and
// the shake at a value is the shake at the row's top by the value's share of the top.
// This test is not about the view: its bed is laid at a view of 1 by name (ZOOM_NONE).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DISPLAY_DOORS, DisplayDoors, valuesOf } from '../../../src/app/display-doors';
import type { WorldPainter } from '../../../src/contracts/world';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { flagWords } from '../../../src/ui/settings-rows';
import { ANY, register, unregister } from '../../../src/world/index';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from '../../scenes/level/run';
import { readLimit } from './limits';

readLimit();

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

const NUMBERS = 'damage_numbers';
const SHAKE = 'screen_shake_pct';
const BRIGHT = 'vfx_brightness_pct';
const BLOOD = 'blood_effects';
const BAR = 'show_mount_health_bar';
const FIVE = [NUMBERS, SHAKE, BRIGHT, BLOOD, BAR];
/** The stored word of a flag that is on (src/ui/settings-rows.ts: the data's two words of a flag, on first). */
const [ON] = flagWords();
const WINDOW = PHASE_1_WINDOWS[0];

/** The field as a player meets it after a picture of a tick the knight is hit in. */
interface Field {
  /** The word of the Damage numbers in force. */
  numbers: string;
  /** Whether the health bar under the mount is shown. */
  bar: boolean;
  /** The most the picture is moved by the shake, in L. */
  shake: number;
  /** The blood and the brightness as the knight's painter was handed them; absent where the scene handed none. */
  blood: boolean | undefined;
  brightness: number | undefined;
  /** How many times a painter of the field was called in the picture. */
  painted: number;
  /** Each setting as the store holds it at the reading. */
  stored: Record<string, string | number>;
}

/**
 * One whole way: a fresh Settings store and a fresh REAL scene, told once before the first picture as the app
 * tells it (src/app/game.ts, tellDisplay); then `setting` set to `value` in the store (none: nothing is set)
 * and the scene told again; then a tick the knight is hit in, a picture, and the field read.
 */
function fieldAfter(setting?: string, value?: string | number): Field {
  const core = makeCore(WINDOW_NAMES[0]!);
  const read = (name: string): string | number => core.store.setting(name);
  const scene = new viewModule.LevelView();
  const px = windowPx(WINDOW);
  scene.resize(px.width, px.height);
  const doors = new DisplayDoors();
  doors.tell(scene, read);
  if (setting !== undefined && value !== undefined) {
    core.store.setSetting(setting, value);
    doors.tell(scene, read);
  }
  const state = demoScene(aspectOf(WINDOW), undefined, ZOOM_NONE).state;
  const seen: Pick<Field, 'blood' | 'brightness' | 'painted'> = { blood: undefined, brightness: undefined, painted: 0 };
  const painter: WorldPainter = (_item, sink) => {
    seen.painted++;
    seen.blood = sink.blood;
    seen.brightness = sink.brightnessPct;
  };
  register('rider', ANY, ANY, painter);
  try {
    const hit: SimEvent = { type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: 1, taken: 1, attack: 'a test hit', from: -1 };
    scene.tick(state, [hit]);
    scene.draw(state, 1);
    const stored: Record<string, string | number> = {};
    for (const name of FIVE) stored[name] = read(name);
    return { numbers: scene.fieldDamageNumbers(), bar: scene.fieldMountHealthBar(), shake: scene.shake().amplitudeL, ...seen, stored };
  } finally {
    unregister('rider', ANY, ANY);
    scene.destroy();
  }
}

/** The top of the Screen shake's row, and the shake of the picture at it. */
function shakeAtTop(): { top: number; shake: number } {
  const top = Number(valuesOf(SHAKE).at(-1));
  return { top, shake: fieldAfter(SHAKE, top).shake };
}

/** The field holds what the store holds, each of the five in its own form. */
function expectFieldIsStore(field: Field, whole: { top: number; shake: number }, where: string): void {
  expect(field.painted, `${where}: a painter of the field was called in the picture`).toBeGreaterThan(0);
  expect(field.numbers, `${where}: the word of the Damage numbers in force`).toBe(String(field.stored[NUMBERS]));
  expect(field.bar, `${where}: the health bar under the mount`).toBe(field.stored[BAR] === ON);
  expect(field.blood, `${where}: the blood a painter is handed`).toBe(field.stored[BLOOD] === ON);
  expect(field.brightness, `${where}: the brightness a painter is handed`).toBe(Number(field.stored[BRIGHT]));
  expect(field.shake, `${where}: the shake of the picture of a hit`).toBeCloseTo((whole.shake * Number(field.stored[SHAKE])) / whole.top);
}

describe('THE FIVE DISPLAY SETTINGS REACH THE FIELD: set in Settings, told by the app, read on the level\'s real scene', () => {
  it('the five of this test are the app\'s five doors, and each row can take more values than one', () => {
    expect(DISPLAY_DOORS.map((door) => door.setting).sort()).toEqual([...FIVE].sort());
    for (const name of FIVE) expect(new Set(valuesOf(name)).size, name).toBeGreaterThan(1);
  });

  it('the shake has something to scale: at the top of its row a hit moves the picture', () => {
    const whole = shakeAtTop();
    expect(whole.top).toBeGreaterThan(0);
    expect(whole.shake).toBeGreaterThan(0);
  });

  it('before any change the field holds each setting as the store holds it', () => {
    expectFieldIsStore(fieldAfter(), shakeAtTop(), 'nothing set');
  });

  for (const name of FIVE) {
    it(`${name}: every value its row can take is on the field after the telling, and the four others stand as stored`, () => {
      const whole = shakeAtTop();
      const before = fieldAfter();
      const reads: unknown[] = [];
      for (const value of valuesOf(name)) {
        const field = fieldAfter(name, value);
        expect(field.stored[name], `${name} in the store`).toBe(value);
        for (const other of FIVE) if (other !== name) expect(field.stored[other], `${other} while ${name} is set`).toBe(before.stored[other]);
        expectFieldIsStore(field, whole, `${name} set to ${value}`);
        reads.push(name === NUMBERS ? field.numbers : name === BAR ? field.bar : name === BLOOD ? field.blood : name === BRIGHT ? field.brightness : field.shake);
      }
      // A player sees a change: the field's own reading of the setting differs from value to value.
      expect(new Set(reads).size, `${name}: the readings of the field over its values ${valuesOf(name).join(', ')}`).toBe(new Set(valuesOf(name)).size);
    });
  }
});
