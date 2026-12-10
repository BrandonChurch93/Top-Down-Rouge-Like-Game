// NO STAND-IN TYPES THE COLOUR OF A HIT'S PULSE (kit/addenda/047, rule 2: "Every painter that lays the pulse
// reads the colour from the data, and none types it"; the lead's order of Dec 6, 2026, 10:50 PM MT: "a test
// that no painter of yours types a colour for the pulse"). Held by the deed and not by a search of the code:
// ANOTHER colour stands in the data's place for the setting here, and the pulse laid must be that one. A
// painter that typed the colour, the data's own value included, would lay its own.
// RULE 4 ("The knight is not ruled here. His own flash at a hit stays as it is built"): his row lays no part
// in the colour laid here, so his flash does not follow the setting.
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

  it('leaves the knight\'s own flash as it is built: his row at a hit lays parts turned, and none in this colour', () => {
    const other = colourOf(settingWord('HitFlash_rgb'));
    const knight = hitKnight();
    const colours = turned(laid(knight, FLASHING.on), laid(unhit(knight)));
    expect(colours.length).toBeGreaterThan(0);
    expect(colours.includes(other)).toBe(false);
  }, TEST_MS);
});
