// The toppled standard at the ring's wall (the lead's ruling of Dec 6, 2026, 3:56 PM MT, (2) and (3), on the
// giants painter's still of 3:45 PM MT: fallen away from the rider beside the wall, the lying pole lay out
// through the wall): "THE SIDE OF THE FALL is chosen by the rules on the topple step: away from the rider
// first; where the reach of the lying pole on that side would cross the wall of the ring, the other side;
// where both cross, the side that keeps more of it inside. The reach is ONE DATUM of the data ... you read
// the row, you type no number." The row is the data's pick `warchief.standard_lie_reach_L` (the giants
// painter's measure of his picture, STATED by him at 3:48 PM MT: the length the lying pole reaches from its
// foot at the size `warchief.standard_radius_L`, a larger standard drawn larger by its size over that
// radius; lying, its foot stands on the rim of the body's circle on the side it fell to). So the lying
// pole's far end is, from the standard's place, its radius and the reach at its size, along the level line.
// The side is the contract's `fall` on the part's stand (warlord-standard-fall.test.ts holds the side away
// from the rider and its two doors); this file holds the wall.
//
// THE PLAN GOES FIRST (the lead's ruling of 4:55 PM MT on my measure that a standard at the wall, the rider
// on its inner side, fell to the rider's side and lay over him; LA1-borderland-keep.md l.151 "a toppled
// standard never falls on the rider"): "away from the rider; where the lying pole would cross the wall, the
// other side, BUT ONLY where the lying pole does not cover the rider (... the lying pole's box against his
// body circle); where it would cover him, it falls away from the rider and the pole lies out through the
// wall, which is the lesser fault and a fault of look alone". The lying pole's box, as the rules count it:
// from the standard's place to the pole's far end along the level line, as wide as the standard's body.
// His body circle is the data's `rider_body_radius_L` about his place.
//
// The Warchief of land 1 has the standard as a body (warlord-la1.ts), in both forms. Every length of a
// test's stage is the ring's own, the body's or the data's; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { pickNumber } from '../../../src/data/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;
type Side = 1 | -1;
const SIDES: Side[] = [1, -1];
const FORMS = [false, true];

/** The Warchief: the Warlord's role with the Keep's signature, plain or the stronger form. */
const chief = (strong: boolean): F => roleFixture((frame) => warlord(frame, [strikeTheStandard()]), 'Warlord', strong);
const own = (f: F) => warlordOwn(f.fight);
const part = (f: F): Enemy | undefined => f.state.enemies.find((e) => e.id === own(f).standard && !e.gone);
const standard = (f: F): Enemy => {
  const p = part(f);
  if (!p) throw new Error('the standard has no body');
  return p;
};

/**
 * How far the lying pole's far end is from the standard's place, in L, by the data: the body's radius (its
 * foot stands on the circle's rim) and the pick's reach at the body's size.
 */
function lieOf(f: F, strong: boolean): number {
  const radius = f.data.number(strong ? 'warchief.standard_radius_strong_L' : 'warchief.standard_radius_L');
  return radius + (pickNumber('warchief.standard_lie_reach_L') * radius) / f.data.number('warchief.standard_radius_L');
}

/** The floor on the pole's level line from the standard's place to the ring's wall on a side, in L. */
function room(f: F, side: Side): number {
  const ring = f.fight.ring!;
  const foot = own(f).banner;
  const up = foot.y - ring.y;
  const half = Math.sqrt(Math.max(0, ring.r * ring.r - up * up));
  return side > 0 ? ring.x + half - foot.x : foot.x - (ring.x - half);
}

/**
 * The stage: the Warchief plants the standard at a place of the test's. He walks in his rest and stands
 * through a tell where the tell found him, and a Roar plants the banner where he stood through it
 * (MEASURED in this fixture, warlord-standard-fall.test.ts), so the test puts him on the place in the rest
 * before his first Roar, the knight kept at a place of his own the while. It ends in a rest after that
 * Roar, the standard planted and a target.
 */
function plantedAt(f: F, place: Vec, knight: Vec): void {
  until(f, () => {
    if (own(f).attack === 'roar') return true;
    if (own(f).phase === 'rest') {
      f.body.pos = { ...place };
      f.body.prev = { ...place };
    }
    rideTo(f, knight);
    return false;
  }, 'the first Roar');
  until(f, () => {
    if (own(f).attack !== 'roar') return true;
    rideTo(f, knight);
    return false;
  }, 'the Roar is over');
  until(f, () => {
    const p = part(f);
    if (own(f).phase === 'rest' && p !== undefined && p.targetable && own(f).planted && !own(f).toppled) return true;
    rideTo(f, knight);
    return false;
  }, 'a rest, the standard planted and a target');
}

/** The standard is struck down by hits, as the frame deals a part's hit, the knight kept at a place. */
function struckDown(f: F, knight: () => Vec, before?: () => void): void {
  until(f, () => {
    if (own(f).toppled) return true;
    rideTo(f, knight());
    before?.();
    const s = standard(f);
    if (s.targetable) {
      const dealt = s.hp;
      s.hp = 0;
      f.role.hit!(f.state, f.ctx, f.fight, s, dealt);
    }
    return false;
  }, 'the standard is toppled');
  expect(standard(f).stand?.how).toBe('lie');
}

/** The side holds while it lies, wherever the knight rides; gives the ticks seen. */
function keeps(f: F, side: Side, what: string): void {
  let seen = 0;
  const ring = f.fight.ring!;
  until(f, () => {
    if (!own(f).toppled) return true;
    expect(standard(f).stand?.fall, `${what}: tick ${f.state.clock.tick}, it lies`).toBe(side);
    rideTo(f, seen % 2 === 0 ? { x: ring.x, y: ring.y } : { ...own(f).banner });
    seen += 1;
    return false;
  }, 'the standard stands again');
  expect(seen, what).toBeGreaterThan(6);
}

/** The standard's body radius and the rider's, in L, by the data. */
const radiusOf = (f: F, strong: boolean): number => f.data.number(strong ? 'warchief.standard_radius_strong_L' : 'warchief.standard_radius_L');
const riderR = (f: F): number => f.data.number('rider_body_radius_L');

/**
 * Whether the pole lying to a side would cover a place of the rider's: its box (from the standard's place
 * to its far end, as wide as the standard's body) against his body circle, counted by the test.
 */
function covered(f: F, strong: boolean, side: Side, at: Vec): boolean {
  const foot = own(f).banner;
  const end = foot.x + side * lieOf(f, strong);
  const along = Math.max(Math.min(foot.x, end) - at.x, 0, at.x - Math.max(foot.x, end));
  const across = Math.max(Math.abs(at.y - foot.y) - radiusOf(f, strong), 0);
  return along * along + across * across <= riderR(f) * riderR(f);
}

/** A place on the pole's level line, a share of that side's floor from the standard's place. */
const beside = (f: F, side: Side, share: number): Vec => ({ x: own(f).banner.x + side * room(f, side) * share, y: own(f).banner.y });

describe('the toppled standard at the ring\'s wall: the side it falls to keeps the lying pole inside (`stand.fall`)', () => {
  it('the data names the reach of the lying pole: one length in L, above nothing', () => {
    expect(pickNumber('warchief.standard_lie_reach_L')).toBeGreaterThan(0);
  });

  it('with floor for the pole on both sides it falls away from the rider, as before', () => {
    for (const strong of FORMS) {
      for (const side of SIDES) {
        const what = `${strong ? 'the stronger form' : 'the Warchief'}, the knight on the side ${side}`;
        const f = chief(strong);
        const ring = f.fight.ring!;
        plantedAt(f, { x: ring.x, y: ring.y }, { x: ring.x + (side * ring.r) / 2, y: ring.y });
        const lie = lieOf(f, strong);
        // The stage: floor for the lying pole on either side of the standard.
        for (const s of SIDES) expect(room(f, s), `${what}: the floor on the side ${s}`).toBeGreaterThanOrEqual(lie);
        struckDown(f, () => beside(f, side, 1 / 4));
        expect(standard(f).stand?.fall, what).toBe(-side);
        keeps(f, -side as Side, what);
      }
    }
  });

  it('where the pole fallen away from the rider would cross the wall, it falls to the other side, the rider clear of where it comes to lie', () => {
    for (const strong of FORMS) {
      for (const wall of SIDES) {
        // The knight inside of it, clear of the lying pole: past its far end on its line; beside it, off its line.
        for (const where of ['past its far end', 'beside it'] as const) {
          const what = `${strong ? 'the stronger form' : 'the Warchief'}, the wall on the side ${wall}, the knight ${where}`;
          const f = chief(strong);
          const ring = f.fight.ring!;
          const lie = lieOf(f, strong);
          // Planted half the lying pole's length from the wall on that side, the ring's middle line.
          plantedAt(f, { x: ring.x + wall * (ring.r - lie / 2), y: ring.y }, { x: ring.x, y: ring.y });
          // The stage: the pole has no floor to the wall's side, and has it to the other.
          expect(room(f, wall), `${what}: the floor to the wall`).toBeLessThan(lie);
          expect(room(f, -wall as Side), `${what}: the floor to the ring's inside`).toBeGreaterThanOrEqual(lie);
          const clear = 2 * (radiusOf(f, strong) + riderR(f));
          const knight = (): Vec => (where === 'past its far end'
            ? { x: own(f).banner.x - wall * (lie + clear), y: own(f).banner.y }
            : { x: own(f).banner.x - (wall * lie) / 2, y: own(f).banner.y + clear });
          // Away from him is the wall's side.
          struckDown(f, knight);
          expect(Math.sign(f.state.rider.pos.x - own(f).banner.x), `${what}: the knight's side`).toBe(-wall);
          expect(covered(f, strong, -wall as Side, f.state.rider.pos), `${what}: the stage, he is clear of the pole`).toBe(false);
          expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-wall);
          keeps(f, -wall as Side, what);
        }
      }
    }
  });

  it('never on the rider (l.151): where the pole fallen to the other side would cover him, it falls away from him and lies out through the wall', () => {
    for (const strong of FORMS) {
      for (const wall of SIDES) {
        // The knight inside of it, where the pole would come to lie: on its line; off its line by less than the
        // standard is wide; his circle touching the pole's edge.
        for (const where of ['on its line', 'within its width', 'his circle on its edge'] as const) {
          const what = `${strong ? 'the stronger form' : 'the Warchief'}, the wall on the side ${wall}, the knight ${where}`;
          const f = chief(strong);
          const ring = f.fight.ring!;
          const lie = lieOf(f, strong);
          plantedAt(f, { x: ring.x + wall * (ring.r - lie / 2), y: ring.y }, { x: ring.x, y: ring.y });
          expect(room(f, wall), `${what}: the floor to the wall`).toBeLessThan(lie);
          expect(room(f, -wall as Side), `${what}: the floor to the ring's inside`).toBeGreaterThanOrEqual(lie);
          const off = where === 'on its line' ? 0 : where === 'within its width' ? radiusOf(f, strong) / 2 : radiusOf(f, strong) + riderR(f) / 2;
          struckDown(f, () => ({ x: own(f).banner.x - (wall * lie) / 2, y: own(f).banner.y + off }));
          expect(Math.sign(f.state.rider.pos.x - own(f).banner.x), `${what}: the knight's side`).toBe(-wall);
          expect(covered(f, strong, -wall as Side, f.state.rider.pos), `${what}: the stage, the pole would cover him`).toBe(true);
          // Away from him: the wall's side, the pole out through the wall (the lesser fault, of look alone).
          expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(wall);
          keeps(f, wall, what);
        }
      }
    }
  });

  it('the rider between the standard and the wall: it falls away from him, to the ring\'s inside, as before', () => {
    for (const strong of FORMS) {
      for (const wall of SIDES) {
        const what = `${strong ? 'the stronger form' : 'the Warchief'}, the wall and the knight on the side ${wall}`;
        const f = chief(strong);
        const ring = f.fight.ring!;
        const lie = lieOf(f, strong);
        plantedAt(f, { x: ring.x + wall * (ring.r - lie / 2), y: ring.y }, { x: ring.x, y: ring.y });
        expect(room(f, wall), `${what}: the floor to the wall`).toBeLessThan(lie);
        struckDown(f, () => beside(f, wall, 1 / 2));
        expect(Math.sign(f.state.rider.pos.x - own(f).banner.x), `${what}: the knight's side`).toBe(wall);
        expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-wall);
        keeps(f, -wall as Side, what);
      }
    }
  });

  it('where the pole would cross the wall on both sides, it falls to the side that keeps more of it inside, and never on the rider', () => {
    for (const strong of FORMS) {
      for (const near of SIDES) {
        // The knight on the side of the nearer wall (away from him is the longer floor); on the other side
        // clear of where the pole comes to lie; on the other side where it would cover him.
        for (const where of ['on the nearer wall\'s side', 'on the longer floor, clear of the pole', 'on the longer floor, under the pole'] as const) {
          const what = `${strong ? 'the stronger form' : 'the Warchief'}, the nearer wall on the side ${near}, the knight ${where}`;
          const f = chief(strong);
          const ring = f.fight.ring!;
          const lie = lieOf(f, strong);
          // Planted as near the ring's top as the Warchief stands, an eighth of the lying pole to one side.
          const out = ring.r - f.body.radius;
          const off = lie / 8;
          plantedAt(f, { x: ring.x + near * off, y: ring.y + Math.sqrt(out * out - off * off) }, { x: ring.x, y: ring.y });
          // The stage: the pole has no floor on either side, and more of it on the side away from the nearer wall.
          for (const s of SIDES) expect(room(f, s), `${what}: the floor on the side ${s}`).toBeLessThan(lie);
          expect(room(f, -near as Side), `${what}: the longer floor`).toBeGreaterThan(room(f, near));
          const far = -near as Side;
          const clear = 2 * (radiusOf(f, strong) + riderR(f));
          const knight = (): Vec => (where === 'on the nearer wall\'s side' ? beside(f, near, 1 / 2)
            : where === 'on the longer floor, clear of the pole' ? { x: beside(f, far, 1 / 2).x, y: own(f).banner.y - clear }
              : beside(f, far, 1 / 2));
          struckDown(f, knight);
          const side = where === 'on the nearer wall\'s side' ? near : far;
          expect(Math.sign(f.state.rider.pos.x - own(f).banner.x), `${what}: the knight's side`).toBe(side);
          expect(covered(f, strong, far, f.state.rider.pos), `${what}: the stage, the pole on the longer floor and he`).toBe(where === 'on the longer floor, under the pole');
          // Under the pole he is not: it falls away from him, to the shorter floor.
          const falls = where === 'on the longer floor, under the pole' ? near : far;
          expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(falls);
          keeps(f, falls, what);
        }
      }
    }
  });

  it('the rider and the Warchief both on the pole\'s line at the wall: no side is away, and it falls to the side that keeps it inside', () => {
    for (const wall of SIDES) {
      const what = `the wall on the side ${wall}`;
      const f = chief(false);
      const ring = f.fight.ring!;
      const lie = lieOf(f, false);
      plantedAt(f, { x: ring.x + wall * (ring.r - lie / 2), y: ring.y }, { x: ring.x, y: ring.y });
      expect(room(f, wall), `${what}: the floor to the wall`).toBeLessThan(lie);
      const put = (): void => {
        f.body.pos.x = own(f).banner.x;
        f.body.prev.x = f.body.pos.x;
      };
      struckDown(f, () => ({ x: own(f).banner.x, y: own(f).banner.y + ring.r / 4 }), put);
      expect(f.state.rider.pos.x, what).toBe(own(f).banner.x);
      expect(f.body.pos.x, what).toBe(own(f).banner.x);
      for (const s of SIDES) expect(covered(f, false, s, f.state.rider.pos), `${what}: the stage, he is clear of the pole on the side ${s}`).toBe(false);
      expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-wall);
    }
  });
});

/**
 * The fifth head (br182 of Dec 10, 2026, 7:00 PM MT): the ring laid elsewhere than about the world's middle.
 * The floor to the wall is measured from the RING's level line, not the world's (warlord.ts, fallSide: "The
 * floor on the pole's level line from the standard's place to the wall"). The test's own stand-ins, no number
 * of the game: how far the scene is laid off, the share of the lying pole's length the floor to the near
 * wall is longer than the pole (and the knight stands beyond the standard), and the share of the ring's
 * radius he stands aside of the pole's line.
 */
const ELSEWHERE = { off: { x: 7 / 2, y: -5 / 2 }, spare: 1 / 16, aside: 1 / 2 };
const GROUNDS: { name: string; off: Vec | null }[] = [
  { name: 'as the fixture lays it', off: null },
  { name: 'laid elsewhere than about the world\'s middle', off: ELSEWHERE.off },
];

/** The Warchief in its fight; with `off`, the whole scene laid that far away and the role's bag laid anew there. */
function chiefOn(strong: boolean, off: Vec | null): F {
  const f = chief(strong);
  if (off) {
    for (const p of new Set<Vec>([f.fight.ring!, f.body.pos, f.body.prev, f.state.rider.pos, f.state.rider.prev])) {
      p.x += off.x;
      p.y += off.y;
    }
    f.role.begin(f.state, f.ctx, f.fight, f.body);
  }
  return f;
}

describe.each(GROUNDS)('the toppled standard on the level line of a ring $name: the floor to the wall is the ring\'s (warlord.ts, fallSide)', ({ off }) => {
  it('the floor to the near wall a little longer than the lying pole, the rider aside of its line on the standard\'s other side: it falls away from him, to the wall, and lies there whole', () => {
    for (const strong of FORMS) {
      for (const wall of SIDES) {
        const what = `${strong ? 'the stronger form' : 'the plain form'}, the wall on the side ${wall}`;
        const f = chiefOn(strong, off);
        const ring = f.fight.ring!;
        if (off) expect([ring.x === 0, ring.y === 0], `${what}: the stage, the ring is off both of the world's lines`).toEqual([false, false]);
        const lie = lieOf(f, strong);
        const foot = { x: ring.x + wall * (ring.r - lie * (1 + ELSEWHERE.spare)), y: ring.y };
        // He stands off the pole's level line, on the side of the standard away from the wall.
        const knight = (): Vec => ({ x: foot.x - wall * lie * ELSEWHERE.spare, y: ring.y + ring.r * ELSEWHERE.aside });
        plantedAt(f, foot, knight());
        expect(own(f).banner.y, `${what}: the stage, the standard on the ring's level line`).toBe(ring.y);
        expect(room(f, wall), `${what}: the stage, the floor to the wall holds the pole`).toBeGreaterThanOrEqual(lie);
        expect(room(f, wall), `${what}: the stage, and no more than twice`).toBeLessThan(lie + lie);
        struckDown(f, knight);
        for (const s of SIDES) expect(covered(f, strong, s, f.state.rider.pos), `${what}: the stage, he is clear of the pole on the side ${s}`).toBe(false);
        expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(wall);
        keeps(f, wall, what);
      }
    }
  });
});
