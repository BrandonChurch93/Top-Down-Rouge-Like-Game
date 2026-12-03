// The body of an event (BALANCE.md l.325 to l.327; ruling O4). The ambush: "6 to 10 Light or Medium"
// (l.327), by the manager's ruling of Dec 2, 2026, 8:44 PM MT: a draw between the two where the level has
// taught both, as the stampede draws between its two; the one it has taught; where neither, as built.
import { describe, expect, it } from 'vitest';
import { eventBody, taughtBodies } from '../../../src/sim/director/index';
import type { WaveBody } from '../../../src/sim/director/index';
import { makeBed } from './driver';

const bed = makeBed();
const data = bed.sim.data;
const start = data.level(bed.state.meta.start.level);

/** The taught bodies of each level of the first land, in the land's order, as far as the data holds levels. */
const lands: { level: number; taught: WaveBody[] }[] = [];
for (let n = start.level; ; n++) {
  try {
    lands.push({ level: n, taught: taughtBodies(data, data.level(`${start.landCode}.${n}` as Parameters<typeof data.level>[0])) });
  } catch {
    break;
  }
}
const has = (taught: WaveBody[], cls: string): boolean => taught.some((b) => b.hpClass === cls);
const firstOf = (taught: WaveBody[], cls: string): WaveBody => taught.find((b) => b.hpClass === cls)!;

/** A draw that says what it was asked and gives `pick`; one that must never be asked. */
const drawOf = (pick: number, asked: number[]) => (n: number): number => {
  asked.push(n);
  return pick;
};
const noDraw = (): number => {
  throw new Error('a draw was made where there is no choice');
};

describe('the body of an event', () => {
  const both = lands.find((l) => has(l.taught, 'Light') && has(l.taught, 'Medium'));
  const oneOnly = lands.find((l) => has(l.taught, 'Light') && !has(l.taught, 'Medium'));

  it('the data holds a level that has taught Light and Medium, and the first Ride has taught Light alone', () => {
    expect(both).toBeDefined();
    expect(oneOnly?.level).toBe(start.level);
  });

  it('the ambush where both are taught: one draw between the two, Light or Medium', () => {
    const taught = both!.taught;
    const pair = [firstOf(taught, 'Light'), firstOf(taught, 'Medium')];
    pair.forEach((want, pick) => {
      const asked: number[] = [];
      expect(eventBody('ambush', taught, drawOf(pick, asked))).toBe(want);
      expect(asked).toEqual([pair.length]);
    });
  });

  it('the ambush where one is taught: that one, with no draw', () => {
    const light = oneOnly!.taught;
    expect(eventBody('ambush', light, noDraw)).toBe(firstOf(light, 'Light'));
    const medium = both!.taught.filter((b) => b.hpClass !== 'Light');
    expect(has(medium, 'Medium')).toBe(true);
    expect(eventBody('ambush', medium, noDraw)).toBe(firstOf(medium, 'Medium'));
  });

  it('the ambush where neither is taught: as built, the level\'s first body, with no draw', () => {
    const neither = both!.taught.filter((b) => b.hpClass !== 'Light' && b.hpClass !== 'Medium');
    expect(neither.length).toBeGreaterThan(0);
    expect(eventBody('ambush', neither, noDraw)).toBe(neither[0]);
  });

  it('the ring is Fodder with no draw; the stampede draws between Fodder and Light, as it did', () => {
    for (const { taught } of [oneOnly!, both!]) {
      expect(eventBody('ring', taught, noDraw)).toBe(firstOf(taught, 'Fodder'));
      const pair = [firstOf(taught, 'Fodder'), firstOf(taught, 'Light')];
      pair.forEach((want, pick) => {
        const asked: number[] = [];
        expect(eventBody('stampede', taught, drawOf(pick, asked))).toBe(want);
        expect(asked).toEqual([pair.length]);
      });
    }
  });
});
