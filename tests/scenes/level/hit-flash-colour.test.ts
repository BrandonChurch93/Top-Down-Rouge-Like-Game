// THE PULSE OF A HIT ON A FOE IS LAID IN THE DATA'S COLOUR (kit/addenda/047, a hit's pulse is warm white,
// rule 1: "The pulse a foe's body shows at a hit is drawn in `HitFlash_rgb`"; rule 2: "Every painter that lays
// the pulse reads the colour from the data, and none types it: ... and the scene's stand-ins. A test holds it,
// red first"; the lead's order of Dec 6, 2026, 10:50 PM MT). As the data stands; that the colour is READ is
// held by hit-flash-colour-read.test.ts, over another colour in the data's place.
// No colour is typed here: the one the parts are held against is the setting's own word.
import { describe, expect, it } from 'vitest';
import { settingWord } from '../../../src/data/index';
import { FLASHING } from '../../../src/scenes/level/kinds';
import { TEST_MS, colourOf, hitBody, laid, turned, unhit, windPartOf } from './hit-pulse';

describe('the colour of a hit\'s pulse on a stand-in (addendum 047)', () => {
  const PULSE = colourOf(settingWord('HitFlash_rgb'));

  it('lays every part a hit turns in the setting\'s colour, with Flashing on and where the sink carries no word', () => {
    const body = hitBody();
    const plain = laid(unhit(body));
    expect(plain.some((p) => p.colour === PULSE), 'a body unhit holds no part in the pulse\'s colour, so the parts counted are the pulse\'s').toBe(false);
    for (const word of [FLASHING.on, undefined]) {
      const colours = turned(laid(body, word), plain);
      expect(colours.length, String(word)).toBeGreaterThan(0);
      expect([...new Set(colours)], String(word)).toEqual([PULSE]);
    }
    console.log(`the pulse of a hit on a stand-in: #${PULSE.toString(16).padStart(6, '0')} (HitFlash_rgb = ${settingWord('HitFlash_rgb')})`);
  }, TEST_MS);

  it('lays the striking part of a winding body that is hit in the same colour', () => {
    const part = windPartOf(hitBody());
    const colours = turned(laid(part, FLASHING.on), laid(unhit(part)));
    expect(colours.length).toBeGreaterThan(0);
    expect([...new Set(colours)]).toEqual([PULSE]);
  }, TEST_MS);

  it('lays no part in the colour under Flashing reduced and under Flashing off (the stand-in\'s tint is a thinner body, no colour)', () => {
    const body = hitBody();
    const plain = laid(unhit(body));
    for (const word of [FLASHING.reduced, FLASHING.off]) expect(turned(laid(body, word), plain), word).toEqual([]);
  }, TEST_MS);
});
