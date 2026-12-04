// The word of the player's `flashing` handed to the scene (the lead's order of Dec 3, 2026, 12:10 PM MT, point 2;
// game-plan/GAME-PLAN-settings.md l.36, l.96; the scene agent's mail of 12:14 PM MT: `setFlashing(word)` on the
// level's view, "once at boot before the first drawing and at each change", "the player's own of on/reduced/off,
// but reduced while Reduce Motion is active and the player's is not off"). The words are the plan's row's own
// choices, read from the data; none is typed here. The level's own scene needs a browser: the page's check
// (tests/app/page-check.mjs) holds that it was told, at boot and at each change.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { choicesOf } from '../../src/app/store';
import { noWorld, WorldBoot } from '../../src/app/world';
import type { TakesFlashing } from '../../src/app/world';
import { settingWord } from '../../src/data/index';
import { makeCore, WINDOW_NAMES } from './helpers';

const FLASHING = 'flashing';
const WORDS = choicesOf(FLASHING);
const [FULL, CALM] = WORDS as [string, string];
const NONE = WORDS.at(-1)!;

describe('FLASHING: the scene is told the word of the player\'s flashing', () => {
  it('the plan\'s row has three choices, and the data\'s word is the first', () => {
    expect(WORDS.length).toBe([FULL, CALM, NONE].length);
    expect(new Set(WORDS).size).toBe(WORDS.length);
    expect(settingWord(FLASHING)).toBe(FULL);
  });

  it('the word is the player\'s own; while Reduce Motion is active the first choice is told as the middle one, the last stays', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    core.setReduceMotion('off');
    for (const word of [...WORDS, FULL]) { core.store.setSetting(FLASHING, word); expect(core.flashing(), word).toBe(word); }
    // Reduce Motion by the player's word, then by the device under `auto`.
    const calms: (() => void)[] = [() => core.setReduceMotion('on'), () => { core.setReduceMotion('auto'); core.setDeviceReduceMotion(true); }];
    for (const calm of calms) {
      core.setReduceMotion('off');
      core.setDeviceReduceMotion(false);
      core.store.setSetting(FLASHING, FULL);
      expect(core.options().reduceMotion).toBe(false);
      expect(core.flashing()).toBe(FULL);
      calm();
      expect(core.options().reduceMotion).toBe(true);
      // Whatever the store holds meanwhile (the player may set the first choice again), the scene is told the middle one.
      for (const [own, told] of [[FULL, CALM], [CALM, CALM], [NONE, NONE]] as const) {
        core.store.setSetting(FLASHING, own);
        expect(core.flashing(), `the player's ${own}`).toBe(told);
      }
      // Reduce Motion ends: the player's own again.
      core.setReduceMotion('off');
      core.setDeviceReduceMotion(false);
      for (const own of WORDS) { core.store.setSetting(FLASHING, own); expect(core.flashing()).toBe(own); }
    }
  });

  it('told at boot, at each change and not between; kept in the door\'s report; a scene with no such part is left alone', () => {
    const told: (string | null)[] = [];
    const scene: TakesFlashing = { setFlashing: (word) => { told.push(word); } };
    const world = new WorldBoot(noWorld);
    expect(world.report().flashing).toBeNull();
    const core = makeCore(WINDOW_NAMES[0]!);
    core.setReduceMotion('off');
    const tell = (): void => world.flashing(scene, core.flashing());
    tell();
    tell();
    expect(told).toEqual([FULL]);
    core.store.setSetting(FLASHING, NONE); tell(); tell();
    core.store.setSetting(FLASHING, FULL); tell();
    // Reduce Motion alone is a change of the word told.
    core.setReduceMotion('on'); tell(); tell();
    core.setReduceMotion('off'); core.store.setSetting(FLASHING, FULL); tell();
    expect(told).toEqual([FULL, NONE, FULL, CALM, FULL]);
    expect(world.report().flashing).toBe(FULL);
    // A scene with no such part: nothing thrown, and the report does not say it was told.
    const bare = new WorldBoot(noWorld);
    expect(() => bare.flashing({}, core.flashing())).not.toThrow();
    expect(bare.report().flashing).toBeNull();
    // A scene that refuses the word (the level's view throws on an empty one): the report keeps the last word taken.
    const strict = new WorldBoot(noWorld);
    const picky: TakesFlashing = { setFlashing: (word) => { if (word === NONE) throw new Error(word); } };
    strict.flashing(picky, FULL);
    expect(() => strict.flashing(picky, NONE)).toThrow();
    expect(strict.report().flashing).toBe(FULL);
  });
});
