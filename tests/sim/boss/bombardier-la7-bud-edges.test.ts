// Trample the Buds, the signature of the Spore Duchess (game-plan/boss-cards/LA7-gloaming-glade.md l.108 to
// l.115): the places of its rule tests/sim/boss/bombardier-la7.test.ts did not stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/bombardier-la7.ts was changed at a time; where its test file stayed green the place was read,
// and each that the card or a PICK of the file names is held here:
// - what the state holds at the fight's start, to the letter;
// - how the Cap Lobs are counted: one for each Cap Lob, at its first ring's lock, and none for a ring after
//   the first or for a ring of another attack (l.110 "every bud one Cap Lob left": the buds are told apart
//   by that count);
// - "the rim counted" (the file's PICK on l.110 "rides over"): a knight whose middle lies on the bud's
//   circle crushes it;
// - a bud off the floor's axes through the map's middle (every bud before lay at x nought, where a place
//   taken off and one put on are the same).
//
// Every expected number is read from the data by its name; the places the knight stands at are the test's.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardNumber, kitNumber } from '../../../src/data/index';
import type { Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { trampleOwn, trampleTheBuds } from '../../../src/sim/boss/bombardier-la7';
import { rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;

/** The land of the card, as the signature says it. */
const LAND = 7;
/** The name the data is asked for the least count of buds by, and "(at least two)" (l.110) as a test counts it. */
const LEAST = 'duchess.wilt_buds_min';
const AT_LEAST = ['a bud', 'another'].length;
/** Counts of the test's own: none, one. */
const NONE = [].length;
const ONE = ['one'].length;

/** The fixture's data names the least count of buds, as tests/sim/boss/bombardier-la7.test.ts names it. */
function named<T extends F>(f: T): T {
  const real = f.data.number.bind(f.data);
  (f.data as { number: unknown }).number = (name: string): number => (name === LEAST ? AT_LEAST : real(name as Parameters<typeof real>[0]));
  expect(f.ctx.data).toBe(f.data);
  return f;
}
/** The Duchess: the Bombardier's role with the Glade's signature. */
const duchess = (): F => named(roleFixture((frame) => bombardier(frame, [trampleTheBuds(frame)]), 'Bombardier', false, LAND));
const own = (f: F) => bombardierOwn(f.fight);
const sign = (f: F) => trampleOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

/** Card Bo1, the Cap Lob: its count of rings, its name, its ring's radius. */
const COUNT = kitNumber('Bo1', 'Tell', 'count');
const LOB = kitCard('Bo1').name;
const RING = kitCardNumber('Bo1', 'Tell', 'radius_L');
const circle = (f: F) => f.data.number('duchess.trample_L');
const caps = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === LOB);
const ringOf = (h: Hazard) => h.shape as Extract<Shape, { kind: 'circle' }>;

/** Where the knight stands at each throw: a line askew of both of the floor's axes, each place clear of the others' rings and circles. */
function spots(f: F): Vec[] {
  const m = middle(f);
  const step = RING + RING + circle(f);
  // Along the diagonal through the ring's middle, the whole line set half a step to its side.
  const at = (k: number): number => (k - (COUNT - ONE) / AT_LEAST) * step * Math.SQRT1_2;
  const side = (step / AT_LEAST) * Math.SQRT1_2;
  return Array.from({ length: COUNT }, (_, k) => ({ x: m.x + at(k) + side, y: m.y + at(k) - side }));
}
/** A place clear of every ring and circle of that line. */
function aside(f: F): Vec {
  const m = middle(f);
  return { x: m.x - (RING + RING + circle(f)), y: m.y };
}
/** A whole Cap Lob from the loop as it stands, the knight at the line's next place to each throw and aside from the last, to the tick its last ring has burst. Gives its rings. */
function lob(f: F, each: () => void = () => {}): Hazard[] {
  const from = caps(f).length;
  const line = spots(f);
  until(f, () => {
    const mine = caps(f).slice(from);
    if (mine.length === COUNT && mine.every((h) => h.phase === 'spent') && !own(f).blasts.some((b) => b.attack === 'lob')) return true;
    each();
    rideTo(f, mine.length < COUNT ? line[mine.length]! : aside(f));
    return false;
  }, 'the last ring of a Cap Lob burst');
  return caps(f).slice(from);
}
/** One tick with the knight at a place. */
function stepAt(f: F, p: Vec): void {
  rideTo(f, p);
  tick(f);
}

describe('Trample the Buds (LA7 l.108 to l.115): the places the first tests stood off', () => {
  it('at the fight\'s start its state holds no bud, no Cap Lob counted, none to judge, no wilt owed, nothing crushed, grown or withered, no wilt and no tick of one', () => {
    expect(sign(duchess())).toEqual({ buds: [], lobs: NONE, open: [], owed: false, crushed: NONE, grew: NONE, withered: NONE, wilts: NONE, wilted: -ONE });
  });

  it('the Cap Lobs are counted one by one, each at its first ring\'s lock: its buds bear its count and their rings\' numbers, and a ring after the first or a ring of another attack counts none', () => {
    const f = duchess();
    const counted: number[] = [];
    // Every bud there was, by the tick it was born (a bud may have grown or withered before the last ring bursts).
    const seen = new Map<number, { lob: number; nth: number }>();
    const look = (): void => {
      for (const b of sign(f).buds) seen.set(b.born, { lob: b.lob, nth: b.nth });
    };
    const first = lob(f, look);
    look();
    // Counted at the first ring's lock, once: through the three rings the count stood at one.
    expect(sign(f).lobs).toBe(ONE);
    expect([...seen.values()]).toEqual(first.map((_, nth) => ({ lob: ONE, nth })));
    expect(sign(f).open).toEqual([{ lob: ONE, left: COUNT, crushed: NONE }]);
    // On through the loop's other attacks to the tick before the next Cap Lob's first ring locks: none is counted.
    const before = caps(f).length;
    until(f, () => {
      rideTo(f, aside(f));
      counted.push(sign(f).lobs);
      return own(f).attack === 'lob' && own(f).phase === 'windup';
    }, 'the next Cap Lob\'s windup');
    expect(own(f).loop).toBeGreaterThan(NONE);
    expect(new Set(counted)).toEqual(new Set([ONE]));
    expect(caps(f).length).toBe(before);
    expect(sign(f).open.filter((t) => t.lob !== ONE)).toEqual([]);
    // The second Cap Lob is the second counted, and its buds bear that count.
    seen.clear();
    lob(f, look);
    look();
    expect(sign(f).lobs).toBe(ONE + ONE);
    expect([...seen.values()]).toEqual(first.map((_, nth) => ({ lob: ONE + ONE, nth })));
  });

  it('a bud off both of the floor\'s axes: the knight on its middle crushes it, and one a circle and a half from it does not', () => {
    const f = duchess();
    const rings = lob(f);
    const m = middle(f);
    for (const h of rings) {
      // The stage holds: each ring, and so each bud, lies off both axes through the map's middle.
      expect(Math.abs(ringOf(h).x - m.x)).toBeGreaterThan(circle(f));
      expect(Math.abs(ringOf(h).y - m.y)).toBeGreaterThan(circle(f));
    }
    const b = sign(f).buds[NONE]!;
    stepAt(f, { x: b.x + circle(f) + circle(f) / AT_LEAST, y: b.y });
    expect(sign(f).buds).toContain(b);
    expect(sign(f).crushed).toBe(NONE);
    stepAt(f, { x: b.x, y: b.y });
    expect(sign(f).buds).not.toContain(b);
    expect(sign(f).crushed).toBe(ONE);
  });

  it('the rim counted: a knight whose middle lies on a bud\'s circle, to the last bit of the number, crushes it', () => {
    const quarter = Math.acos(NONE);
    for (const turn of [NONE, quarter, Math.PI, -quarter]) {
      const f = duchess();
      lob(f);
      const b = sign(f).buds[NONE]!;
      // A stage of the test: the bud laid on the map's nought, where a length from it is that length to the bit.
      b.x = NONE;
      b.y = NONE;
      const at = { x: Math.round(Math.cos(turn)) * b.r, y: Math.round(Math.sin(turn)) * b.r };
      expect(Math.hypot(at.x - b.x, at.y - b.y)).toBe(b.r);
      stepAt(f, at);
      expect(sign(f).buds, `turn ${turn}`).not.toContain(b);
      expect(sign(f).crushed).toBe(ONE);
    }
  });
});
