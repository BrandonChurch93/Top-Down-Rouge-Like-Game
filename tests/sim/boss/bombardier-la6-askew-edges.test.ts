// Crossfire, the signature of the Twin Forge-Wardens (game-plan/boss-cards/LA6-ashen-citadel.md l.63 to
// l.81): the Hammer Warden with the knight askew of the floor's axes, and the foot rim of a ring that has
// burst, the places tests/sim/boss/bombardier-la6.test.ts did not stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/bombardier-la6.ts was changed at a time; where its test file stayed green the place was read.
// In every test before, the knight stood on the floor's first axis through the ring's middle, the wardens
// came in along it, and one half of every place the signature answers was never asked. Held here, the knight
// askew of both axes:
// - l.66 "shoulder to shoulder", and the file's PICK under it (on the Cannon Warden's left as he faces the
//   rider, their bodies touching): the very place, a body's radius and his own from the Cannon Warden's middle;
// - l.64 "plods steadily toward the rider at Walk": a stride a tick straight at him, and the file's PICK (he
//   walks until his body touches the knight's and stands there);
// - l.76 "in a plus shape ahead, behind, left and right ... around Hammer Warden": the four rings, the first
//   on HIS aim at the knight;
// and, on the first file's own ride:
// - l.80 "a broken pale-gold foot rim ... shows at his feet during the tell": once every ring that reaches
//   him has burst, the flash stays and the foot rim does not (Rim.foot: "True while a ring that reaches him
//   is still in its tell").
//
// The role is ridden as the first file rides it (the stub of the rider moves nobody: the knight is put at his
// place). Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardNumber, kitNumber } from '../../../src/data/index';
import { leftOf, rightOf } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { HAMMER, crossfire, hammerOf, rimsOf } from '../../../src/sim/boss/bombardier-la6';
import { PART_FORM, partName } from '../../../src/sim/boss/role';
import { NEAR, at, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { turns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<BombardierKit>;

const LAND = crossfire().land;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 7;
/** Shares of the test's own: of the ring's radius the knight stands out, and of a half turn he stands askew. */
const APART = 2 / 3;
const ASKEW = 1 / 5;

const wardens = (): F => roleFixture((frame) => bombardier(frame, [crossfire()]), 'Bombardier', false, LAND);
const own = (f: F) => bombardierOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const way = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** A stride of a body at Walk. */
const stride = (f: F) => (n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
/** The Hammer Warden: the one part of the fight, by the signature's word. */
const hammer = (f: F): Enemy => {
  const found = f.state.enemies.filter((e) => e.form === PART_FORM && !e.gone && partName(e) === HAMMER);
  expect(found).toHaveLength(1);
  return found[0]!;
};
/** How near the Hammer Warden comes to the knight: their two bodies touching. */
const touch = (f: F) => hammer(f).radius + n(f, 'rider_body_radius_L');
const phaseOf = (f: F, attack: string, phase: string) => () => own(f).attack === attack && own(f).phase === phase;

/**
 * The knight stands apart from the first tick, as the first file's: across the ring's middle from where the
 * wardens come in, two thirds of the ring's radius out; and here a fifth of a half turn round from that
 * line, to the one hand or the other, so that he lies askew of both axes from both wardens. Every way-out
 * check is answered yes: the tests ask what is laid, not whether the kit's check lets it.
 */
function askew(f: F, hand: number): F {
  f.answer = () => true;
  rideTo(f, at(middle(f), Math.PI * (1 + hand * ASKEW), f.fight.ring!.r * APART));
  return f;
}
/** The stage holds: from a place the knight lies off on both axes, by more than a hair. */
function isAskew(f: F, from: Vec): void {
  const knight = f.state.rider.pos;
  expect(Math.abs(knight.x - from.x)).toBeGreaterThan(NEAR);
  expect(Math.abs(knight.y - from.y)).toBeGreaterThan(NEAR);
}

describe('Crossfire, the Hammer Warden with the knight askew of both axes (LA6 l.64, l.66, l.76)', () => {
  it('before he stands on the field the signature asks his place on the Cannon Warden\'s left as he faces the knight, their bodies touching: the very place, to either hand the knight stands', () => {
    for (const hand of [1, -1]) {
      const f = askew(wardens(), hand);
      expect(hammerOf(f.state, f.fight)).toBeNull();
      isAskew(f, f.body.pos);
      // The seam, as the role asks it for a second body it has not laid yet.
      const asked = crossfire().seams.twin!(f.state, f.ctx, f.fight, f.body);
      if (!asked) throw new Error('no second body asked for');
      const facing = way(f.body.pos, f.state.rider.pos);
      const place = at(f.body.pos, leftOf(facing), f.body.radius + asked.radiusL);
      expect(asked.radiusL).toBe(f.body.radius);
      expect(asked.at.x).toBeCloseTo(place.x, CLOSE);
      expect(asked.at.y).toBeCloseTo(place.y, CLOSE);
      // And the role lays him there, or as near it as the ring's wall lets his body stand.
      tick(f);
      const h = hammer(f);
      const out = far(place, middle(f));
      const most = f.fight.ring!.r - h.radius;
      if (out <= most) expect(far(h.pos, place)).toBeLessThanOrEqual(NEAR);
      else expect(far(h.pos, middle(f))).toBeLessThanOrEqual(most + NEAR);
    }
  });

  it('he walks a stride a tick straight at the knight and stands with his body touching the knight\'s, to either hand the knight stands', () => {
    for (const hand of [1, -1]) {
      const f = askew(wardens(), hand);
      let strides = 0;
      const going = turns(f);
      while (going() && own(f).attack !== 'roll') {
        const h = hammerOf(f.state, f.fight);
        const was = h ? far(h.pos, f.state.rider.pos) : null;
        const walks = own(f).phase === 'rest' || own(f).attack === 'lob';
        tick(f);
        if (h && was !== null && was > touch(f) + stride(f) && walks) {
          isAskew(f, h.pos);
          expect(was - far(h.pos, f.state.rider.pos)).toBeCloseTo(stride(f), CLOSE);
          strides += 1;
        }
      }
      expect(strides).toBeGreaterThan(0);
      until(f, phaseOf(f, 'roll', 'tell'), 'the Ingot Bowl\'s tell');
      expect(far(hammer(f).pos, f.state.rider.pos)).toBeCloseTo(touch(f), CLOSE);
    }
  });

  it('the Slag-Vent Slam\'s four rings stand round him, the first on his aim at the knight, then behind, left and right, to either hand the knight stands', () => {
    for (const hand of [1, -1]) {
      const f = askew(wardens(), hand);
      until(f, phaseOf(f, 'ring', 'tell'), 'the Slag-Vent Slam\'s tell');
      const h = hammer(f);
      // The stage holds: the Cannon Warden's own aim at the knight is askew too, and no turn of none.
      isAskew(f, f.body.pos);
      const aim = way(h.pos, f.state.rider.pos);
      const awayL = kitNumber('Bo3', 'Tell', 'away_L');
      const four = own(f).blasts.filter((b) => b.attack === 'ring');
      expect(four).toHaveLength(kitNumber('Bo3', 'Tell', 'count'));
      [aim, aim + Math.PI, leftOf(aim), rightOf(aim)].forEach((dir, k) => {
        expect(far(four[k]!, at(h.pos, dir, awayL)), `ring ${k}`).toBeLessThanOrEqual(NEAR);
        expect(four[k]!.r).toBe(kitCardNumber('Bo3', 'Tell', 'radius_L'));
      });
    }
  });
});

describe('Crossfire, Sees (LA6 l.80): the foot rim is the tell\'s', () => {
  it('once every ring of the Lob that reaches the Hammer Warden has burst, his body\'s flash stays and the foot rim does not', () => {
    const f = wardens();
    const LOB = kitCard('Bo1').name;
    expect(LOB.length).toBeGreaterThan(0);
    let burstAll = 0;
    let toldOne = 0;
    until(f, () => {
      const h = hammerOf(f.state, f.fight);
      const reach = h ? own(f).blasts.filter((b) => b.attack === 'lob' && far(h.pos, b) <= b.r + h.hurtRadius) : [];
      if (h && reach.length > 0) {
        const foot = reach.some((b) => !b.lit);
        expect(rimsOf(f.state, f.fight)).toEqual([{ id: h.id, foot }]);
        if (foot) toldOne += 1;
        else burstAll += 1;
      }
      return own(f).attack === 'lob' && own(f).phase === 'recovery';
    }, 'the Lob\'s recovery');
    // The stage holds: both were seen, a ring still told on him and every ring on him burst.
    expect(toldOne).toBeGreaterThan(0);
    expect(burstAll).toBeGreaterThan(0);
  });
});
