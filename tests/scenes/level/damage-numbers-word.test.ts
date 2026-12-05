// THE PLAYER'S DAMAGE NUMBERS REACH THE FIELD (game-plan/GAME-PLAN-settings.md l.38: "`off` hides hit
// numbers; `big_hits` shows crits, Smite hits, evolved hits and boss hits only; `all` shows every hit").
// Before this the scene read the setting's START once (model.ts, damageNumbersWord) and had no door for the
// player's word: All and Off in Settings changed nothing on the field (found reading for the numbers' stack,
// Dec 5, 2026, 3:10 PM MT; mailed to the lead in one line as a player's fault). The door is the scene's own,
// as setFlashing is: setDamageNumbers(word | null).
// No number of the game is typed: the words are the setting's own, the amount a setting of the plan.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DAMAGE_NUMBERS_WORDS, damageNumbersWord } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { aspectOf, copy, PHASE_1_WINDOWS } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A test's own limit: a demo state and its lists, nothing rides the loop. */
const TEST_MS = 60_000;

/** How many numbers a plain hit on a plain body, a crit on it and a plain hit on a boss's body get, under a word (null: never told). */
function numbered(word: string | null | undefined, resetAfter = false): number[] {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const tick = dev.state.clock.tick;
  const weapon = dev.state.meta.start.loadout.starter;
  const plain = dev.state.enemies.find((e) => e.form === 'regular')!;
  const boss = dev.state.enemies.find((e) => e.form === 'boss')!;
  const amount = settingNumber('hp_fodder');
  const count = (id: number, crit: boolean): number => {
    const model = new SceneModel();
    if (word !== undefined) model.setDamageNumbers(word);
    if (resetAfter) model.reset();
    const target = dev.state.enemies.find((e) => e.id === id)!;
    model.tick(dev.state, [{ type: 'enemyHit', tick, id, weapon, amount, crit, pos: { ...target.pos } }]);
    return copy(model.list(dev.state, 0)).filter((it) => it.kind === 'number').length;
  };
  return [count(plain.id, false), count(plain.id, true), count(boss.id, false)];
}

/** The reading of GAME-PLAN-settings.md l.38 for each word: a plain hit, a crit, a boss hit. */
const READING: Record<string, number[]> = { off: [0, 0, 0], big_hits: [0, 1, 1], all: [1, 1, 1] };

describe('the player\'s Damage numbers word is taken by the scene and decides which hits get a number', () => {
  it('the words are the setting\'s three, and its start is one of them', () => {
    expect([...DAMAGE_NUMBERS_WORDS].sort()).toEqual(Object.keys(READING).sort());
    expect(DAMAGE_NUMBERS_WORDS).toContain(damageNumbersWord());
  }, TEST_MS);

  it('each word gives the plan\'s reading; never told, and told null, the setting\'s start', () => {
    for (const word of DAMAGE_NUMBERS_WORDS) expect(numbered(word), word).toEqual(READING[word]);
    expect(numbered(undefined), 'never told').toEqual(READING[damageNumbersWord()]);
    expect(numbered(null), 'null').toEqual(READING[damageNumbersWord()]);
  }, TEST_MS);

  it('it is the player\'s word and stands through reset(); a word that is none of the three throws', () => {
    for (const word of DAMAGE_NUMBERS_WORDS) expect(numbered(word, true), `${word}, after reset()`).toEqual(READING[word]);
    expect(() => new SceneModel().setDamageNumbers('no word of the setting')).toThrow(/damage_numbers/);
  }, TEST_MS);

  it('the view says the word in force (fieldDamageNumbers): the start, each word told, the start again at null, the same after a reset', () => {
    const scene = new viewModule.LevelView();
    expect(scene.fieldDamageNumbers()).toBe(damageNumbersWord());
    for (const word of DAMAGE_NUMBERS_WORDS) {
      scene.setDamageNumbers(word);
      expect(scene.fieldDamageNumbers()).toBe(word);
      scene.reset();
      expect(scene.fieldDamageNumbers(), `${word}, after reset()`).toBe(word);
    }
    scene.setDamageNumbers(null);
    expect(scene.fieldDamageNumbers()).toBe(damageNumbersWord());
    scene.destroy();
  }, TEST_MS);
});
