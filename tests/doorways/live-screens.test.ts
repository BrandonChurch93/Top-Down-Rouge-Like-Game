// The checks of tests/doorways/ that play the built page (the stand-in check, the lost-context check, the
// self-pause probe) are node files and cannot import src/ui/flow.ts; they read the screens of live play from
// its text by name (tests/doorways/live-screens.mjs). This file holds that reading to the list itself: what the
// checks take for a live ride is what the game takes for one, id for id.
import { describe, expect, it } from 'vitest';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { LIVE_NAME, liveScreens, readLive } from './live-screens.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;

describe('the live screens as the played checks read them', () => {
  it('the reading of src/ui/flow.ts is the list of the game, id for id and in its order', () => {
    expect(liveScreens()).toEqual([...LIVE_SCREENS]);
    expect(liveScreens().length).toBeGreaterThan(0);
  }, READ_MS);

  it('a text that does not hold the list, or holds it empty, is refused aloud', () => {
    expect(() => readLive('export const OTHER: readonly string[] = [\'hud\'];')).toThrow(LIVE_NAME);
    expect(() => readLive(`export const ${LIVE_NAME}: readonly string[] = [];`)).toThrow(LIVE_NAME);
    expect(readLive(`export const ${LIVE_NAME}: readonly string[] = ['a', 'b_c'];`)).toEqual(['a', 'b_c']);
  }, READ_MS);

  it('a list written with anything but plain ids between its brackets is refused aloud, not read in part', () => {
    expect(() => readLive(`export const ${LIVE_NAME}: readonly string[] = ['a', ...MORE];`)).toThrow(LIVE_NAME);
  }, READ_MS);
});
