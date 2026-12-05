// The death of a big painted body with as many keys as the fall has time for, or more (src/world/bodies/big/big.ts,
// bigPoseAt). The plan: "after the 0.12 s hitstop the four keys take 0.25 s each of the 1.0 s fall and fade"
// (game-plan/ENEMIES-bosses.md, the line Death under LR108). A body of three keys leaves a key's time after its
// last key, in which it fades. A body of four leaves none (the Fox Plunder-Rider: "4, a short spray and a ring of
// coins, fading"), and a body of six (the three giants of land 4) holds more keys than the fall has key times.
// FOUND Dec 5, 2026 by reading, then by this file red: with four keys the last stood whole to the fall's last tick
// and was gone on the next; with six the fifth and the sixth were never shown.
// Every count and time is read from the parts' keys and from the plan's times; none is typed.
import { describe, expect, it } from 'vitest';
import { FLAG } from '../../../../src/world/index';
import { bigPoseAt, even } from '../../../../src/world/bodies/big/big';
import type { BigClips } from '../../../../src/world/bodies/big/big';
import { bigTimes, codeMotionOfBig } from '../../../../src/world/bodies/big/plan';
import keysJson from '../../../../src/world/bodies/big/keys.json';

void FLAG;
const times = bigTimes(1), HALF = 1 / 2;
/** Every count of death keys a part of the big bodies holds. */
const COUNTS = [...new Set(Object.values(keysJson.parts).map((p) => (p.clips as Record<string, number>).death).filter((n): n is number => n !== undefined))].sort((a, b) => a - b);

function clipsOf(deathKeys: number): BigClips {
  const one = even(1, 1);
  return { entry: one, move: one, rest: one, flinch: one, deathKeys, attacks: [], times, motion: codeMotionOfBig() };
}
const poseAt = (clips: BigClips, u: number) => bigPoseAt(clips, { id: 0, open: false, deadAt: 0 }, times.deathHitstop + u);

describe('the death of a big body, whatever the count of its keys', () => {
  it('reads counts of death keys on both sides of what the fall holds at a key\'s time', () => {
    const holds = times.deathFall / times.deathKey;
    expect(COUNTS.some((n) => n < holds)).toBe(true);
    expect(COUNTS.some((n) => n >= holds)).toBe(true);
  });
  for (const n of COUNTS) {
    const clips = clipsOf(n);
    it(`shows every one of ${n} keys in its order inside the fall`, () => {
      const seen: string[] = [];
      for (let u = 0; u < times.deathFall; u++) {
        const p = poseAt(clips, u);
        if (p.alpha > 0 && seen[seen.length - 1] !== p.frame) seen.push(p.frame);
      }
      expect(seen).toEqual(Array.from({ length: n }, (_, k) => `death-${k + 1}`));
    });
    it(`fades the last of ${n} keys and never drops it between two ticks`, () => {
      expect(poseAt(clips, 0).alpha).toBe(1);
      expect(poseAt(clips, times.deathFall).alpha).toBe(0);
      let faded = 0;
      for (let u = 0; u < times.deathFall; u++) {
        const a = poseAt(clips, u), b = poseAt(clips, u + 1);
        // it never comes back, and no tick takes half of it at once: a pop takes the whole
        expect(b.alpha).toBeLessThanOrEqual(a.alpha);
        expect(a.alpha - b.alpha).toBeLessThan(HALF);
        if (a.alpha > 0 && a.alpha < 1) {
          faded += 1;
          // only the last key fades
          expect(a.frame).toBe(`death-${n}`);
        }
      }
      expect(faded).toBeGreaterThan(1);
    });
    it(`leaves every key of ${n} but the last whole`, () => {
      for (let u = 0; u < times.deathFall; u++) {
        const p = poseAt(clips, u);
        if (p.frame !== `death-${n}`) expect(p.alpha).toBe(1);
      }
    });
  }
  it('keeps a body of fewer keys than the fall holds as it was: each key a key\'s time, the last then fading to the fall\'s end', () => {
    const holds = times.deathFall / times.deathKey;
    for (const n of COUNTS.filter((c) => c < holds)) {
      const clips = clipsOf(n);
      for (let k = 0; k < n; k++) for (let u = k * times.deathKey; u < (k + 1) * times.deathKey; u++) expect(poseAt(clips, u)).toMatchObject({ frame: `death-${k + 1}`, alpha: 1 });
      expect(poseAt(clips, n * times.deathKey + 1).alpha).toBeLessThan(1);
    }
  });
});
