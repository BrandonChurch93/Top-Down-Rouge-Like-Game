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
/**
 * The tougher form of each, beside its regular (row O1918 of work/OWED.md; the painter's pick of Dec 9, 2026, by rule 24):
 * a tougher form is its regular's keys in another picture and stands in the same rows of a level, so it says what its
 * regular says; make.py of each tougher folder copies the regular's `size` whole. Whether it is packed closer is, as
 * for the regulars, the sheets builder's (his row of `closer_waits`, or his pack).
 */
const TOUGHER: [string, string][] = PARTS.map((p) => [p.replace('/part.json', '-tougher/part.json'), p]);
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

  it('each tougher form says the word its regular says, and holds its regular\'s size', () => {
    for (const [tougher, regular] of TOUGHER) {
      const t = json<Part>(tougher).size, r = json<Part>(regular).size;
      expect(t.closer, tougher).toBe(r.closer);
      expect([t.px, t.L], tougher).toEqual([r.px, r.L]);
    }
  });
});
