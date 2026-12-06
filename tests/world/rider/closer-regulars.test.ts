/**
 * THE CLOSER CUT OF TWO REGULARS OF MY FOLDERS (the sheets builder's ask of Dec 6, 2026, 6:38 AM MT, on the lead's
 * ruling to him of 6:26 AM MT: "the other regulars in the order they are met ... are cut for the closer view, each
 * only where the tool's peak stays under 300 MB ... Giants, bosses, the lord: never"): the Brigand Crossbowman and the
 * Warhorn Herald say the word `size.closer` in their part.json, as the knight's two parts do. The word packs nothing
 * by itself: the sheets builder holds a part back by a row of his own (pipeline/art/held.json, `closer_waits`) and
 * takes it off where the peak reads the room, so no clause here holds the built pack. No size is typed: the start is
 * src/data/settings.json's, the sums are the packer's own.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { closeView } from '../../../pipeline/art/pack.mjs';

const ROOT = join(__dirname, '../../..');
const json = <T,>(p: string): T => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T;
type Part = { part: string; pack: string; size: { px: number; L: number; closer?: string } };
/** The two the ruling's list names that are folders of mine. */
const PARTS = ['assets-src/body-la1-brigand-crossbowman/part.json', 'assets-src/body-la1-warhorn-herald/part.json'];
/** Not in the lead's list (the sheets builder's pick, mailed to the lead: they stay at the pack's cut until he says). */
const NOT_ASKED = ['assets-src/body-la1-brigand-crossbowman-tougher/part.json', 'assets-src/body-la1-warhorn-herald-tougher/part.json'];
const WORD = 'field_zoom_start';

describe('the closer cut of the Brigand Crossbowman and the Warhorn Herald', () => {
  it('both parts say the word, and the word names the start of the level\'s view', () => {
    const settings = json<Record<string, { kind: string; value: number }>>('src/data/settings.json');
    expect(settings[WORD]!.kind).toBe('number');
    for (const p of PARTS) expect(json<Part>(p).size.closer, p).toBe(WORD);
  });

  it('the source of each part holds the pixels the closer cut asks: nothing is scaled up', () => {
    const view = closeView(ROOT) as { start: number; cut: number };
    for (const p of PARTS) {
      const part = json<Part>(p);
      expect(part.size.px / part.size.L, p).toBeGreaterThanOrEqual(view.cut / view.start);
    }
  });

  it('the two tougher, which the ruling\'s list does not name, say no word', () => {
    for (const p of NOT_ASKED) expect(json<Part>(p).size.closer, p).toBeUndefined();
  });
});
