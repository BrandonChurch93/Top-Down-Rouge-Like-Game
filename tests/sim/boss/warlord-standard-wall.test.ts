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

  it('where the pole fallen away from the rider would cross the wall, it falls to the other side', () => {
    for (const strong of FORMS) {
      for (const wall of SIDES) {
        const what = `${strong ? 'the stronger form' : 'the Warchief'}, the wall on the side ${wall}`;
        const f = chief(strong);
        const ring = f.fight.ring!;
        const lie = lieOf(f, strong);
        // Planted half the lying pole's length from the wall on that side, the ring's middle line.
        plantedAt(f, { x: ring.x + wall * (ring.r - lie / 2), y: ring.y }, { x: ring.x, y: ring.y });
        // The stage: the pole has no floor to the wall's side, and has it to the other.
        expect(room(f, wall), `${what}: the floor to the wall`).toBeLessThan(lie);
        expect(room(f, -wall as Side), `${what}: the floor to the ring's inside`).toBeGreaterThanOrEqual(lie);
        // The knight inside of it: away from him is the wall's side.
        struckDown(f, () => beside(f, -wall as Side, 1 / 4));
        expect(Math.sign(f.state.rider.pos.x - own(f).banner.x), `${what}: the knight's side`).toBe(-wall);
        expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-wall);
        keeps(f, -wall as Side, what);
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

  it('where the pole would cross the wall on both sides, it falls to the side that keeps more of it inside, wherever the rider stands', () => {
    for (const strong of FORMS) {
      for (const near of SIDES) {
        for (const knight of SIDES) {
          const what = `${strong ? 'the stronger form' : 'the Warchief'}, the nearer wall on the side ${near}, the knight on the side ${knight}`;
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
          struckDown(f, () => beside(f, knight, 1 / 2));
          expect(Math.sign(f.state.rider.pos.x - own(f).banner.x), `${what}: the knight's side`).toBe(knight);
          expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-near);
          keeps(f, -near as Side, what);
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
      expect(standard(f).stand?.fall, `${what}: on the tick it topples`).toBe(-wall);
    }
  });
});
