// `EnemiesModule.promisedBirths` (R97, kit/REQUESTS.md; the lead's order of Dec 4, 2026, 9:16 AM MT: "the
// word by which the director holds the room a summon has promised"; the manager's BUILD-53, point 10 (b) and
// its word of 8:47 AM MT: "THE PROMISE IS OF THE BIRTH: the count told is the count born (told places count
// as taken from the tell on)"; the name and the sentence agreed by mail with the enemies' and the elites'
// builders). The contract holds the word and its sentence; the enemies fill it and the director reads it, so
// the director reads no bag of a body's `ai` and imports nothing of the enemies' folder. No number of the
// game is typed: the count here is the count of the places this file names.
import { describe, expect, it } from 'vitest';
import { hashState, makeFixture, stubEnemies, stubModules } from '../../../src/sim/contract/index';
import type { EnemiesModule, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The places a cast has told, by name, as a test's own module holds them: their count is the promise. */
const TOLD = ['first', 'second', 'third'];

describe('EnemiesModule.promisedBirths: the room a summon has promised', () => {
  it('is a word of the enemies\' module that answers a count from the state alone', () => {
    const enemies: EnemiesModule = { ...stubEnemies, promisedBirths: (state: State): number => TOLD.length + state.enemies.length };
    const { state } = makeFixture();
    expect(enemies.promisedBirths?.(state)).toBe(TOLD.length + state.enemies.length);
  });

  it('is optional, and the stub holds none: a module with no summon promises nothing, and a reader takes absent as 0', () => {
    expect('promisedBirths' in stubEnemies).toBe(false);
    const { state } = makeFixture();
    const none = TOLD.length - TOLD.length;
    expect(stubModules().enemies.promisedBirths?.(state) ?? none).toBe(none);
  });

  it('reads only: an asking moves nothing of the state', () => {
    const enemies: EnemiesModule = { ...stubEnemies, promisedBirths: () => TOLD.length };
    const { state } = makeFixture();
    const before = hashState(state);
    enemies.promisedBirths?.(state);
    expect(hashState(state)).toBe(before);
  });
});
