// THE CROSS-SNAP BESIDE A KNIGHT ON THE FIRST LANE'S OWN LINE (row O2333 of the keeper's list).
// The plan (game-plan/ENEMIES-elites.md l.92): "Level 6 veteran trim adds Cross-Snap: after S4, if the rider is
// within 3.20 L and safe route holds, he locks a second 3.20 L by 0.55 L lane angled 30 degrees toward the
// rider's side". A knight who stands on the first lane's own line has no side in the plan's words. The pick
// (src/sim/enemies/elites/cards.ts, the Houndmaster's block: "the lane turns to the side of the sign of the
// cross (`side`); for a rider on the first lane's own line that sign is a rounding remainder, either side, the
// same on every machine") was ruled by the lead on Dec 9, 2026, 12:37 PM MT: "the SENTENCE changes, no code".
// The contract's builder's probe had found some second lanes beside a standing knight turned to the other side
// than the sentence then said; tests/sim/integration/cross-snap-ride.test.ts holds the side only "where the
// knight has a side" and says of a knight on the line that it "is not asked here".
// WHAT IS HELD HERE, and no more than the sentence says (the enemies' builder's word of Dec 10, 2026: "one of
// the two sides, by that angle, the same at each asking, not which"), on the elites' bed (./bed.ts), a veteran
// Houndmaster at the ground's origin, the knight standing still on a bearing of the test's own, so that the
// first lane locks through him and he is on its line when the second is locked:
//  (1) a second lane comes, and its arrow stands the trim's angle off the first lane's: to one side or the
//      other, never along it;
//  (2) the same ride played again turns it to the same side;
//  (3) THE TEETH: a knight who has stepped off the line to a side, by the trim's own angle on either hand,
//      gets the second lane on his side: the measure tells the two sides apart.
// Which side a knight on the line gets is NOT held: it waits on no rule, and the sentence gives either.
// No number of the game is typed: the card's and the trim's numbers are read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { eliteTrimNumber } from '../../../../src/data/index';
import type { Vec } from '../../../../src/sim/contract/index';
import { cardsOfElite, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, polar, runOut, start } from './bed';

/**
 * The time limit of every test of this file, in ms, a named number of its own (the lead's rule 1 of Dec 4, 2026,
 * 1:22 AM MT: none stands on vitest's own). The tests ride the elites' bed, not the real loop, and read no
 * carried file. No number of the game.
 */
const BED_TEST_MS = 60_000;
vi.setConfig({ testTimeout: BED_TEST_MS });

const HEADING = 'Chain-Collar Lash, Houndmaster';
const ELITE = HEADING.slice(HEADING.indexOf(',') + 1).trim();
const n = (key: string): number => eliteNumber(HEADING, key);
const t = (key: string): number => eliteTrimNumber(ELITE, key);
/** The test's own bearings of the knight, in degrees off the ground's x: a whole turn in twelve. */
const TURN_DEG = 360;
const PARTS = 12;
const BEARINGS = Array.from({ length: PARTS }, (_, k) => (k * TURN_DEG) / PARTS);
/** No measure of the game: what two sums of the same lengths may differ by. */
const ROUND = 1e-9;
const radians = (deg: number): number => (deg * Math.PI) / (TURN_DEG / 2);

/** The arrows of the card's own lane and of the trim's, each a unit away from his boots, as the hazards' marks lay them; `second` null where no second lane came. */
interface Snap { first: Vec; second: Vec | null; lanes: number }

/**
 * One ride of the veteran's card: the knight stands at `from` as the card begins and, once the card's own lane
 * is live, at `then` (where he stood, when none is given).
 */
function ride(from: Vec, then?: Vec): Snap {
  const bed = makeEliteBed(ELITE, false, true);
  const plain = cardsOfElite((s) => bed.ctx.ticks(s), bed.data.stepHz, ELITE).find((k) => k.heading === HEADING)!;
  // The marks of the card's own acts: what a plain elite's card lays (tests/sim/enemies/elites/trims.test.ts).
  const base = plain.acts.reduce((sum, a) => sum + a.marks.length, 0);
  bed.rider(from.x, from.y);
  const at = start(bed, HEADING);
  const arrows: { id: number; u: Vec }[] = [];
  let moved = false;
  runOut(bed, at, () => {
    for (const h of bed.hazards()) {
      if (arrows.some((l) => l.id === h.id)) continue;
      const shape = h.mark?.shape ?? h.shape;
      if (shape.kind !== 'box') throw new Error(`a lane of ${HEADING} is no box: ${shape.kind}`);
      const long = Math.hypot(shape.hx, shape.hy);
      const away = (shape.x - bed.e.pos.x) * shape.hx + (shape.y - bed.e.pos.y) * shape.hy < 0 ? -1 : 1;
      arrows.push({ id: h.id, u: { x: (away * shape.hx) / long, y: (away * shape.hy) / long } });
    }
    if (then !== undefined && !moved && arrows.length >= base && bed.hazards().some((h) => h.id === arrows[base - 1]!.id && h.phase === 'live')) {
      moved = true;
      bed.rider(then.x, then.y);
    }
  });
  expect(base, 'the card\'s own lane is one').toBe([HEADING].length);
  return { first: arrows[0]!.u, second: arrows[base]?.u ?? null, lanes: arrows.length };
}
const dot = (a: Vec, b: Vec): number => a.x * b.x + a.y * b.y;
const cross = (a: Vec, b: Vec): number => a.x * b.y - a.y * b.x;
/** Where the knight stands as the card begins: in the middle of the card's range, on a bearing. */
const onLine = (deg: number): Vec => polar(half(n('rangeFrom_L') + n('range_L')), deg);

describe('the Cross-Snap beside a knight on the first lane\'s own line (ENEMIES-elites.md l.92; row O2333)', () => {
  it('the knight of this test stands inside the trim\'s reach, so the second lane is owed', () => {
    expect(half(n('rangeFrom_L') + n('range_L'))).toBeLessThanOrEqual(t('trimWithin_L'));
  });

  it.each(BEARINGS)('(1) on the bearing %d degrees: a second lane comes, the trim\'s angle off the first, to one side or the other', (deg) => {
    const snap = ride(onLine(deg));
    // The first lane lies through him: he is on its line.
    const him = onLine(deg);
    expect(Math.abs(cross(snap.first, him)), 'how far he stands off the first lane\'s line').toBeLessThan(ROUND);
    expect(dot(snap.first, him)).toBeGreaterThan(0);
    expect(snap.second, 'the second lane').not.toBeNull();
    const angle = radians(t('trimAngle_deg'));
    expect(Math.abs(dot(snap.first, snap.second!) - Math.cos(angle))).toBeLessThan(ROUND);
    expect(Math.abs(Math.abs(cross(snap.first, snap.second!)) - Math.sin(angle))).toBeLessThan(ROUND);
  });

  it.each(BEARINGS)('(2) on the bearing %d degrees: the same ride played again turns the second lane to the same side', (deg) => {
    const [one, again] = [ride(onLine(deg)), ride(onLine(deg))];
    expect(one.second).not.toBeNull();
    expect(again).toEqual(one);
  });

  it.each(BEARINGS)('(3) the teeth, on the bearing %d degrees: a knight who steps off the line by the trim\'s angle, to either hand, gets the second lane on his side', (deg) => {
    const sides: number[] = [];
    for (const hand of [-1, 1]) {
      const then = polar(half(t('trimWithin_L')), deg + hand * t('trimAngle_deg'));
      const snap = ride(onLine(deg), then);
      expect(snap.second, 'the second lane').not.toBeNull();
      // His side of the first lane, and the side the second lane is turned to: of one sign.
      const his = cross(snap.first, then);
      expect(Math.abs(his)).toBeGreaterThan(half(n('laneWidth_L')));
      expect(Math.sign(cross(snap.first, snap.second!))).toBe(Math.sign(his));
      sides.push(Math.sign(his));
    }
    expect(sides.sort()).toEqual([-1, 1]);
  });
});
