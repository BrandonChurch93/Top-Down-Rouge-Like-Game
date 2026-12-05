// `FrameStand` (the lead's order of Dec 4, 2026, 3:53 PM MT, on the scene's sheet 45c; the mapper's row
// O1259; the scene's form of 3:55 PM MT; the floors' builder's yes of 3:59 PM MT and its change of 4:04 PM
// MT, which the lead holds): two words in a frame's record of a pack. `lies`: 'flat' for a picture painted
// on the ground, 'stands' for one that stands up. `top`: on a standing frame, the top of what stands by
// column, K shares of the frame's height for K equal strips across its width. The form alone is held here:
// the floors' builder bakes the words, the packer carries them, the scene reads them, each by its own
// tests. The shares below are made from the list's own length; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { FrameStand } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

/** A frame's record as a pack may give it: both words are its own keys, and a pack may say neither. */
type Rec = Partial<FrameStand>;

/** A reader's guarded reading: what the pack says of a frame, or undefined where it says nothing. */
function standOf(rec: Rec | null): FrameStand | undefined {
  if (!rec || rec.lies === undefined) return undefined;
  return rec.lies === 'stands' && rec.top !== undefined ? { lies: rec.lies, top: rec.top } : { lies: rec.lies };
}

/** The top of what stands at a share `u` of the frame's width (0 its left edge), as a reader takes it. */
function topAt(stand: FrameStand, u: number): number | undefined {
  if (stand.lies !== 'stands' || stand.top === undefined || stand.top.length === 0) return undefined;
  const k = stand.top.length;
  return stand.top[Math.min(k - 1, Math.max(0, Math.floor(u * k)))];
}

describe('FrameStand: a picture that lies flat or stands, and the top of what stands by column', () => {
  it('a record that says nothing is read as nothing, never as flat', () => {
    expect(standOf(null)).toBeUndefined();
    expect(standOf({})).toBeUndefined();
  });

  it('a flat picture says `lies` alone; a standing one may carry `top`, K shares read by the list\'s length', () => {
    const flat = standOf({ lies: 'flat' })!;
    expect(flat).toEqual({ lies: 'flat' });
    expect('top' in flat).toBe(false);
    expect(topAt(flat, 0)).toBeUndefined();
    // K strips, left to right: the share of strip i is i / K here, so each strip is told from its neighbours
    const strips = ['a', 'b', 'c', 'd'];
    const top = strips.map((_, i) => i / strips.length);
    const stands = standOf({ lies: 'stands', top })!;
    expect(stands.lies).toBe('stands');
    expect(stands.top).toHaveLength(strips.length);
    expect(strips.map((_, i) => topAt(stands, (i + 1 / 2) / strips.length))).toEqual(top);
    // the frame's left edge is the first strip's, its right edge the last's
    expect(topAt(stands, 0)).toBe(top[0]);
    expect(topAt(stands, 1)).toBe(top[top.length - 1]);
    // every share lies from the frame's top row (0) to "the strip holds none" (1)
    expect(top.every((t) => t >= 0 && t <= 1)).toBe(true);
    // a standing frame with no list is a standing frame still: its reader keeps its own way for the top
    expect(standOf({ lies: 'stands' })).toEqual({ lies: 'stands' });
    expect(topAt({ lies: 'stands' }, 0)).toBeUndefined();
  });

  it('is two words and no third, and the list is read, never written (held by tsc)', () => {
    const words: FrameStand['lies'][] = ['flat', 'stands'];
    const two: [FrameStand['lies']] extends ['flat' | 'stands'] ? (['flat' | 'stands'] extends [FrameStand['lies']] ? true : false) : false = true;
    const list: [NonNullable<FrameStand['top']>] extends [readonly number[]] ? true : false = true;
    const optional: undefined extends FrameStand['top'] ? true : false = true;
    expect([words.length > 1, two, list, optional]).toEqual([true, true, true, true]);
    // @ts-expect-error a picture lies flat or stands: no third word
    const wrong: FrameStand = { lies: 'leans' };
    expect(typeof wrong.lies).toBe('string');
    const kept: FrameStand = { lies: 'stands', top: [] };
    // @ts-expect-error the list is the pack's own: a reader writes nothing of it
    kept.top?.push(0);
    expect(kept.lies).toBe('stands');
  });
});
