// NO STAND-IN TYPES THE COLOUR OF A HIT'S PULSE (kit/addenda/047, rule 2: "Every painter that lays the pulse
// reads the colour from the data, and none types it"; the lead's order of Dec 6, 2026, 10:50 PM MT: "a test
// that no painter of yours types a colour for the pulse"). Held by the deed and not by a search of the code:
// ANOTHER colour stands in the data's place for the setting here, and the pulse laid must be that one. A
// painter that typed the colour, the data's own value included, would lay its own.
// RULE 4 ("The knight is not ruled here. His own flash at a hit stays as it is built until a sheet of his
// shows it in this colour"): the painted knight's flash is laid in the setting since the knight's painter's
// c38f9402, and the scene's stand-in of him follows it (the mapper's row O2515, by the lead's word of Dec 9,
// 2026, 10:23 PM MT; a working pick, it falls if Brandon refuses it): his row too lays its turned parts in
// the colour laid here. Until that row this file held the other: no part of his in this colour.
// No colour is typed: the other colour is the setting's own, every channel turned over.
import { describe, expect, it, vi } from 'vitest';
import { settingWord } from '../../../src/data/index';
import { FLASHING } from '../../../src/scenes/level/kinds';
import { TEST_MS, colourOf, hitBody, hitKnight, laid, turned, unhit, windPartOf } from './hit-pulse';

/** The setting's name (the addendum's list line). */
const NAME = vi.hoisted(() => 'HitFlash_rgb');

vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  const was = real.settingWord(NAME as Parameters<typeof real.settingWord>[0]);
  // every channel turned over: the whole of a channel is two figures of sixteen, so the widest colour is this
  const widest = 16 ** (was.length - 1) - 1;
  const other = '#' + (widest - parseInt(was.slice(1), 16)).toString(16).padStart(was.length - 1, '0').toUpperCase();
  return { ...real, settingWord: (name: Parameters<typeof real.settingWord>[0]) => (name === NAME ? other : real.settingWord(name)) };
});

describe('the colour of a hit\'s pulse is read, not typed (addendum 047, rule 2)', () => {
  it('stands over another colour than the data\'s', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    expect(settingWord('HitFlash_rgb')).not.toBe(real.settingWord('HitFlash_rgb'));
    expect(colourOf(settingWord('HitFlash_rgb'))).not.toBe(colourOf(real.settingWord('HitFlash_rgb')));
  }, TEST_MS);

  it('lays a hit body\'s pulse, and its striking part\'s, in the colour that stands in the data\'s place', () => {
    const other = colourOf(settingWord('HitFlash_rgb'));
    const body = hitBody();
    for (const it of [body, windPartOf(body)]) {
      const colours = turned(laid(it, FLASHING.on), laid(unhit(it)));
      expect(colours.length).toBeGreaterThan(0);
      expect([...new Set(colours)]).toEqual([other]);
    }
  }, TEST_MS);

  it('lays the stand-in knight\'s own flash in it too (O2515): his row at a hit lays parts turned, and every one in this colour', () => {
    const other = colourOf(settingWord('HitFlash_rgb'));
    const knight = hitKnight();
    const colours = turned(laid(knight, FLASHING.on), laid(unhit(knight)));
    expect(colours.length).toBeGreaterThan(0);
    expect([...new Set(colours)]).toEqual([other]);
  }, TEST_MS);
});
